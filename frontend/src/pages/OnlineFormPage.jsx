import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiUrl } from '../utils/api.js'

function OnlineFormPage() {
  const { token } = useParams()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    fetch(apiUrl(`/api/public/online/${token}`), { credentials: 'include' })
      .then(async (response) => ({ response, body: await response.json() }))
      .then(({ response, body }) => {
        if (!response.ok) throw new Error(body.message || 'No se pudo abrir el formulario.')
        setForm(body)
      })
      .catch((caught) => setError(caught.message))
  }, [token])

  if (error) return <main className="auth-page"><section className="auth-card"><h1>Enlace no disponible</h1><p>{error}</p></section></main>
  if (!form) return <main className="auth-page"><section className="auth-card">Cargando formulario…</section></main>
  if (sent) return <main className="auth-page"><section className="auth-card"><h1>Formulario enviado</h1><p>Gracias. La información quedó disponible para tu nutricionista.</p></section></main>

  if (form.kind === 'consent') {
    const submitConsent = async (event) => {
      event.preventDefault()
      const response = await fetch(apiUrl(`/api/public/online/${token}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ accepted: event.currentTarget.accepted.checked }),
      })
      const body = await response.json()
      if (!response.ok) setError(body.message || 'No se pudo enviar el consentimiento.')
      else setSent(true)
    }
    return (
      <main className="auth-page"><section className="auth-card">
        <h1>Consentimiento informado</h1>
        <p>Consulta online con {form.nutritionistName}</p>
        <p>Autorizo una consulta nutricional realizada por medios remotos y comprendo que puede haber limitaciones frente a una atención presencial. Autorizo el uso de la información clínica necesaria para la atención y acepto mantener la confidencialidad de mis credenciales y datos del encuentro. Versión {form.consentTextVersion || '2026-12-v1'}.</p>
        <form onSubmit={submitConsent}><label><input name="accepted" type="checkbox" required /> He leído y acepto el consentimiento informado.</label><button className="button button-primary" type="submit">Aceptar y enviar</button></form>
      </section></main>
    )
  }

  const submitIntake = async (event) => {
    event.preventDefault()
    const answers = Object.fromEntries(new FormData(event.currentTarget).entries())
    const response = await fetch(apiUrl(`/api/public/online/${token}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ answers }),
    })
    const body = await response.json()
    if (!response.ok) setError(body.message || 'No se pudo enviar el formulario.')
    else setSent(true)
  }

  return (
    <main className="auth-page"><section className="auth-card online-intake">
      <h1>Formulario inicial</h1>
      <p>Paciente: {form.patientName}</p>
      <form onSubmit={submitIntake}>
        <label>Motivo de consulta<textarea name="consultationReason" rows="3" required /></label>
        <label>Objetivo principal<input name="mainGoal" required /></label>
        <label>Antecedentes médicos<textarea name="medicalHistory" rows="3" /></label>
        <label>Condiciones diagnósticas<textarea name="conditions" rows="2" /></label>
        <label>Medicaciones<textarea name="medication" rows="2" /></label>
        <label>Alergias o intolerancias<textarea name="allergies" rows="2" /></label>
        <label>Hábitos alimentarios<textarea name="eatingHabits" rows="3" /></label>
        <label>Nivel de actividad<input name="activityLevel" /></label>
        <button className="button button-primary" type="submit">Enviar información</button>
      </form>
    </section></main>
  )
}

export default OnlineFormPage
