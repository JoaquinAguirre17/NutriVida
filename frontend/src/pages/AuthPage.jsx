import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import logo from '../assets/LogoNutrivida.png'

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const navigate = useNavigate()
  const { authError, login, register } = useAuth()
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setSaving(true)
    const form = new FormData(event.currentTarget)
    const details = Object.fromEntries(form.entries())

    try {
      if (isRegister) await register(details)
      else await login(details)
      navigate('/patients', { replace: true })
    } catch (error) {
      setFormError(error.message || 'No se pudo completar la solicitud.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" to="/">
          <img className="brand-logo" src={logo} alt="NutriVida" />
        </Link>
        <p className="eyebrow">CONSULTORIO NUTRICIONAL</p>
        <h1>{isRegister ? 'Creá tu cuenta' : 'Bienvenida/o de nuevo'}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Registrate como nutricionista para organizar tu consultorio.'
            : 'Iniciá sesión para continuar con la gestión de tu consultorio.'}
        </p>

        {(authError || formError) && <p className="auth-error" role="alert">{formError || authError}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Nombre y apellido
              <input name="fullName" autoComplete="name" maxLength="120" required />
            </label>
          )}
          <label>
            Correo electrónico
            <input name="email" type="email" autoComplete="email" maxLength="254" required />
          </label>
          <label>
            Contraseña
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 12 : undefined}
              maxLength={72}
              required
            />
            {isRegister && <small>Usá al menos 12 caracteres.</small>}
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={saving}>
            {saving ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? '¿Ya tenés una cuenta?' : '¿Todavía no tenés cuenta?'}
          {' '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Iniciá sesión' : 'Crear cuenta'}
          </Link>
        </p>
      </section>
    </main>
  )
}

export default AuthPage
