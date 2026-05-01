// components/App.js — Controlador principal
import { Auth } from './auth/Auth.js'
import { Sidebar } from './shared/Sidebar.js'
import { Topbar }  from './shared/Topbar.js'
import { Modal }   from './shared/Modal.js'
import { Dashboard }    from './views/Dashboard.js'
import { Transactions } from './views/Transactions.js'
import { Budget }       from './views/Budget.js'
import { Goals }        from './views/Goals.js'
import { Debts }        from './views/Debts.js'
import { Reports }      from './views/Reports.js'
import { AdminPanel }   from './views/AdminPanel.js'
import { CreditCards }  from './views/CreditCards.js'
import { Recurring }    from './views/Recurring.js'
import { EmergencyFund } from './views/EmergencyFund.js'
import { Charts }       from '../utils/charts.js'

const PAGES = {
  dashboard:     { title: 'Dashboard',           sub: 'Bienvenido de vuelta 👋' },
  transacciones: { title: 'Transacciones',        sub: 'Historial completo de movimientos' },
  presupuesto:   { title: 'Presupuesto',          sub: 'Control de límites por categoría' },
  metas:         { title: 'Metas de ahorro',      sub: 'Tu progreso hacia tus objetivos' },
  deudas:        { title: 'Gestión de deudas',    sub: 'Control y estrategia de pagos' },
  reportes:      { title: 'Reportes',             sub: 'Análisis financiero detallado' },
  admin:         { title: 'Panel de Administración', sub: 'Gestión de usuarios y configuración' },
  tarjetas:      { title: 'Gestión de Tarjetas',  sub: 'Control y optimización de tarjetas de crédito' },
  recurrentes:   { title: 'Transacciones Recurrentes', sub: 'Gastos e ingresos fijos automáticos ⚙️' },
  'fondo-emergencia': { title: 'Fondo de Emergencia', sub: 'Tu escudo anticrisis y colchón financiero' }
}

export const App = {

  init() {
    document.getElementById('btnLogin')?.addEventListener('click', () => Auth.login())
    document.getElementById('btnRegister')?.addEventListener('click', () => Auth.register())
    document.getElementById('goRegister')?.addEventListener('click', () => Auth.showRegister())
    document.getElementById('goLogin')?.addEventListener('click', () => Auth.showLogin())

    document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay') Modal.close()
    })

    if (Auth.isLoggedIn()) {
      this.enterApp()
    }
  },

  enterApp() {
    document.getElementById('loginView').style.display  = 'none'
    document.getElementById('appShell').style.display   = 'block'

    // Asegurarse de que el contenedor admin exista en el DOM
    if (!document.getElementById('v-admin')) {
      const adminView = document.createElement('div')
      adminView.id        = 'v-admin'
      adminView.className = 'view'
      document.querySelector('.content')?.appendChild(adminView)
    }

    Sidebar.render()
    Topbar.render()

    Dashboard.render()
    Transactions.render()
    Budget.render()
    Goals.render()
    Debts.render()
    Reports.render()
    CreditCards.render()
    Recurring.render()

    Charts.drawBarChart()
    Charts.drawDonut()

    this.goTo('dashboard')
  },

  goTo(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'))
    document.getElementById('v-' + viewId)?.classList.add('active')

    // Cerrar sidebar manual en móviles
    const sb = document.querySelector('.sidebar')
    if(sb) sb.classList.remove('open')

    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === viewId)
    })

    const page = PAGES[viewId]
    if (page) {
      document.getElementById('pageTitle').textContent = page.title
      document.getElementById('pageSub').textContent   = page.sub
    }
    
    // El botón "+ Agregar" solo debe mostrarse en Transacciones
    const btnAdd = document.getElementById('btnAgregarTx')
    if (btnAdd) {
      btnAdd.style.display = (viewId === 'transacciones') ? 'inline-block' : 'none'
    }

    // Cargar panel admin solo cuando se navega a él
    if (viewId === 'admin') {
      AdminPanel.render()
    }
    // Recargar recurrentes al navegar a la vista
    if (viewId === 'recurrentes') {
      Recurring._load()
    }
    if (viewId === 'fondo-emergencia') {
      EmergencyFund.render()
    }
  }
}

window.App = App
