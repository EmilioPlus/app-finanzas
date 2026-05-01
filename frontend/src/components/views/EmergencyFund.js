import { API } from '../../services/api.js';

export const EmergencyFund = {
  fmt(n) { return '$' + Number(n).toLocaleString('es-CO') },

  async render() {
    document.getElementById('v-fondo-emergencia').innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--muted)">Cargando fondo de emergencia...</div>`
    await this._loadFund()
  },

  async _loadFund() {
    try {
      const { data } = await API.get('/emergency-fund');
      
      const { mesesObjetivo, aportes, actual, gastosBasicosMensuales, objetivoCalculado } = data;
      const meta = objetivoCalculado || 0;
      const pct = meta > 0 ? Math.min(Math.round((actual / meta) * 100), 100) : 0;
      const statusClass = pct >= 100 ? 'tag-green' : pct >= 50 ? 'tag-yellow' : 'tag-red';
      const statusText = pct >= 100 ? 'Financiado ✅' : 'En proceso ⏳';

      document.getElementById('v-fondo-emergencia').innerHTML = `
        <div style="margin-bottom:24px">
          <h2 style="margin:0;font-size:24px;display:flex;align-items:center;gap:8px">🛡️ Fondo de Emergencia</h2>
          <p style="color:var(--muted);margin-top:6px;font-size:14px">
            Tu escudo financiero frente a imprevistos. Te recomendamos mantener ${mesesObjetivo} meses de tus gastos básicos.
          </p>
        </div>

        <div class="grid-2" style="gap:20px; align-items:start">
          <!-- Columna Izquierda: Progreso -->
          <div>
            <div class="card" style="padding:24px; position:relative; overflow:hidden">
              <div style="font-size:13px;color:var(--muted);margin-bottom:8px">Gastos Básicos Detectados: <strong>${this.fmt(gastosBasicosMensuales)}/mes</strong> (según tu presupuesto)</div>
              
              <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:12px">
                <div>
                  <div style="font-size:32px;font-weight:700;color:var(--accent)">
                    ${this.fmt(actual)} <span style="font-size:16px;color:var(--muted);font-weight:normal;">/ ${this.fmt(meta)} completado</span>
                  </div>
                  ${meta === 0 
                    ? '<div style="font-size:12px;color:var(--accent3);margin-top:4px">⚠️ Configura tu Presupuesto en el menú izquierdo para detectar tus gastos automáticamente.</div>'
                    : `<div style="font-size:14px;color:var(--muted)">Objetivo recomendado: ${mesesObjetivo} meses de gastos</div>`
                  }
                </div>
                <span class="tag ${statusClass}">${statusText}</span>
              </div>
              
              <div class="progress-bar" style="height:12px; border-radius:10px; margin-bottom:12px">
                <div class="progress-fill" style="width:${pct}%;background:var(--accent);border-radius:10px;"></div>
              </div>
              <div style="font-size:12px;color:var(--muted);text-align:right">${pct}% Completado</div>

              <hr class="divider" style="margin:20px 0" />
              
              <div class="input-group">
                <label class="input-label">Realizar un Aporte Mensual</label>
                <div style="display:flex;gap:10px">
                  <input type="number" id="efDeposit" class="input-field" placeholder="Monto extra a ahorrar..." min="1" style="flex:1" />
                  <button class="btn btn-primary" onclick="EmergencyFund.addDeposit()">Abonar</button>
                </div>
              </div>
            </div>

            <!-- Lista de Aportes Recientes -->
            <div class="card" style="margin-top:20px;">
               <h3 style="font-size:16px;margin:0 0 16px 0">Últimos Aportes</h3>
               ${aportes && aportes.length > 0 ? 
                 `<div style="display:flex;flex-direction:column;gap:10px">
                   ${aportes.slice().reverse().slice(0, 5).map(a => `
                     <div style="display:flex;justify-content:space-between;padding:10px;background:var(--bg);border-radius:8px">
                        <div>
                          <div style="font-size:13px;font-weight:600">${escapeHTML(a.descripcion) || 'Aporte mensual'}</div>
                          <div style="font-size:11px;color:var(--muted)">${new Date(a.fecha).toLocaleDateString('es-CO')}</div>
                        </div>
                        <div style="font-weight:600;color:var(--accent)">+${this.fmt(a.monto)}</div>
                     </div>
                   `).join('')}
                 </div>`
                 : '<div style="font-size:13px;color:var(--muted);text-align:center;padding:20px">No hay aportes todavía. Inicia hoy!</div>'
               }
            </div>
          </div>

          <!-- Columna Derecha: Opciones y Educación -->
          <div style="display:flex;flex-direction:column;gap:20px">
            <div class="card" style="background:var(--bg)">
              <h3 style="margin:0 0 8px 0;font-size:16px;">¿Dónde guardar este fondo? 🏦</h3>
              <p style="font-size:13px;color:var(--muted);line-height:1.5;margin:0 0 16px 0">
                La regla de oro para tu fondo de emergencia es <strong>liquidez y seguridad</strong> frente a la <strong>inflación</strong>. Trata de evitar dejarlo estancado debajo del colchón.
              </p>
              
              <div style="display:flex;flex-direction:column;gap:12px">
                <div style="padding:12px; border:1px solid var(--border); border-radius:10px; background:var(--card-bg)">
                  <div style="font-weight:600;font-size:14px;margin-bottom:4px">1. Cuentas de Ahorro de Alto Rendimiento (Remuneradas) ✨</div>
                  <div style="font-size:12px;color:var(--muted);line-height:1.4">Te pagan interés solo por tener el dinero ahí. Son tu mejor opción porque puedes retirar por cajero ese mismo día sin penalidad.</div>
                </div>
                
                <div style="padding:12px; border:1px solid var(--border); border-radius:10px; background:var(--card-bg)">
                  <div style="font-weight:600;font-size:14px;margin-bottom:4px">2. Fondos Money Market (Liquidez Inmediata) 📈</div>
                  <div style="font-size:12px;color:var(--muted);line-height:1.4">Invierten en deuda de bajísimo riesgo a muy corto plazo. Dan rendimiento diario que compite con la inflación. Retiro en 24h.</div>
                </div>

                <div style="padding:12px; border:1px solid var(--border); border-radius:10px; background:var(--card-bg)">
                  <div style="font-weight:600;font-size:14px;margin-bottom:4px">3. CDTs / Plazo Fijo a 30 Días ⏳</div>
                  <div style="font-size:12px;color:var(--muted);line-height:1.4">Atan el dinero un mes, pero a cambio dan buena tasa para combatir la inflación. Ideal para el 50% de tu fondo, dejando el resto más a la mano.</div>
                </div>
              </div>
            </div>
            
            <div class="card" style="border-left:4px solid var(--accent2)">
              <h4 style="margin:0 0 8px 0;font-size:14px">💡 Tip Kaptya</h4>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.5">
                Nunca mezcles tu fondo de emergencia con el saldo de tu débito diario. Destina una cuenta separada (como una billetera digital o cuenta de ahorro secundaria) para evitar "pedirle prestado" al escudo.
              </p>
            </div>
            
          </div>
        </div>
      `
    } catch(err) {
      document.getElementById('v-fondo-emergencia').innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--accent3)">Error al cargar fondo: ${err.message}</div>`
    }
  },

  async addDeposit() {
    const amountVal = document.getElementById('efDeposit').value;
    const monto = Number(amountVal);
    
    if (!monto || monto <= 0) {
      if(window.Toast) window.Toast.show('Ingresa un monto válido para aportar.', 'error');
      else alert('Ingresa un monto válido');
      return;
    }
    
    try {
      await API.post('/emergency-fund/aporte', { monto });
      if(window.Toast) window.Toast.show('Aporte al fondo registrado con éxito', 'success');
      
      // Mostrar confetti si están en la mitad o completaron. Un pequeñito gamification para incentivar ahorro.
      if (typeof confetti === 'function' && Math.random() > 0.5) {
        confetti({ particleCount: 50, spread: 40, origin: { y: 0.6 } });
      }

      await this._loadFund();
    } catch(err) {
      if(window.Toast) window.Toast.show(err.message, 'error');
      else alert(err.message);
    }
  }
}
window.EmergencyFund = EmergencyFund;
