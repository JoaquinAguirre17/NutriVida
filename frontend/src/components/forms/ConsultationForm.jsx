import PatientSelect from './PatientSelect.jsx'

function ConsultationForm({ patients, patientId }) {
  return (
    <>
      <PatientSelect patients={patients} selectedPatientId={patientId} />
      <label>Fecha de consulta *<input name="date" type="datetime-local" required /></label>
      <label>Adherencia al plan (%)<input name="planAdherencePercent" type="number" min="0" max="100" placeholder="0 a 100" /></label>
      <label className="full-field">Observaciones<textarea name="notes" rows="2" placeholder="Resumen de la consulta" /></label>
      <label className="full-field">Dificultades<textarea name="challenges" rows="2" placeholder="Dificultades encontradas" /></label>
      <label className="full-field">Cambios realizados<textarea name="changes" rows="2" placeholder="Ajustes acordados" /></label>
      <label className="full-field">Próximos objetivos<textarea name="nextGoals" rows="2" placeholder="Objetivos para el siguiente período" /></label>
      <label className="full-field">Próximo turno<input name="nextAppointment" type="date" /></label>
    </>
  )
}

export default ConsultationForm
