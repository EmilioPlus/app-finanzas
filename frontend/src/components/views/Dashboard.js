// views/Dashboard.js
import { API } from '../../services/api.js'
import { Auth } from '../auth/Auth.js'

export const Dashboard = {
  fmt(n) { return '$' + Math.abs(n).toLocaleString('es-CO') },

  async render() {
    const now = new Date()
    const year  = now.getFullYear()
    const month = now.getMonth() + 1
    const user  = Auth.getUser()

    // Mostrar esqueleto mientras carga
    document.getElementById('v-dashboard').innerHTML = `
      <div class="grid-4">
        ${['Saldo total','Ingresos mes','Gastos mes','Ahorro neto'].map(l => `
          <div class="metric-card">
            <div class="metric-label">${l}</div>
            <div class="metric-value" style="color:var(--muted);font-size:18px">Cargando...</div>
          </div>`).join('')}
      </div>`

    try {
      const [summary, cats, trend, txRes, goalsRes, ccRes, debtsRes] = await Promise.all([
        API.get(`/reports/monthly?year=${year}&month=${month}`),
        API.get(`/reports/categories?year=${year}&month=${month}`),
        API.get(`/reports/trend?months=6`),
        API.get(`/transactions?limit=4&page=1`),
        API.get(`/goals`),
        API.get(`/credit-cards`).catch(()=>([])),
        API.get(`/debts`).catch(()=>({data:[]}))
      ])

      const txs     = txRes.items || txRes.data || txRes.transactions || []
      const goals   = (goalsRes.data || goalsRes || []).filter(g => g.estado === 'activa').slice(0,3)
      const cCards  = ccRes || []
      const debts   = debtsRes.data || debtsRes || []

      const saldoLiquidoMes = summary.ingresos - summary.gastos
      const trendData = (trend.trend || []).slice(-6)

      // Cálculo de Patrimonio Neto (Net Worth)
      // Activos = Ahorro histórico (simplificaremos a todo el ahorro de las metas o podemos poner 0 temporal)
      // Para efectos estéticos de Net Worth sumaremos los saldos que puedan reportarse
      let totalDeudas = 0
      debts.forEach(d => { if(d.estado === 'activa') totalDeudas += d.saldoPendiente })
      cCards.forEach(c => { totalDeudas += c.saldoActual })
      
      const patrimonioNeto = summary.ingresos - summary.gastos - totalDeudas

      document.getElementById('v-dashboard').innerHTML = `
        <div class="grid-4">
          <div class="metric-card" style="background:var(--bg2);border:1px solid var(--accent)">
            <div class="metric-label" style="color:var(--accent)">🏦 Patrimonio Neto</div>
            <div class="metric-value ${patrimonioNeto >= 0 ? 'green' : 'red'}">${this.fmt(patrimonioNeto)}</div>
            <div class="metric-delta ${patrimonioNeto >= 0 ? 'delta-up' : 'delta-down'}">Activos líquidos vs Deudas</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Ingresos ${this._mesLabel(month)}</div>
            <div class="metric-value">${this.fmt(summary.ingresos)}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Gastos ${this._mesLabel(month)}</div>
            <div class="metric-value red">${this.fmt(summary.gastos)}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Ahorro neto</div>
            <div class="metric-value yellow">${this.fmt(saldoLiquidoMes)}</div>
            <div class="metric-delta delta-up">${summary.tasaAhorro}% del ingreso</div>
          </div>
        </div>

        <div class="grid-2" style="gap:16px;margin-bottom:16px">
          <div class="card">
            <div class="section-title">Flujo mensual <span class="section-link" onclick="App.goTo('reportes')">Ver detalles →</span></div>
            ${trendData.length > 0 ? `
              <div style="height:150px;width:100%;position:relative">
                <canvas id="flujoChart"></canvas>
              </div>
            ` : `<div style="text-align:center;padding:40px 0;color:var(--muted);font-size:13px">📊 Sin historial aún.<br>Registra transacciones para ver tu flujo</div>`}
          </div>
          <div class="card">
            <div class="section-title">Gastos por categoría</div>
            ${cats.categorias && cats.categorias.length > 0 ? `
              <div>
                ${cats.categorias.slice(0,5).map((c, i) => {
                  const colors = ['var(--accent3)','var(--accent2)','var(--accent)','#6495ED','var(--muted)']
                  return `
                    <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px">
                      <div style="display:flex;align-items:center;gap:8px"><div style="width:8px;height:8px;border-radius:50%;background:${colors[i]}"></div><span style="color:var(--muted)">${c.categoria}</span></div>
                      <span style="font-weight:600;color:${colors[i]}">${c.porcentaje}%</span>
                    </div>`}).join('')}
              </div>` : `<div style="text-align:center;padding:40px 0;color:var(--muted);font-size:13px">🏷️ Sin gastos este mes.<br>¡Buen comienzo!</div>`}
          </div>
        </div>

        <div class="grid-2" style="gap:16px">
          <div class="card">
            <div class="section-title">Últimas transacciones <span class="section-link" onclick="App.goTo('transacciones')">Ver todas →</span></div>
            ${txs.length > 0 ? txs.slice(0,4).map(tx => {
              const pos = tx.tipo === 'ingreso'
              return `
                <div class="tx-item">
                  <div class="tx-icon" style="background:${pos ? 'rgba(0,208,156,0.12)' : 'rgba(224,92,92,0.12)'}">
                    ${pos ? '💰' : '💸'}
                  </div>
                  <div class="tx-info"><p>${escapeHTML(tx.descripcion)}</p><span>${new Date(tx.fecha).toLocaleDateString('es-CO')} · ${escapeHTML(tx.categoria)}</span></div>
                  <div class="tx-amount" style="color:${pos ? 'var(--accent)' : 'var(--accent3)'}">
                    ${pos ? '+' : '-'}${this.fmt(tx.monto)}
                  </div>
                </div>`}).join('') : `
              <div style="text-align:center;padding:30px 0;color:var(--muted);font-size:13px">
                💡 Aún no tienes transacciones.<br>Haz clic en <strong>+ Agregar</strong> para comenzar.
              </div>`}
          </div>
          <div class="card">
            <div class="section-title">Metas activas <span class="section-link" onclick="App.goTo('metas')">Ver todas →</span></div>
            ${goals.length > 0 ? goals.map(g => {
              const colors = ['var(--accent)','var(--accent2)','var(--accent3)']
              const pct    = g.porcentaje ?? Math.round((g.actual / g.meta) * 100)
              const col    = pct >= 75 ? colors[0] : pct >= 40 ? colors[1] : colors[2]
              return `
                <div style="margin-bottom:14px">
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <span style="font-size:13px">${escapeHTML(g.emoji) || '🎯'} ${escapeHTML(g.nombre)}</span>
                    <span style="font-size:12px;color:${col}">${pct}%</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${col}"></div></div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px">${this.fmt(g.actual)} de ${this.fmt(g.meta)}</div>
                </div>`}).join('') : `
              <div style="text-align:center;padding:30px 0;color:var(--muted);font-size:13px">
                🎯 Sin metas activas.<br>Ve a <strong>Metas</strong> para crear tu primera meta de ahorro.
              </div>`}
          </div>
        </div>`

      if(trendData.length > 0 && window.Chart) {
        const labels = trendData.map(m => this._mesLabel(parseInt(m.mes.split('-')[1])))
        const ingresos = trendData.map(m => m.ingresos)
        const gastos = trendData.map(m => m.gastos)
        
        new window.Chart(document.getElementById('flujoChart'), {
          type: 'bar',
          data: {
            labels,
            datasets: [
              { label: 'Ingresos', data: ingresos, backgroundColor: '#00D09C', borderRadius: 4 },
              { label: 'Gastos', data: gastos, backgroundColor: '#E05C5C', borderRadius: 4 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true, position: 'bottom', labels: { color: '#7A8BA8', font: {size: 11} } },
              tooltip: { mode: 'index', intersect: false }
            },
            scales: {
              x: { grid: { display: false }, ticks: { color: '#7A8BA8', font: {size: 10} } },
              y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { display: false } }
            }
          }
        })
      }

    } catch(err) {
      console.error('Dashboard error:', err)
      document.getElementById('v-dashboard').innerHTML = `
        <div class="card" style="text-align:center;padding:60px 20px">
          <div style="font-size:40px;margin-bottom:16px">⚠️</div>
          <div style="font-size:15px;font-weight:600;margin-bottom:8px">Error al cargar</div>
          <div style="font-size:13px;color:var(--muted)">${err.message}</div>
        </div>`
    }
  },

  _mesLabel(m) {
    return ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][m - 1]
  }
}
window.Dashboard = Dashboard
