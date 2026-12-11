import { Clock3, Trash2 } from 'lucide-react'

function AppointmentRow({ appointment, busy = false, onStatusChange, onDelete }) {
  const time = appointment.date
    ? new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(new Date(appointment.date))
    : '--:--'

  function handleDelete() {
    const patientName = appointment.patientName || 'este paciente'
    if (window.confirm(`¿Querés eliminar el turno de ${patientName}? Esta acción no se puede deshacer.`)) {
      onDelete(appointment._id)
    }
  }

  return (
    <div className="appointment-row">
      <span className="time-pill"><Clock3 size={13} />{time}</span>
      <span className="appointment-avatar">{(appointment.patientName || 'P').slice(0, 1)}</span>
      <span className="appointment-info"><strong>{appointment.patientName || 'Paciente'}</strong><small>{appointment.type || 'Consulta nutricional'}</small></span>
      <select
        className={`appointment-status-select status-${statusClass(appointment.status)}`}
        aria-label={`Estado del turno de ${appointment.patientName || 'paciente'}`}
        value={appointment.status || 'Pendiente'}
        disabled={busy}
        onChange={(event) => onStatusChange(appointment._id, event.target.value)}
      >
        <option>Pendiente</option>
        <option>Confirmado</option>
        <option>Realizado</option>
        <option>Cancelado</option>
      </select>
      <button
        className="delete-appointment"
        aria-label={`Eliminar turno de ${appointment.patientName || 'paciente'}`}
        title="Eliminar turno"
        disabled={busy}
        onClick={handleDelete}
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

function statusClass(status) {
  return {
    Pendiente: 'pending',
    Confirmado: 'confirmed',
    Cancelado: 'cancelled',
    Realizado: 'done',
  }[status] || 'pending'
}

export default AppointmentRow
