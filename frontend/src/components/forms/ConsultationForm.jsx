import PatientSelect from './PatientSelect.jsx'

function toDateTimeLocal(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function ConsultationForm({ patients, patientId, consultation }) {
  return (
    <>
      <PatientSelect patients={patients} selectedPatientId={patientId} />
      <label>Fecha de consulta *<input name="date" type="datetime-local" required defaultValue={toDateTimeLocal(consultation?.date)} /></label>
      <label>Adherencia al plan (%)<input name="planAdherencePercent" type="number" min="0" max="100" placeholder="0 a 100" defaultValue={consultation?.planAdherencePercent ?? ''} /></label>
      <label className="full-field">Observaciones<textarea name="notes" rows="2" placeholder="Resumen de la consulta" defaultValue={consultation?.notes || ''} /></label>
      <label className="full-field">Dificultades<textarea name="challenges" rows="2" placeholder="Dificultades encontradas" defaultValue={consultation?.challenges || ''} /></label>
      <label className="full-field">Cambios realizados<textarea name="changes" rows="2" placeholder="Ajustes acordados" defaultValue={consultation?.changes || ''} /></label>
      <label className="full-field">Próximos objetivos<textarea name="nextGoals" rows="2" placeholder="Objetivos para el siguiente período" defaultValue={consultation?.nextGoals || ''} /></label>
      <label className="full-field">Próximo turno<input name="nextAppointment" type="date" defaultValue={consultation?.nextAppointment ? String(consultation.nextAppointment).slice(0, 10) : ''} /></label>
    </>
  )
}

export default ConsultationForm
