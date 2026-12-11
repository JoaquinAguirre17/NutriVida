function toDateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function PatientForm({ patient }) {
  return (
    <>
      <label>Nombre *<input name="firstName" required autoFocus placeholder="Ej. Camila" defaultValue={patient?.firstName || ''} /></label>
      <label>Apellido *<input name="lastName" required placeholder="Ej. Fernández" defaultValue={patient?.lastName || ''} /></label>
      <label>DNI<input name="dni" inputMode="numeric" placeholder="Número de documento" defaultValue={patient?.dni || ''} /></label>
      <label>Teléfono<input name="phone" type="tel" placeholder="+54 9 ..." defaultValue={patient?.phone || ''} /></label>
      <label>Fecha de nacimiento<input name="birthDate" type="date" defaultValue={toDateInput(patient?.birthDate)} /></label>
      <label>Sexo<select name="sex" defaultValue={patient?.sex || ''}><option value="">Sin especificar</option><option>Femenino</option><option>Masculino</option><option>Otro</option><option>Prefiere no decirlo</option></select></label>
      <label>Correo electrónico<input name="email" type="email" placeholder="nombre@correo.com" defaultValue={patient?.email || ''} /></label>
      <label>Fecha de primera visita<input name="firstVisitDate" type="date" defaultValue={toDateInput(patient?.firstVisitDate)} /></label>
      <label className="full-field">Dirección<input name="address" placeholder="Dirección del paciente" defaultValue={patient?.address || ''} /></label>
      <label>Ocupación<input name="occupation" placeholder="Ocupación" defaultValue={patient?.occupation || ''} /></label>
      <label>Objetivo principal<select name="mainGoal" defaultValue={patient?.mainGoal || ''}><option value="">Seleccionar objetivo</option><option>Mejorar hábitos</option><option>Control de peso</option><option>Rendimiento deportivo</option><option>Salud digestiva</option><option>Otro</option></select></label>
      <label className="full-field">Motivo de consulta<input name="consultationReason" placeholder="¿Qué lo trae a consulta?" defaultValue={patient?.consultationReason || ''} /></label>
      <label className="full-field">Antecedentes médicos<textarea name="medicalHistory" rows="2" placeholder="Antecedentes y enfermedades existentes" defaultValue={patient?.medicalHistory || ''} /></label>
      <label className="full-field">Condiciones o diagnósticos<textarea name="conditions" rows="2" placeholder="Condiciones relevantes" defaultValue={patient?.conditions || ''} /></label>
      <label className="full-field">Medicación actual<textarea name="medication" rows="2" placeholder="Medicamentos actuales" defaultValue={patient?.medication || ''} /></label>
      <label className="full-field">Alergias e intolerancias<textarea name="allergies" rows="2" placeholder="Alergias o intolerancias" defaultValue={patient?.allergies || ''} /></label>
      <label className="full-field">Antecedentes familiares<textarea name="familyHistory" rows="2" placeholder="Antecedentes familiares" defaultValue={patient?.familyHistory || ''} /></label>
      <label className="full-field">Cirugías<textarea name="surgeries" rows="2" placeholder="Cirugías previas" defaultValue={patient?.surgeries || ''} /></label>
      <label className="full-field">Hábitos alimentarios<textarea name="eatingHabits" rows="2" placeholder="Hábitos y preferencias alimentarias" defaultValue={patient?.eatingHabits || ''} /></label>
      <label>Actividad física<input name="activityLevel" placeholder="Ej. 3 veces por semana" defaultValue={patient?.activityLevel || ''} /></label>
      <label>Sueño<input name="sleepQuality" placeholder="Ej. 7 horas, buena calidad" defaultValue={patient?.sleepQuality || ''} /></label>
      <label>Estrés<input name="stressLevel" placeholder="Ej. Moderado" defaultValue={patient?.stressLevel || ''} /></label>
    </>
  )
}

export default PatientForm
