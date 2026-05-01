// views/Budget.js
import { API } from '../../services/api.js'

const PERIODS = {
  'Diario': 30,
  'Semanal': 4,
  'Quincenal': 2,
  'Mensual': 1,
  'Bimestral': 1/2,
  'Trimestral': 1/3,
  'Semestral': 1/6,
  'Anual': 1/12
}

export const Budget = {
  _plan: null,
  _tab: 'input',
  _cats: ['Casa', 'Comida', 'Familia', 'Transporte', 'Viajes', 'Deudas', 'Salud', 'Suscripciones', 'Cuidado personal', 'Entretenimiento', 'Otros'],

  fmt(n) { return '$' + Math.abs(n || 0).toLocaleString('es-CO', {maximumFractionDigits:0}) },

  async render() {
    document.getElementById('v-presupuesto').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando simulador de presupuesto...</div>`
    try {
      this._plan = await API.get('/budget-plan')
      if (!this._plan.ingresos) this._plan.ingresos = []
      if (!this._plan.gastos) this._plan.gastos = []
      if (!this._plan.metaAhorroPorcentaje) this._plan.metaAhorroPorcentaje = 15
      
      this.renderTabs()
    } catch(err) {
      document.getElementById('v-presupuesto').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  renderTabs() {
    document.getElementById('v-presupuesto').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <div class="tabs" style="margin:0;max-width:500px">
          <div class="tab ${this._tab==='input'?'active':''}" onclick="Budget.setTab('input')">📝 Plantilla de Datos</div>
          <div class="tab ${this._tab==='results'?'active':''}" onclick="Budget.setTab('results')">📊 Diagnóstico Financiero</div>
        </div>
        <div style="display:flex;gap:10px">
          ${this._tab === 'results' ? '<button class="btn btn-ghost" onclick="Budget.limpiarSimulador()">🧹 Limpiar</button>' : ''}
          <button class="btn btn-primary" onclick="Budget.savePlan()">💾 Guardar Simulador</button>
        </div>
      </div>
      <div id="budget-content"></div>
    `
    this.renderContent()
  },

  async setTab(tab) {
    this._tab = tab
    if (tab === 'results') {
      try {
        const p = await API.get('/budget-plan')
        this._plan = p
        if (!this._plan.ingresos) this._plan.ingresos = []
        if (!this._plan.gastos) this._plan.gastos = []
        this._plan.metaAhorroPorcentaje = this._plan.metaAhorroPorcentaje || 15
      } catch(e) {}
    }
    this.renderTabs()
  },

  renderContent() {
    const c = document.getElementById('budget-content')
    if (this._tab === 'input') c.innerHTML = this.htmlInputTab()
    else c.innerHTML = this.htmlResultsTab()
  },

  // ─── TAB 1: ENTRADA DE DATOS ───────────────────────────────────────────────

  htmlInputTab() {
    const totalIngresos = this.calcTotalIngresos()
    const totalGastos   = this.calcTotalGastos()
    const metaMonto     = totalIngresos * (this._plan.metaAhorroPorcentaje / 100)
    const porAsignar    = totalIngresos - totalGastos - metaMonto

    let colorPorAsignar = 'var(--accent)'
    let statusTexto = '¡Todo asignado perfecto!'
    if(porAsignar > 0) { colorPorAsignar = 'var(--green)'; statusTexto = 'Dinero sin trabajo. Asígnalo a una meta o gasto.' }
    if(porAsignar < 0) { colorPorAsignar = 'var(--accent3)'; statusTexto = 'Estás presupuestando más dinero del que ganas. Ajusta.' }

    let ingHTML = this._plan.ingresos.map((ing, i) => `
      <div class="grid-4" style="gap:10px;margin-bottom:8px;align-items:center">
        <input class="input-field" style="margin:0" value="${ing.concepto}" onchange="Budget.updateIngreso(${i}, 'concepto', this.value)" placeholder="Concepto (ej. Salario)" />
        <select class="input-field" style="margin:0" onchange="Budget.updateIngreso(${i}, 'tipo', this.value)">
          <option value="Fijo" ${ing.tipo==='Fijo'?'selected':''}>Fijo</option>
          <option value="Variable" ${ing.tipo==='Variable'?'selected':''}>Variable</option>
        </select>
        <input class="input-field" style="margin:0" type="number" value="${ing.monto}" onchange="Budget.updateIngreso(${i}, 'monto', this.value)" placeholder="Monto" />
        <button class="btn" style="color:var(--accent3)" onclick="Budget.deleteIngreso(${i})">🗑️</button>
      </div>
    `).join('')

    let gastosHTML = this._cats.map(cat => {
      const catGastos = this._plan.gastos.filter(g => g.categoria === cat)
      const rows = catGastos.map(g => {
        const i = this._plan.gastos.indexOf(g)
        const gMensual = (g.monto * PERIODS[g.periodicidad]).toFixed(0)
        return `
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:6px 0"><input class="input-field" style="margin:0;padding:4px;font-size:12px" value="${g.concepto}" onchange="Budget.updateGasto(${i},'concepto',this.value)" placeholder="Concepto" /></td>
            <td style="text-align:center"><input type="checkbox" ${g.esFijo?'checked':''} onchange="Budget.updateGasto(${i},'esFijo',this.checked)"></td>
            <td style="text-align:center"><input type="checkbox" ${g.pagoTarjeta?'checked':''} onchange="Budget.updateGasto(${i},'pagoTarjeta',this.checked)"></td>
            <td style="text-align:center"><input type="checkbox" ${g.esHormiga?'checked':''} onchange="Budget.updateGasto(${i},'esHormiga',this.checked)"></td>
            <td>
              <select class="input-field" style="margin:0;padding:4px;font-size:12px" onchange="Budget.updateGasto(${i},'periodicidad',this.value)">
                ${Object.keys(PERIODS).map(p => `<option value="${p}" ${g.periodicidad===p?'selected':''}>${p}</option>`).join('')}
              </select>
            </td>
            <td><input class="input-field" type="number" style="margin:0;padding:4px;font-size:12px" value="${g.monto}" onchange="Budget.updateGasto(${i},'monto',this.value)"></td>
            <td style="text-align:right;font-weight:bold;color:var(--muted)">${this.fmt(gMensual)}</td>
            <td style="text-align:right"><button class="btn" style="padding:2px 6px;color:var(--accent3)" onclick="Budget.deleteGasto(${i})">✕</button></td>
          </tr>
        `
      }).join('')

      const totalMensual = catGastos.reduce((acc, g) => acc + (g.monto * PERIODS[g.periodicidad]), 0)

      return `
        <div class="card" style="margin-bottom:16px;overflow-x:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h3 style="margin:0;font-size:15px;color:var(--accent)">${cat}</h3>
            <span style="font-weight:bold">Total Categoría: ${this.fmt(totalMensual)}</span>
          </div>
          <table style="width:100%;font-size:12px;border-collapse:collapse;min-width:600px">
            <thead>
              <tr style="text-align:left;color:var(--muted);border-bottom:1px solid var(--border)">
                <th style="padding-bottom:6px">Concepto</th>
                <th style="padding-bottom:6px;text-align:center">¿Fijo?</th>
                <th style="padding-bottom:6px;text-align:center">¿Tarjeta?</th>
                <th style="padding-bottom:6px;text-align:center">🐜 Hormiga?</th>
                <th style="padding-bottom:6px">Periodicidad</th>
                <th style="padding-bottom:6px">Monto (Periodo)</th>
                <th style="padding-bottom:6px;text-align:right">Gasto Mensual</th>
                <th style="padding-bottom:6px"></th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <button class="btn btn-ghost" style="margin-top:10px;font-size:11px" onclick="Budget.addGasto('${cat}')">+ Agregar concepto a ${cat}</button>
        </div>
      `
    }).join('')

    return `
      <!-- YNAB Zero-Based Header -->
      <div style="background:var(--bg2);border:1px solid ${colorPorAsignar};border-radius:12px;padding:20px;text-align:center;margin-bottom:20px;box-shadow:0 8px 16px rgba(0,0,0,0.1)">
        <h2 style="margin:0;font-size:14px;color:var(--muted);text-transform:uppercase;letter-spacing:1px">Dinero restante por asignar</h2>
        <div style="font-size:42px;font-weight:900;color:${colorPorAsignar};margin:8px 0">${this.fmt(porAsignar)}</div>
        <div style="font-size:14px;color:${colorPorAsignar}">${statusTexto}</div>
      </div>

      <div style="background:rgba(21, 194, 151, 0.1);border:1px solid var(--accent);border-radius:12px;padding:20px;margin-bottom:20px">
        <h2 style="margin:0 0 10px 0;font-size:18px;color:var(--accent)">Configuración Principal</h2>
        <div class="grid-2" style="gap:20px">
          <div>
            <label class="input-label">¿Qué porcentaje (%) de tus ingresos quieres ahorrar?</label>
            <input class="input-field" type="number" min="0" max="100" value="${this._plan.metaAhorroPorcentaje}" onchange="Budget.updateMeta(this.value)">
          </div>
          <div style="display:flex;flex-direction:column;justify-content:center">
            <div style="font-size:12px;color:var(--muted)">Si ganas $1M y ahorras 15% lograrás $150k.</div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;align-items:center">
          <h2 style="margin:0;font-size:18px">Ingresos Promedio Mensuales</h2>
          <button class="btn btn-ghost" onclick="Budget.addIngreso()">+ Añadir Ingreso</button>
        </div>
        ${ingHTML || '<div style="color:var(--muted);font-size:13px;padding:10px 0">No has agregado ingresos.</div>'}
        <div style="text-align:right;margin-top:10px;font-size:16px;font-weight:bold;color:var(--accent)">
          Total Ingresos Mensuales: ${this.fmt(this.calcTotalIngresos())}
        </div>
      </div>

      <h2 style="font-size:18px;margin-top:20px;margin-bottom:12px">Detalle de Gastos por Categoría</h2>
      ${gastosHTML}
    `
  },

  // ─── TAB 2: RESULTADOS Y DIAGNÓSTICO ──────────────────────────────────────

  htmlResultsTab() {
    const totalIngresos = this.calcTotalIngresos()
    const totalGastos   = this.calcTotalGastos()
    const saldoLiquido  = totalIngresos - totalGastos
    const metaMonto     = totalIngresos * (this._plan.metaAhorroPorcentaje / 100)
    
    // Hormigas
    const hormigas = this._plan.gastos.filter(g => g.esHormiga)
    const totalHormigaMensual = hormigas.reduce((acc, g) => acc + (g.monto * PERIODS[g.periodicidad]), 0)
    const presupuestoHormigaSugerido = totalIngresos * 0.10 // Regla dura: 10% de ingresos sugerido para hormigas maximo
    
    const cumpleMeta = saldoLiquido >= metaMonto

    // Recomendaciones lógicas
    let alertas = []
    if (totalGastos > totalIngresos) {
      alertas.push(`<div style="padding:12px;background:rgba(224,92,92,0.15);color:var(--accent3);border-radius:8px;margin-bottom:10px">
        🚨 <b>Déficit detectado:</b> Estás gastando más de lo que ingresas. Necesitas recortar de inmediato tus gastos variables o reducir los gastos fijos.
      </div>`)
    }
    if (totalHormigaMensual > presupuestoHormigaSugerido) {
      alertas.push(`<div style="padding:12px;background:rgba(240, 173, 78, 0.15);color:#F0AD4E;border-radius:8px;margin-bottom:10px">
        🐜 <b>Alerta Hormiga:</b> Estás destinando ${this.fmt(totalHormigaMensual)} a gastos hormiga. Sugerimos no pasar de ${this.fmt(presupuestoHormigaSugerido)}. ¡Cuida tus cafés y antojos diarios!
      </div>`)
    }
    
    const gastosPorCat = {}
    this._plan.gastos.forEach(g => {
      if(!gastosPorCat[g.categoria]) gastosPorCat[g.categoria] = 0
      gastosPorCat[g.categoria] += (g.monto * PERIODS[g.periodicidad])
    })
    
    // Sort reverse para hallar el gasto mas gordo
    const topCat = Object.entries(gastosPorCat).sort((a,b)=>b[1]-a[1])[0]
    if (topCat && topCat[1] > totalIngresos * 0.4) {
      alertas.push(`<div style="padding:12px;background:rgba(240, 173, 78, 0.15);color:#F0AD4E;border-radius:8px;margin-bottom:10px">
        📈 <b>Alto gasto en ${topCat[0]}:</b> Representa más del 40% de tus ingresos. Evalúa si es posible reducir este renglón general.
      </div>`)
    }

    if(alertas.length === 0 && cumpleMeta && totalIngresos > 0) {
      alertas.push(`<div style="padding:12px;background:rgba(21, 194, 151, 0.15);color:var(--accent);border-radius:8px;margin-bottom:10px">
        🌟 <b>¡Finanzas Sanas!</b> Tus gastos son saludables, no exceden a tu límite y garantizas tu meta de ahorro por completo. Sigue así.
      </div>`)
    }

    // Si está vacío, mostrar mensaje de invitación
    if (totalIngresos === 0 && totalGastos === 0) {
       alertas.push(`<div style="text-align:center;padding:20px;color:var(--muted);font-size:13px">
         📝 Llena tus ingresos y gastos en la pestaña "Plantilla de Datos" para ver tus recomendaciones.
       </div>`)
    }

    return `
      <div class="grid-3" style="margin-bottom:20px">
        <div class="metric-card">
          <div class="metric-label">Total Ingresos Mes</div>
          <div class="metric-value">${this.fmt(totalIngresos)}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Total Gastos Mes</div>
          <div class="metric-value yellow">${this.fmt(totalGastos)}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Balance para Ahorrar</div>
          <div class="metric-value ${saldoLiquido >= metaMonto ? 'green' : (saldoLiquido > 0 ? 'yellow' : 'red')}">${this.fmt(saldoLiquido)}</div>
        </div>
      </div>

      <div class="grid-2" style="gap:20px;margin-bottom:20px">
        <div class="card" style="border:1px solid ${cumpleMeta ? 'var(--accent)' : 'var(--accent3)'}">
          <h2 style="font-size:18px;margin-top:0">🎯 Evaluación de tu Meta</h2>
          <div style="font-size:14px;color:var(--muted);margin-bottom:16px">
            Planeas ahorrar el <b>${this._plan.metaAhorroPorcentaje}%</b> de tus ingresos.<br/>
            Monto a ahorrar necesario: <b>${this.fmt(metaMonto)}</b>
          </div>
          ${cumpleMeta ? 
            `<div style="font-size:16px;color:var(--accent);font-weight:bold">👏 ¡Bien! Puedes lograr tus metas de ahorro y hasta darte un gustito.</div>` : 
            `<div style="font-size:16px;color:var(--accent3);font-weight:bold">⚠️ ¡Cuidado! Tu saldo restante es de ${this.fmt(saldoLiquido)}. Te faltan ${this.fmt(metaMonto - saldoLiquido)} para llegar a la meta mensual. Debes recortar gastos.</div>`
          }
        </div>

        <div class="card">
          <h2 style="font-size:18px;margin-top:0">🐜 Gastos Hormiga</h2>
          <div style="font-size:13px;color:var(--muted);margin-bottom:12px">
            Tus gastos pequeños y escapes de dinero diarios/semanales totalizan:
            <div style="font-size:24px;color:var(--yellow);font-weight:bold;margin:8px 0">${this.fmt(totalHormigaMensual)} mes</div>
          </div>
          <div style="font-size:13px;">
            <b>Presupuesto al mes para hormigas ideal:</b> ${this.fmt(presupuestoHormigaSugerido)}<br/><br/>
            <b>Regla diaria:</b> Puedes gastar máximo al día <b>${this.fmt(presupuestoHormigaSugerido / 30)}</b>
          </div>
        </div>
      </div>

      <div class="section-title">Recomendaciones y Mejoras</div>
      ${alertas.join('')}
    `
  },

  // ─── LOGIC & HANDLERS ─────────────────────────────────────────────────────

  calcTotalIngresos() {
    return this._plan.ingresos.reduce((acc, i) => acc + Number(i.monto), 0)
  },

  calcTotalGastos() {
    return this._plan.gastos.reduce((acc, g) => acc + (Number(g.monto) * PERIODS[g.periodicidad]), 0)
  },

  updateMeta(val) {
    this._plan.metaAhorroPorcentaje = Number(val)
    this.renderContent()
  },

  addIngreso() {
    this._plan.ingresos.push({ concepto: '', tipo: 'Fijo', monto: 0 })
    this.renderContent()
  },

  updateIngreso(index, field, value) {
    if(field === 'monto') value = Number(value)
    this._plan.ingresos[index][field] = value
    this.renderContent()
  },

  deleteIngreso(index) {
    this._plan.ingresos.splice(index, 1)
    this.renderContent()
  },

  addGasto(cat) {
    this._plan.gastos.push({
      categoria: cat,
      concepto: '',
      esFijo: false,
      pagoTarjeta: false,
      esHormiga: false,
      periodicidad: 'Mensual',
      monto: 0
    })
    this.renderContent()
  },

  updateGasto(index, field, value) {
    if(field === 'monto') value = Number(value)
    this._plan.gastos[index][field] = value
    this.renderContent()
  },

  deleteGasto(index) {
    this._plan.gastos.splice(index, 1)
    this.renderContent()
  },

  async savePlan() {
    try {
      const btn = document.querySelector('button[onclick="Budget.savePlan()"]')
      const prev = btn.innerHTML
      btn.innerHTML = 'Guardando...'
      btn.disabled = true

      await API.put('/budget-plan', this._plan)
      if(window.Toast) window.Toast.show('¡Simulador guardado con éxito!', 'success')
      
      if (this._tab === 'input') {
        this._plan.ingresos = []
        this._plan.gastos = []
        this._plan.metaAhorroPorcentaje = 15
        this.renderContent()
      }
      
      btn.innerHTML = prev
      btn.disabled = false
    } catch(err) {
      if(window.Toast) window.Toast.show('Error guardando plan: ' + err.message, 'error')
      const btn = document.querySelector('button[onclick="Budget.savePlan()"]')
      btn.innerHTML = '💾 Guardar Simulador'
      btn.disabled = false
    }
  },

  async limpiarSimulador() {
    if(confirm('¿Limpiar toda tu simulación guardada para iniciar en blanco?')) {
      this._plan.ingresos = []
      this._plan.gastos = []
      this._plan.metaAhorroPorcentaje = 15
      // Vaciar también la DB para que se reinicie
      try { await API.put('/budget-plan', this._plan) } catch(e) {}
      this.renderContent()
      if(window.Toast) window.Toast.show('Simulador limpio. Listo para otra prueba.', 'success')
    }
  }
}

window.Budget = Budget
