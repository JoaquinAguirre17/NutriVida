import PatientSelect from './PatientSelect.jsx'

function AppointmentForm({ patients, patientId }) {
  return (
    <>
      <PatientSelect patients={patients} selectedPatientId={patientId} />
      <label>Fecha y hora *<input name="date" type="datetime-local" required /></label>
      <label>Tipo de consulta<select name="type" defaultValue="Consulta inicial"><option>Consulta inicial</option><option>Seguimiento</option><option>Control antropométrico</option><option>Virtual</option></select></label>
      <label className="full-field">Notas<input name="notes" placeholder="Información opcional para el turno" /></label>
    </>
  )
}

export default AppointmentForm
