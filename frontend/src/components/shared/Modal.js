// components/shared/Modal.js
import { API } from '../../services/api.js'
import { Auth } from '../auth/Auth.js'

// Categorías base del sistema
const SYSTEM_CATS = [
  { nombre: 'alimentacion',  icono: '🛒' },
  { nombre: 'transporte',    icono: '🚗' },
  { nombre: 'vivienda',      icono: '🏠' },
  { nombre: 'salud',         icono: '❤️' },
  { nombre: 'ocio',          icono: '🎬' },
  { nombre: 'suscripciones', icono: '📱' },
  { nombre: 'educacion',     icono: '📚' },
  { nombre: 'otro',          icono: '📦' }
]

export const Modal = {
  _allCats: null, // cache de categorías

  open(html) {
    document.getElementById('modalContent').innerHTML = html
    document.getElementById('modalOverlay').classList.add('open')
  },
  close() {
    document.getElementById('modalOverlay').classList.remove('open')
  },

  async _loadCategories() {
    if (this._allCats) return this._allCats
    try {
      const res = await API.get('/admin/categories/public')
      const custom = (res.custom || []).map(c => ({ nombre: c.nombre, icono: c.icono || '🏷️' }))
      this._allCats = [...SYSTEM_CATS, ...custom]
    } catch {
      this._allCats = SYSTEM_CATS
    }
    return this._allCats
  },

  async openTransaction() {
    const user    = Auth.getUser() || {}
    const isAdmin = user.role === 'admin'
    const cats    = await this._loadCategories()

    const catOptions = cats.map(c =>
      `<option value="${c.nombre}">${c.icono} ${c.nombre.charAt(0).toUpperCase() + c.nombre.slice(1)}</option>`
    ).join('')

    this.open(`
      <div class="modal-title">
        Nueva transacción
        <span class="modal-close" onclick="Modal.close()">✕</span>
      </div>
      <div class="tabs">
        <div class="tab active"  onclick="Modal.setTab(this)">Gasto</div>
        <div class="tab"         onclick="Modal.setTab(this)">Ingreso</div>
        <div class="tab"         onclick="Modal.setTab(this)">Ahorro</div>
      </div>
      <div class="input-group">
        <label class="input-label">Descripción</label>
        <input class="input-field" id="txDesc" placeholder="Ej: Mercado semanal" />
      </div>
      <div class="input-group">
        <label class="input-label">Monto (COP $)</label>
        <input class="input-field" id="txMonto" type="number" placeholder="0" min="0" />
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Categoría</label>
          <select class="input-field" id="txCat" onchange="Modal._onCatChange(this)">
            ${catOptions}
          </select>
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Fecha</label>
          <input class="input-field" id="txFecha" type="date" value="${new Date().toISOString().split('T')[0]}" />
        </div>
      </div>
      <div class="input-group" id="customCatGroup" style="display:none">
        <label class="input-label">¿Qué categoría específica es?</label>
        <input class="input-field" id="txCatCustom" placeholder="Ej: mascotas, viajes, gasolina..." style="margin:0" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px"
        onclick="Modal.saveTransaction()">
        Guardar transacción
      </button>
    `)
  },

  _onCatChange(select) {
    const group = document.getElementById('customCatGroup')
    if (select.value === 'otro') {
      group.style.display = 'block'
    } else {
      group.style.display = 'none'
    }
  },

  setTab(el) {
    el.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'))
    el.classList.add('active')
  },

  async saveTransaction() {
    const desc  = document.getElementById('txDesc').value.trim()
    const monto = document.getElementById('txMonto').value
    let catVal = document.getElementById('txCat').value

    if (!desc || !monto) { window.Toast.show('Completa descripción y monto.', 'error'); return }

    if (catVal === 'otro') {
      const customValue = document.getElementById('txCatCustom').value.trim()
      
      if(!customValue || customValue.length < 3) {
        return window.Toast?.show('❌ La categoría es muy corta (mínimo 3 letras).', 'error') || alert('Muy corto')
      }
      
      const invalidChars = !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s-]+$/.test(customValue)
      const isGibberish = /(.)\1{2,}/i.test(customValue)
      const tooManyConsonants = /[bcdfghjklmnñpqrstvwxyz]{5,}/i.test(customValue.replace(/\s/g, ''))
      const noVowels = customValue.length >= 4 && !/[aeiouáéíóú]/i.test(customValue)

      if(invalidChars || isGibberish || tooManyConsonants || noVowels) {
        return window.Toast?.show('❌ Ingresa una categoría coherente relacionada a finanzas. Evita texto al azar.', 'error') || alert('Categoría sin sentido')
      }
      catVal = customValue.toLowerCase()
    }

    const tipo = document.querySelector('#modalContent .tabs .tab.active')?.textContent.toLowerCase() || 'gasto'
    const tx = {
      tipo,
      descripcion: desc,
      monto:       Number(monto),
      categoria:   catVal,
      fecha:       document.getElementById('txFecha').value
    }
    try {
      await API.post('/transactions', tx)
      this.close()
      // Refrescar la vista activa
      const activeView = document.querySelector('.view.active')?.id?.replace('v-', '')
      if (activeView === 'dashboard')     window.Dashboard?.render()
      if (activeView === 'transacciones') window.Transactions?._loadList()
      if (activeView === 'presupuesto')   window.Budget?.render()
      window.Toast.show('Transacción guardada de forma segura', 'success')
    } catch (err) { window.Toast.show(err.message || 'Error al guardar', 'error') }
  }
}
window.Modal = Modal
