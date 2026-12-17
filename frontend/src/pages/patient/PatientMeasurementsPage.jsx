import { Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import EmptyModule from '../../components/common/EmptyModule.jsx'
import { usePractice } from '../../context/usePractice.js'
import { formatDate } from '../../utils/formatDate.js'
import { apiFetch } from '../../utils/api.js'

function PatientMeasurementsPage() {
  const { patient } = useOutletContext()
  const { openModal } = usePractice()
  const measurements = [...(patient.measurements || [])]
    .sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt))

  const exportExcel = async () => {
    const response = await apiFetch(`/api/patients/${patient._id}/measurements/export.xlsx`)
    if (!response.ok) throw new Error('No se pudo generar el archivo Excel.')
    const buffer = await response.arrayBuffer()
    const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    const link = document.createElement('a')
    const safeLastName = (patient.lastName || 'paciente').replace(/[^\w-]+/g, '-')
    link.href = url
    link.download = `antropometria-${safeLastName}.xlsx`
    link.click()
    URL.revokeObjectURL(url)
  }

  const openEmailDraft = () => {
    const subject = encodeURIComponent(`Resultados antropométricos - ${patient.firstName} ${patient.lastName}`)
    const body = encodeURIComponent(`Hola ${patient.firstName},\n\nAdjunto o comparto tus resultados antropométricos registrados. Podés exportar el Excel desde NutriVida y adjuntarlo a este correo.\n\nSaludos,\n`)
    window.location.href = `mailto:${encodeURIComponent(patient.email || '')}?subject=${subject}&body=${body}`
  }

  return (
    <section className="panel patient-section-panel printable-report anthropometry-report">
      <div className="print-report-header"><h1>Antropometría</h1><p>{patient.firstName} {patient.lastName}</p></div>
      <div className="panel-heading"><div><h3>Antropometría</h3><p>Mediciones registradas para {patient.firstName}.</p></div><div className="patient-section-actions"><button className="button button-outline" type="button" onClick={exportExcel} disabled={!measurements.length}>Exportar Excel</button><button className="button button-outline" type="button" onClick={() => window.print()} disabled={!measurements.length}>Imprimir/PDF</button><button className="button button-outline" type="button" onClick={openEmailDraft} disabled={!patient.email || !measurements.length}>Abrir borrador de correo</button><button className="button button-primary" onClick={() => openModal('measurement', patient._id)}><Plus size={16} /> Nueva medición</button></div></div>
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
