import { useMemo } from 'react'
import { Plus, Users } from 'lucide-react'
import PatientTable from '../components/patients/PatientTable.jsx'
import { usePractice } from '../context/usePractice.js'

function PatientsPage() {
  const { patients, loading, search, openModal } = usePractice()
  const filteredPatients = useMemo(() => patients.filter((patient) => (
    `${patient.firstName} ${patient.lastName} ${patient.dni ?? ''}`.toLowerCase().includes(search.toLowerCase())
  )), [patients, search])

  return (
    <section className="panel listing-panel">
      <div className="panel-heading">
        <div><h3>Todos los pacientes <span className="heading-count">{filteredPatients.length}</span></h3><p>Fichas personales y seguimiento nutricional.</p></div>
        <button className="button button-primary" onClick={() => openModal('patient')}><Plus size={17} /> Nuevo paciente</button>
      </div>
      {loading ? <div className="empty-state">Cargando pacientes...</div> : filteredPatients.length ? <PatientTable patients={filteredPatients} /> : (
        <div className="empty-state"><span className="empty-icon"><Users size={20} /></span><strong>{search ? 'No encontramos resultados' : 'Todavía no hay pacientes'}</strong><p>{search ? 'Probá con otro nombre o número de documento.' : 'Creá la primera ficha para comenzar.'}</p>{!search && <button className="button button-primary" onClick={() => openModal('patient')}><Plus size={16} /> Agregar paciente</button>}</div>
      )}
    </section>
  )
}

export default PatientsPage
