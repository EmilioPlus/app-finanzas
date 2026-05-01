// views/Transactions.js
import { API } from '../../services/api.js'

export const Transactions = {
  fmt(n) { return (n > 0 ? '+' : '-') + '$' + Math.abs(n).toLocaleString('es-CO') },
  _filtros: { tipo: '', categoria: '', busqueda: '' },
  
  _getIcon(cat) {
    const icons = {
      'alimentacion': '🍔', 'transporte': '🚗', 'vivienda': '🏠', 'salud': '⚕️',
      'ocio': '🍿', 'suscripciones': '📺', 'educacion': '📚', 'ingreso': '💰', 
      'ingresos': '💰', 'ahorro': '🐖', 'deudas': '💳'
    }
    return icons[cat?.toLowerCase()] || '💸'
  },

  async render() {
    document.getElementById('v-transacciones').innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <input class="input-field" style="flex:1;min-width:200px;margin:0" id="txSearch" placeholder="🔍 Buscar transacción..." oninput="Transactions._filtros.busqueda=this.value;Transactions._loadList()" />
          <div style="display:flex;gap:10px;flex:1;min-width:260px">
            <select class="input-field" style="flex:1;margin:0" id="txTipo" onchange="Transactions._filtros.tipo=this.value;Transactions._loadList()">
              <option value="">Todas</option>
              <option value="ingreso">Ingresos</option>
              <option value="gasto">Gastos</option>
              <option value="ahorro">Ahorros</option>
            </select>
            <select class="input-field" style="flex:1;margin:0" id="txCatFilter" onchange="Transactions._filtros.categoria=this.value;Transactions._loadList()">
              <option value="">Categoría</option>
              <option value="alimentacion">Alimentación</option>
              <option value="transporte">Transporte</option>
              <option value="vivienda">Vivienda</option>
              <option value="salud">Salud</option>
              <option value="ocio">Ocio</option>
              <option value="suscripciones">Suscripciones</option>
              <option value="educacion">Educación</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <button class="btn btn-primary" onclick="Transactions.openCsvImport()" style="flex:1;min-width:200px;white-space:nowrap">☁️ Importar Banco (CSV)</button>
        </div>
      </div>
      
      <div id="bulk-edit-bar" style="display:none;background:var(--accent);color:white;padding:12px 20px;border-radius:8px;margin-bottom:16px;align-items:center;justify-content:space-between">
         <div style="font-weight:bold"><span id="bulk-count">0</span> seleccionadas</div>
         <div style="display:flex;gap:10px;align-items:center;flex-wrap:nowrap">
           <span style="font-size:13px;white-space:nowrap">Cambiar Categoría a:</span>
           <select id="bulkTargetCat" class="input-field" style="margin:0;padding:6px;height:auto;background:white;color:black;min-width:140px;border:none" onchange="document.getElementById('bulkCustomCat').style.display = this.value === 'otro' ? 'block' : 'none'">
              <option value="alimentacion">Alimentación</option><option value="transporte">Transporte</option>
              <option value="vivienda">Vivienda</option><option value="salud">Salud</option>
              <option value="ocio">Ocio</option><option value="suscripciones">Suscripciones</option>
              <option value="educacion">Educación</option><option value="otro">Otro</option>
           </select>
           <input id="bulkCustomCat" class="input-field" style="display:none;margin:0;padding:6px;height:auto;min-width:140px;font-size:13px;border:none" placeholder="Escribe la categoría..." />
           <button class="btn" style="background:white;color:black;font-weight:bold;padding:6px 14px;border:none" onclick="Transactions._aplicarBulkEdit()">Aplicar</button>
         </div>
      </div>

      <div class="card" id="tx-list">
        <div style="text-align:center;padding:40px;color:var(--muted)">Cargando...</div>
      </div>`
    await this._loadList()
  },

  async _loadList() {
    const container = document.getElementById('tx-list')
    if (!container) return

    let url = '/transactions?limit=50&page=1'
    if (this._filtros.tipo) url += `&tipo=${this._filtros.tipo}`
    if (this._filtros.categoria) url += `&categoria=${this._filtros.categoria}`

    try {
      const res = await API.get(url)
      let txs = res.items || res.data || res.transactions || []

      // Filtro de búsqueda por texto local
      if (this._filtros.busqueda) {
        const q = this._filtros.busqueda.toLowerCase()
        txs = txs.filter(t => t.descripcion.toLowerCase().includes(q))
      }

      if (txs.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:60px 20px;color:var(--muted)">
            <div style="font-size:40px;margin-bottom:12px">📋</div>
            <div style="font-size:14px;font-weight:600;margin-bottom:6px">Sin transacciones</div>
            <div style="font-size:12px">Haz clic en <strong>+ Agregar</strong> en la barra superior para registrar tu primer movimiento.</div>
          </div>`
        return
      }

      // Agrupar por mes
      const grupos = {}
      txs.forEach(tx => {
        const d = new Date(tx.fecha)
        const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
        if (!grupos[key]) grupos[key] = []
        grupos[key].push(tx)
      })

      const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

      container.innerHTML = Object.entries(grupos).sort((a,b) => b[0].localeCompare(a[0])).map(([key, lista]) => {
        const [ay, am] = key.split('-')
        return `
          <div class="section-title" style="margin-bottom:8px">${meses[Number(am)-1]} ${ay}</div>
          ${lista.map(tx => {
            const pos = tx.tipo === 'ingreso'
            return `
              <div class="tx-item" style="display:flex;align-items:center;position:relative">
                <input type="checkbox" class="tx-checkbox" value="${tx._id}" style="margin-right:12px;transform:scale(1.2);accent-color:var(--accent)" onchange="Transactions._onCheckboxChange()">
                <div style="flex:1;display:flex;justify-content:space-between;align-items:center">
                  <div style="display:flex;align-items:center;gap:14px">
                    <div class="tx-icon" style="background:${pos ? 'rgba(0,208,156,0.12)' : 'rgba(224,92,92,0.12)'}">${this._getIcon(tx.categoria)}</div>
                    <div class="tx-info">
                      <p>${escapeHTML(tx.descripcion)}</p>
                      <span>${new Date(tx.fecha).toLocaleDateString('es-CO')} · ${escapeHTML(tx.categoria)}</span>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:16px">
                    <div style="text-align:right">
                      <div class="tx-amount" style="color:${pos ? 'var(--accent)' : 'var(--accent3)'}">${this.fmt(pos ? tx.monto : -tx.monto)}</div>
                      <div class="tag ${pos ? 'tag-green' : 'tag-red'}" style="float:right;margin-top:4px">${tx.tipo}</div>
                    </div>
                    <button class="btn btn-ghost" style="padding:6px;font-size:12px;color:var(--accent3);opacity:0.7" title="Eliminar transacción" onclick="Transactions._deleteTransaction('${tx._id}')">🗑️</button>
                  </div>
                </div>
              </div>`}).join('')}`
      }).join('<hr style="border:none;border-top:1px solid var(--border);margin:12px 0">')

    } catch(err) {
      container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--accent3)">Error: ${err.message}</div>`
    }
  },

  openCsvImport() {
    window.Modal.open(`
      <div class="modal-title">Asistente de Importación Bancaria (CSV) <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:16px;line-height:1.5">
        Sube el estado de cuenta que descargaste de tu banco en formato <b>.cvs</b>. El sistema auto-detectará la tabla y te pedirá confirmar las columnas.
      </div>
      <div class="input-group">
        <label class="input-label">Archivo de Transacciones (.csv)</label>
        <input type="file" id="csvFileInput" accept=".csv" class="input-field" style="padding:8px" />
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px" onclick="Transactions._analizarCsv()">Analizar Archivo</button>
    `)
  },

  async _analizarCsv() {
    const fileInput = document.getElementById('csvFileInput')
    if(!fileInput.files.length) return window.Toast.show('Selecciona un archivo CSV', 'error')

    const formData = new FormData()
    formData.append('csvFile', fileInput.files[0])

    try {
      const res = await fetch((window.API_URL || 'http://localhost:3000/api') + '/transactions/parse', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('token') },
        body: formData
      })
      const data = await res.json()
      if(!res.ok) throw new Error(data.message)

      this._csvHeaders = data.headers
      this._csvRows = data.rows

      this._mostrarMapeoCsv()
    } catch(err) {
      window.Toast.show(err.message, 'error')
    }
  },

  _mostrarMapeoCsv() {
    const options = this._csvHeaders.map(h => `<option value="${h}">${h}</option>`).join('')
    
    // Auto-guess columns based on common names
    const guess = (keywords) => {
      const found = this._csvHeaders.find(h => keywords.some(k => h.toLowerCase().includes(k)))
      return found ? `value="${found}"` : ''
    }
    const valFecha = guess(['date', 'fecha', 'día', 'day'])
    const valDesc = guess(['desc', 'payee', 'beneficiario', 'concepto', 'detalle'])
    const valMonto = guess(['amount', 'monto', 'valor', 'cargo', 'abono', 'importe'])

    window.Modal.open(`
      <div class="modal-title">Mapear Datos del Banco <span class="modal-close" onclick="Modal.close()">✕</span></div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:16px">
        Relaciona a qué equivale cada columna de tu archivo.
      </div>
      
      <div class="grid-3" style="gap:10px">
        <div class="input-group">
          <label class="input-label" style="color:var(--accent2)">Columna Fecha</label>
          <select id="mapFecha" class="input-field"><option value="">Seleccionar...</option>${options}</select>
        </div>
        <div class="input-group">
          <label class="input-label" style="color:var(--accent2)">Columna Detalle</label>
          <select id="mapDesc" class="input-field"><option value="">Seleccionar...</option>${options}</select>
        </div>
        <div class="input-group">
          <label class="input-label" style="color:var(--accent2)">Columna Monto</label>
          <select id="mapMonto" class="input-field"><option value="">Seleccionar...</option>${options}</select>
        </div>
      </div>
      
      <div style="padding:10px;background:var(--bg2);border-radius:6px;font-size:11px;margin-bottom:16px;overflow-x:auto">
        <strong>Muestra (1ra fila):</strong><br/>
        ${JSON.stringify(this._csvRows[0] || {}, null, 2)}
      </div>

      <button class="btn btn-primary" style="width:100%;padding:11px" onclick="Transactions._ejecutarImportacion()">Confirmar Importación Masiva</button>
    `)
    
    // Set guessed values if possible
    setTimeout(()=> {
      if(valFecha) document.getElementById('mapFecha').value = document.getElementById('mapFecha').querySelector("[value='" + valFecha.split('\"')[1] + "']").value;
      if(valDesc) document.getElementById('mapDesc').value = document.getElementById('mapDesc').querySelector("[value='" + valDesc.split('\"')[1] + "']").value;
      if(valMonto) document.getElementById('mapMonto').value = document.getElementById('mapMonto').querySelector("[value='" + valMonto.split('\"')[1] + "']").value;
    }, 50)
  },

  async _ejecutarImportacion() {
    const colFecha = document.getElementById('mapFecha').value
    const colDesc  = document.getElementById('mapDesc').value
    const colMonto = document.getElementById('mapMonto').value

    if(!colFecha || !colDesc || !colMonto) return window.Toast.show('Falta mapear o relacionar las 3 columnas principales', 'error')

    const payload = this._csvRows.map(row => {
      let rawMonto = String(row[colMonto] || '0').replace(/[^0-9.-]+/g,"")
      const isExpense = rawMonto.includes('-')
      const m = Math.abs(Number(rawMonto))
      
      return {
        tipo: isExpense ? 'gasto' : 'ingreso',
        descripcion: row[colDesc] || 'Importado',
        monto: m,
        categoria: 'otro',
        fecha: row[colFecha] ? new Date(row[colFecha]) : new Date()
      }
    }).filter(tx => tx.monto > 0) // No importar ceros blancos

    try {
      const { API } = await import('../../services/api.js')
      const res = await API.post('/transactions/bulk', payload)
      window.Modal.close()
      window.Toast.show(res.message || 'Importadas exitosamente', 'success')
      this._loadList()
    } catch(err) {
      window.Toast.show(err.message, 'error')
    }
  },

  _onCheckboxChange() {
    const checks = document.querySelectorAll('.tx-checkbox:checked')
    const bar = document.getElementById('bulk-edit-bar')
    document.getElementById('bulk-count').textContent = checks.length
    bar.style.display = checks.length > 0 ? 'flex' : 'none'
  },

  async _aplicarBulkEdit() {
    const checks = document.querySelectorAll('.tx-checkbox:checked')
    const ids = Array.from(checks).map(cb => cb.value)
    if(ids.length === 0) return

    let categoria = document.getElementById('bulkTargetCat').value
    if(categoria === 'otro') {
      const customValue = document.getElementById('bulkCustomCat').value.trim()

      if(!customValue || customValue.length < 3) {
        return window.Toast?.show('❌ La categoría es muy corta (mínimo 3 letras).', 'error') || alert('Muy corto')
      }
      // Heurísticas anti-teclazos (Detecta: 'oooo', 'mjsjkakd', 'mmm')
      const invalidChars = !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s-]+$/.test(customValue)
      const isGibberish = /(.)\1{2,}/i.test(customValue) // 3 letras iguales seguidas
      const tooManyConsonants = /[bcdfghjklmnñpqrstvwxyz]{5,}/i.test(customValue.replace(/\s/g, ''))
      const noVowels = customValue.length >= 4 && !/[aeiouáéíóú]/i.test(customValue)

      if(invalidChars || isGibberish || tooManyConsonants || noVowels) {
        return window.Toast?.show('❌ Ingresa una categoría coherente relacionada a finanzas. Evita texto al azar.', 'error') || alert('Categoría sin sentido')
      }
      categoria = customValue.toLowerCase()
    }

    try {
      const { API } = await import('../../services/api.js')
      const res = await API.put('/transactions/bulk-update', { ids, updateData: { categoria } })
      window.Toast?.show(res.message || 'Actualizado masivamente', 'success')
      
      // Cerrar y desmarcar todo
      document.getElementById('bulkTargetCat').value = 'alimentacion'
      document.getElementById('bulkCustomCat').style.display = 'none'
      document.getElementById('bulkCustomCat').value = ''
      document.getElementById('bulk-edit-bar').style.display = 'none'
      
      this._loadList()
    } catch(err) {
      window.Toast?.show('Error en bulk edit: ' + err.message, 'error')
    }
  },

  async _deleteTransaction(id) {
    if(!confirm('¿Seguro que deseas eliminar esta transacción de forma permanente?')) return;
    try {
      const { API } = await import('../../services/api.js')
      await API.delete('/transactions/' + id)
      window.Toast?.show('Transacción eliminada con éxito', 'success')
      this._loadList()
    } catch(err) {
      window.Toast?.show('Error: ' + err.message, 'error')
    }
  }
}
window.Transactions = Transactions
