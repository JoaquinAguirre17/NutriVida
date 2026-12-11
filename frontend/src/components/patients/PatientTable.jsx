import { ChevronRight, Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate } from '../../utils/formatDate.js'
import { usePractice } from '../../context/usePractice.js'

function PatientTable({ patients }) {
  const { openModal } = usePractice()
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>PACIENTE</th><th>DNI</th><th>CONTACTO</th><th>OBJETIVO</th><th>ALTA</th><th /></tr></thead>
        <tbody>
          {patients.map((patient, index) => (
            <tr key={patient._id || patient.id || index}>
              <td><span className="patient-cell"><span className={`patient-avatar avatar-color-${index % 4}`}>{`${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}`}</span><span><Link className="patient-name-link" to={`/patients/${patient._id}`}><strong>{patient.firstName} {patient.lastName}</strong></Link><small>{patient.email || 'Sin correo registrado'}</small></span></span></td>
              <td>{patient.dni || '—'}</td>
              <td>{patient.phone || '—'}</td>
              <td><span className="objective-tag">{patient.mainGoal || 'Por definir'}</span></td>
              <td>{patient.createdAt ? formatDate(new Date(patient.createdAt)) : '—'}</td>
              <td><div className="patient-row-actions"><button type="button" className="row-more row-edit" onClick={() => openModal('editPatient', patient._id)} aria-label={`Editar ficha de ${patient.firstName} ${patient.lastName}`} title="Editar ficha"><Pencil size={14} /></button><Link className="row-more" to={`/patients/${patient._id}`} aria-label={`Ver paciente ${patient.firstName} ${patient.lastName}`}><ChevronRight size={16} /></Link></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default PatientTable
