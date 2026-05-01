// utils/charts.js
export const Charts = {
  drawBarChart() {
    const container = document.getElementById('barChart')
    if (!container) return
    const months = ['Nov','Dic','Ene','Feb','Mar','Abr']
    const inc    = [2800000,3100000,2600000,3000000,2900000,3200000]
    const exp    = [2100000,2300000,1900000,2000000,1700000,1847000]
    const maxVal = Math.max(...inc, ...exp)
    container.innerHTML = months.map((m,i) => {
      const hI = Math.round((inc[i]/maxVal)*120)
      const hE = Math.round((exp[i]/maxVal)*120)
      return `<div class="bar-group">
        <div class="bar-wrap">
          <div class="bar" style="width:16px;height:${hI}px;background:var(--accent)" title="Ingresos ${m}"></div>
          <div class="bar" style="width:16px;height:${hE}px;background:var(--accent3)" title="Gastos ${m}"></div>
        </div>
        <div class="bar-label">${m}</div>
      </div>`
    }).join('')
  },
  drawDonut() {
    const canvas = document.getElementById('donutChart')
    if (!canvas) return
    const ctx  = canvas.getContext('2d')
    const data = [35,24,18,12,11]
    const cols = ['#E05C5C','#F7C948','#00D09C','#6495ED','#7A8BA8']
    let angle  = -Math.PI/2
    ctx.clearRect(0,0,120,120)
    data.forEach((d,i) => {
      const sweep = (d/100)*2*Math.PI
      ctx.beginPath(); ctx.moveTo(60,60)
      ctx.arc(60,60,50,angle,angle+sweep)
      ctx.closePath(); ctx.fillStyle=cols[i]; ctx.fill()
      angle += sweep
    })
    ctx.beginPath(); ctx.arc(60,60,28,0,2*Math.PI); ctx.fillStyle='#131923'; ctx.fill()
    ctx.fillStyle='#F0F4FF'; ctx.font='500 11px Sora,sans-serif'
    ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.fillText('Gastos',60,57)
    ctx.fillStyle='#7A8BA8'; ctx.font='400 10px DM Sans,sans-serif'
    ctx.fillText('Abr 2026',60,70)
  }
}
window.Charts = Charts
