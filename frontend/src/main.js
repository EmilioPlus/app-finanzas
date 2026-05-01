// main.js — Entry point de Vite
import './styles/main.css'
import { escapeHTML }   from './utils/helpers.js'
import { Charts }       from './utils/charts.js'
import { API }          from './services/api.js'
import { Auth }         from './components/auth/Auth.js'
import { Sidebar }      from './components/shared/Sidebar.js'
import { Topbar }       from './components/shared/Topbar.js'
import { Modal }        from './components/shared/Modal.js'
import { Dashboard }    from './components/views/Dashboard.js'
import { Transactions } from './components/views/Transactions.js'
import { Budget }       from './components/views/Budget.js'
import { Goals }        from './components/views/Goals.js'
import { Debts }        from './components/views/Debts.js'
import { Reports }      from './components/views/Reports.js'
import { Recurring }    from './components/views/Recurring.js'
import { EmergencyFund }  from './components/views/EmergencyFund.js'
import { App }          from './components/App.js'
import { Toast }        from './components/shared/Toast.js'

// Exponer globalmente para onclick inline del HTML
window.App   = App
window.Auth  = Auth
window.Modal = Modal
window.Toast = Toast

document.getElementById('root').innerHTML = `
<div id="loginView" style="min-height:100vh;display:flex;align-items:center;justify-content:center">
  <div class="login-card">
    <div style="text-align:center;margin-bottom:28px">
      <img src="/logo.png" width="60" height="60" style="border-radius:14px;margin:0 auto 12px;display:block" alt="Kaptya Logo" />
      <div style="font-family:var(--font-head);font-size:20px;font-weight:700">Kaptya</div>
      <div style="font-size:11px;color:var(--muted)">Finanzas personales inteligentes</div>
    </div>
    <div id="loginForm">
      <div class="input-group">
        <label class="input-label">Correo electrónico</label>
        <input class="input-field" type="email" id="emailInput" placeholder="tu@correo.com" />
      </div>
      <div class="input-group">
        <label class="input-label">Contraseña</label>
        <input class="input-field" type="password" id="passInput" placeholder="••••••••" />
      </div>
      <div style="text-align:right;margin-bottom:16px">
        <span class="link-text" style="font-size:12px">¿Olvidaste tu contraseña?</span>
      </div>
      <button class="btn btn-primary" style="width:100%;padding:11px" id="btnLogin">Iniciar sesión</button>
      <hr class="divider" />
      <p style="text-align:center;font-size:12px;color:var(--muted)">
        ¿No tienes cuenta? <span class="link-text" id="goRegister">Regístrate gratis</span>
      </p>
    </div>
    <div id="registerForm" style="display:none">
      <div class="grid-2" style="gap:10px;margin-bottom:14px">
        <div class="input-group" style="margin:0"><label class="input-label">Nombre</label><input class="input-field" id="regNombre" placeholder="Juan" /></div>
        <div class="input-group" style="margin:0"><label class="input-label">Apellido</label><input class="input-field" id="regApellido" placeholder="García" /></div>
      </div>
      <div class="input-group"><label class="input-label">Correo</label><input class="input-field" type="email" id="regEmail" placeholder="tu@correo.com" /></div>
      <div class="input-group"><label class="input-label">Contraseña</label><input class="input-field" type="password" id="regPass" placeholder="Mínimo 8 caracteres" /></div>
      <button class="btn btn-primary" style="width:100%;padding:11px" id="btnRegister">Crear cuenta gratis</button>
      <hr class="divider" />
      <p style="text-align:center;font-size:12px;color:var(--muted)">
        ¿Ya tienes cuenta? <span class="link-text" id="goLogin">Inicia sesión</span>
      </p>
    </div>
  </div>
</div>

<div id="appShell" style="display:none;min-height:100vh">
  <div class="app">
    <div id="sidebar"></div>
    <div class="main">
      <div id="topbar"></div>
      <div class="content">
        <div id="v-dashboard"     class="view active"></div>
        <div id="v-transacciones" class="view"></div>
        <div id="v-presupuesto"   class="view"></div>
        <div id="v-metas"         class="view"></div>
        <div id="v-deudas"        class="view"></div>
        <div id="v-tarjetas"      class="view"></div>
        <div id="v-recurrentes"   class="view"></div>
        <div id="v-fondo-emergencia" class="view"></div>
        <div id="v-reportes"      class="view"></div>
      </div>
    </div>
  </div>
</div>

<div id="modalOverlay" class="modal-overlay">
  <div id="modalContent" class="modal"></div>
</div>

`

App.init()
