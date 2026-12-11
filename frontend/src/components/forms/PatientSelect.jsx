function PatientSelect({ patients, selectedPatientId = '' }) {
  return (
    <label className="full-field">Paciente *
      <select name="patientId" required defaultValue={selectedPatientId}>
        <option value="" disabled>Seleccionar paciente</option>
        {patients.map((patient) => <option value={patient._id} key={patient._id}>{patient.firstName} {patient.lastName}</option>)}
      </select>
    </label>
  )
}

export default PatientSelect
