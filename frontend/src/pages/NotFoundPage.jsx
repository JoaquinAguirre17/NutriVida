import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="panel module-intro">
      <span className="eyebrow">ERROR 404</span>
      <h2>No encontramos esta página</h2>
      <p>La dirección puede haber cambiado o no estar disponible.</p>
      <Link className="button button-primary" to="/">Volver al panel</Link>
    </section>
  )
}

export default NotFoundPage
