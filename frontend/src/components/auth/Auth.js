// components/auth/Auth.js
import { API } from '../../services/api.js'

export const Auth = {

  showRegister() {
    document.getElementById('loginForm').style.display    = 'none'
    document.getElementById('registerForm').style.display = 'block'
  },

  showLogin() {
    document.getElementById('registerForm').style.display = 'none'
    document.getElementById('loginForm').style.display    = 'block'
  },

  async login() {
    const email = document.getElementById('emailInput').value.trim()
    const pass  = document.getElementById('passInput').value
    if (!email || !pass) { alert('Ingresa correo y contraseña.'); return }
    try {
      const { token, user } = await API.post('/auth/login', { email, password: pass })
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      const { App } = await import('../App.js')
      App.enterApp()
    } catch (err) { alert(err.message || 'Error en inicio de sesión') }
  },

  async register() {
    const nombre   = document.getElementById('regNombre').value.trim()
    const apellido = document.getElementById('regApellido').value.trim()
    const email    = document.getElementById('regEmail').value.trim()
    const password = document.getElementById('regPass').value
    if (!nombre || !email || !password) { alert('Completa todos los campos.'); return }
    if (password.length < 8) { alert('Contraseña mínimo 8 caracteres.'); return }
    try {
      const { token, user } = await API.post('/auth/register', { nombre, apellido, email, password })
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      const { App } = await import('../App.js')
      App.enterApp()
    } catch (err) { alert(err.message || 'Error en registro') }
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    document.getElementById('appShell').style.display  = 'none'
    document.getElementById('loginView').style.display = 'flex'
    this.showLogin()
  },

  getUser()    { return JSON.parse(localStorage.getItem('user') || 'null') },
  getToken()   { return localStorage.getItem('token') },
  isLoggedIn() { return !!this.getToken() }
}

window.Auth = Auth
