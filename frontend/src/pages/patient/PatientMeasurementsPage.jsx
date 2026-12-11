import { Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import EmptyModule from '../../components/common/EmptyModule.jsx'
import { usePractice } from '../../context/usePractice.js'
import { formatDate } from '../../utils/formatDate.js'

function PatientMeasurementsPage() {
  const { patient } = useOutletContext()
  const { openModal } = usePractice()
  const measurements = [...(patient.measurements || [])]
    .sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))

  return (
    <section className="panel patient-section-panel">
      <div className="panel-heading"><div><h3>Antropometría</h3><p>Mediciones registradas para {patient.firstName}.</p></div><button className="button button-primary" onClick={() => openModal('measurement', patient._id)}><Plus size={16} /> Nueva medición</button></div>
      {!measurements.length ? <EmptyModule text="Las mediciones que registres para este paciente aparecerán acá." /> : <>
      <div className="table-scroll"><table className="data-table">
        <thead><tr><th>FECHA</th><th>PESO</th><th>ALTURA</th><th>IMC</th><th>CINTURA</th><th>CADERA</th><th>GRASA</th><th>MÚSCULO</th></tr></thead>
        <tbody>{measurements.map((measurement, index) => (
          <tr key={`${measurement.recordedAt || 'measurement'}-${index}`}>
            <td>{measurement.recordedAt ? formatDate(new Date(measurement.recordedAt), true) : '—'}</td>
            <td>{measurement.weightKg != null ? `${measurement.weightKg} kg` : '—'}</td>
            <td>{measurement.heightCm != null ? `${measurement.heightCm} cm` : '—'}</td>
            <td>{measurement.bmi ?? '—'}</td>
            <td>{measurement.waistCm != null ? `${measurement.waistCm} cm` : '—'}</td>
            <td>{measurement.hipCm != null ? `${measurement.hipCm} cm` : '—'}</td>
            <td>{measurement.bodyFatPercent != null ? `${measurement.bodyFatPercent}%` : '—'}</td>
            <td>{measurement.muscleMassKg != null ? `${measurement.muscleMassKg} kg` : '—'}</td>
          </tr>
        ))}</tbody>
      </table></div>
      <p className="clinical-disclaimer">El IMC y las mediciones son indicadores complementarios, no diagnósticos.</p>
      </>}
    </section>
  )
}

export default PatientMeasurementsPage
