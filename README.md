# FinFlow — Plataforma de Finanzas Personales

## Stack tecnológico

- **Frontend**: HTML5 + CSS3 + JavaScript (Vanilla SPA) → migrable a React
- **Backend**: Node.js + Express.js
- **Base de datos**: MongoDB + Mongoose
- **Autenticación**: JWT (JSON Web Tokens)
- **Estilos**: CSS Variables, Sora + DM Sans (Google Fonts)

---

## Estructura del proyecto

```
finflow/
├── frontend/
│   ├── public/
│   │   └── index.html          # Entry point de la SPA
│   └── src/
│       ├── components/
│       │   ├── auth/
│       │   │   └── Auth.js     # Login y registro
│       │   ├── dashboard/
│       │   │   └── Dashboard.js
│       │   ├── transactions/
│       │   │   └── Transactions.js
│       │   ├── budget/
│       │   │   └── Budget.js
│       │   ├── goals/
│       │   │   └── Goals.js
│       │   ├── debts/
│       │   │   └── Debts.js
│       │   ├── reports/
│       │   │   └── Reports.js
│       │   └── shared/
│       │       ├── Sidebar.js
│       │       ├── Topbar.js
│       │       └── Modal.js
│       ├── services/
│       │   └── api.js          # Llamadas al backend
│       ├── utils/
│       │   └── charts.js       # Lógica de gráficas
│       └── styles/
│           └── main.css        # Estilos globales + variables
│
├── backend/
│   └── src/
│       ├── config/
│       │   └── db.js           # Conexión MongoDB
│       ├── models/
│       │   ├── User.js
│       │   ├── Transaction.js
│       │   ├── Goal.js
│       │   └── Debt.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── transactionController.js
│       │   ├── goalController.js
│       │   └── debtController.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── transactions.js
│       │   ├── goals.js
│       │   └── debts.js
│       ├── middleware/
│       │   └── auth.js         # Verificación JWT
│       └── index.js            # Entry point del servidor
│
└── docs/
    └── api.md                  # Documentación de endpoints
```

---

## Paleta de colores (3 colores)

| Nombre    | Hex       | Uso                        |
|-----------|-----------|----------------------------|
| Verde     | `#00D09C` | Ingresos, positivo, accent |
| Amarillo  | `#F7C948` | Alertas, ahorro, neutral   |
| Rojo      | `#E05C5C` | Gastos, deudas, negativo   |
| Fondo     | `#0B0F17` | Background principal       |
| Superficie| `#131923` | Cards, sidebar             |

---

## Instalación

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Configura tus variables
npm run dev
```

### Frontend
```bash
# Abrir frontend/public/index.html en un servidor local
cd frontend
npx serve public
```

### Variables de entorno requeridas (.env)
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/finflow
JWT_SECRET=tu_secreto_aqui
JWT_EXPIRES_IN=7d
```
