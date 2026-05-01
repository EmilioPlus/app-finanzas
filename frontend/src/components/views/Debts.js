// views/Debts.js
import { API } from '../../services/api.js'

export const Debts = {
  fmt(n) { return '$' + Number(n).toLocaleString('es-CO') },

  async render() {
    document.getElementById('v-deudas').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando...</div>`
    await this._loadDebts()
  },

  async _loadDebts() {
    try {
      const data  = await API.get('/debts')
      const debts = data.data || data || []
      const activas = debts.filter(d => d.estado === 'activa')

      const totalDeuda = activas.reduce((s, d) => s + d.saldoPendiente, 0)
      const totalPago  = activas.reduce((s, d) => s + d.pagoMensual, 0)

      // Estimar meses promedio y calcular intereses proyectados aproximados
      const mesesLibre = totalPago > 0 ? Math.ceil(totalDeuda / totalPago) : null
      
      let interesesProyectados = 0
      let alertaCotaMinima = false
      activas.forEach(d => {
        const P = d.saldoPendiente
        const A = d.pagoMensual
        const i = (d.tasaAnual / 100) / 12
        if (i > 0) {
          if (A <= i * P) {
            alertaCotaMinima = true // La cuota ni siquiera cubre los intereses
            interesesProyectados += P * i * 60 // Penalización teórica de 5 años sangrando
          } else {
            const n = Math.log(A / (A - i * P)) / Math.log(1 + i)
            interesesProyectados += (n * A) - P
          }
        }
      })
      
      // Motor Estratégico (Avalancha y Bola de Nieve)
      const deudasPorInteres = [...activas].filter(d => d.tasaAnual > 0).sort((a,b) => b.tasaAnual - a.tasaAnual)
      const deudasAsequibles = [...activas].filter(d => d.saldoPendiente > 0).sort((a,b) => a.saldoPendiente - b.saldoPendiente)
      const recAvalancha = deudasPorInteres[0]
      const recNieve     = deudasAsequibles[0]

      let strategyHTML = ''
      if (recAvalancha || recNieve) {
        strategyHTML = `
          <div style="background:var(--bg2);border-radius:12px;padding:20px;margin-bottom:20px;border-left:4px solid var(--accent)">
            <h2 style="margin:0 0 12px 0;font-size:16px"><span style="font-size:18px;margin-right:6px">💡</span>Motor Estratégico (Acelerador)</h2>
            <div class="grid-2" style="gap:16px">
              ${recAvalancha ? `
              <div style="padding:12px;background:rgba(224,92,92,0.1);border-radius:8px">
                <div style="font-size:12px;color:var(--accent3);font-weight:bold;margin-bottom:4px">🏔️ Método Avalancha (Menos intereses)</div>
                <div style="font-size:13px;color:var(--muted)">Destina todo el dinero sobrante a <b>${escapeHTML(recAvalancha.nombre)}</b> porque tiene la tasa más penalizante (${recAvalancha.tasaAnual}% EA).</div>
              </div>` : ''}
              ${recNieve && recNieve._id !== (recAvalancha ? recAvalancha._id : null) ? `
              <div style="padding:12px;background:rgba(0,208,156,0.1);border-radius:8px">
                <div style="font-size:12px;color:var(--accent);font-weight:bold;margin-bottom:4px">⛄ Método Bola de Nieve (Victoria mental)</div>
                <div style="font-size:13px;color:var(--muted)">Liquida primero <b>${escapeHTML(recNieve.nombre)}</b>. Es tu deuda más pequeña. Te dará un golpe de motivación para seguir.</div>
              </div>` : ''}
            </div>
            <div style="margin-top:12px;padding:12px;background:rgba(240, 173, 78, 0.15);border-radius:8px;font-size:13px;color:#F0AD4E">
              ${alertaCotaMinima ? 
                `⚠️ <b>¡Alerta Roja!</b> Tienes cuotas que no cubren ni los intereses mensuales. Estás pagando de más al banco infinitamente. Sube tu cuota de inmediato.` : 
                `💡 <b>Proyección Bancaria:</b> Si solo pagas la cuota mínima, terminarás regalando aprox. <b>${this.fmt(interesesProyectados)}</b> a los bancos. Haz <b>Abonos a capital</b> frecuentemente para destruir este monto.`}
            </div>
          </div>
        `
      }

      document.getElementById('v-deudas').innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
          <button class="btn btn-primary" onclick="Debts.openNewDebtModal()">+ Nueva deuda</button>
        </div>
        ${activas.length > 0 ? `
          <div class="grid-4" style="margin-bottom:20px">
            <div class="metric-card"><div class="metric-label">Deuda total</div><div class="metric-value red">${this.fmt(totalDeuda)}</div></div>
            <div class="metric-card"><div class="metric-label">Pago mensual</div><div class="metric-value yellow">${this.fmt(totalPago)}</div></div>
            <div class="metric-card"><div class="metric-label">Interés Proyectado</div><div class="metric-value" style="color:#F0AD4E">${this.fmt(interesesProyectados)}</div></div>
            <div class="metric-card"><div class="metric-label">Libre de deuda en</div><div class="metric-value green">${mesesLibre ? mesesLibre + ' meses' : '—'}</div></div>
          </div>
          ${strategyHTML}
        ` : ''}
        ${debts.length === 0 ? `
          <div class="card" style="text-align:center;padding:60px 20px">
            <div style="font-size:48px;margin-bottom:16px">🎉</div>
            <div style="font-size:16px;font-weight:600;margin-bottom:8px">Sin deudas registradas</div>
            <div style="font-size:13px;color:var(--muted);margin-bottom:20px">Si tienes deudas pendientes, regístralas para hacer seguimiento.</div>
            <button class="btn btn-primary" onclick="Debts.openNewDebtModal()">Registrar deuda</button>
          </div>` :
          debts.map(d => {
            const pct = d.porcentajePagado ?? Math.round(((d.totalOriginal - d.saldoPendiente) / d.totalOriginal) * 100)
            const priColor = d.prioridad === 'alta' ? 'var(--accent3)' : d.prioridad === 'media' ? 'var(--accent2)' : 'var(--muted)'
            const priTag   = d.prioridad === 'alta' ? 'tag-red' : d.prioridad === 'media' ? 'tag-yellow' : 'tag-green'
            return `
              <div class="debt-card">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:10px">
                    <span style="font-size:18px">🏦</span>
                    <div>
                      <div style="font-size:13px;font-weight:600">${escapeHTML(d.nombre)}</div>
                      <span class="badge-lender">${escapeHTML(d.prestamista)} · ${d.tasaAnual}% EA</span>
                    </div>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center">
                    <div class="tag ${priTag}">${d.prioridad} prioridad</div>
                    ${d.estado === 'pagada' ? `
                      <div class="tag tag-green">✅ Pagada</div>
                      <button class="btn btn-ghost" style="padding:4px 8px;font-size:12px;color:var(--accent3)" title="Eliminar deuda finalizada" onclick="Debts._deleteDebt('${d._id}', '${escapeHTML(d.nombre).replace(/'/g, "\\'")}')">🗑️ Eliminar</button>
                    ` : `<button class="btn btn-ghost" style="padding:4px 10px;font-size:12px;border:1px solid var(--border)" onclick="Debts.openAbonoModal('${d._id}', '${escapeHTML(d.nombre).replace(/'/g, "\\'")}', ${d.saldoPendiente})">💵 Abonar</button>`}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                  <span style="font-size:12px;color:var(--muted)">Saldo pendiente</span>
                  <span style="font-size:13px;font-weight:600;color:${priColor}">${this.fmt(d.saldoPendiente)}</span>
                </div>
                <div class="progress-bar" style="margin-top:0"><div class="progress-fill" style="width:${pct}%;background:${priColor}"></div></div>
                <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--muted)">
                  <span>${pct}% pagado de ${this.fmt(d.totalOriginal)}</span>
                  <span>Cuota: ${this.fmt(d.pagoMensual)}/mes</span>
                </div>
              </div>`
          }).join('')}`
    } catch(err) {
      document.getElementById('v-deudas').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  openNewDebtModal() {
    const { Modal } = window
    Modal.open(`
      <div class="modal-title">Registrar deuda <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div class="input-group">
        <label class="input-label">Nombre de la deuda</label>
        <input class="input-field" id="dNombre" placeholder="Ej: Tarjeta Visa, Préstamo bancario..." />
      </div>
      <div class="input-group">
        <label class="input-label">Prestamista / Entidad</label>
        <input class="input-field" id="dPrestamista" placeholder="Ej: Bancolombia, Davivienda..." />
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Deuda total original ($)</label>
          <input class="input-field" id="dTotal" type="number" placeholder="5000000" min="1" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Saldo pendiente ($)</label>
          <input class="input-field" id="dSaldo" type="number" placeholder="5000000" min="0" />
        </div>
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Tasa anual (% EA)</label>
          <input class="input-field" id="dTasa" type="number" placeholder="24" min="0" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Cuota mensual ($)</label>
          <input class="input-field" id="dPago" type="number" placeholder="250000" min="0" />
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Prioridad</label>
        <select class="input-field" id="dPrioridad">
          <option value="alta">Alta</option>
          <option value="media" selected>Media</option>
          <option value="baja">Baja</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Debts._createDebt()">Registrar deuda</button>
    `)
  },

  async _createDebt() {
    const nombre       = document.getElementById('dNombre').value.trim()
    const prestamista  = document.getElementById('dPrestamista').value.trim()
    const totalOriginal = Number(document.getElementById('dTotal').value)
    const saldoPendiente = Number(document.getElementById('dSaldo').value)
    const tasaAnual    = Number(document.getElementById('dTasa').value)
    const pagoMensual  = Number(document.getElementById('dPago').value)
    const prioridad    = document.getElementById('dPrioridad').value
    if (!nombre || !prestamista || !totalOriginal) { alert('Completa los campos requeridos.'); return }
    try {
      await API.post('/debts', { nombre, prestamista, totalOriginal, saldoPendiente: saldoPendiente || totalOriginal, tasaAnual, pagoMensual, prioridad })
      window.Modal.close()
      await this._loadDebts()
    } catch(err) { alert('Error: ' + err.message) }
  },

  openAbonoModal(id, nombre, saldo) {
    const { Modal } = window
    Modal.open(`
      <div class="modal-title">Hacer Abono <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:16px">
        Registra el dinero que enviaste para bajar la deuda <b>${escapeHTML(nombre)}</b>. Se registrará automáticamente como un gasto en tus transacciones.
      </div>
      <div class="input-group">
        <label class="input-label">Monto del abono ($)</label>
        <input class="input-field" id="abonoMonto" type="number" placeholder="Ej: 500000" min="1" />
      </div>
      <div class="input-group">
        <label class="input-label">Descripción (Opcional)</label>
        <input class="input-field" id="abonoDesc" placeholder="Ej: Pago quincenal extra" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Debts._submitAbono('${id}', ${saldo})">Aplicar Abono</button>
    `)
  },

  async _submitAbono(id, saldoBase) {
    const monto = Number(document.getElementById('abonoMonto').value)
    const descripcion = document.getElementById('abonoDesc').value.trim()
    
    if(!monto || monto <= 0) return window.Toast?.show('Ingresa un monto válido', 'error') || alert('Monto inválido')
    
    try {
      await API.post(`/debts/${id}/abonar`, { monto, descripcion })
      window.Modal.close()
      
      // Efecto Gamificación Extremo
      if (monto >= Number(saldoBase)) {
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
        if(window.Toast) window.Toast.show('¡Felicidades! Has liquidado tu deuda 🏆', 'success')
      } else {
        if(window.Toast) window.Toast.show('Abono registrado con éxito', 'success')
      }

      await this._loadDebts()
    } catch(err) {
      if(window.Toast) window.Toast.show(err.message, 'error')
      else alert(err.message)
    }
  },

  async _deleteDebt(id, name) {
    if (!confirm(`¿Eliminar definitivamente la deuda "${name}" de tu historial?`)) return
    try {
      await API.delete(`/debts/${id}`)
      if(window.Toast) window.Toast.show('Deuda eliminada de tu historial', 'success')
      await this._loadDebts()
    } catch(err) {
      if(window.Toast) window.Toast.show(err.message, 'error')
    }
  }
}
window.Debts = Debts
