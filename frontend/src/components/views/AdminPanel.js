// views/AdminPanel.js
import { API } from '../../services/api.js'
import { Auth } from '../auth/Auth.js'

export const AdminPanel = {

  async render() {
    const user = Auth.getUser()
    if (!user || user.role !== 'admin') {
      document.getElementById('v-admin').innerHTML = `
        <div class="card" style="text-align:center;padding:60px">
          <div style="font-size:40px;margin-bottom:16px">🚫</div>
          <div style="font-size:15px;font-weight:600">Acceso restringido</div>
        </div>`
      return
    }
    document.getElementById('v-admin').innerHTML = `
      <div style="text-align:center;padding:40px;color:var(--muted)">Cargando panel...</div>`
    await this._loadPanel()
  },

  _tab: 'users',
  _users: [],
  _cats: { system: [], custom: [] },

  async _loadPanel() {
    try {
      const [users, cats] = await Promise.all([
        API.get('/admin/users'),
        API.get('/admin/categories')
      ])
      this._users = users
      this._cats  = cats
      this._renderPanel()
    } catch(err) {
      document.getElementById('v-admin').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  _renderPanel() {
    document.getElementById('v-admin').innerHTML = `
      <div class="tabs" style="max-width:480px;margin-bottom:20px">
        <div class="tab ${this._tab==='users'?'active':''}"   onclick="AdminPanel._switchTab('users')">👥 Usuarios (${this._users.length})</div>
        <div class="tab ${this._tab==='cats'?'active':''}"    onclick="AdminPanel._switchTab('cats')">🏷️ Categorías</div>
      </div>
      <div id="admin-content"></div>`
    this._renderTab()
  },

  _switchTab(tab) {
    this._tab = tab
    document.querySelectorAll('#v-admin .tab').forEach((t, i) => {
      t.classList.toggle('active', (i === 0 && tab === 'users') || (i === 1 && tab === 'cats'))
    })
    this._renderTab()
  },

  _renderTab() {
    const c = document.getElementById('admin-content')
    if (this._tab === 'users') {
      c.innerHTML = `
        <div class="card">
          <div class="section-title" style="margin-bottom:16px">Gestión de usuarios</div>
          ${this._users.length === 0 ? `<div style="text-align:center;padding:40px;color:var(--muted)">Sin usuarios registrados.</div>` :
          `<div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:12px">
              <thead>
                <tr style="border-bottom:1px solid var(--border);color:var(--muted)">
                  <th style="text-align:left;padding:10px 8px">Usuario</th>
                  <th style="text-align:left;padding:10px 8px">Email</th>
                  <th style="text-align:center;padding:10px 8px">Rol</th>
                  <th style="text-align:center;padding:10px 8px">Tx</th>
                  <th style="text-align:center;padding:10px 8px">Estado</th>
                  <th style="text-align:center;padding:10px 8px">Registro</th>
                  <th style="text-align:center;padding:10px 8px">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${this._users.map(u => `
                  <tr style="border-bottom:1px solid var(--border)" id="user-row-${u._id}">
                    <td style="padding:10px 8px;font-weight:600">${escapeHTML(u.nombre)} ${escapeHTML(u.apellido)}</td>
                    <td style="padding:10px 8px;color:var(--muted)">${escapeHTML(u.email)}</td>
                    <td style="padding:10px 8px;text-align:center">
                      <span class="tag ${u.role === 'admin' ? 'tag-green' : 'tag-yellow'}">${u.role}</span>
                    </td>
                    <td style="padding:10px 8px;text-align:center;color:var(--muted)">${u.txCount}</td>
                    <td style="padding:10px 8px;text-align:center">
                      <span class="tag ${u.activo ? 'tag-green' : 'tag-red'}">${u.activo ? 'Activo' : 'Inactivo'}</span>
                    </td>
                    <td style="padding:10px 8px;text-align:center;color:var(--muted)">${new Date(u.createdAt).toLocaleDateString('es-CO')}</td>
                    <td style="padding:10px 8px;text-align:center">
                      ${u.role !== 'admin' ? `
                        <button class="btn" style="padding:4px 8px;font-size:10px;background:${u.activo?'rgba(224,92,92,0.15)':'rgba(0,208,156,0.15)'};color:${u.activo?'var(--accent3)':'var(--accent)'};border:none"
                          onclick="AdminPanel._toggleUser('${u._id}','${escapeHTML(u.nombre).replace(/'/g, "\\'")}',${u.activo})">
                          ${u.activo ? '🚫 Desactivar' : '✅ Activar'}
                        </button>
                        <button class="btn" style="padding:4px 8px;font-size:10px;background:rgba(224,92,92,0.15);color:var(--accent3);border:none;margin-left:4px"
                          onclick="AdminPanel._confirmDelete('${u._id}','${escapeHTML(u.nombre).replace(/'/g, "\\'")} ${escapeHTML(u.apellido).replace(/'/g, "\\'")}')">
                          🗑️ Eliminar
                        </button>
                      ` : '<span style="color:var(--muted);font-size:11px">—</span>'}
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
        </div>`
    } else {
      const allCats = [...this._cats.system, ...this._cats.custom]
      c.innerHTML = `
        <div class="grid-2" style="gap:16px">
          <div class="card">
            <div class="section-title" style="margin-bottom:16px">Categorías del sistema</div>
            ${this._cats.system.map(cat => `
              <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
                <span style="font-size:18px">${escapeHTML(cat.icono)}</span>
                <span style="font-size:13px;color:var(--muted);text-transform:capitalize">${escapeHTML(cat.nombre)}</span>
                <span class="tag tag-green" style="margin-left:auto">Sistema</span>
              </div>`).join('')}
          </div>
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
              <div class="section-title">Categorías personalizadas</div>
              <button class="btn btn-primary" style="padding:6px 14px;font-size:11px" onclick="AdminPanel._openNewCatModal()">+ Nueva</button>
            </div>
            ${this._cats.custom.length === 0 ?
              `<div style="text-align:center;padding:40px;color:var(--muted);font-size:13px">Sin categorías personalizadas aún.</div>` :
              this._cats.custom.map(cat => `
                <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
                  <span style="font-size:18px">${escapeHTML(cat.icono)}</span>
                  <div style="flex:1">
                    <span style="font-size:13px;text-transform:capitalize">${escapeHTML(cat.nombre)}</span>
                    <span class="tag ${cat.global ? 'tag-green' : 'tag-yellow'}" style="margin-left:8px">${cat.global ? 'Global' : 'Privada'}</span>
                  </div>
                  <button class="btn" style="padding:4px 8px;font-size:10px;background:rgba(224,92,92,0.15);color:var(--accent3);border:none"
                    onclick="AdminPanel._deleteCategory('${cat._id}','${escapeHTML(cat.nombre).replace(/'/g, "\\'")}')">🗑️</button>
                </div>`).join('')}
          </div>
        </div>`
    }
  },

  async _toggleUser(id, nombre, activo) {
    const accion = activo ? 'desactivar' : 'activar'
    if (!confirm(`¿Seguro que quieres ${accion} la cuenta de ${nombre}?`)) return
    try {
      await API.patch(`/admin/users/${id}/toggle`, {})
      await this._loadPanel()
    } catch(err) { alert('Error: ' + err.message) }
  },

  async _confirmDelete(id, nombre) {
    if (!confirm(`⚠️ ATENCIÓN: Esto eliminará al usuario "${nombre}" y TODOS sus datos (transacciones, metas, deudas).\n\n¿Confirmas la eliminación?`)) return
    try {
      await API.delete(`/admin/users/${id}`)
      alert(`✅ Usuario ${nombre} eliminado correctamente.`)
      await this._loadPanel()
    } catch(err) { alert('Error: ' + err.message) }
  },

  _openNewCatModal() {
    window.Modal.open(`
      <style>
        .emoji-grid { display: none; grid-template-columns: repeat(6, 1fr); gap: 4px; margin-top: 4px; background: #1C2535; padding: 8px; border-radius: 8px; position: absolute; z-index: 9999; width: max-content; box-shadow: 0 8px 24px rgba(0,0,0,0.8); border: 1px solid rgba(255,255,255,0.1); }
        .emoji-btn { font-size: 18px; cursor: pointer; text-align: center; padding: 4px; border-radius: 4px; transition: background 0.2s; }
        .emoji-btn:hover { background: rgba(0, 208, 156, 0.2); }
      </style>
      <div class="modal-title">Nueva categoría <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div class="input-group">
        <label class="input-label">Nombre de la categoría</label>
        <input class="input-field" id="catNombre" placeholder="Ej: mascotas, viajes, inversiones..." />
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0; position:relative">
          <label class="input-label">Icono (emoji)</label>
          <input class="input-field" id="catIcono" value="🐾" readonly onclick="document.getElementById('emojiPicker').style.display=document.getElementById('emojiPicker').style.display==='grid'?'none':'grid'" style="cursor:pointer; text-align:center; font-size:16px" />
          <div id="emojiPicker" class="emoji-grid">
            ${['💰','💵','💸','🛒','🚗','🏠','⚕️','🍿','📺','📚','🐖','💳','🐾','✈️','🍔','📱','🎮','👗','⚽','🍼','🍷','🎁','🎓','💻','🛠️','⛵','⛽','☕','💡','🐶'].map(e => 
              `<div class="emoji-btn" onclick="document.getElementById('catIcono').value='${e}';document.getElementById('emojiPicker').style.display='none'">${e}</div>`
            ).join('')}
          </div>
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Color (hex)</label>
          <input class="input-field" type="color" id="catColor" value="#7A8BA8" />
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Visibilidad</label>
        <select class="input-field" id="catGlobal">
          <option value="true">Global — visible para todos los usuarios</option>
          <option value="false">Privada — solo para el admin</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="AdminPanel._createCategory()">Crear categoría</button>
    `)
  },

  async _createCategory() {
    const nombre = document.getElementById('catNombre').value.trim()
    const icono  = document.getElementById('catIcono').value.trim() || '🏷️'
    const color  = document.getElementById('catColor').value
    const global = document.getElementById('catGlobal').value === 'true'
    if (!nombre) { alert('El nombre es requerido.'); return }
    try {
      await API.post('/admin/categories', { nombre, icono, color, global })
      window.Modal.close()
      await this._loadPanel()
    } catch(err) { alert('Error: ' + err.message) }
  },

  async _deleteCategory(id, nombre) {
    if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return
    try {
      await API.delete(`/admin/categories/${id}`)
      await this._loadPanel()
    } catch(err) { alert('Error: ' + err.message) }
  }
}
window.AdminPanel = AdminPanel
