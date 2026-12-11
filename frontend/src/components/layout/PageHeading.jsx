import { CalendarDays, Plus } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { usePractice } from '../../context/usePractice.js'
import { pageDetails } from '../../data/navigation.js'

function PageHeading() {
  const { pathname } = useLocation()
  const patientId = pathname.startsWith('/patients/') ? pathname.split('/')[2] : ''
  const { patients, openModal } = usePractice()
  const patient = patients.find((item) => item._id === patientId)
  const sectionName = pathname.endsWith('/plans') ? 'Planes alimentarios'
    : pathname.endsWith('/anthropometry') ? 'Antropometría'
      : pathname.endsWith('/progress') ? 'Gráficos de evolución' : 'Historia clínica'
  const [routeTitle, routeSubtitle] = pageDetails[pathname] || ['Página no encontrada', 'La dirección solicitada no existe.']
  const title = patient ? `${patient.firstName} ${patient.lastName}` : routeTitle
  const subtitle = patient ? `${sectionName} · Ficha individual del paciente.` : routeSubtitle

  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{patient ? 'FICHA DEL PACIENTE' : 'CONSULTORIO · GESTIÓN'}</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      <div className="heading-actions">
        <button className="button button-outline" onClick={() => openModal('appointment', patient?._id)}><CalendarDays size={16} /> Agendar turno</button>
        <button className="button button-primary" onClick={() => openModal('patient')}><Plus size={18} /> Nuevo paciente</button>
      </div>
    </div>
  )
}

export default PageHeading
