import PatientSelect from './PatientSelect.jsx'
import { dateInputValue } from '../../utils/formatDate.js'

function MeasurementForm({ patients, patientId }) {
  return (
    <>
      <PatientSelect patients={patients} selectedPatientId={patientId} />
      <label>Fecha de medición *<input name="date" type="date" required defaultValue={dateInputValue} /></label>
      <label>Peso (kg)<input name="weightKg" type="number" min="0" step="0.1" /></label>
      <label>Altura (cm)<input name="heightCm" type="number" min="0" step="0.1" /></label>
      <label>Cintura (cm)<input name="waistCm" type="number" min="0" step="0.1" /></label>
      <label>Cadera (cm)<input name="hipCm" type="number" min="0" step="0.1" /></label>
      <label>Cuello (cm)<input name="neckCm" type="number" min="0" step="0.1" /></label>
      <label>Brazo (cm)<input name="armCm" type="number" min="0" step="0.1" /></label>
      <label>Muslo (cm)<input name="thighCm" type="number" min="0" step="0.1" /></label>
      <label>Pantorrilla (cm)<input name="calfCm" type="number" min="0" step="0.1" /></label>
      <label>Grasa corporal (%)<input name="bodyFatPercent" type="number" min="0" max="100" step="0.1" /></label>
      <label>Grasa visceral (nivel)<input name="visceralFatLevel" type="number" min="0" step="0.1" /></label>
      <label>Masa muscular (kg)<input name="muscleMassKg" type="number" min="0" step="0.1" /></label>
    </>
  )
}

export default MeasurementForm
