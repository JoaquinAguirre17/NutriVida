import { Check, X } from 'lucide-react'
import { usePractice } from '../../context/usePractice.js'

function FeedbackMessages() {
  const { apiError, notice, loadData, setNotice } = usePractice()
  return (
    <>
      {apiError && <div className="api-alert"><span>{apiError}</span><button onClick={loadData}>Reintentar</button></div>}
      {notice && <div className="success-alert"><Check size={17} />{notice}<button onClick={() => setNotice('')} aria-label="Cerrar"><X size={16} /></button></div>}
    </>
  )
}

export default FeedbackMessages
