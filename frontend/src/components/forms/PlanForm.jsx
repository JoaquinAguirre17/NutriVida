import PatientSelect from './PatientSelect.jsx'

function PlanForm({ patients, patientId }) {
  return (
    <>
      <PatientSelect patients={patients} selectedPatientId={patientId} />
      <label className="full-field">Nombre del plan *<input name="name" required placeholder="Ej. Plan de hábitos saludables" /></label>
      <label>Inicio<input name="startDate" type="date" /></label>
      <label>Fin<input name="endDate" type="date" /></label>
      <label>Calorías diarias<input name="dailyCalories" type="number" min="0" placeholder="kcal" /></label>
      <label>Proteínas<input name="proteinGrams" type="number" min="0" placeholder="g / día" /></label>
      <label>Carbohidratos<input name="carbohydrateGrams" type="number" min="0" placeholder="g / día" /></label>
      <label>Grasas<input name="fatGrams" type="number" min="0" placeholder="g / día" /></label>
      <label>Fibra<input name="fiberGrams" type="number" min="0" placeholder="g / día" /></label>
      <label>Agua<input name="waterLiters" type="number" min="0" step="0.1" placeholder="litros / día" /></label>
      <label>Estado<select name="status" defaultValue="Borrador"><option>Borrador</option><option>Activo</option><option>Finalizado</option></select></label>
      <label>Primera comida (opcional)<input name="mealName" placeholder="Ej. Desayuno" /></label>
      <label>Horario<input name="mealTime" type="time" /></label>
      <label>Alimento principal<input name="foodName" placeholder="Ej. Yogur natural" /></label>
      <label>Cantidad (g)<input name="foodQuantity" type="number" min="0" /></label>
      <label className="full-field">Notas del plan<textarea name="notes" rows="2" placeholder="Indicaciones o alternativas" /></label>
    </>
  )
}

export default PlanForm
