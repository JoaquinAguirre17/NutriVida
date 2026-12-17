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
  const [showConsentConfig, setShowConsentConfig] = useState(false)
  const [meetingLink, setMeetingLink] = useState('')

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

  const createLink = async (kind, link = '') => {
    setError('')
    const response = await apiFetch(`/api/patients/${patient._id}/online-submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, meetingLink: link }),
    })
    const body = await response.json()
    if (!response.ok) return setError(body.message || 'No se pudo crear el enlace.')
    setShowConsentConfig(false)
    setMeetingLink('')
    await load()
  }

  const createConsent = async (event) => {
    event.preventDefault()
    await createLink('consent', meetingLink)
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
        <button className="button button-outline" type="button" onClick={() => setShowConsentConfig((visible) => !visible)}>Crear consentimiento informado</button>
      </div>
      {showConsentConfig && (
        <form className="consent-link-config" onSubmit={createConsent}>
          <div><strong>Enlace de la consulta virtual</strong><p>Se mostrará al paciente únicamente después de aceptar el consentimiento.</p></div>
          <input type="url" required value={meetingLink} onChange={(event) => setMeetingLink(event.target.value)} placeholder="https://zoom.us/... o https://meet.google.com/..." />
          <button className="button button-primary" type="submit">Generar consentimiento</button>
        </form>
      )}
      {!submissions.length ? <p>Todavía no hay formularios creados.</p> : <div className="module-record-list">
        {submissions.map((submission) => (
          <article className="online-submission-card" key={submission._id}>
            <div className="online-submission-heading">
              <div><span className="online-submission-icon">{submission.kind === 'intake' ? 'F' : 'C'}</span><div><strong>{submission.kind === 'intake' ? 'Formulario inicial' : 'Consentimiento informado'}</strong><small>{submission.status === 'Completado' ? 'Completado' : 'Pendiente de completar'}</small></div></div>
              {submission.status === 'Pendiente' ? (
                <button className="button button-outline" type="button" onClick={() => navigator.clipboard?.writeText(linkFor(submission))}>Copiar enlace</button>
              ) : (
                <button className="button button-outline" type="button" onClick={() => toggleAnswers(submission._id)}>
                  {expandedId === submission._id ? 'Ocultar respuestas' : 'Ver respuestas'}
                </button>
              )}
            </div>
            {submission.status === 'Pendiente' && <a className="online-submission-link" href={linkFor(submission)} target="_blank" rel="noreferrer">{linkFor(submission)}</a>}
            {expandedId === submission._id && (
              <div className={`online-submission-answers ${submission.kind === 'consent' ? 'consent-answers' : ''}`}>
                {submission.kind === 'consent' ? (
                  <>
                    <div className="answer-status"><span>{submission.consentAccepted ? '✓' : '—'}</span><div><strong>Consentimiento informado</strong><p>{submission.consentAccepted ? 'Aceptado por el paciente' : 'No registrado'}</p></div></div>
                    {submission.consentAccepted && submission.meetingLink && <a className="meeting-answer-link" href={submission.meetingLink} target="_blank" rel="noreferrer">Abrir enlace de la consulta virtual</a>}
                  </>
                ) : Object.keys(answerLabels).map((key) => (
                  <div className="answer-field" key={key}><span>{answerLabels[key]}</span><p>{submission.answers?.[key] || 'Sin responder'}</p></div>
                ))}
                {submission.submittedAt && <small className="answers-submitted">Enviado el {new Date(submission.submittedAt).toLocaleString('es-AR')}</small>}
              </div>
            )}
          </article>
        ))}
      </div>}
    </section>
  )
}

export default PatientOnlineFormsPage
