import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/useAuth.js'
import { apiFetch } from '../utils/api.js'

function SettingsPage() {
  const { user, updateProfile, updatePassword } = useAuth()
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light')
  const [payments, setPayments] = useState([])
  const [paymentsLoading, setPaymentsLoading] = useState(false)

  useEffect(() => {
    let active = true
    async function loadPayments() {
      try {
        const response = await apiFetch('/api/auth/payments')
        if (response.ok) {
          const result = await response.json()
          if (active) setPayments(result)
        }
      } finally {
        if (active) setPaymentsLoading(false)
      }
    }
    if (user.role !== 'admin') loadPayments()
    return () => { active = false }
  }, [user.role])

  function changeTheme(nextTheme) {
    setTheme(nextTheme)
    document.documentElement.dataset.theme = nextTheme
    localStorage.setItem('nutrivida-theme', nextTheme)
  }

  function formatPeriod(period) {
    const [year, month] = period.split('-').map(Number)
    return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1))
  }

  function formatArs(amount) {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(amount)
  }

  async function handleProfile(event) {
    event.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    setProfileSaving(true)
    const form = new FormData(event.currentTarget)
    try {
      await updateProfile(Object.fromEntries(form.entries()))
      setProfileSuccess('Datos del perfil actualizados.')
    } catch (error) {
      setProfileError(error.message || 'No se pudo actualizar el perfil.')
    } finally {
      setProfileSaving(false)
    }
  }

  async function handlePassword(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    const form = new FormData(event.currentTarget)
    const details = Object.fromEntries(form.entries())
    if (details.newPassword !== details.confirmPassword) {
      setPasswordError('La contraseña nueva y la confirmación no coinciden.')
      return
    }
    setPasswordSaving(true)
    try {
      await updatePassword({
        currentPassword: details.currentPassword,
        newPassword: details.newPassword,
      })
      event.currentTarget.reset()
      setPasswordSuccess('Contraseña actualizada correctamente.')
    } catch (error) {
      setPasswordError(error.message || 'No se pudo actualizar la contraseña.')
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="settings-grid">
      <section className="panel settings-panel appearance-panel">
        <div className="panel-heading">
          <div><h3>Apariencia</h3><p>Elegí cómo querés visualizar el consultorio.</p></div>
        </div>
        <div className="theme-options" role="radiogroup" aria-label="Tema de apariencia">
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'light'}
            className={`theme-option ${theme === 'light' ? 'selected' : ''}`}
            onClick={() => changeTheme('light')}
          >
            <Sun size={20} />
            <span><strong>Modo claro</strong><small>Interfaz luminosa</small></span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === 'dark'}
            className={`theme-option ${theme === 'dark' ? 'selected' : ''}`}
            onClick={() => changeTheme('dark')}
          >
            <Moon size={20} />
            <span><strong>Modo noche</strong><small>Interfaz oscura</small></span>
          </button>
        </div>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div><h3>Datos del perfil</h3><p>Información asociada a tu cuenta profesional.</p></div>
        </div>
        <form className="settings-form" onSubmit={handleProfile}>
          <label>Nombre y apellido<input name="fullName" defaultValue={user.fullName} maxLength="120" required /></label>
          <label>Correo electrónico<input name="email" type="email" defaultValue={user.email} maxLength="254" required /></label>
          {profileError && <p className="settings-message error" role="alert">{profileError}</p>}
          {profileSuccess && <p className="settings-message success" role="status">{profileSuccess}</p>}
          <div className="settings-actions"><button className="button button-primary" type="submit" disabled={profileSaving}>{profileSaving ? 'Guardando...' : 'Guardar cambios'}</button></div>
        </form>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div><h3>Cambiar contraseña</h3><p>Usá una contraseña nueva de al menos 12 caracteres.</p></div>
        </div>
        <form className="settings-form" onSubmit={handlePassword}>
          <label>Contraseña actual<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label>Contraseña nueva<input name="newPassword" type="password" autoComplete="new-password" minLength="12" maxLength="72" required /></label>
          <label>Confirmar contraseña nueva<input name="confirmPassword" type="password" autoComplete="new-password" minLength="12" maxLength="72" required /></label>
          {passwordError && <p className="settings-message error" role="alert">{passwordError}</p>}
          {passwordSuccess && <p className="settings-message success" role="status">{passwordSuccess}</p>}
          <div className="settings-actions"><button className="button button-primary" type="submit" disabled={passwordSaving}>{passwordSaving ? 'Guardando...' : 'Actualizar contraseña'}</button></div>
        </form>
      </section>

      {user.role !== 'admin' && (
        <section className="panel settings-panel subscription-panel">
          <div className="panel-heading">
            <div><h3>Suscripción y pagos</h3><p>{user.plan} · Vence {user.subscriptionEndsAt ? new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(user.subscriptionEndsAt)) : 'sin definir'}</p></div>
          </div>
          {paymentsLoading ? <p className="settings-message">Cargando pagos...</p> : payments.length ? (
            <div className="payment-list">
              {payments.map((payment) => (
                <article className="payment-row" key={payment._id || payment.period}>
                  <span><strong>{formatPeriod(payment.period)}</strong><small>{payment.status} · {payment.method || 'Pago manual'}</small></span>
                  <strong>{formatArs(payment.amountArs)}</strong>
                </article>
              ))}
            </div>
          ) : <p className="settings-message">Todavía no hay pagos registrados.</p>}
        </section>
      )}
    </div>
  )
}

export default SettingsPage
