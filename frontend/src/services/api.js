// services/api.js
import { Auth } from '../components/auth/Auth.js'

export const API = {
  BASE_URL: '/api',  // Vite proxy redirige al backend :3000
  _headers() {
    const token = Auth.getToken()
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    }
  },
  async _handle(res) {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (res.status === 401 && !res.url.includes('/auth/login')) {
        // Auto-logout si el token expiró o es inválido, pero EVITAR si estamos haciendo login
        Auth.logout()
        window.Toast?.show('Sesión expirada. Por favor ingresa nuevamente.', 'error')
      }
      throw new Error(data.message || `Error ${res.status}`)
    }
    return data
  },
  get(path)          { return fetch(`${this.BASE_URL}${path}`, { headers: this._headers() }).then(r => this._handle(r)) },
  post(path, body)   { return fetch(`${this.BASE_URL}${path}`, { method:'POST',  headers: this._headers(), body: JSON.stringify(body) }).then(r => this._handle(r)) },
  put(path, body)    { return fetch(`${this.BASE_URL}${path}`, { method:'PUT',   headers: this._headers(), body: JSON.stringify(body) }).then(r => this._handle(r)) },
  patch(path, body)  { return fetch(`${this.BASE_URL}${path}`, { method:'PATCH', headers: this._headers(), body: JSON.stringify(body) }).then(r => this._handle(r)) },
  delete(path)       { return fetch(`${this.BASE_URL}${path}`, { method:'DELETE', headers: this._headers() }).then(r => this._handle(r)) }
}
window.API = API
