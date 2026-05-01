// views/Goals.js
import { API } from '../../services/api.js'

export const Goals = {
  fmt(n) { return '$' + Number(n).toLocaleString('es-CO') },

  async render() {
    document.getElementById('v-metas').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando...</div>`
    await this._loadGoals()
  },

  async _loadGoals() {
    try {
      const data  = await API.get('/goals')
      const goals = data.data || data || []
      const colors = ['var(--accent)','var(--accent2)','var(--accent3)','#6495ED','#A78BFA']

      document.getElementById('v-metas').innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
          <button class="btn btn-primary" onclick="Goals.openNewGoalModal()">+ Nueva meta</button>
        </div>
        ${goals.length === 0 ? `
          <div class="card" style="text-align:center;padding:60px 20px">
            <div style="font-size:48px;margin-bottom:16px">🎯</div>
            <div style="font-size:16px;font-weight:600;margin-bottom:8px">Sin metas de ahorro</div>
            <div style="font-size:13px;color:var(--muted);margin-bottom:20px">Define una meta y empieza a ahorrar con propósito.</div>
            <button class="btn btn-primary" onclick="Goals.openNewGoalModal()">Crear primera meta</button>
          </div>` :
          goals.map((g, i) => {
            const pct = g.porcentaje ?? Math.min(Math.round((g.actual / g.meta) * 100), 100)
            const col = pct >= 100 ? 'var(--accent)' : pct >= 50 ? colors[i % colors.length] : 'var(--accent2)'
            const status = pct >= 100 ? { text: '✅ Completada', cls: 'tag-green' } :
                           pct >= 60  ? { text: 'En curso',       cls: 'tag-green'  } :
                           pct >= 30  ? { text: 'En progreso',    cls: 'tag-yellow' } :
                                        { text: 'Recién iniciada', cls: 'tag-red'   }
            return `
              <div class="goal-card">
                <div class="goal-header">
                  <div style="display:flex;align-items:center;gap:10px">
                    <span style="font-size:22px">${escapeHTML(g.emoji) || '🎯'}</span>
                    <div>
                      <div class="goal-name">${escapeHTML(g.nombre)}</div>
                      <div style="font-size:11px;color:var(--muted)">Meta: ${g.fechaMeta ? new Date(g.fechaMeta).toLocaleDateString('es-CO') : 'Sin fecha'}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px">
                      <div style="display:flex;align-items:baseline;gap:4px">
                        <div class="goal-current" style="color:${col}">${this.fmt(g.actual)}</div>
                        <div class="goal-target">/ ${this.fmt(g.meta)}</div>
                      </div>
                      <button class="btn btn-ghost" title="Eliminar meta" style="padding:6px;font-size:12px;color:var(--accent3);opacity:0.7" onclick="Goals._deleteGoal('${g._id}','${escapeHTML(g.nombre).replace(/'/g, "\\'")}')">🗑️</button>
                </div>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${col}"></div></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
                    <span style="font-size:11px;color:var(--muted)">${pct}% completado • Falta ${this.fmt(Math.max(0, g.meta - g.actual))} (${Math.max(0, 100 - pct)}%)</span>
                  <div style="display:flex;gap:8px;align-items:center">
                    <span class="tag ${status.cls}">${status.text}</span>
                    ${g.estado !== 'completada' ? `<button class="btn btn-primary" style="padding:4px 12px;font-size:11px" onclick="Goals.openDepositModal('${g._id}','${escapeHTML(g.nombre).replace(/'/g, "\\'")}',${g.actual},${g.meta})">+ Abonar</button>` : ''}
                  </div>
                </div>
              </div>`
          }).join('')}`
    } catch(err) {
      document.getElementById('v-metas').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  openNewGoalModal() {
    const { Modal } = window
    Modal.open(`
      <div class="modal-title">Nueva meta de ahorro <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div class="input-group">
        <label class="input-label">Nombre</label>
        <input class="input-field" id="gNombre" placeholder="Ej: Vacaciones, Fondo emergencia..." />
      </div>
      <div class="input-group">
        <label class="input-label">Emoji</label>
        <input class="input-field" id="gEmoji" placeholder="🎯" maxlength="2" />
      </div>
      <div class="input-group">
        <label class="input-label">Monto objetivo ($)</label>
        <input class="input-field" id="gMeta" type="number" placeholder="1000000" min="1" />
      </div>
      <div class="input-group">
        <label class="input-label">Fecha límite (opcional)</label>
        <input class="input-field" id="gFecha" type="date" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Goals._createGoal()">Crear meta</button>
    `)
  },

  async _createGoal() {
    const nombre = document.getElementById('gNombre').value.trim()
    const meta   = Number(document.getElementById('gMeta').value)
    const emoji  = document.getElementById('gEmoji').value.trim() || '🎯'
    const fechaMeta = document.getElementById('gFecha').value || null
    if (!nombre || !meta) { alert('Nombre y monto son requeridos.'); return }
    try {
      await API.post('/goals', { nombre, emoji, meta, fechaMeta })
      window.Modal.close()
      await this._loadGoals()
    } catch(err) { alert('Error: ' + err.message) }
  },

  openDepositModal(id, nombre, actual, meta) {
    const { Modal } = window
    Modal.open(`
      <div class="modal-title">Abonar a meta <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:16px">Meta: <strong>${escapeHTML(nombre)}</strong></div>
      <div class="input-group">
        <label class="input-label">Monto a abonar ($)</label>
        <input class="input-field" id="depositAmount" type="number" placeholder="50000" min="1" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Goals._deposit('${id}', ${actual}, ${meta})">Abonar</button>
    `)
  },

  async _deposit(id, actual, meta) {
    const amount = Number(document.getElementById('depositAmount').value)
    if (!amount || amount <= 0) { alert('Ingresa un monto válido.'); return }
    try {
      await API.post(`/goals/${id}/deposit`, { amount })
      window.Modal.close()
      
      // Efecto Gamificación Extremo
      if (Number(actual) + amount >= Number(meta)) {
        if (typeof confetti === 'function') {
          let count = 0;
          const interval = setInterval(() => {
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { x: Math.random() * 0.8 + 0.1, y: Math.random() * 0.5 + 0.2 },
              zIndex: 9999
            });
            count++;
            if (count >= 5) clearInterval(interval);
          }, 350);
        }
        window.Toast?.show('¡Felicitaciones! Has completado tu meta 🎯', 'success')
      }
      
      await this._loadGoals()
    } catch(err) { alert('Error: ' + err.message) }
  },

  async _deleteGoal(id, nombre) {
    if (!confirm(`¿Eliminar definitivamente la meta "${nombre}"? Se perderá todo el progreso.`)) return
    try {
      await API.delete(`/goals/${id}`)
      if (window.Toast) window.Toast.show('Meta eliminada correctamente', 'success')
      await this._loadGoals()
    } catch(err) {
      if (window.Toast) window.Toast.show(err.message, 'error')
      else alert(err.message)
    }
  }
}
window.Goals = Goals
