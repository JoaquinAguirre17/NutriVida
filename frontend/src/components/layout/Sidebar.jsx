import { ChevronDown, CircleHelp, ArrowUpRight, Settings, LogOut, ShieldCheck } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import { navigationGroups } from '../../data/navigation.js'
import logo from '../../assets/LogoNutrivida.png'

function Sidebar({ isOpen, onNavigate }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const initials = user.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      onNavigate()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'No se pudo cerrar la sesión.')
    }
  }

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <Link className="brand" to="/" onClick={onNavigate}>
        <img className="brand-logo" src={logo} alt="NutriVida" />
      </Link>
      <button className="practice-switch" onClick={() => navigate('/settings')} aria-label="Abrir configuración">
        <span className="avatar avatar-green">{initials}</span>
        <span className="practice-copy"><strong>Consultorio</strong><small>{user.fullName}</small></span>
        <ChevronDown size={16} />
      </button>
      <nav className="side-nav">
        {navigationGroups.map((group) => (
          <section className="nav-group" key={group.label}>
            {group.label !== 'General' && <p className="nav-caption">{group.label}</p>}
            {group.items.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onNavigate}
              >
                <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              </NavLink>
            ))}
          </section>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><strong>¿Necesitás ayuda?</strong><p>Estamos para acompañarte.</p><button onClick={() => { onNavigate(); navigate('/help') }}>Centro de ayuda <ArrowUpRight size={14} /></button></div>
        {user.role === 'admin' && <button className="nav-link settings-link" onClick={() => { onNavigate(); navigate('/admin') }}><ShieldCheck size={18} /><span>Administración</span></button>}
        <button className="nav-link settings-link" onClick={() => { onNavigate(); navigate('/settings') }}><Settings size={18} /><span>Configuración</span></button>
        {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
        <div className="profile-row">
          <span className="avatar avatar-photo">{initials}</span>
          <span className="profile-copy"><strong>{user.fullName}</strong><small>{user.email}</small></span>
          <button className="logout-button" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={handleLogout}><LogOut size={16} /></button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
