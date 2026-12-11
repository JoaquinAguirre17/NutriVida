import { useEffect, useState } from 'react'
import { Building2, CreditCard, PauseCircle, Users } from 'lucide-react'
import { apiFetch } from '../utils/api.js'

function dateInputValue(date) {
  if (!date) return ''
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ''
  return value.toISOString().slice(0, 10)
}

function AdminPage() {
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({ nutritionists: 0, active: 0, paused: 0, patients: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savingId, setSavingId] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [payments, setPayments] = useState([])
  const [paymentsLoading, setPaymentsLoading] = useState(false)

  async function loadAdminData() {
    setLoading(true)
    setError('')
    try {
      const [usersResponse, statsResponse] = await Promise.all([
        apiFetch('/api/admin/nutritionists'),
        apiFetch('/api/admin/stats'),
      ])
      const usersResult = await usersResponse.json()
      const statsResult = await statsResponse.json()
      if (!usersResponse.ok) throw new Error(usersResult.message || 'No se pudieron cargar las cuentas.')
      if (!statsResponse.ok) throw new Error(statsResult.message || 'No se pudieron cargar las estadísticas.')
      setUsers(usersResult)
      setStats(statsResult)
    } catch (loadError) {
      setError(loadError.message || 'No se pudo cargar el panel.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function loadInitialData() {
      try {
        const [usersResponse, statsResponse] = await Promise.all([
          apiFetch('/api/admin/nutritionists'),
          apiFetch('/api/admin/stats'),
        ])
        const usersResult = await usersResponse.json()
        const statsResult = await statsResponse.json()
        if (!usersResponse.ok) throw new Error(usersResult.message || 'No se pudieron cargar las cuentas.')
        if (!statsResponse.ok) throw new Error(statsResult.message || 'No se pudieron cargar las estadísticas.')
        if (active) {
          setUsers(usersResult)
          setStats(statsResult)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'No se pudo cargar el panel.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadInitialData()
    return () => { active = false }
  }, [])

  async function updateUser(userId, body) {
    setSavingId(userId)
    setError('')
    setSuccess('')
    try {
      const response = await apiFetch(`/api/admin/nutritionists/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo actualizar la cuenta.')
      setSuccess('Cuenta actualizada correctamente.')
      await loadAdminData()
    } catch (updateError) {
      setError(updateError.message || 'No se pudo actualizar la cuenta.')
    } finally {
      setSavingId('')
    }
  }

  async function createNutritionist(event) {
    event.preventDefault()
    setSavingId('new')
    setError('')
    setSuccess('')
    const form = new FormData(event.currentTarget)
    try {
      const response = await apiFetch('/api/admin/nutritionists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo crear la cuenta.')
      event.currentTarget.reset()
      setSuccess('Nutricionista creado correctamente.')
      await loadAdminData()
    } catch (createError) {
      setError(createError.message || 'No se pudo crear la cuenta.')
    } finally {
      setSavingId('')
    }
  }

  async function openPayments(user) {
    setSelectedUser(user)
    setPaymentsLoading(true)
    setError('')
    try {
      const response = await apiFetch(`/api/admin/nutritionists/${user.id}/payments`)
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo cargar el historial.')
      setPayments(result)
    } catch (historyError) {
      setError(historyError.message || 'No se pudo cargar el historial.')
      setPayments([])
    } finally {
      setPaymentsLoading(false)
    }
  }

  function formatPaymentPeriod(period) {
    const [year, month] = period.split('-').map(Number)
    return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1))
  }

  function formatArs(amount) {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(amount)
  }

  return (
    <div className="admin-workspace">
      <div className="admin-stats">
        <article className="stat-card"><span className="stat-icon mint"><Users size={17} /></span><span className="stat-label">Nutricionistas</span><strong className="stat-value">{stats.nutritionists}</strong></article>
        <article className="stat-card"><span className="stat-icon mint"><Building2 size={17} /></span><span className="stat-label">Cuentas activas</span><strong className="stat-value">{stats.active}</strong></article>
        <article className="stat-card"><span className="stat-icon peach"><PauseCircle size={17} /></span><span className="stat-label">Cuentas pausadas</span><strong className="stat-value">{stats.paused}</strong></article>
        <article className="stat-card"><span className="stat-icon lavender"><Users size={17} /></span><span className="stat-label">Pacientes totales</span><strong className="stat-value">{stats.patients}</strong></article>
      </div>

      {error && <p className="admin-message error" role="alert">{error}</p>}
      {success && <p className="admin-message success" role="status">{success}</p>}

      <section className="panel admin-create">
        <div className="panel-heading"><div><h3>Crear nutricionista</h3><p>Alta manual de cuenta y suscripción.</p></div></div>
        <form className="admin-create-form" onSubmit={createNutritionist}>
          <label>Nombre<input name="fullName" maxLength="120" required /></label>
          <label>Correo<input name="email" type="email" maxLength="254" required /></label>
          <label>Contraseña<input name="password" type="password" minLength="12" maxLength="72" required /></label>
          <label>Plan<select name="plan" defaultValue="Lanzamiento"><option>Lanzamiento</option><option>Profesional</option><option>Premium</option></select></label>
          <label>Vencimiento<input name="subscriptionEndsAt" type="date" /></label>
          <button className="button button-primary" type="submit" disabled={savingId === 'new'}>{savingId === 'new' ? 'Creando...' : 'Crear cuenta'}</button>
        </form>
      </section>

      <section className="panel admin-users">
        <div className="panel-heading"><div><h3>Cuentas nutricionistas</h3><p>Administración de suscripciones y acceso.</p></div><span className="heading-count">{users.length}</span></div>
        {loading ? <div className="empty-state">Cargando cuentas...</div> : (
          <div className="table-scroll">
            <table className="data-table admin-table">
              <thead><tr><th>NUTRICIONISTA</th><th>PLAN</th><th>VENCIMIENTO</th><th>PACIENTES</th><th>ESTADO</th><th>ACCIONES</th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td><span className="admin-user-name"><strong>{user.fullName}</strong><small>{user.email}</small></span></td>
                    <td><select className="admin-select" value={user.plan} disabled={savingId === user.id} onChange={(event) => updateUser(user.id, { plan: event.target.value })}><option>Lanzamiento</option><option>Profesional</option><option>Premium</option></select></td>
                    <td><input className="admin-date" type="date" defaultValue={dateInputValue(user.subscriptionEndsAt)} disabled={savingId === user.id} onBlur={(event) => event.target.value && updateUser(user.id, { subscriptionEndsAt: event.target.value })} /></td>
                    <td>{user.patientCount}</td>
                    <td><span className={`admin-status ${user.accountStatus === 'paused' || user.accountStatus === 'expired' ? 'paused' : 'active'}`}>{user.accountStatus === 'paused' ? 'Pausada' : user.accountStatus === 'expired' ? 'Vencida' : 'Activa'}</span></td>
                    <td><div className="admin-actions">
                      <button type="button" className="button button-outline" disabled={savingId === user.id} onClick={() => updateUser(user.id, { registerPayment: true })}><CreditCard size={14} /> Pago recibido</button>
                      <button type="button" className="button button-outline" onClick={() => openPayments(user)}>Historial</button>
                      <button type="button" className="button button-outline" disabled={savingId === user.id} onClick={() => updateUser(user.id, { accountStatus: user.accountStatus === 'paused' ? 'active' : 'paused' })}>{user.accountStatus === 'paused' ? 'Activar' : 'Pausar'}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {selectedUser && (
        <section className="panel payment-history">
          <div className="panel-heading">
            <div><h3>Pagos de {selectedUser.fullName}</h3><p>Registro mensual de suscripciones.</p></div>
            <button type="button" className="icon-button" aria-label="Cerrar historial" onClick={() => setSelectedUser(null)}>×</button>
          </div>
          {paymentsLoading ? <div className="empty-state">Cargando pagos...</div> : payments.length ? (
            <div className="payment-list">
              {payments.map((payment) => (
                <article className="payment-row" key={payment._id || `${payment.period}-${payment.nutritionist}`}>
                  <span><strong>{formatPaymentPeriod(payment.period)}</strong><small>{payment.plan} · {payment.method || 'Pago manual'}</small></span>
                  <strong>{formatArs(payment.amountArs)}</strong>
                  <span className="payment-status">{payment.status}</span>
                </article>
              ))}
            </div>
          ) : <div className="empty-state">Todavía no hay pagos registrados.</div>}
        </section>
      )}
    </div>
  )
}

export default AdminPage
