import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiUrl } from '../utils/api.js'
import logo from '../assets/LogoNutrivida.png'

function OnlineFormPage() {
  const { token } = useParams()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [meetingLink, setMeetingLink] = useState('')

  useEffect(() => {
    fetch(apiUrl(`/api/public/online/${token}`), { credentials: 'include' })
      .then(async (response) => ({ response, body: await response.json() }))
      .then(({ response, body }) => {
        if (!response.ok) throw new Error(body.message || 'No se pudo abrir el formulario.')
        setForm(body)
      })
      .catch((caught) => setError(caught.message))
  }, [token])

  const shell = (content) => (
    <main className="online-page">
      <div className="online-brand"><img src={logo} alt="NutriVida" /><span>NutriVida</span></div>
      {content}
    </main>
  )

  if (error) return shell(<section className="online-card online-status"><span className="online-status-icon">!</span><h1>Enlace no disponible</h1><p>{error}</p></section>)
  if (!form) return shell(<section className="online-card online-status"><div className="online-loader" /><p>Cargando formulario…</p></section>)
  if (form.status === 'Completado') return shell(<section className="online-card online-status"><span className="online-status-icon online-status-success">✓</span><h1>{form.kind === 'consent' ? 'Consentimiento registrado' : 'Información enviada'}</h1><p>{form.kind === 'consent' ? 'Gracias por aceptar. Ya podés ingresar a la consulta virtual.' : 'Gracias. La información quedó disponible para tu nutricionista.'}</p>{form.meetingLink && <a className="meeting-link-button" href={form.meetingLink} target="_blank" rel="noreferrer">Ingresar a la consulta virtual</a>}</section>)
  if (sent) return shell(<section className="online-card online-status"><span className="online-status-icon online-status-success">✓</span><h1>{form.kind === 'consent' ? 'Consentimiento registrado' : 'Información enviada'}</h1><p>{form.kind === 'consent' ? 'Gracias por aceptar. Ya podés ingresar a la consulta virtual.' : 'Gracias. La información quedó disponible para tu nutricionista.'}</p>{meetingLink && <a className="meeting-link-button" href={meetingLink} target="_blank" rel="noreferrer">Ingresar a la consulta virtual</a>}</section>)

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
      else {
        setMeetingLink(body.meetingLink || '')
        setSent(true)
      }
    }
    return (
      shell(
        <section className="online-card consent-card">
          <header className="online-card-header"><span className="eyebrow">CONSULTA ONLINE</span><h1>Consentimiento informado</h1><p>Consulta virtual con <strong>{form.nutritionistName}</strong></p></header>
          <div className="consent-document"><p>Autorizo una consulta nutricional realizada por medios remotos y comprendo que puede haber limitaciones frente a una atención presencial.</p><p>Autorizo el uso de la información clínica necesaria para la atención y acepto mantener la confidencialidad de mis credenciales y datos del encuentro.</p><small>Versión {form.consentTextVersion || '2026-12-v1'} · Paciente: {form.patientName}</small></div>
          <form className="online-form" onSubmit={submitConsent}>
            <label className="consent-check"><input name="accepted" type="checkbox" required /><span>He leído y acepto el consentimiento informado.</span></label>
            <button className="button button-primary online-submit" type="submit">Aceptar y enviar</button>
          </form>
        </section>,
      )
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

  return shell(
    <section className="online-card intake-card">
      <header className="online-card-header"><span className="eyebrow">ANTES DE TU CONSULTA</span><h1>Contanos un poco sobre vos</h1><p>Este formulario ayuda a {form.nutritionistName} a preparar tu consulta online.</p></header>
      <div className="online-patient-chip">Paciente <strong>{form.patientName}</strong></div>
      <form className="online-form" onSubmit={submitIntake}>
        <div className="online-field full"><label>Motivo de consulta</label><textarea name="consultationReason" rows="3" required placeholder="¿Qué te gustaría trabajar?" /></div>
        <div className="online-field full"><label>Objetivo principal</label><input name="mainGoal" required placeholder="Por ejemplo: mejorar mis hábitos" /></div>
        <div className="online-field"><label>Antecedentes médicos</label><textarea name="medicalHistory" rows="3" placeholder="Diagnósticos relevantes" /></div>
        <div className="online-field"><label>Condiciones diagnósticas</label><textarea name="conditions" rows="3" placeholder="Si corresponde" /></div>
        <div className="online-field"><label>Medicaciones</label><textarea name="medication" rows="3" placeholder="Nombre y frecuencia" /></div>
        <div className="online-field"><label>Alergias o intolerancias</label><textarea name="allergies" rows="3" placeholder="Alimentos o ingredientes" /></div>
        <div className="online-field full"><label>Hábitos alimentarios</label><textarea name="eatingHabits" rows="4" placeholder="Horarios, comidas, preferencias..." /></div>
        <div className="online-field full"><label>Nivel de actividad</label><input name="activityLevel" placeholder="Por ejemplo: caminata 3 veces por semana" /></div>
        <button className="button button-primary online-submit" type="submit">Enviar información</button>
      </form>
    </section>,
  )
}

export default OnlineFormPage
