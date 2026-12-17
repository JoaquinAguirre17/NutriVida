import { ArrowUpRight, X } from 'lucide-react'
import AppointmentForm from './AppointmentForm.jsx'
import ConsultationForm from './ConsultationForm.jsx'
import MeasurementForm from './MeasurementForm.jsx'
import PatientForm from './PatientForm.jsx'
import PlanForm from './PlanForm.jsx'

const modalConfigurations = {
  patient: { eyebrow: 'NUEVA FICHA', title: 'Agregar paciente', submit: 'Crear ficha', Form: PatientForm },
  editPatient: { eyebrow: 'FICHA DEL PACIENTE', title: 'Editar ficha', submit: 'Guardar cambios', Form: PatientForm },
  appointment: { eyebrow: 'AGENDA', title: 'Agendar turno', submit: 'Agendar turno', Form: AppointmentForm },
  consultation: { eyebrow: 'SEGUIMIENTO', title: 'Registrar consulta', submit: 'Guardar consulta', Form: ConsultationForm },
  editConsultation: { eyebrow: 'SEGUIMIENTO', title: 'Editar consulta', submit: 'Guardar cambios', Form: ConsultationForm },
  plan: { eyebrow: 'TRATAMIENTO', title: 'Crear plan alimentario', submit: 'Crear plan', Form: PlanForm },
  measurement: { eyebrow: 'ANTROPOMETRÍA', title: 'Registrar medición', submit: 'Guardar medición', Form: MeasurementForm },
}

function RecordModal({ type, patients, consultations, patientId, recordId, onClose, onSubmit, saving }) {
  const { eyebrow, title, submit, Form } = modalConfigurations[type]
  const patient = type === 'editPatient' ? patients.find((item) => item._id === patientId) : undefined
  const consultation = type === 'editConsultation' ? consultations.find((item) => item._id === recordId) : undefined
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">{eyebrow}</span><h2 id="modal-title">{title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-grid"><Form patients={patients} patientId={patientId} patient={patient} consultation={consultation} /></div>
          <div className="modal-footer">
            <button type="button" className="button button-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Guardando...' : submit}<ArrowUpRight size={15} /></button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default RecordModal
