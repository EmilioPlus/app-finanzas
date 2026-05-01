# FinFlow — Documentación API REST

Base URL: `http://localhost:3000/api`

Todos los endpoints protegidos requieren el header:
```
Authorization: Bearer <token>
```

---

## Auth

| Método | Ruta             | Auth | Descripción        |
|--------|------------------|------|--------------------|
| POST   | /auth/register   | ❌   | Crear cuenta       |
| POST   | /auth/login      | ❌   | Iniciar sesión     |
| GET    | /auth/me         | ✅   | Perfil del usuario |

### POST /auth/register
```json
{
  "nombre":   "Emilio",
  "apellido": "García",
  "email":    "emilio@correo.com",
  "password": "miPassword123"
}
```
Respuesta: `{ token, user }`

### POST /auth/login
```json
{ "email": "emilio@correo.com", "password": "miPassword123" }
```
Respuesta: `{ token, user }`

---

## Transacciones

| Método | Ruta                   | Descripción              |
|--------|------------------------|--------------------------|
| GET    | /transactions          | Listar (con filtros)     |
| POST   | /transactions          | Crear transacción        |
| PUT    | /transactions/:id      | Editar transacción       |
| DELETE | /transactions/:id      | Eliminar transacción     |

### Filtros GET /transactions
```
?tipo=gasto&categoria=alimentacion&desde=2026-04-01&hasta=2026-04-30&page=1&limit=20
```

### Body POST /transactions
```json
{
  "tipo":        "gasto",
  "descripcion": "Mercado semanal",
  "monto":       87000,
  "categoria":   "alimentacion",
  "fecha":       "2026-04-06",
  "notas":       "Compra quincenal"
}
```

Tipos válidos: `ingreso | gasto | ahorro`

Categorías: `alimentacion | transporte | vivienda | salud | ocio | suscripciones | educacion | ingresos | ahorro | otro`

---

## Metas

| Método | Ruta                     | Descripción            |
|--------|--------------------------|------------------------|
| GET    | /goals                   | Listar metas           |
| POST   | /goals                   | Crear meta             |
| PUT    | /goals/:id               | Editar meta            |
| DELETE | /goals/:id               | Eliminar meta          |
| POST   | /goals/:id/deposit       | Agregar depósito       |

### Body POST /goals
```json
{
  "nombre":    "Vacaciones Cartagena",
  "emoji":     "🏖️",
  "meta":      1000000,
  "fechaMeta": "2026-12-01"
}
```

### Body POST /goals/:id/deposit
```json
{ "amount": 50000 }
```

---

## Deudas

| Método | Ruta          | Descripción       |
|--------|---------------|-------------------|
| GET    | /debts        | Listar deudas     |
| POST   | /debts        | Crear deuda       |
| PUT    | /debts/:id    | Editar deuda      |
| DELETE | /debts/:id    | Eliminar deuda    |

### Body POST /debts
```json
{
  "nombre":          "Tarjeta Bancolombia",
  "prestamista":     "Bancolombia",
  "totalOriginal":   4200000,
  "saldoPendiente":  1800000,
  "tasaAnual":       26,
  "pagoMensual":     180000,
  "prioridad":       "alta"
}
```

Prioridades: `alta | media | baja`

---

## Reportes

| Método | Ruta                            | Descripción                        |
|--------|---------------------------------|------------------------------------|
| GET    | /reports/monthly                | Resumen mensual (ingresos/gastos)  |
| GET    | /reports/categories             | Desglose por categoría             |
| GET    | /reports/trend                  | Tasa de ahorro últimos N meses     |

### Parámetros
```
/reports/monthly?year=2026&month=4
/reports/categories?year=2026&month=4
/reports/trend?months=6
```

### Respuesta /reports/monthly
```json
{
  "year":       2026,
  "month":      4,
  "ingresos":   3200000,
  "gastos":     1847000,
  "ahorro":     0,
  "saldoNeto":  1353000,
  "tasaAhorro": 42
}
```
