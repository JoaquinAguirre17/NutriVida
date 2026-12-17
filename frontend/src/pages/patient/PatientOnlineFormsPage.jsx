import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { apiFetch } from '../../utils/api.js'

function PatientOnlineFormsPage() {
  const { patient } = useOutletContext()
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')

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
            <a href={linkFor(submission)} target="_blank" rel="noreferrer">{linkFor(submission)}</a>
            {submission.status === 'Pendiente' && <button className="button button-outline" type="button" onClick={() => navigator.clipboard?.writeText(linkFor(submission))}>Copiar enlace</button>}
          </article>
        ))}
      </div>}
    </section>
  )
}

export default PatientOnlineFormsPage
