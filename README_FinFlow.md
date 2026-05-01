# FinFlow — Estado del Proyecto

> Plataforma web de finanzas personales con dashboard, metas, deudas y reportes.
> Stack: Vanilla JS + Vite (frontend) · Node.js + Express + MongoDB (backend)

---

## Lo que está hecho ✅

### Frontend — completo con datos mock

| Módulo | Archivo | Estado |
|--------|---------|--------|
| Estilos globales + variables CSS | `src/styles/main.css` | ✅ |
| Entry point Vite | `src/main.js` | ✅ |
| Configuración Vite + proxy API | `vite.config.js` | ✅ |
| Login y registro | `src/components/auth/Auth.js` | ✅ UI lista — backend pendiente |
| Controlador SPA | `src/components/App.js` | ✅ |
| Sidebar con navegación | `src/components/shared/Sidebar.js` | ✅ |
| Topbar | `src/components/shared/Topbar.js` | ✅ |
| Modal de transacciones | `src/components/shared/Modal.js` | ✅ UI lista — backend pendiente |
| Dashboard con métricas | `src/components/views/Dashboard.js` | ✅ Mock |
| Transacciones con filtros | `src/components/views/Transactions.js` | ✅ Mock |
| Presupuesto por categoría | `src/components/views/Budget.js` | ✅ Mock |
| Metas de ahorro | `src/components/views/Goals.js` | ✅ Mock |
| Gestión de deudas | `src/components/views/Debts.js` | ✅ Mock |
| Reportes y tendencias | `src/components/views/Reports.js` | ✅ Mock |
| Gráfica de barras + donut (canvas) | `src/utils/charts.js` | ✅ |
| Capa HTTP con JWT | `src/services/api.js` | ✅ Lista — esperando backend |

### Backend — estructura completa, sin probar en producción

| Módulo | Archivo | Estado |
|--------|---------|--------|
| Servidor Express + middlewares | `src/index.js` | ✅ |
| Conexión MongoDB | `src/config/db.js` | ✅ |
| Middleware JWT | `src/middleware/auth.js` | ✅ |
| Modelo User (bcrypt) | `src/models/User.js` | ✅ |
| Modelo Transaction | `src/models/Transaction.js` | ✅ |
| Modelo Goal + Debt | `src/models/Goal.js` | ⚠️ Debt está en el mismo archivo — ver punto 2 pendiente |
| Auth controller | `src/controllers/authController.js` | ✅ |
| Transactions controller (CRUD + filtros + paginación) | `src/controllers/transactionController.js` | ✅ |
| Goals controller (CRUD + depósitos) | `src/controllers/goalController.js` | ✅ |
| Debts controller (CRUD) | `src/controllers/debtController.js` | ✅ |
| Reports controller (agregaciones MongoDB) | `src/controllers/reportController.js` | ✅ |
| Todas las rutas REST | `src/routes/` | ✅ |
| Documentación de endpoints | `docs/api.md` | ✅ |

---

## Lo que falta ❌

### Prioridad alta — sin esto la app no funciona real

**1. Conectar frontend ↔ backend**
Los métodos de login, registro y guardar transacción tienen las llamadas al API comentadas.
Hay que descomentar las líneas `await API.post(...)` y eliminar los mocks cuando el backend esté corriendo.

Archivos a tocar:
- `frontend/src/components/auth/Auth.js` → métodos `login()` y `register()`
- `frontend/src/components/shared/Modal.js` → método `saveTransaction()`

**2. Separar el modelo Debt a su propio archivo**
`Debt` está definido dentro de `Goal.js` y duplicado en `debtController.js`.
Necesita `src/models/Debt.js` propio para evitar conflictos de modelos en Mongoose.

**3. Configurar variables de entorno**
Copiar `.env.example` → `.env` y completar:
```
MONGODB_URI=mongodb://localhost:27017/finflow
JWT_SECRET=secreto_seguro_de_minimo_32_caracteres
```

**4. Probar el backend con Postman**
El backend no se ha probado end-to-end. Usar `docs/api.md` como referencia para construir la colección de pruebas.

---

### Prioridad media — funcionalidades incompletas en UI

**5. Filtros reales en Transacciones**
El botón "Filtrar" existe pero no hace nada. Falta conectarlo a `TransactionService.getAll({ tipo, categoria, desde, hasta })`.

**6. Modal para crear nueva meta**
El botón `+ Nueva meta` existe sin acción. Falta `Modal.openGoal()` conectado a `GoalService.create()`.

**7. Modal para crear nueva deuda**
Igual que metas. Falta `Modal.openDebt()` conectado a `DebtService.create()`.

**8. Flujo de depósito a metas**
El endpoint `POST /goals/:id/deposit` ya existe en el backend. Falta el botón en la UI de Goals y el modal de abono.

**9. Tabs de reportes funcionales**
Los tabs Mensual / Trimestral / Anual son decorativos. Falta que al cambiar tab se llame a `ReportService` con los parámetros correctos y se redibuje la vista.

**10. Gráficas con datos reales**
Las gráficas usan datos hardcodeados. Falta que al cargar el dashboard se llame a `ReportService.getMonthlySummary()` y `getCategoryBreakdown()` y se pinten con los datos reales del usuario.

---

### Prioridad baja — mejoras de calidad

**11. Mensajes de error en UI**
Los errores usan `alert()`. Reemplazar con toasts o mensajes inline.

**12. Validación de formularios**
Solo hay validación básica de campo vacío. Falta validar formato de email, montos positivos, fechas coherentes.

**13. Paginación en transacciones**
El backend ya soporta `page` y `limit`. La UI no tiene controles de paginación.

**14. Responsive / mobile**
El CSS oculta el sidebar en pantallas pequeñas pero no hay menú hamburguesa ni navegación móvil real.

**15. Testing**
Jest está en el `package.json` del backend pero no hay ningún test escrito. Mínimo recomendado: tests de los controllers con `supertest`.

---

### Features planeadas para fases futuras 🔮

- Recordatorios y notificaciones antes de fechas de pago
- Calificación post-periodo (¿cumpliste tu presupuesto?)
- Soporte de múltiples cuentas bancarias
- Exportar reportes a PDF / Excel
- Soporte de imágenes y comprobantes en transacciones
- Modo claro (light theme)

---

## Cómo arrancar

### Requisitos
- Node.js >= 18
- MongoDB corriendo localmente o URI de MongoDB Atlas

### Backend
```bash
cd backend
npm install
cp .env.example .env      # Completar las variables
npm run dev               # → http://localhost:3000
```

### Frontend
```bash
cd frontend
npm install
npm run dev               # → http://localhost:5173
```

El `vite.config.js` hace proxy automático de `/api/*` al backend en `:3000`, sin problemas de CORS en desarrollo.

---

## Paleta (3 colores)

| Color     | Hex       | Uso                        |
|-----------|-----------|----------------------------|
| Verde     | `#00D09C` | Ingresos, positivo, accent |
| Amarillo  | `#F7C948` | Ahorro, alertas, neutral   |
| Rojo      | `#E05C5C` | Gastos, deudas, negativo   |
| Fondo     | `#0B0F17` | Background principal       |
| Superficie| `#131923` | Cards, sidebar             |
