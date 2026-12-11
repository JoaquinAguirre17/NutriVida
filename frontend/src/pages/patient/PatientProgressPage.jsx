import { Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { usePractice } from '../../context/usePractice.js'
import { formatDate } from '../../utils/formatDate.js'

const chartDefinitions = [
  { key: 'weightKg', title: 'Evolución del peso', unit: 'kg', color: '#548b67' },
  { key: 'bmi', title: 'Evolución del IMC', unit: '', color: '#8a79a9' },
  { key: 'waistCm', title: 'Perímetro de cintura', unit: 'cm', color: '#cb8d68' },
  { key: 'bodyFatPercent', title: 'Grasa corporal', unit: '%', color: '#6f9ca0' },
]

function PatientProgressPage() {
  const { patient } = useOutletContext()
  const { openModal } = usePractice()
  const measurements = [...(patient.measurements || [])]
    .filter((measurement) => measurement.recordedAt)
    .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))

  return (
    <section className="patient-progress">
      <div className="progress-intro"><div><h3>Gráficos de evolución</h3><p>Visualización basada en las mediciones registradas para este paciente.</p></div><button className="button button-primary" onClick={() => openModal('measurement', patient._id)}><Plus size={16} /> Registrar medición</button></div>
      {measurements.length ? (
        <div className="patient-chart-grid">
          {chartDefinitions.map((definition) => {
            const points = measurements
              .filter((measurement) => Number.isFinite(Number(measurement[definition.key])) && measurement[definition.key] != null)
              .map((measurement) => ({ date: measurement.recordedAt, value: Number(measurement[definition.key]) }))
            return <MeasurementChart key={definition.key} title={definition.title} unit={definition.unit} color={definition.color} points={points} />
          })}
        </div>
      ) : (
        <div className="panel empty-state"><strong>Aún no hay datos para graficar</strong><p>Cuando registres mediciones con fecha, vas a ver la evolución acá.</p></div>
      )}
      <p className="clinical-disclaimer">Los gráficos describen cambios registrados y no generan diagnósticos automáticos.</p>
    </section>
  )
}

function MeasurementChart({ title, unit, color, points }) {
  if (!points.length) {
    return <article className="panel measurement-chart"><h3>{title}</h3><div className="chart-empty">Todavía no hay registros de esta medición.</div></article>
  }

  const width = 460
  const height = 190
  const padding = { top: 16, right: 18, bottom: 34, left: 44 }
  const values = points.map((point) => point.value)
  const range = Math.max(...values) - Math.min(...values)
  const extra = range === 0 ? Math.max(Math.abs(values[0]) * 0.1, 1) : range * 0.15
  const min = Math.max(0, Math.min(...values) - extra)
  const max = Math.max(...values) + extra
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const coordinates = points.map((point, index) => ({
    ...point,
    x: padding.left + (points.length === 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth),
    y: padding.top + chartHeight - ((point.value - min) / (max - min || 1)) * chartHeight,
  }))
  const polyline = coordinates.map(({ x, y }) => `${x},${y}`).join(' ')
  const latest = points[points.length - 1]

  return (
    <article className="panel measurement-chart">
      <div className="chart-heading"><div><h3>{title}</h3><p>Último registro</p></div><strong>{latest.value} {unit}</strong></div>
      <div className="chart-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title} a través del tiempo`}>
          {[0, 1, 2, 3].map((step) => {
            const y = padding.top + (chartHeight / 3) * step
            const value = max - ((max - min) / 3) * step
            return <g key={step}><line x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke="#edf0ed" /><text x={padding.left - 8} y={y + 3} textAnchor="end" fill="#9aa29b" fontSize="9">{value.toFixed(1)}</text></g>
          })}
          {coordinates.length > 1 && <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
          {coordinates.map((point, index) => <g key={`${point.date}-${index}`}><circle cx={point.x} cy={point.y} r="4" fill="white" stroke={color} strokeWidth="2" /><title>{`${formatDate(new Date(point.date), true)}: ${point.value} ${unit}`}</title></g>)}
          <text x={padding.left} y={height - 8} fill="#929b94" fontSize="9">{formatDate(new Date(points[0].date), true)}</text>
          {points.length > 1 && <text x={width - padding.right} y={height - 8} textAnchor="end" fill="#929b94" fontSize="9">{formatDate(new Date(points[points.length - 1].date), true)}</text>}
        </svg>
      </div>
    </article>
  )
}

export default PatientProgressPage
