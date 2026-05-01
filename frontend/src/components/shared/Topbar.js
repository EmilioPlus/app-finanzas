// components/shared/Topbar.js
export const Topbar = {
  render() {
    document.getElementById('topbar').innerHTML = `
      <div class="topbar">
        <div style="display:flex;align-items:center;">
          <button class="hamburger-btn" onclick="document.querySelector('.sidebar').classList.toggle('open')">☰</button>
          <div>
            <div class="page-title" id="pageTitle">Dashboard</div>
            <div class="page-sub"   id="pageSub">Bienvenido de vuelta 👋</div>
          </div>
        </div>
        <div class="topbar-right">
          <button class="btn btn-ghost" style="font-size:12px">Abr 2026</button>
          <button id="btnAgregarTx" class="btn btn-primary" onclick="Modal.openTransaction()" style="display:none">+ Agregar</button>
        </div>
      </div>
    `
  }
}
window.Topbar = Topbar
