import { useState } from 'react'
import { Bell, ChevronRight, Menu, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePractice } from '../../context/usePractice.js'
import { currentDate } from '../../utils/formatDate.js'
import { pageDetails } from '../../data/navigation.js'

function TopBar({ onMenuClick }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { pathname } = useLocation()
  const patientId = pathname.startsWith('/patients/') ? pathname.split('/')[2] : ''
  const navigate = useNavigate()
  const { search, setSearch, patients, appointments } = usePractice()
  const patient = patients.find((item) => item._id === patientId)
  const [routeTitle] = pageDetails[pathname] || ['Paciente']
  const title = patient ? `${patient.firstName} ${patient.lastName}` : routeTitle
  const pendingAppointments = [...appointments]
    .filter((appointment) => !['Cancelado', 'Realizado'].includes(appointment.status))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
  const notifications = pendingAppointments.slice(0, 5)

  function openAppointments() {
    setNotificationsOpen(false)
    navigate('/appointments')
  }

  function handleSearch(event) {
    const value = event.target.value
    setSearch(value)
    if (value) navigate('/patients')
  }

  return (
    <header className="topbar">
      <button className="mobile-menu" aria-label="Abrir menú" onClick={onMenuClick}><Menu size={21} /></button>
      <div className="breadcrumb"><span>Consultorio</span><ChevronRight size={14} />{patient && <><span>Pacientes</span><ChevronRight size={14} /></>}<strong>{title}</strong></div>
      <div className="top-actions">
        <label className="global-search"><Search size={17} /><input placeholder="Buscar paciente..." value={search} onChange={handleSearch} /><kbd>⌘ K</kbd></label>
        <div className="notification-wrap">
          <button
            className="icon-button notification-button"
            aria-label="Notificaciones"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <Bell size={19} />
            {notifications.length > 0 && <i />}
          </button>
          {notificationsOpen && (
            <section className="notification-menu" aria-label="Próximos turnos">
              <div className="notification-heading">
                <div><span className="eyebrow">AGENDA</span><strong>Turnos pendientes</strong></div>
                {notifications.length > 0 && <span className="heading-count">{notifications.length}</span>}
              </div>
              {notifications.length ? (
                <div className="notification-list">
                  {notifications.map((appointment) => (
                    <button type="button" className="notification-item" key={appointment._id} onClick={openAppointments}>
                      <span className="notification-avatar">{(appointment.patientName || 'P').slice(0, 1)}</span>
                      <span>
                        <strong>{appointment.patientName || 'Paciente'}</strong>
                        <small>{formatAppointmentDate(appointment.date)} · {appointment.status || 'Pendiente'}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="notification-empty">No tenés turnos pendientes.</p>
              )}
              <button type="button" className="notification-view-all" onClick={openAppointments}>Ver toda la agenda <ChevronRight size={14} /></button>
            </section>
          )}
        </div>
        <span className="top-divider" />
        <span className="today-date">{new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).format(currentDate)}</span>
      </div>
    </header>
  )
}

function formatAppointmentDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Fecha por confirmar'
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default TopBar
