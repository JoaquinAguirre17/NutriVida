import { Pencil, Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import EmptyModule from '../../components/common/EmptyModule.jsx'
import { usePractice } from '../../context/usePractice.js'
import { formatDate } from '../../utils/formatDate.js'

function PatientConsultationsPage() {
  const { patient } = useOutletContext()
  const { consultations, openModal } = usePractice()
  const patientConsultations = consultations
    .filter((consultation) => String(consultation.patient?._id || consultation.patient) === patient._id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <section className="panel patient-section-panel">
      <div className="panel-heading">
        <div><h3>Consultas</h3><p>Comentarios y seguimiento de {patient.firstName}.</p></div>
        <button className="button button-primary" type="button" onClick={() => openModal('consultation', patient._id)}><Plus size={16} /> Nueva consulta</button>
      </div>
      {!patientConsultations.length ? <EmptyModule text="Todavía no hay consultas registradas para este paciente." /> : (
        <div className="module-record-list">
          {patientConsultations.map((consultation) => (
            <article className="module-record" key={consultation._id}>
              <div>
                <strong>{consultation.date ? formatDate(new Date(consultation.date)) : 'Fecha no indicada'}</strong>
                <button className="button button-outline" type="button" onClick={() => openModal('editConsultation', patient._id, consultation._id)}><Pencil size={14} /> Editar</button>
              </div>
              {consultation.planAdherencePercent != null && <small>Adherencia al plan: {consultation.planAdherencePercent}%</small>}
              <p><strong>Observaciones:</strong> {consultation.notes || consultation.challenges || 'Sin observaciones.'}</p>
              {consultation.changes && <p><strong>Cambios:</strong> {consultation.changes}</p>}
              {consultation.nextGoals && <span className="objective-tag">Próximo objetivo: {consultation.nextGoals}</span>}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default PatientConsultationsPage
