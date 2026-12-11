import { FileHeart } from 'lucide-react'

function EmptyModule({ text }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><FileHeart size={20} /></span>
      <strong>Sin registros todavía</strong>
      <p>{text}</p>
    </div>
  )
}

export default EmptyModule
