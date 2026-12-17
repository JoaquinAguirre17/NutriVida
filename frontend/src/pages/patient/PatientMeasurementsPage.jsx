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

  const exportCsv = () => {
    const headers = ['Fecha', 'Peso (kg)', 'Altura (cm)', 'IMC', 'Cintura (cm)', 'Cadera (cm)', 'Grasa (%)', 'Grasa visceral', 'Músculo (kg)']
    const rows = measurements.map((measurement) => [
      measurement.recordedAt ? formatDate(new Date(measurement.recordedAt), true) : '',
      measurement.weightKg ?? '', measurement.heightCm ?? '', measurement.bmi ?? '',
      measurement.waistCm ?? '', measurement.hipCm ?? '', measurement.bodyFatPercent ?? '',
      measurement.visceralFatLevel ?? '', measurement.muscleMassKg ?? '',
    ])
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `antropometria-${patient.lastName || 'paciente'}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const openEmailDraft = () => {
    const subject = encodeURIComponent(`Resultados antropométricos - ${patient.firstName} ${patient.lastName}`)
    const body = encodeURIComponent(`Hola ${patient.firstName},\n\nAdjunto o comparto tus resultados antropométricos registrados. Podés exportar el CSV desde NutriVida y adjuntarlo a este correo.\n\nSaludos,\n`)
    window.location.href = `mailto:${encodeURIComponent(patient.email || '')}?subject=${subject}&body=${body}`
  }

  return (
    <section className="panel patient-section-panel">
      <div className="panel-heading"><div><h3>Antropometría</h3><p>Mediciones registradas para {patient.firstName}.</p></div><div className="patient-section-actions"><button className="button button-outline" type="button" onClick={exportCsv} disabled={!measurements.length}>Exportar CSV</button><button className="button button-outline" type="button" onClick={() => window.print()} disabled={!measurements.length}>Imprimir/PDF</button><button className="button button-outline" type="button" onClick={openEmailDraft} disabled={!patient.email || !measurements.length}>Abrir borrador de correo</button><button className="button button-primary" onClick={() => openModal('measurement', patient._id)}><Plus size={16} /> Nueva medición</button></div></div>
      {!measurements.length ? <EmptyModule text="Las mediciones que registres para este paciente aparecerán acá." /> : <>
      <div className="table-scroll"><table className="data-table">
        <thead><tr><th>FECHA</th><th>PESO</th><th>ALTURA</th><th>IMC</th><th>CINTURA</th><th>CADERA</th><th>GRASA</th><th>GRASA VISCERAL</th><th>MÚSCULO</th></tr></thead>
        <tbody>{measurements.map((measurement, index) => (
          <tr key={`${measurement.recordedAt || 'measurement'}-${index}`}>
            <td>{measurement.recordedAt ? formatDate(new Date(measurement.recordedAt), true) : '—'}</td>
            <td>{measurement.weightKg != null ? `${measurement.weightKg} kg` : '—'}</td>
            <td>{measurement.heightCm != null ? `${measurement.heightCm} cm` : '—'}</td>
            <td>{measurement.bmi ?? '—'}</td>
            <td>{measurement.waistCm != null ? `${measurement.waistCm} cm` : '—'}</td>
            <td>{measurement.hipCm != null ? `${measurement.hipCm} cm` : '—'}</td>
            <td>{measurement.bodyFatPercent != null ? `${measurement.bodyFatPercent}%` : '—'}</td>
            <td>{measurement.visceralFatLevel != null ? measurement.visceralFatLevel : '—'}</td>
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
