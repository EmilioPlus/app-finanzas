// views/Reports.js
import { API } from '../../services/api.js'

export const Reports = {
  fmt(n) { return '$' + Math.abs(n).toLocaleString('es-CO') },
  _meses: ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],

  async render() {
    document.getElementById('v-reportes').innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:10px">
        <div class="tabs" style="max-width:340px; margin-bottom:0; flex:1">
          <div class="tab active" id="tab-mensual" onclick="Reports._setTab('mensual',this)">Mensual</div>
          <div class="tab" id="tab-trimestral" onclick="Reports._setTab('trimestral',this)">Trimestral</div>
          <div class="tab" id="tab-anual" onclick="Reports._setTab('anual',this)">Anual</div>
        </div>
        <div style="position:relative">
          <button class="btn btn-primary" onclick="const m=document.getElementById('exp-menu');m.style.display=m.style.display==='block'?'none':'block'">📥 Exportar ▾</button>
          <div id="exp-menu" style="display:none;position:absolute;right:0;top:100%;margin-top:8px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.8);z-index:9999;width:180px;overflow:hidden">
            <div style="padding:10px;cursor:pointer;border-bottom:1px solid var(--border)" onclick="this.parentElement.style.display='none';Reports.exportPDF()">📄 Como PDF (B/N)</div>
            <div style="padding:10px;cursor:pointer;border-bottom:1px solid var(--border)" onclick="this.parentElement.style.display='none';Reports.exportCSV()">📊 Como Excel (CSV)</div>
            <div style="padding:10px;cursor:pointer" onclick="this.parentElement.style.display='none';Reports.exportHTML()">🌐 Como HTML</div>
          </div>
        </div>
      </div>
      <div id="report-content">
        <div style="text-align:center;padding:60px;color:var(--muted)">Cargando...</div>
      </div>`
    await this._loadReport('mensual')
  },

  _setTab(tipo, el) {
    el.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'))
    el.classList.add('active')
    this._loadReport(tipo)
  },

  _lastReportData: null,
  _lastReportType: null,

  async _loadReport(tipo) {
    this._lastReportType = tipo
    const container = document.getElementById('report-content')
    container.innerHTML = `<div style="text-align:center;padding:60px;color:var(--muted)">Cargando...</div>`
    const now = new Date()

    try {
      if (tipo === 'mensual') {
        const year  = now.getFullYear()
        const month = now.getMonth() + 1
        const [summary, cats] = await Promise.all([
          API.get(`/reports/monthly?year=${year}&month=${month}`),
          API.get(`/reports/categories?year=${year}&month=${month}`)
        ])
        const categorias = cats.categorias || []
        this._lastReportData = { summary, categorias }
        const maxCatVal  = categorias.length > 0 ? categorias[0].total : 1
        const colors = ['var(--accent3)','var(--accent2)','var(--accent)','#6495ED','var(--muted)']

        container.innerHTML = `
          <div class="grid-2" style="gap:16px">
            <div class="card">
              <div class="section-title">Ingresos vs Gastos — ${this._meses[month-1]} ${year}</div>
              ${summary.ingresos === 0 && summary.gastos === 0 ? `
                <div style="text-align:center;padding:40px;color:var(--muted);font-size:13px">
                  📊 Sin movimientos registrados en este mes.
                </div>` : `
                <div style="margin-bottom:10px">
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span style="color:var(--muted)">Ingresos</span><span style="color:var(--accent);font-weight:600">${this.fmt(summary.ingresos)}</span></div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span style="color:var(--muted)">Gastos</span><span style="color:var(--accent3);font-weight:600">${this.fmt(summary.gastos)}</span></div>
                  <div style="display:flex;justify-content:space-between;font-size:12px"><span style="color:var(--muted)">Balance neto</span><span style="color:${summary.saldoNeto >= 0 ? 'var(--accent2)' : 'var(--accent3)'};font-weight:600">${this.fmt(summary.saldoNeto)}</span></div>
                </div>
                <hr style="border:none;border-top:1px solid var(--border);margin:12px 0">
                <div style="font-size:12px;color:var(--muted)">Tasa de ahorro</div>
                <div style="font-family:var(--font-head);font-size:28px;font-weight:700;color:var(--accent);margin-top:4px">${summary.tasaAhorro}%</div>
                <div class="progress-bar" style="margin-top:8px"><div class="progress-fill fill-green" style="width:${Math.min(summary.tasaAhorro, 100)}%"></div></div>
                <div style="font-size:11px;color:var(--muted);margin-top:6px">${summary.tasaAhorro >= 20 ? '✓ Tu tasa de ahorro es saludable' : '⚠ Meta recomendada: 20% o más'}</div>`}
            </div>
            <div class="card">
              <div class="section-title">Top gastos por categoría</div>
              ${categorias.length > 0 ? categorias.slice(0,5).map((c,i) => `
                <div class="report-bar-row" style="margin-bottom:10px">
                  <div class="report-bar-label">${c.categoria}</div>
                  <div class="report-bar-track"><div class="report-bar-fill" style="width:${Math.round((c.total/maxCatVal)*100)}%;background:${colors[i%colors.length]}"></div></div>
                  <div class="report-bar-val" style="color:${colors[i%colors.length]}">${this.fmt(c.total)}</div>
                </div>`).join('') : `
                <div style="text-align:center;padding:40px;color:var(--muted);font-size:13px">Sin gastos este mes.</div>`}
            </div>
          </div>`

      } else {
        const months = tipo === 'trimestral' ? 3 : 12
        const trend = await API.get(`/reports/trend?months=${months}`)
        const data  = trend.trend || []
        this._lastReportData = data

        container.innerHTML = `
          <div class="card">
            <div class="section-title">Tendencia ${tipo === 'trimestral' ? 'trimestral' : 'anual'} — Últimos ${months} meses</div>
            ${data.length === 0 ? `
              <div style="text-align:center;padding:60px;color:var(--muted);font-size:13px">
                📈 Sin historial suficiente todavía.<br>Registra transacciones para ver la tendencia.
              </div>` : `
              <div style="overflow-x:auto">
                <table style="width:100%;border-collapse:collapse;font-size:12px">
                  <thead>
                    <tr style="border-bottom:1px solid var(--border);color:var(--muted)">
                      <th style="text-align:left;padding:8px 4px">Mes</th>
                      <th style="text-align:right;padding:8px 4px;color:var(--accent)">Ingresos</th>
                      <th style="text-align:right;padding:8px 4px;color:var(--accent3)">Gastos</th>
                      <th style="text-align:right;padding:8px 4px;color:var(--accent2)">Balance</th>
                      <th style="text-align:right;padding:8px 4px">% Ahorro</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${data.map(m => {
                      const [my, mm] = m.mes.split('-')
                      return `
                        <tr style="border-bottom:1px solid var(--border)">
                          <td style="padding:8px 4px">${this._meses[Number(mm)-1]} ${my}</td>
                          <td style="text-align:right;padding:8px 4px;color:var(--accent)">${this.fmt(m.ingresos)}</td>
                          <td style="text-align:right;padding:8px 4px;color:var(--accent3)">${this.fmt(m.gastos)}</td>
                          <td style="text-align:right;padding:8px 4px;color:${m.saldoNeto>=0?'var(--accent2)':'var(--accent3)'}">${this.fmt(m.saldoNeto)}</td>
                          <td style="text-align:right;padding:8px 4px;font-weight:600">${m.tasaAhorro}%</td>
                        </tr>`
                    }).join('')}
                  </tbody>
                </table>
              </div>`}
          </div>`
      }
    } catch(err) {
      container.innerHTML = `<div style="text-align:center;padding:60px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  exportPDF() {
    const el = document.getElementById('report-content')
    const opt = {
      margin:       15,
      filename:     'Kaptya_Reporte_Financiero.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, backgroundColor: '#FFFFFF', scrollY: 0 },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }
    
    const oldHtml = el.innerHTML
    
    // Plantilla Black & White estructural con apilamiento vertical
    const bwStyle = `<style>
      #report-content { background: #FFFFFF !important; height: auto !important; overflow: visible !important; border: none !important; padding: 10px !important; }
      .grid-2 { display: flex !important; flex-direction: column !important; gap: 24px !important; margin: 0 !important; }
      .card { background: #FFFFFF !important; color: #000000 !important; border: 1px solid #000000 !important; box-shadow: none !important; width: 100% !important; box-sizing: border-box !important; height: auto !important; overflow: visible !important; page-break-inside: avoid; padding: 24px !important; margin: 0 !important; }
      span, div, p, th, td { color: #000000 !important; font-family: sans-serif !important; }
      .progress-fill, .report-bar-fill { background: #444444 !important; }
      .section-title { border-bottom: 2px solid #000 !important; padding-bottom: 8px; margin-bottom: 16px; font-weight: bold; font-size: 16px !important; }
      tr { border-bottom: 1px solid #000 !important; page-break-inside: avoid; }
    </style>`

    const titleHtml = `<div style="text-align:center;margin-bottom:32px;color:#000;font-size:22px;font-weight:bold;text-transform:uppercase"><img src="/logo.png" width="32" style="vertical-align:middle;margin-right:12px;filter:grayscale(100%) brightness(0)"/>Kaptya - Resumen Financiero</div>`
    
    el.innerHTML = bwStyle + titleHtml + oldHtml

    window.html2pdf().set(opt).from(el).save().then(() => {
      el.innerHTML = oldHtml
      window.Toast?.show('📄 Generando archivo PDF...', 'success')
    }).catch(err => {
      el.innerHTML = oldHtml
      window.Toast?.show('Error PDF: ' + err.message, 'error')
    })
  },

  exportCSV() {
    let csvStr = '\uFEFF' // BOM for Excel UTF-8
    
    if (this._lastReportType === 'mensual') {
      const { summary, categorias } = this._lastReportData
      csvStr += 'REPORTE MENSUAL\n\n'
      csvStr += `Ingresos Totales,${summary.ingresos}\n`
      csvStr += `Gastos Totales,${summary.gastos}\n`
      csvStr += `Balance Neto,${summary.saldoNeto}\n`
      csvStr += `Tasa de Ahorro,${summary.tasaAhorro}%\n\n`
      csvStr += 'GASTOS POR CATEGORIA\nCategoria,Total\n'
      categorias.forEach(c => csvStr += `${c.categoria},${c.total}\n`)
    } else {
      csvStr += `REPORTE TENDENCIA (${this._lastReportType.toUpperCase()})\n\n`
      csvStr += 'Mes,Ingresos,Gastos,Balance Neto,Tasa Ahorro %\n'
      this._lastReportData.forEach(m => csvStr += `${m.mes},${m.ingresos},${m.gastos},${m.saldoNeto},${m.tasaAhorro}\n`)
    }
    
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `Kaptya_Reporte_${this._lastReportType}.csv`
    link.click()
  },

  exportHTML() {
    const el = document.getElementById('report-content')
    const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Reporte Financiero</title><style>body{font-family:sans-serif;padding:20px;max-width:800px;margin:auto}.card{border:1px solid #ccc;padding:16px;margin-bottom:16px;border-radius:8px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left}</style></head><body><h1>Kaptya - Reporte Financiero</h1>${el.innerHTML}</body></html>`
    
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `Kaptya_Reporte_${this._lastReportType}.html`
    link.click()
  }
}
window.Reports = Reports
