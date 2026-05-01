// components/shared/Toast.js
export const Toast = {
  init() {
    if (!document.getElementById('toast-container')) {
      const container = document.createElement('div')
      container.id = 'toast-container'
      container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:10000;display:flex;flex-direction:column;gap:12px;'
      document.body.appendChild(container)
    }
  },
  
  show(message, type = 'success') {
    this.init()
    const toast = document.createElement('div')
    
    // Configurar esquema de colores y emoji usando tokens CSS del sistema
    const bg = type === 'success' ? 'var(--accent)' : (type === 'error' ? 'var(--accent3)' : 'var(--accent2)')
    const emoji = type === 'success' ? '✅' : (type === 'error' ? '⛔' : '💡')
    
    toast.style.cssText = `
      background: ${bg};
      color: #ffffff;
      padding: 14px 22px;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      font-size: 14px;
      font-weight: 500;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: 350px;
      cursor: pointer;
    `
    // Layout interno
    toast.innerHTML = `<span style="font-size:18px">${emoji}</span> <span>${message}</span>`

    // Fade on click out early
    toast.onclick = () => this._remove(toast)

    document.getElementById('toast-container').appendChild(toast)
    
    // Entrar
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.style.opacity = '1'
        toast.style.transform = 'translateX(0)'
      })
    })

    // Salir automático
    setTimeout(() => {
      if(toast.parentElement) this._remove(toast)
    }, 4500)
  },

  _remove(el) {
    el.style.opacity = '0'
    el.style.transform = 'translateX(10px) scale(0.95)'
    setTimeout(() => el.remove(), 400)
  }
}
