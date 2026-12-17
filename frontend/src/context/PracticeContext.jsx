import { useCallback, useEffect, useMemo, useState } from 'react'
import { PracticeContext } from './practiceContext.js'
import { apiFetch } from '../utils/api.js'

const initialData = {
  patients: [],
  appointments: [],
  consultations: [],
  plans: [],
}

async function fetchPracticeData() {
  const responses = await Promise.all([
    apiFetch('/api/patients'),
    apiFetch('/api/appointments'),
    apiFetch('/api/consultations'),
    apiFetch('/api/plans'),
  ])
  const failedResponse = responses.find((response) => !response.ok)
  if (failedResponse) {
    const result = await failedResponse.json().catch(() => ({}))
    throw new Error(result.message || `No se pudieron cargar los datos del consultorio (${failedResponse.status}).`)
  }
  const [patients, appointments, consultations, plans] = await Promise.all(
    responses.map((response) => response.json()),
  )
  return { patients, appointments, consultations, plans }
}

export function PracticeProvider({ children }) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [modalType, setModalType] = useState('')
  const [modalPatientId, setModalPatientId] = useState('')
  const [modalRecordId, setModalRecordId] = useState('')
  const [saving, setSaving] = useState(false)
  const [appointmentActionId, setAppointmentActionId] = useState('')

  // Carga las listas desde la API para mantenerlas sincronizadas con MongoDB.
  const loadData = useCallback(async () => {
    try {
      setData(await fetchPracticeData())
      setApiError('')
    } catch (error) {
      setApiError(error.message || 'No se pudo conectar con la API.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function fetchInitialData() {
      try {
        const nextData = await fetchPracticeData()
        if (active) {
          setData(nextData)
          setApiError('')
        }
      } catch (error) {
        if (active) setApiError(error.message || 'No se pudo conectar con la API. Comprueba que el servidor y MongoDB estén activos.')
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchInitialData()
    return () => { active = false }
  }, [])

  const submitRecord = useCallback(async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = modalType === 'editPatient'
      ? Object.fromEntries([...form.entries()])
      : Object.fromEntries([...form.entries()].filter(([, value]) => value !== ''))
    const endpoints = {
      patient: '/api/patients',
      editPatient: `/api/patients/${modalPatientId}`,
      editConsultation: `/api/consultations/${modalRecordId}`,
      appointment: '/api/appointments',
      consultation: '/api/consultations',
      plan: '/api/plans',
      measurement: `/api/patients/${body.patientId}/measurements`,
    }
    const endpoint = endpoints[modalType]

    if (modalType === 'measurement') {
      body.recordedAt = body.date
      delete body.date
      delete body.patientId
    } else if (modalType === 'consultation' || modalType === 'editConsultation' || modalType === 'plan') {
      body.patient = body.patientId
      delete body.patientId
      if (modalType === 'plan' && body.mealName) {
        body.meals = [{
          name: body.mealName,
          time: body.mealTime,
          foods: body.foodName ? [{ name: body.foodName, quantity: body.foodQuantity, unit: 'g' }] : [],
        }]
        delete body.mealName
        delete body.mealTime
        delete body.foodName
        delete body.foodQuantity
      }
    }

    setSaving(true)
    try {
      const response = await apiFetch(endpoint, {
        method: ['editPatient', 'editConsultation'].includes(modalType) ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo guardar el registro.')
      const messages = {
        patient: 'Paciente agregado correctamente.',
        editPatient: 'Ficha del paciente actualizada correctamente.',
        editConsultation: 'Consulta actualizada correctamente.',
        appointment: 'Turno agendado correctamente.',
        consultation: 'Consulta registrada correctamente.',
        plan: 'Plan alimentario creado correctamente.',
        measurement: 'Medición registrada correctamente.',
      }
      setNotice(messages[modalType])
      setModalType('')
      setModalPatientId('')
      setModalRecordId('')
      await loadData()
      window.setTimeout(() => setNotice(''), 3500)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSaving(false)
    }
  }, [loadData, modalType, modalPatientId, modalRecordId])

  // Mantiene los cambios de estado y eliminaciones sincronizados con la agenda guardada.
  const updateAppointmentStatus = useCallback(async (appointmentId, status) => {
    setAppointmentActionId(appointmentId)
    setApiError('')
    try {
      const response = await apiFetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo actualizar el turno.')
      setNotice('Estado del turno actualizado.')
      await loadData()
      window.setTimeout(() => setNotice(''), 3500)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setAppointmentActionId('')
    }
  }, [loadData])

  const deleteAppointment = useCallback(async (appointmentId) => {
    setAppointmentActionId(appointmentId)
    setApiError('')
    try {
      const response = await apiFetch(`/api/appointments/${appointmentId}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo eliminar el turno.')
      setNotice(result.message || 'Turno eliminado correctamente.')
      await loadData()
      window.setTimeout(() => setNotice(''), 3500)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setAppointmentActionId('')
    }
  }, [loadData])

  const value = useMemo(() => ({
    ...data,
    loading,
    apiError,
    notice,
    search,
    modalType,
    modalPatientId,
    modalRecordId,
    saving,
    appointmentActionId,
    loadData,
    submitRecord,
    updateAppointmentStatus,
    deleteAppointment,
    setSearch,
    setApiError,
    setNotice,
    openModal: (type, patientId = '', recordId = '') => { setModalType(type); setModalPatientId(patientId); setModalRecordId(recordId) },
    closeModal: () => { setModalType(''); setModalPatientId(''); setModalRecordId('') },
  }), [data, loading, apiError, notice, search, modalType, modalPatientId, modalRecordId, saving, appointmentActionId, loadData, submitRecord, updateAppointmentStatus, deleteAppointment])

  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>
}

