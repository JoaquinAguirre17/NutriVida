import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import AppointmentRow from '../components/appointments/AppointmentRow.jsx'
import EmptyModule from '../components/common/EmptyModule.jsx'
import { usePractice } from '../context/usePractice.js'
import { currentDate } from '../utils/formatDate.js'

const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function AppointmentsPage() {
  const {
    appointments,
    loading,
    appointmentActionId,
    updateAppointmentStatus,
    deleteAppointment,
  } = usePractice()
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(currentDate)
  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7
  const calendarDays = useMemo(() => Array.from(
    { length: cellCount },
    (_, index) => new Date(year, month, index - firstDayOffset + 1),
  ), [cellCount, firstDayOffset, month, year])
  const appointmentsByDate = useMemo(() => appointments.reduce((groups, appointment) => {
    const key = dateKey(new Date(appointment.date))
    groups[key] = [...(groups[key] || []), appointment]
    return groups
  }, {}), [appointments])
  const selectedAppointments = [...(appointmentsByDate[dateKey(selectedDate)] || [])]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
  const monthAppointmentCount = appointments.filter((appointment) => {
    const date = new Date(appointment.date)
    return date.getFullYear() === year && date.getMonth() === month
  }).length
  const monthLabel = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(visibleMonth)
  const selectedDateLabel = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(selectedDate)

  function moveMonth(amount) {
    const nextMonth = new Date(year, month + amount, 1)
    setVisibleMonth(nextMonth)
    setSelectedDate(nextMonth)
  }

  function goToToday() {
    setVisibleMonth(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))
    setSelectedDate(currentDate)
  }

  function selectDay(day) {
    setSelectedDate(day)
    if (day.getMonth() !== month || day.getFullYear() !== year) {
      setVisibleMonth(new Date(day.getFullYear(), day.getMonth(), 1))
    }
  }

  return (
    <div className="calendar-workspace">
      <section className="panel calendar-panel">
        <div className="calendar-toolbar">
          <div className="calendar-month-controls">
            <button className="calendar-arrow" aria-label="Mes anterior" onClick={() => moveMonth(-1)}><ChevronLeft size={18} /></button>
            <h2>{monthLabel}</h2>
            <button className="calendar-arrow" aria-label="Mes siguiente" onClick={() => moveMonth(1)}><ChevronRight size={18} /></button>
            <button className="button button-outline calendar-today" onClick={goToToday}>Hoy</button>
          </div>
          <span className="calendar-month-count">{monthAppointmentCount} {monthAppointmentCount === 1 ? 'turno' : 'turnos'} este mes</span>
        </div>

        <div className="calendar-weekdays" aria-hidden="true">
          {weekDays.map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="calendar-grid" aria-label={`Calendario de ${monthLabel}`}>
          {calendarDays.map((day) => {
            const dayAppointments = appointmentsByDate[dateKey(day)] || []
            const inMonth = day.getMonth() === month
            const isSelected = dateKey(day) === dateKey(selectedDate)
            const isToday = dateKey(day) === dateKey(currentDate)
            const label = `${new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' }).format(day)}, ${dayAppointments.length} ${dayAppointments.length === 1 ? 'turno' : 'turnos'}`
            return (
              <button
                type="button"
                key={dateKey(day)}
                className={`calendar-day ${inMonth ? '' : 'outside-month'} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                aria-label={label}
                aria-pressed={isSelected}
                onClick={() => selectDay(day)}
              >
                <span className="calendar-day-number">{day.getDate()}</span>
                <span className="calendar-day-events">
                  {dayAppointments.slice(0, 2).map((appointment) => (
                    <span className={`calendar-event status-${statusClass(appointment.status)}`} key={appointment._id}>
                      {formatTime(appointment.date)} {appointment.patientName || 'Paciente'}
                    </span>
                  ))}
                  {dayAppointments.length > 2 && <span className="calendar-more">+{dayAppointments.length - 2} más</span>}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="panel day-schedule">
        <div className="panel-heading">
          <div><h3>Turnos del día</h3><p className="selected-day-label">{selectedDateLabel}</p></div>
          <span className="heading-count">{selectedAppointments.length}</span>
        </div>
        {loading ? <div className="empty-state">Cargando agenda...</div> : selectedAppointments.length ? (
          <div className="appointment-list appointment-list-full">
            {selectedAppointments.map((appointment) => (
              <AppointmentRow
                key={appointment._id}
                appointment={appointment}
                busy={appointmentActionId === appointment._id}
                onStatusChange={updateAppointmentStatus}
                onDelete={deleteAppointment}
              />
            ))}
          </div>
        ) : <EmptyModule text="Seleccioná otro día o agendá un turno para empezar a organizar tu calendario." />}
      </section>
    </div>
  )
}

function formatTime(date) {
  return new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}

function statusClass(status) {
  return {
    Pendiente: 'pending',
    Confirmado: 'confirmed',
    Cancelado: 'cancelled',
    Realizado: 'done',
  }[status] || 'pending'
}

export default AppointmentsPage
