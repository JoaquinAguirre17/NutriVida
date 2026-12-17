import { useMemo } from 'react'
import { Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import EmptyModule from '../../components/common/EmptyModule.jsx'
import { usePractice } from '../../context/usePractice.js'
import { formatDate } from '../../utils/formatDate.js'

function PatientPlansPage() {
  const { patient } = useOutletContext()
  const { plans, openModal } = usePractice()
  const patientPlans = useMemo(() => plans.filter((plan) => (
    String(plan.patient?._id || plan.patient) === patient._id
  )).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [plans, patient._id])

  const openEmailDraft = (plan) => {
    const subject = encodeURIComponent(`Plan alimentario - ${plan.name}`)
    const body = encodeURIComponent(`Hola ${patient.firstName},\n\nTe comparto el plan «${plan.name}». Podés descargar/imprimir la ficha desde NutriVida.\n\nSaludos,\n`)
    window.location.href = `mailto:${encodeURIComponent(patient.email || '')}?subject=${subject}&body=${body}`
  }

  return (
    <section className="patient-plan-section printable-report plans-report">
      <div className="print-report-header"><h1>Planes alimentarios</h1><p>{patient.firstName} {patient.lastName}</p></div>
      <div className="patient-section-actions"><button className="button button-outline" type="button" onClick={() => window.print()} disabled={!patientPlans.length}>Imprimir/PDF</button><button className="button button-primary" onClick={() => openModal('plan', patient._id)}><Plus size={16} /> Crear plan para este paciente</button></div>
      {patientPlans.length ? <div className="patient-plan-list">
        {patientPlans.map((plan) => (
        <article className="panel patient-plan-card plan-print-card" key={plan._id}>
          <div className="panel-heading">
            <div><h3>{plan.name}</h3><p>{plan.startDate ? `Desde ${formatDate(new Date(plan.startDate), true)}` : 'Fecha de inicio no indicada'}{plan.endDate ? ` · Hasta ${formatDate(new Date(plan.endDate), true)}` : ''}</p></div>
            <div className="patient-section-actions"><span className={`appointment-status ${plan.status}`}>{plan.status}</span><button className="button button-outline" type="button" onClick={() => openEmailDraft(plan)} disabled={!patient.email}>Abrir borrador de correo</button></div>
          </div>
          <div className="plan-nutrition-grid">
            <PlanValue label="Energía" value={plan.dailyCalories} unit="kcal" />
            <PlanValue label="Proteínas" value={plan.proteinGrams} unit="g" />
            <PlanValue label="Carbohidratos" value={plan.carbohydrateGrams} unit="g" />
            <PlanValue label="Grasas" value={plan.fatGrams} unit="g" />
            <PlanValue label="Fibra" value={plan.fiberGrams} unit="g" />
            <PlanValue label="Agua" value={plan.waterLiters} unit="L" />
          </div>
          {plan.meals?.length > 0 && <div className="plan-meals"><h4>Comidas</h4>{plan.meals.map((meal, index) => <div className="plan-meal" key={`${meal.name}-${index}`}><strong>{meal.name}</strong>{meal.time && <span>{meal.time}</span>}<p>{meal.foods?.map((food) => `${food.name}${food.quantity ? ` · ${food.quantity} ${food.unit || 'g'}` : ''}`).join(', ') || 'Alimentos por definir'}</p>{meal.alternatives && <small>Alternativas: {meal.alternatives}</small>}</div>)}</div>}
          {plan.notes && <p className="plan-notes">{plan.notes}</p>}
        </article>
        ))}
      </div> : <div className="panel patient-section-panel"><EmptyModule text="Todavía no hay planes alimentarios para este paciente." /></div>}
    </section>
  )
}

function PlanValue({ label, value, unit }) {
  return <div><small>{label}</small><strong>{value != null ? `${value} ${unit}` : '—'}</strong></div>
}

export default PatientPlansPage
