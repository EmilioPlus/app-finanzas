/**
 * Dashboard.js — Vista principal con métricas y gráficas
 * FinFlow Frontend
 */

const Dashboard = {

  // Datos mock — reemplazar con llamadas al API
  data: {
    saldo:    4820000,
    ingresos: 3200000,
    gastos:   1847000,
    ahorro:   1353000,
    tasaAhorro: 42.3,
    transacciones: [
      { icon: '🛒', desc: 'Éxito supermercado', fecha: 'Hoy, 10:32am', cat: 'Alimentación', monto: -87000 },
      { icon: '💼', desc: 'Nómina Empresa',      fecha: 'Abr 1 · Ingreso',              monto: +3200000 },
      { icon: '🚗', desc: 'Rappi / Uber',         fecha: 'Mar 31 · Transporte',           monto: -34000 },
      { icon: '🎬', desc: 'Netflix',              fecha: 'Mar 28 · Suscripción',          monto: -29900 }
    ],
    metas: [
      { icon: '🏖️', nombre: 'Vacaciones Cartagena', actual: 620000,  meta: 1000000,  pct: 62,  color: 'green' },
      { icon: '📱', nombre: 'Nuevo celular',          actual: 380000,  meta: 1000000,  pct: 38,  color: 'yellow' },
      { icon: '🏠', nombre: 'Fondo emergencia',       actual: 540000,  meta: 3000000,  pct: 18,  color: 'red' }
    ]
  },

  formatCOP(n) {
    return '$' + Math.abs(n).toLocaleString('es-CO');
  },

  render() {
    const d = this.data;

    const txHTML = d.transacciones.map(tx => {
      const color = tx.monto > 0 ? 'var(--accent)' : 'var(--accent3)';
      const bg    = tx.monto > 0 ? 'rgba(0,208,156,0.12)' : 'rgba(224,92,92,0.12)';
      const sign  = tx.monto > 0 ? '+' : '-';
      return `
        <div class="tx-item">
          <div class="tx-icon" style="background:${bg}">${tx.icon}</div>
          <div class="tx-info">
            <p>${tx.desc}</p>
            <span>${tx.fecha}</span>
          </div>
          <div class="tx-amount" style="color:${color}">${sign}${this.formatCOP(tx.monto)}</div>
        </div>
      `;
    }).join('');

    const metasHTML = d.metas.map(m => `
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="font-size:13px">${m.icon} ${m.nombre}</span>
          <span style="font-size:12px;color:var(--accent${m.color === 'green' ? '' : m.color === 'yellow' ? '2' : '3'})">${m.pct}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill fill-${m.color}" style="width:${m.pct}%"></div>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px">
          ${this.formatCOP(m.actual)} de ${this.formatCOP(m.meta)}
        </div>
      </div>
    `).join('');

    document.getElementById('v-dashboard').innerHTML = `
      <div class="grid-4">
        <div class="metric-card">
          <div class="metric-label">Saldo total</div>
          <div class="metric-value green">${this.formatCOP(d.saldo)}</div>
          <div class="metric-delta delta-up">↑ 8.4% vs mes anterior</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Ingresos abril</div>
          <div class="metric-value">${this.formatCOP(d.ingresos)}</div>
          <div class="metric-delta delta-up">↑ 5.2%</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Gastos abril</div>
          <div class="metric-value red">${this.formatCOP(d.gastos)}</div>
          <div class="metric-delta delta-down">↑ 12.3%</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Ahorro neto</div>
          <div class="metric-value yellow">${this.formatCOP(d.ahorro)}</div>
          <div class="metric-delta delta-up">${d.tasaAhorro}% del ingreso</div>
        </div>
      </div>

      <div class="grid-2" style="gap:16px;margin-bottom:16px">
        <div class="card">
          <div class="section-title">
            Flujo mensual
            <span class="section-link" onclick="App.goTo('reportes')">Ver detalles →</span>
          </div>
          <div class="chart-area" id="barChart"></div>
          <div style="display:flex;gap:16px;margin-top:12px">
            <div style="display:flex;align-items:center;gap:6px">
              <div style="width:8px;height:8px;border-radius:2px;background:var(--accent)"></div>
              <span style="font-size:11px;color:var(--muted)">Ingresos</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <div style="width:8px;height:8px;border-radius:2px;background:var(--accent3)"></div>
              <span style="font-size:11px;color:var(--muted)">Gastos</span>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="section-title">Gastos por categoría</div>
          <canvas id="donutChart" width="120" height="120" style="display:block;margin:0 auto 16px"></canvas>
          <div class="cat-list">
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:8px;height:8px;border-radius:50%;background:var(--accent3)"></div>
                <span style="color:var(--muted)">Vivienda</span>
              </div>
              <span style="font-weight:600;color:var(--accent3)">35%</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:8px;height:8px;border-radius:50%;background:var(--accent2)"></div>
                <span style="color:var(--muted)">Alimentación</span>
              </div>
              <span style="font-weight:600;color:var(--accent2)">24%</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></div>
                <span style="color:var(--muted)">Transporte</span>
              </div>
              <span style="font-weight:600;color:var(--accent)">18%</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:8px;height:8px;border-radius:50%;background:#6495ED"></div>
                <span style="color:var(--muted)">Entretenimiento</span>
              </div>
              <span style="font-weight:600;color:#6495ED">12%</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:8px;height:8px;border-radius:50%;background:var(--muted)"></div>
                <span style="color:var(--muted)">Otros</span>
              </div>
              <span style="font-weight:600;color:var(--muted)">11%</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2" style="gap:16px">
        <div class="card">
          <div class="section-title">
            Últimas transacciones
            <span class="section-link" onclick="App.goTo('transacciones')">Ver todas →</span>
          </div>
          ${txHTML}
        </div>
        <div class="card">
          <div class="section-title">
            Metas activas
            <span class="section-link" onclick="App.goTo('metas')">Ver todas →</span>
          </div>
          ${metasHTML}
        </div>
      </div>
    `;
  }
};

/* ─────────────────────────────────────────────────────────────
   Transactions.js
───────────────────────────────────────────────────────────── */
const Transactions = {

  data: [
    { icon: '💼', desc: 'Nómina Empresa',        fecha: 'Abr 1',  cat: 'Ingreso',      monto: +3200000, tipo: 'ingreso' },
    { icon: '🏠', desc: 'Arriendo apartamento',  fecha: 'Abr 2',  cat: 'Vivienda',     monto: -650000,  tipo: 'gasto' },
    { icon: '⚡', desc: 'EPM Energía',            fecha: 'Abr 3',  cat: 'Servicios',    monto: -98000,   tipo: 'gasto' },
    { icon: '🛒', desc: 'Éxito supermercado',     fecha: 'Abr 4',  cat: 'Alimentación', monto: -154000,  tipo: 'gasto' },
    { icon: '🎬', desc: 'Netflix',                fecha: 'Abr 4',  cat: 'Ocio',         monto: -29900,   tipo: 'gasto' },
    { icon: '🚗', desc: 'Combustible',            fecha: 'Abr 5',  cat: 'Transporte',   monto: -45000,   tipo: 'gasto' }
  ],

  formatCOP(n) {
    const sign = n > 0 ? '+' : '-';
    return sign + '$' + Math.abs(n).toLocaleString('es-CO');
  },

  render() {
    const rowsHTML = this.data.map(tx => {
      const color  = tx.monto > 0 ? 'var(--accent)'  : 'var(--accent3)';
      const bg     = tx.monto > 0 ? 'rgba(0,208,156,0.12)' : 'rgba(224,92,92,0.12)';
      const tagCls = tx.monto > 0 ? 'tag-green' : 'tag-red';
      return `
        <div class="tx-item">
          <div class="tx-icon" style="background:${bg}">${tx.icon}</div>
          <div class="tx-info">
            <p>${tx.desc}</p>
            <span>${tx.fecha} · ${tx.cat}</span>
          </div>
          <div style="text-align:right">
            <div class="tx-amount" style="color:${color}">${this.formatCOP(tx.monto)}</div>
            <div class="tag ${tagCls}" style="float:right;margin-top:4px">${tx.cat}</div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('v-transacciones').innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;gap:10px;align-items:center">
          <input class="input-field" style="flex:1;margin:0" placeholder="🔍 Buscar transacción..." />
          <select class="input-field" style="width:140px;margin:0">
            <option>Todas</option><option>Ingresos</option><option>Gastos</option>
          </select>
          <select class="input-field" style="width:140px;margin:0">
            <option>Categoría</option><option>Alimentación</option><option>Transporte</option><option>Vivienda</option>
          </select>
          <button class="btn btn-primary">Filtrar</button>
        </div>
      </div>
      <div class="card">
        <div class="section-title">Abril 2026</div>
        ${rowsHTML}
      </div>
    `;
  }
};

/* ─────────────────────────────────────────────────────────────
   Budget.js
───────────────────────────────────────────────────────────── */
const Budget = {

  categorias: [
    { nombre: 'Vivienda',        pct: 87,  val: '$648k',  color: 'var(--accent3)' },
    { nombre: 'Alimentación',    pct: 92,  val: '$443k',  color: 'var(--accent2)' },
    { nombre: 'Transporte',      pct: 55,  val: '$332k',  color: 'var(--accent)'  },
    { nombre: 'Entretenimiento', pct: 40,  val: '$222k',  color: '#6495ED'        },
    { nombre: 'Salud',           pct: 20,  val: '$120k',  color: 'var(--muted)'   },
    { nombre: 'Educación',       pct: 10,  val: '$82k',   color: 'var(--muted)'   }
  ],

  render() {
    const barsHTML = this.categorias.map(c => `
      <div class="report-bar-row">
        <div class="report-bar-label">${c.nombre}</div>
        <div class="report-bar-track">
          <div class="report-bar-fill" style="width:${c.pct}%;background:${c.color}"></div>
        </div>
        <div class="report-bar-val" style="color:${c.color}">${c.val}</div>
      </div>
    `).join('');

    document.getElementById('v-presupuesto').innerHTML = `
      <div class="grid-3" style="margin-bottom:16px">
        <div class="metric-card">
          <div class="metric-label">Presupuesto total</div>
          <div class="metric-value">$2.000.000</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Usado</div>
          <div class="metric-value yellow">$1.847.000</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Disponible</div>
          <div class="metric-value green">$153.000</div>
        </div>
      </div>
      <div class="card">
        <div class="section-title">Seguimiento por categoría</div>
        ${barsHTML}
      </div>
    `;
  }
};

/* ─────────────────────────────────────────────────────────────
   Goals.js
───────────────────────────────────────────────────────────── */
const Goals = {

  data: [
    { icon: '🏖️', nombre: 'Vacaciones en Cartagena', actual: 620000,  meta: 1000000, pct: 62, fecha: 'Dic 2026', status: 'En curso',      tagCls: 'tag-green',  fillCls: 'fill-green' },
    { icon: '📱', nombre: 'Nuevo celular',             actual: 380000,  meta: 1000000, pct: 38, fecha: 'Jun 2026', status: 'Necesita impulso', tagCls: 'tag-yellow', fillCls: 'fill-yellow' },
    { icon: '🏠', nombre: 'Fondo de emergencia',       actual: 540000,  meta: 3000000, pct: 18, fecha: 'Sin fecha', status: 'Atención',       tagCls: 'tag-red',    fillCls: 'fill-red' }
  ],

  formatCOP(n) {
    return '$' + n.toLocaleString('es-CO');
  },

  render() {
    const goalsHTML = this.data.map(g => `
      <div class="goal-card">
        <div class="goal-header">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:20px">${g.icon}</span>
            <div>
              <div class="goal-name">${g.nombre}</div>
              <div style="font-size:11px;color:var(--muted)">Meta: ${g.fecha}</div>
            </div>
          </div>
          <div style="display:flex;align-items:baseline;gap:4px">
            <div class="goal-current">${this.formatCOP(g.actual)}</div>
            <div class="goal-target">/ ${this.formatCOP(g.meta)}</div>
          </div>
        </div>
        <div class="progress-bar">
          <div class="progress-fill ${g.fillCls}" style="width:${g.pct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:8px">
          <span style="font-size:11px;color:var(--muted)">${g.pct}% completado</span>
          <span class="tag ${g.tagCls}">${g.status}</span>
        </div>
      </div>
    `).join('');

    document.getElementById('v-metas').innerHTML = `
      <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
        <button class="btn btn-primary">+ Nueva meta</button>
      </div>
      ${goalsHTML}
    `;
  }
};

/* ─────────────────────────────────────────────────────────────
   Debts.js
───────────────────────────────────────────────────────────── */
const Debts = {

  data: [
    {
      icon: '💳', nombre: 'Tarjeta Bancolombia', lender: 'Bancolombia · 26% EA',
      saldo: 1800000, totalOriginal: 4200000, pct: 43,
      pagoMin: 180000, tagCls: 'tag-red', prioridad: 'Alta prioridad', fillCls: 'fill-red'
    },
    {
      icon: '🏦', nombre: 'Crédito de libre inversión', lender: 'Davivienda · 18% EA',
      saldo: 2400000, totalOriginal: 4000000, pct: 60,
      pagoMin: 662000, tagCls: 'tag-yellow', prioridad: 'Media', fillCls: 'fill-yellow'
    }
  ],

  formatCOP(n) {
    return '$' + n.toLocaleString('es-CO');
  },

  render() {
    const debtsHTML = this.data.map(d => `
      <div class="debt-card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:18px">${d.icon}</span>
            <div>
              <div style="font-size:13px;font-weight:600">${d.nombre}</div>
              <span class="badge-lender">${d.lender}</span>
            </div>
          </div>
          <div class="tag ${d.tagCls}">${d.prioridad}</div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="font-size:12px;color:var(--muted)">Saldo pendiente</span>
          <span style="font-size:13px;font-weight:600;color:var(--accent3)">${this.formatCOP(d.saldo)}</span>
        </div>
        <div class="progress-bar" style="margin-top:0">
          <div class="progress-fill ${d.fillCls}" style="width:${d.pct}%"></div>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:6px">
          Pago mensual: ${this.formatCOP(d.pagoMin)}
        </div>
      </div>
    `).join('');

    document.getElementById('v-deudas').innerHTML = `
      <div class="grid-3" style="margin-bottom:16px">
        <div class="metric-card">
          <div class="metric-label">Deuda total</div>
          <div class="metric-value red">$4.200.000</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Pago mensual</div>
          <div class="metric-value yellow">$842.000</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Libre de deuda en</div>
          <div class="metric-value green">8 meses</div>
        </div>
      </div>
      ${debtsHTML}
    `;
  }
};

/* ─────────────────────────────────────────────────────────────
   Reports.js
───────────────────────────────────────────────────────────── */
const Reports = {

  render() {
    document.getElementById('v-reportes').innerHTML = `
      <div class="tabs" style="max-width:340px;margin-bottom:20px">
        <div class="tab active">Mensual</div>
        <div class="tab">Trimestral</div>
        <div class="tab">Anual</div>
      </div>

      <div class="grid-2" style="gap:16px">
        <div class="card">
          <div class="section-title">Ingresos vs Gastos</div>
          <div style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
              <span style="color:var(--muted)">Ingresos totales</span>
              <span style="color:var(--accent);font-weight:600">$3.200.000</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
              <span style="color:var(--muted)">Gastos totales</span>
              <span style="color:var(--accent3);font-weight:600">$1.847.000</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px">
              <span style="color:var(--muted)">Ahorro neto</span>
              <span style="color:var(--accent2);font-weight:600">$1.353.000</span>
            </div>
          </div>
          <hr style="border:none;border-top:1px solid var(--border);margin:12px 0">
          <div style="font-size:12px;color:var(--muted)">Tasa de ahorro</div>
          <div style="font-family:var(--font-head);font-size:24px;font-weight:700;color:var(--accent);margin-top:4px">42.3%</div>
          <div class="progress-bar" style="margin-top:8px">
            <div class="progress-fill fill-green" style="width:42.3%"></div>
          </div>
          <div style="font-size:11px;color:var(--muted);margin-top:6px">Meta recomendada: 20% o más ✓</div>
        </div>

        <div class="card">
          <div class="section-title">Top gastos del mes</div>
          <div class="report-bar-row" style="margin-bottom:10px"><div class="report-bar-label">Arriendo</div><div class="report-bar-track"><div class="report-bar-fill" style="width:100%;background:var(--accent3)"></div></div><div class="report-bar-val" style="color:var(--accent3)">$650k</div></div>
          <div class="report-bar-row" style="margin-bottom:10px"><div class="report-bar-label">Crédito</div><div class="report-bar-track"><div class="report-bar-fill" style="width:68%;background:var(--accent2)"></div></div><div class="report-bar-val" style="color:var(--accent2)">$442k</div></div>
          <div class="report-bar-row" style="margin-bottom:10px"><div class="report-bar-label">Mercado</div><div class="report-bar-track"><div class="report-bar-fill" style="width:40%;background:var(--accent)"></div></div><div class="report-bar-val" style="color:var(--accent)">$261k</div></div>
          <div class="report-bar-row" style="margin-bottom:10px"><div class="report-bar-label">Transporte</div><div class="report-bar-track"><div class="report-bar-fill" style="width:30%;background:#6495ED"></div></div><div class="report-bar-val" style="color:#6495ED">$196k</div></div>
          <div class="report-bar-row"><div class="report-bar-label">Otros</div><div class="report-bar-track"><div class="report-bar-fill" style="width:15%;background:var(--muted)"></div></div><div class="report-bar-val" style="color:var(--muted)">$298k</div></div>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="section-title">Tendencia últimos 6 meses — Tasa de ahorro (%)</div>
        <div style="display:flex;gap:6px;align-items:flex-end;height:100px;padding-top:10px">
          ${[
            {mes:'Nov',h:28,c:'var(--muted)'},
            {mes:'Dic',h:31,c:'var(--muted)'},
            {mes:'Ene',h:25,c:'var(--muted)'},
            {mes:'Feb',h:35,c:'var(--accent)'},
            {mes:'Mar',h:40,c:'var(--accent)'},
            {mes:'Abr',h:42,c:'var(--accent2)'}
          ].map(b => `
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
              <span style="font-size:9px;color:${b.c};font-weight:600">${b.h}%</span>
              <div style="background:${b.c};border-radius:3px 3px 0 0;width:100%;height:${b.h * 2}px"></div>
              <span style="font-size:9px;color:var(--muted)">${b.mes}</span>
            </div>
          `).join('')}
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:10px">
          Tu tasa de ahorro ha mejorado 14.2 puntos en los últimos 3 meses. Vas excelente. 🎯
        </div>
      </div>
    `;

    // Re-inicializar tabs
    document.querySelectorAll('#v-reportes .tab').forEach(tab => {
      tab.addEventListener('click', function() {
        this.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
      });
    });
  }
};
