// views/CreditCards.js
import { API } from '../../services/api.js'

export const CreditCards = {
  _cards: [],
  _gastoMensualTotal: 0, // Input context

  fmt(n) { return '$' + Math.abs(n || 0).toLocaleString('es-CO', {maximumFractionDigits:0}) },

  async render() {
    document.getElementById('v-tarjetas').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando gestión de tarjetas...</div>`
    await this._loadCards()
  },

  async _loadCards() {
    try {
      this._cards = await API.get('/credit-cards')
      this.renderView()
    } catch(err) {
      document.getElementById('v-tarjetas').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  calcularProyeccion(saldo, tasa, estrategia) {
    if (estrategia === 'Pago todo el saldo') return { interesMensual: 0, meses: 0, feedback: '👏¡Bien! Esa es la mejor manera de usar tus tarjetas.', clase: 'green' }
    if (estrategia === 'Dejé de Pagar') {
      const interesMensual = saldo * (tasa / 100) / 12
      return { interesMensual, meses: 'Infinito', feedback: '⛔ ¡Cuidado! Te cobrarán intereses moratorios.', clase: 'red' }
    }
    
    // Pago Mínimo o Parcial
    const tasaMensual = (tasa / 100) / 12;
    const interesMensual = saldo * tasaMensual;
    
    let balance = saldo;
    let meses = 0;
    
    // Asunción de mercado: Pago mínimo cubre los intereses + 1.5% de capital
    const factorCapital = estrategia === 'Pago Mínimo' ? 0.015 : 0.04; 

    while (balance > 100 && meses < 360) {
      let instInteres = balance * tasaMensual;
      let pagoDiario = instInteres + (balance * factorCapital);
      // Fija un piso de pago mínimo pequeño para no tender a infinito asintóticamente
      pagoDiario = Math.max(pagoDiario, 5000); 
      
      let amortizacion = pagoDiario - instInteres;
      if (amortizacion <= 0) return { interesMensual, meses: 'Infinito', feedback: '⚠️ Considera refinanciar tu tarjeta urgentemente.', clase: 'yellow' }
      
      balance -= amortizacion;
      meses++;
    }

    if (meses >= 360) return { interesMensual, meses: '+30 años', feedback: '⚠️ Considera refinanciar tu tarjeta.', clase: 'yellow' }
    
    return { 
      interesMensual, 
      meses, 
      feedback: estrategia === 'Pago Mínimo' ? '⚠️ Considera refinanciar tu tarjeta o sumar a tu pago mensual.' : '💡 Vas por buen camino, pero podrías acelerarlo.', 
      clase: 'yellow' 
    }
  },

  renderView() {
    const totalSaldo = this._cards.reduce((acc, c) => acc + c.saldoActual, 0)
    const totalLinea = this._cards.reduce((acc, c) => acc + c.lineaCredito, 0)
    
    let totalInteresProyectado = 0
    const filas = this._cards.map(c => {
      const proj = this.calcularProyeccion(c.saldoActual, c.tasaAnual, c.estrategiaPago)
      totalInteresProyectado += proj.interesMensual
      
      return `
        <tr style="border-bottom:1px solid var(--border)">
          <td style="padding:10px 8px;font-weight:600">${c.banco}</td>
          <td style="padding:10px 8px">${c.nombreTarjeta}</td>
          <td style="padding:10px 8px;text-align:center">${c.tasaAnual}%</td>
          <td style="padding:10px 8px;text-align:right">${this.fmt(c.saldoActual)}</td>
          <td style="padding:10px 8px;text-align:right">${this.fmt(c.lineaCredito)}</td>
          <td style="padding:10px 8px;text-align:center">${c.diaCorte}</td>
          <td style="padding:10px 8px;text-align:center">${c.diaPago}</td>
          <td style="padding:10px 8px">
            <span class="tag tag-${c.estrategiaPago === 'Pago todo el saldo' ? 'green' : (c.estrategiaPago === 'Dejé de Pagar' ? 'red' : 'yellow')}">${c.estrategiaPago}</span>
          </td>
          <td style="padding:10px 8px;text-align:right;color:var(--accent3)">${proj.interesMensual > 0 ? this.fmt(proj.interesMensual) : '-'}</td>
          <td style="padding:10px 8px;text-align:center;font-weight:bold">${proj.meses !== 0 ? proj.meses : '-'}</td>
          <td style="padding:10px 8px;color:var(--${proj.clase});font-size:11px">${proj.feedback}</td>
          <td style="padding:10px 8px;text-align:center">
             <button class="btn" style="padding:2px 6px;color:var(--accent3);font-size:12px" onclick="CreditCards.borrarTarjeta('${c._id}')">✕</button>
          </td>
        </tr>
      `
    }).join('')

    const porcentajeUso = totalLinea > 0 ? ((totalSaldo / totalLinea) * 100).toFixed(1) : 0
    let usoFeedback = porcentajeUso === 0 ? '' : 
        (porcentajeUso < 30 ? '<span style="color:var(--accent)">👏 ¡Buen nivel de uso de tus tarjetas!</span>' : '<span style="color:var(--accent3)">⚠️ Nivel de uso alto, cuida tu calificación crediticia.</span>')

    document.getElementById('v-tarjetas').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <div>
          <h1 style="margin:0;font-size:24px">Gestión de Tarjetas de Crédito</h1>
          <div style="color:var(--muted);font-size:14px">Calculadora de simulaciones y saldo revolving.</div>
        </div>
        <button class="btn btn-primary" onclick="CreditCards.openModal()">+ Agregar Tarjeta</button>
      </div>

      <div class="card" style="margin-bottom:20px;overflow-x:auto;">
        <table style="width:100%;font-size:12px;border-collapse:collapse;min-width:1000px">
          <thead>
            <tr style="text-align:left;color:var(--muted);border-bottom:1px solid var(--border)">
              <th style="padding-bottom:10px">Banco</th>
              <th style="padding-bottom:10px">Tarjeta</th>
              <th style="padding-bottom:10px;text-align:center">Tasa promedio*</th>
              <th style="padding-bottom:10px;text-align:right">Saldo Actual</th>
              <th style="padding-bottom:10px;text-align:right">Línea de crédito</th>
              <th style="padding-bottom:10px;text-align:center">Corte (Día)</th>
              <th style="padding-bottom:10px;text-align:center">Pago (Día)</th>
              <th style="padding-bottom:10px">Estrategia</th>
              <th style="padding-bottom:10px;text-align:right">Intereses ⚠️</th>
              <th style="padding-bottom:10px;text-align:center">Meses (Mínimo)</th>
              <th style="padding-bottom:10px">Consejo Financiero</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${filas || '<tr><td colspan="12" style="text-align:center;padding:40px;color:var(--muted)">Sin tarjetas de crédito agregadas.</td></tr>'}
          </tbody>
          <tfoot style="border-top:2px solid var(--border);font-weight:bold">
            <tr>
              <td colspan="3" style="padding:10px 8px;text-align:right">Totales:</td>
              <td style="padding:10px 8px;text-align:right">${this.fmt(totalSaldo)}</td>
              <td style="padding:10px 8px;text-align:right">${this.fmt(totalLinea)}</td>
              <td colspan="3"></td>
              <td style="padding:10px 8px;text-align:right;color:var(--accent3)">${this.fmt(totalInteresProyectado)}</td>
              <td colspan="3"></td>
            </tr>
          </tfoot>
        </table>
        <div style="font-size:11px;color:var(--muted);margin-top:10px">* Las tasas de interés mostradas son promedio. El cálculo asume que el pago mínimo cubre los intereses más el ~1.5% del capital.</div>
      </div>

      <div class="grid-2" style="gap:20px;margin-bottom:20px">
        <div class="card">
          <h2 style="font-size:16px;margin:0 0 16px 0">Indicadores Macro</h2>
          <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding-bottom:8px;margin-bottom:8px">
            <span style="color:var(--muted)">Gasto promedio mensual:</span>
            <span><input id="ccGastoMensual" class="input-field" type="number" style="margin:0;padding:4px;width:100px;text-align:right;font-size:12px" value="${this._gastoMensualTotal}" onchange="CreditCards.actualizarGasto(this.value)" placeholder="Ej. 45000"></span>
          </div>
          <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding-bottom:8px;margin-bottom:8px">
            <span style="color:var(--muted)">% Uso de Línea Consolidada:</span>
            <span style="font-weight:bold">${porcentajeUso}%</span>
          </div>
          <div style="margin-top:16px;display:flex;justify-content:space-between">
            ${usoFeedback}
            <a href="#" style="color:var(--accent2);text-decoration:none;font-size:12px">➡️ Aprende más sobre score</a>
          </div>
        </div>

        <div class="card" style="background:var(--bg2);border:1px dashed var(--accent2)">
          <div style="display:flex;gap:16px;align-items:center">
            <div style="font-size:40px">💳</div>
            <div>
              <div style="font-size:15px;font-weight:bold;color:var(--accent2);margin-bottom:6px">Si estás pagando intereses en tus tarjetas...</div>
              <div style="font-size:13px;line-height:1.4">
                Ahorra dinero cada mes y sal de tu deuda en <b>Digitt.com</b> (Consolidadora).
                <br/><br/>
                <a href="#" style="color:white;text-decoration:underline">💡 Así puedes ahorrar en intereses</a>
                &nbsp;|&nbsp;
                <a href="#" style="color:white;text-decoration:underline">🤓 ¿Cómo se calculan?</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  },

  actualizarGasto(val) {
    this._gastoMensualTotal = Number(val)
  },

  openModal() {
    window.Modal.open(`
      <div class="modal-title">Agregar Tarjeta de Crédito <span class="modal-close" onclick="Modal.close()">✕</span></div>
      
      <div class="grid-2" style="gap:10px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Banco</label>
          <input class="input-field" id="ccBanco" placeholder="Ej: BBVA Bancomer" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Tarjeta (Tipo/Color)</label>
          <input class="input-field" id="ccNombre" placeholder="Ej: Azul, The Platinum..." />
        </div>
      </div>

      <div class="grid-3" style="gap:10px;margin-top:12px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Tasa Promedio (%)</label>
          <input class="input-field" id="ccTasa" type="number" placeholder="57" min="0" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Saldo Actual</label>
          <input class="input-field" id="ccSaldo" type="number" placeholder="16000" min="0" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Línea de Crédito</label>
          <input class="input-field" id="ccLinea" type="number" placeholder="85000" min="0" />
        </div>
      </div>

      <div class="grid-2" style="gap:10px;margin-top:12px">
        <div class="input-group" style="margin:0">
          <label class="input-label">Día de Corte</label>
          <input class="input-field" id="ccCorte" type="number" placeholder="12" min="1" max="31" />
        </div>
        <div class="input-group" style="margin:0">
          <label class="input-label">Día de Pago Máx</label>
          <input class="input-field" id="ccPago" type="number" placeholder="1" min="1" max="31" />
        </div>
      </div>

      <div class="input-group" style="margin-top:12px">
        <label class="input-label">¿Cómo pagas tus tarjetas?</label>
        <select class="input-field" id="ccEstrategia">
          <option value="Pago todo el saldo">Pago todo el saldo (Soy totalero)</option>
          <option value="Pago Mínimo">Pago Mínimo</option>
          <option value="Pago parcial" selected>Pago parcial (Más del mínimo)</option>
          <option value="Dejé de Pagar">Dejé de Pagar</option>
        </select>
      </div>

      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="CreditCards.saveCard()">Registrar Tarjeta</button>
    `)
  },

  async saveCard() {
    const banco = document.getElementById('ccBanco').value.trim()
    const nombreTarjeta = document.getElementById('ccNombre').value.trim()
    const tasaAnual = Number(document.getElementById('ccTasa').value)
    const saldoActual = Number(document.getElementById('ccSaldo').value)
    const lineaCredito = Number(document.getElementById('ccLinea').value)
    const diaCorte = Number(document.getElementById('ccCorte').value)
    const diaPago = Number(document.getElementById('ccPago').value)
    const estrategiaPago = document.getElementById('ccEstrategia').value

    if (!banco || !nombreTarjeta) { window.Toast.show('Por favor llena los datos del banco y tarjeta.', 'error'); return }
    
    try {
      await API.post('/credit-cards', { banco, nombreTarjeta, tasaAnual, saldoActual, lineaCredito, diaCorte, diaPago, estrategiaPago })
      window.Modal.close()
      await this._loadCards()
      window.Toast.show('Tarjeta registrada exitosamente', 'success')
    } catch(e) {
       window.Toast.show(e.message || 'Fallo de registro', 'error')
    }
  },

  async borrarTarjeta(id) {
    if(!confirm('¿Eliminar esta tarjeta?')) return
    try {
      await API.delete(`/credit-cards/${id}`)
      await this._loadCards()
      window.Toast.show('Tarjeta eliminada', 'success')
    } catch(e) {
      window.Toast.show(e.message || 'Error al eliminar', 'error')
    }
  }
}

window.CreditCards = CreditCards
