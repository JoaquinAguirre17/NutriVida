import { useOutletContext } from 'react-router-dom'
import ClinicalField from '../../components/records/ClinicalField.jsx'

function PatientHistoryPage() {
  const { patient } = useOutletContext()

  return (
    <section className="panel patient-section-panel">
      <div className="panel-heading"><div><h3>Historia clínica</h3><p>Datos personales, antecedentes y hábitos del paciente.</p></div></div>
      <div className="patient-clinical-grid">
        <ClinicalField label="Fecha de nacimiento" value={patient.birthDate ? new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(patient.birthDate)) : ''} />
        <ClinicalField label="Sexo" value={patient.sex} />
        <ClinicalField label="Correo electrónico" value={patient.email} />
        <ClinicalField label="Dirección" value={patient.address} />
        <ClinicalField label="Ocupación" value={patient.occupation} />
        <ClinicalField label="Motivo de consulta" value={patient.consultationReason} />
        <ClinicalField label="Objetivo principal" value={patient.mainGoal} />
        <ClinicalField label="Antecedentes médicos y enfermedades" value={[patient.medicalHistory, patient.conditions].filter(Boolean).join(' · ')} />
        <ClinicalField label="Medicación actual" value={patient.medication} />
        <ClinicalField label="Alergias e intolerancias" value={patient.allergies} />
        <ClinicalField label="Antecedentes familiares" value={patient.familyHistory} />
        <ClinicalField label="Cirugías" value={patient.surgeries} />
        <ClinicalField label="Hábitos alimentarios" value={patient.eatingHabits} />
        <ClinicalField label="Actividad física" value={patient.activityLevel} />
        <ClinicalField label="Sueño" value={patient.sleepQuality} />
        <ClinicalField label="Estrés" value={patient.stressLevel} />
      </div>
    </section>
  )
}

export default PatientHistoryPage
