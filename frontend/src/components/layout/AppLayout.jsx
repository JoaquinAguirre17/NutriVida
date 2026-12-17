import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { usePractice } from '../../context/usePractice.js'
import Footer from '../common/Footer.jsx'
import FeedbackMessages from '../common/FeedbackMessages.jsx'
import RecordModal from '../forms/RecordModal.jsx'
import PageHeading from './PageHeading.jsx'
import Sidebar from './Sidebar.jsx'
import TopBar from './TopBar.jsx'

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { modalType, modalPatientId, modalRecordId, closeModal, patients, consultations, submitRecord, saving } = usePractice()

  return (
    <div className="app-shell">
      <Sidebar isOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
      <main className="main-content">
        <TopBar onMenuClick={() => setMenuOpen(!menuOpen)} />
        <div className="page-wrap">
          <FeedbackMessages />
          <PageHeading />
          <Outlet />
          <Footer />
        </div>
      </main>
      {menuOpen && <button className="mobile-overlay" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />}
      {modalType && <RecordModal type={modalType} patients={patients} consultations={consultations} patientId={modalPatientId} recordId={modalRecordId} onClose={closeModal} onSubmit={submitRecord} saving={saving} />}
    </div>
  )
}

export default AppLayout
