// views/Recurring.js
import { API } from '../../services/api.js'

const FREQ_LABELS = {
  diario:    { label: 'Diario',    icon: '📅' },
  semanal:   { label: 'Semanal',   icon: '📆' },
  quincenal: { label: 'Quincenal', icon: '🗓️' },
  mensual:   { label: 'Mensual',   icon: '📆' },
  anual:     { label: 'Anual',     icon: '🗓️' }
}

// Cuántas veces ocurre cada frecuencia en un mes
const FREQ_FACTOR = {
  diario:    30,
  semanal:   4.33,
  quincenal: 2,
  mensual:   1,
  anual:     1 / 12
}

export const Recurring = {
  fmt(n) { return '$' + Number(n).toLocaleString('es-CO') },

  fmtDate(d) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
  },

  async render() {
    document.getElementById('v-recurrentes').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando...</div>`
    await this._load()
  },

  async _load() {
    const container = document.getElementById('v-recurrentes')
    try {
      const items = await API.get('/recurring')

      // Normalizar a equivalente mensual según frecuencia
      const toMensual = (item) => Math.round(item.monto * (FREQ_FACTOR[item.frecuencia] || 1))

      const totalGastos   = items.filter(i => i.tipo === 'gasto'   && i.activo).reduce((s, i) => s + toMensual(i), 0)
      const totalIngresos = items.filter(i => i.tipo === 'ingreso' && i.activo).reduce((s, i) => s + toMensual(i), 0)

      container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:10px">
          <h2 style="margin:0;font-family:var(--font-head);font-size:18px">⚙️ Transacciones Recurrentes</h2>
          <button class="btn btn-primary" onclick="Recurring.openNewModal()">+ Nueva recurrente</button>
        </div>

        ${items.length > 0 ? `
        <div class="grid-3" style="margin-bottom:20px;gap:12px">
          <div class="metric-card">
            <div class="metric-label">Gastos fijos / mes</div>
            <div class="metric-value red">${this.fmt(totalGastos)}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Ingresos fijos / mes</div>
            <div class="metric-value green">${this.fmt(totalIngresos)}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Balance recurrente</div>
            <div class="metric-value" style="color:${totalIngresos - totalGastos >= 0 ? 'var(--accent)' : 'var(--accent3)'}">${this.fmt(totalIngresos - totalGastos)}</div>
          </div>
        </div>` : ''}

        ${items.length === 0 ? `
          <div class="card" style="text-align:center;padding:60px 20px">
            <div style="font-size:48px;margin-bottom:16px">⚙️</div>
            <div style="font-size:16px;font-weight:600;margin-bottom:8px">Sin recurrentes configuradas</div>
            <div style="font-size:13px;color:var(--muted);margin-bottom:20px">Configura tus gastos e ingresos fijos y el sistema los registrará automáticamente.</div>
            <button class="btn btn-primary" onclick="Recurring.openNewModal()">Crear primera recurrente</button>
          </div>` :
          items.map(item => {
            const freq  = FREQ_LABELS[item.frecuencia] || { label: item.frecuencia, icon: '🔁' }
            const isGasto = item.tipo === 'gasto'
            const color = isGasto ? 'var(--accent3)' : 'var(--accent)'
            return `
            <div class="card" style="margin-bottom:12px;opacity:${item.activo ? '1' : '0.5'}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0">
                  <div style="width:40px;height:40px;border-radius:10px;background:${isGasto ? 'rgba(224,92,92,0.15)' : 'rgba(0,208,156,0.15)'};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">
                    ${isGasto ? '💸' : '💰'}
                  </div>
                  <div style="min-width:0">
                    <div style="font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.descripcion}</div>
                    <div style="font-size:11px;color:var(--muted);margin-top:2px">${item.categoria} • ${freq.icon} ${freq.label}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
                  <div style="text-align:right">
                    <div style="font-family:var(--font-head);font-size:16px;font-weight:700;color:${color}">${isGasto ? '-' : '+'}${this.fmt(item.monto)}</div>
                    ${(FREQ_FACTOR[item.frecuencia] || 1) !== 1 ? `<div style="font-size:10px;color:var(--muted);margin-top:1px">≈ ${isGasto ? '-' : '+'}${this.fmt(Math.round(item.monto * (FREQ_FACTOR[item.frecuencia] || 1)))} /mes</div>` : ''}
                    <div style="font-size:10px;color:var(--muted);margin-top:2px">Próximo: ${this.fmtDate(item.proximaEjecucion)}</div>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-ghost" title="${item.activo ? 'Pausar' : 'Activar'}" style="padding:6px;font-size:14px" onclick="Recurring._toggle('${item._id}')">
                      ${item.activo ? '⏸️' : '▶️'}
                    </button>
                    <button class="btn btn-ghost" title="Eliminar" style="padding:6px;font-size:12px;color:var(--accent3);opacity:0.7" onclick="Recurring._delete('${item._id}', '${item.descripcion}')">🗑️</button>
                  </div>
                </div>
              </div>
              ${item.notas ? `<div style="margin-top:10px;font-size:11px;color:var(--muted);border-top:1px solid var(--border);padding-top:8px">📝 ${item.notas}</div>` : ''}
            </div>`
          }).join('')}
      `
    } catch(err) {
      container.innerHTML = `<div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  openNewModal() {
    const today = new Date().toISOString().split('T')[0]
    window.Modal.open(`
      <div class="modal-title">Nueva transacción recurrente <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Tipo</label>
          <select class="input-field" id="rTipo">
            <option value="gasto">💸 Gasto</option>
            <option value="ingreso">💰 Ingreso</option>
          </select>
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Frecuencia</label>
          <select class="input-field" id="rFrecuencia">
            <option value="diario">📅 Diario</option>
            <option value="semanal">📆 Semanal</option>
            <option value="quincenal">🗓️ Quincenal</option>
            <option value="mensual" selected>📆 Mensual</option>
            <option value="anual">🗓️ Anual</option>
          </select>
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Descripción</label>
        <input class="input-field" id="rDesc" placeholder="Ej: Arriendo, Netflix, Salario..." />
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Monto ($)</label>
          <input class="input-field" id="rMonto" type="number" placeholder="500000" min="1" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Categoría</label>
          <input class="input-field" id="rCategoria" placeholder="vivienda, salario..." />
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Fecha de inicio</label>
        <input class="input-field" id="rFecha" type="date" value="${today}" />
      </div>
      <div class="input-group">
        <label class="input-label">Notas (opcional)</label>
        <input class="input-field" id="rNotas" placeholder="Ej: Pago el 1ro de cada mes" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Recurring._create()">Guardar recurrente</button>
    `)
  },

  async _create() {
    const tipo       = document.getElementById('rTipo').value
    const frecuencia = document.getElementById('rFrecuencia').value
    const descripcion = document.getElementById('rDesc').value.trim()
    const monto      = Number(document.getElementById('rMonto').value)
    const categoria  = document.getElementById('rCategoria').value.trim() || 'recurrente'
    const fechaInicio = document.getElementById('rFecha').value
    const notas      = document.getElementById('rNotas').value.trim()

    if (!descripcion || !monto) {
      window.Toast?.show('Descripción y monto son requeridos', 'error')
      return
    }

    try {
      await API.post('/recurring', { tipo, frecuencia, descripcion, monto, categoria, fechaInicio, notas })
      window.Modal.close()
      window.Toast?.show('Recurrente creada correctamente ⚙️', 'success')
      await this._load()
    } catch(err) {
      window.Toast?.show(err.message, 'error')
    }
  },

  async _toggle(id) {
    try {
      await API.patch(`/recurring/${id}`, {})
      await this._load()
    } catch(err) {
      window.Toast?.show(err.message, 'error')
    }
  },

  async _delete(id, descripcion) {
    if (!confirm(`¿Eliminar la recurrente "${descripcion}"?`)) return
    try {
      await API.delete(`/recurring/${id}`)
      window.Toast?.show('Recurrente eliminada', 'success')
      await this._load()
    } catch(err) {
      window.Toast?.show(err.message, 'error')
    }
  }
}
window.Recurring = Recurring
