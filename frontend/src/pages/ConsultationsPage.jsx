import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyModule from '../components/common/EmptyModule.jsx'
import { usePractice } from '../context/usePractice.js'
import { formatDate } from '../utils/formatDate.js'

function ConsultationsPage() {
  const { consultations, loading, openModal } = usePractice()
  const sortedConsultations = [...consultations].sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <section className="panel listing-panel">
      <div className="panel-heading">
        <div><h3>Historial de consultas <span className="heading-count">{consultations.length}</span></h3><p>Seguimiento y observaciones de tus pacientes.</p></div>
        <button className="button button-primary" onClick={() => openModal('consultation')}><Plus size={17} /> Nueva consulta</button>
      </div>
      {loading ? <div className="empty-state">Cargando consultas...</div> : sortedConsultations.length ? (
        <div className="module-record-list">
          {sortedConsultations.map((consultation) => {
            const patientId = consultation.patient?._id || consultation.patient
            const patientName = consultation.patient
              ? `${consultation.patient.firstName || ''} ${consultation.patient.lastName || ''}`.trim()
              : 'Paciente'
            return (
              <article className="module-record" key={consultation._id}>
                <div>
                  <strong>{patientId ? <Link className="patient-name-link" to={`/patients/${patientId}`}>{patientName}</Link> : patientName}</strong>
                  <small>{consultation.date ? formatDate(new Date(consultation.date)) : 'Fecha no indicada'}{consultation.planAdherencePercent != null ? ` · Adherencia ${consultation.planAdherencePercent}%` : ''}</small>
                </div>
                <p>{consultation.notes || consultation.challenges || 'Sin observaciones registradas.'}</p>
                {consultation.nextGoals && <span className="objective-tag">Próximo objetivo: {consultation.nextGoals}</span>}
              </article>
            )
          })}
        </div>
      ) : <EmptyModule text="Las consultas que registres van a aparecer acá." />}
    </section>
  )
}

export default ConsultationsPage
