import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { apiFetch } from '../../utils/api.js'

const answerLabels = {
  consultationReason: 'Motivo de consulta',
  mainGoal: 'Objetivo principal',
  medicalHistory: 'Antecedentes médicos',
  conditions: 'Condiciones diagnósticas',
  medication: 'Medicaciones',
  allergies: 'Alergias o intolerancias',
  eatingHabits: 'Hábitos alimentarios',
  activityLevel: 'Nivel de actividad',
}

function PatientOnlineFormsPage() {
  const { patient } = useOutletContext()
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState('')

  const load = useCallback(async () => {
    const response = await apiFetch(`/api/patients/${patient._id}/online-submissions`)
    const body = await response.json()
    if (!response.ok) throw new Error(body.message || 'No se pudieron cargar los formularios.')
    setSubmissions(body)
  }, [patient._id])

  useEffect(() => {
    let active = true
    apiFetch(`/api/patients/${patient._id}/online-submissions`)
      .then(async (response) => ({ response, body: await response.json() }))
      .then(({ response, body }) => {
        if (!response.ok) throw new Error(body.message || 'No se pudieron cargar los formularios.')
        if (active) setSubmissions(body)
      })
      .catch((caught) => {
        if (active) setError(caught.message)
      })
    return () => { active = false }
  }, [patient._id])

  const createLink = async (kind) => {
    setError('')
    const response = await apiFetch(`/api/patients/${patient._id}/online-submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind }),
    })
    const body = await response.json()
    if (!response.ok) return setError(body.message || 'No se pudo crear el enlace.')
    await load()
  }

  const linkFor = (submission) => `${window.location.origin}/online/${submission.token}`

  const toggleAnswers = (submissionId) => {
    setExpandedId((current) => current === submissionId ? '' : submissionId)
  }

  return (
    <section className="panel patient-section-panel">
      <div className="panel-heading"><div><h3>Formularios online</h3><p>Enlaces para consultas virtuales de {patient.firstName}.</p></div></div>
      {error && <p className="form-error">{error}</p>}
      <div className="patient-section-actions">
        <button className="button button-primary" type="button" onClick={() => createLink('intake')}>Crear formulario inicial</button>
        <button className="button button-outline" type="button" onClick={() => createLink('consent')}>Crear consentimiento informado</button>
      </div>
      {!submissions.length ? <p>Todavía no hay formularios creados.</p> : <div className="module-record-list">
        {submissions.map((submission) => (
          <article className="module-record" key={submission._id}>
            <div><strong>{submission.kind === 'intake' ? 'Formulario inicial' : 'Consentimiento informado'}</strong><small>{submission.status}</small></div>
            {submission.status === 'Pendiente' ? (
              <>
                <a href={linkFor(submission)} target="_blank" rel="noreferrer">{linkFor(submission)}</a>
                <button className="button button-outline" type="button" onClick={() => navigator.clipboard?.writeText(linkFor(submission))}>Copiar enlace</button>
              </>
            ) : (
              <button className="button button-outline" type="button" onClick={() => toggleAnswers(submission._id)}>
                {expandedId === submission._id ? 'Ocultar respuestas' : 'Ver respuestas'}
              </button>
            )}
            {expandedId === submission._id && (
              <div className="online-submission-answers">
                {submission.kind === 'consent' ? (
                  <p><strong>Consentimiento:</strong> {submission.consentAccepted ? 'Aceptado por el paciente' : 'No registrado'}</p>
                ) : Object.keys(answerLabels).map((key) => (
                  <p key={key}><strong>{answerLabels[key]}:</strong> {submission.answers?.[key] || 'Sin responder'}</p>
                ))}
                {submission.submittedAt && <small>Enviado el {new Date(submission.submittedAt).toLocaleString('es-AR')}</small>}
              </div>
            )}
          </article>
        ))}
      </div>}
    </section>
  )
}

export default PatientOnlineFormsPage
