import { Activity, Apple, ArrowLeft, ClipboardCheck, ClipboardList, FileHeart, LineChart, Pencil } from 'lucide-react'
import { NavLink, Outlet, Link, useParams } from 'react-router-dom'
import { usePractice } from '../../context/usePractice.js'

const sections = [
  { path: 'history', label: 'Historia clínica', icon: FileHeart },
  { path: 'consultations', label: 'Consultas', icon: ClipboardList },
  { path: 'online', label: 'Formularios online', icon: ClipboardCheck },
  { path: 'plans', label: 'Planes alimentarios', icon: Apple },
  { path: 'anthropometry', label: 'Antropometría', icon: Activity },
  { path: 'progress', label: 'Gráficos de evolución', icon: LineChart },
]

function PatientProfileLayout() {
  const { patientId } = useParams()
  const { patients, loading, openModal } = usePractice()
  const patient = patients.find((item) => item._id === patientId)

  if (loading) return <section className="panel empty-state">Cargando ficha del paciente...</section>
  if (!patient) {
    return (
      <section className="panel patient-not-found">
        <h2>No encontramos este paciente</h2>
        <p>La ficha puede haber sido eliminada o el enlace no es válido.</p>
        <Link className="button button-outline" to="/patients"><ArrowLeft size={16} /> Volver a pacientes</Link>
      </section>
    )
  }

  return (
    <div className="patient-profile">
      <Link className="patient-back-link" to="/patients"><ArrowLeft size={15} /> Todos los pacientes</Link>
      <section className="panel patient-summary">
        <span className="patient-avatar avatar-color-0">{patient.firstName?.[0]}{patient.lastName?.[0]}</span>
        <div className="patient-summary-copy">
          <h2>{patient.firstName} {patient.lastName}</h2>
          <p>{patient.dni ? `DNI ${patient.dni}` : 'DNI no registrado'} <span>·</span> {patient.phone || 'Teléfono no registrado'}</p>
        </div>
        <span className="objective-tag">{patient.mainGoal || 'Objetivo por definir'}</span>
        <button type="button" className="button button-outline patient-edit-button" onClick={() => openModal('editPatient', patient._id)}><Pencil size={15} /> Editar ficha</button>
      </section>
      <nav className="patient-section-nav" aria-label="Secciones de la ficha del paciente">
        {sections.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `patient-section-link ${isActive ? 'active' : ''}`}>
            <Icon size={16} />{label}
          </NavLink>
        ))}
      </nav>
      <Outlet context={{ patient }} />
    </div>
  )
}

export default PatientProfileLayout
