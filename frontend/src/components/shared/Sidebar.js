// components/shared/Sidebar.js
import { Auth } from '../auth/Auth.js'

const ICONS = {
  grid:    `<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>`,
  swap:    `<path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"/>`,
  monitor: `<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>`,
  target:  `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`,
  dollar:  `<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>`,
  bar:     `<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>`,
  repeat:  `<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/>`,
  shield:  `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`
}

const NAV = [
  { id: 'dashboard',     label: 'Dashboard',    icon: 'grid',    section: 'Principal' },
  { id: 'transacciones', label: 'Transacciones', icon: 'swap',    section: 'Principal', dot: true },
  { id: 'presupuesto',   label: 'Presupuesto',   icon: 'monitor', section: 'Principal' },
  { id: 'metas',         label: 'Metas',           icon: 'target',  section: 'Planificación' },
  { id: 'deudas',        label: 'Deudas a Plazos',  icon: 'dollar',  section: 'Planificación' },
  { id: 'tarjetas',      label: 'Tarjetas Crédito', icon: 'monitor', section: 'Planificación' },
  { id: 'recurrentes',   label: 'Recurrentes',      icon: 'repeat',  section: 'Planificación' },
  { id: 'fondo-emergencia', label: 'Fondo Emergencia',  icon: 'shield', section: 'Planificación' },
  { id: 'reportes',      label: 'Reportes',         icon: 'bar',     section: 'Planificación' }
]

const NAV_ADMIN = [
  { id: 'admin', label: 'Panel Admin', icon: 'shield', section: 'Administración' }
]

export const Sidebar = {
  render() {
    const user     = Auth.getUser() || {}
    const isAdmin  = user.role === 'admin'
    const initials = (user.nombre?.[0] || 'U').toUpperCase()

    const allNav = isAdmin ? [...NAV, ...NAV_ADMIN] : NAV
    const sections = {}
    allNav.forEach(item => {
      if (!sections[item.section]) sections[item.section] = []
      sections[item.section].push(item)
    })

    let sectionsHTML = ''
    for (const [name, items] of Object.entries(sections)) {
      const isAdminSection = name === 'Administración'
      sectionsHTML += `<div class="nav-section">
        <div class="nav-label" style="${isAdminSection ? 'color:var(--accent2)' : ''}">${name}</div>
        ${items.map(i => `
          <div class="nav-item" data-view="${i.id}" onclick="App.goTo('${i.id}')" style="${i.id === 'admin' ? 'color:var(--accent2)' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[i.icon]}</svg>
            ${i.label}
            ${i.dot ? '<div class="nav-dot"></div>' : ''}
          </div>`).join('')}
      </div>`
    }

    document.getElementById('sidebar').innerHTML = `
      <div class="sidebar">
        <div class="logo" style="display:flex; justify-content:space-between; align-items:flex-start">
          <div style="display:flex; gap:10px; align-items:center">
            <img src="/logo.png" width="32" height="32" style="border-radius:8px" alt="Kaptya Logo" />
            <div><div class="logo-text">Kaptya</div><div class="logo-sub">v1.0 Beta</div></div>
          </div>
          <button class="sidebar-close-btn" onclick="document.querySelector('.sidebar').classList.remove('open')">✕</button>
        </div>
        ${sectionsHTML}
        <div class="sidebar-footer">
          <div class="user-pill">
            <div class="user-avatar" style="${isAdmin ? 'background:var(--accent2);color:#0B0F17' : ''}">${initials}</div>
            <div class="user-info">
              <p>${user.nombre || 'Usuario'} ${user.apellido || ''}</p>
              <span>${isAdmin ? '⚡ Administrador' : 'Plan Gratuito'}</span>
            </div>
          </div>
          <div style="margin-top:12px">
            <button class="btn btn-ghost" style="width:100%;font-size:11px" onclick="Auth.logout()">Cerrar sesión</button>
          </div>
        </div>
      </div>`
  }
}
window.Sidebar = Sidebar
