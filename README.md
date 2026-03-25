# Nutri Dashboard

Dashboard interactivo de composición corporal. Cargá los informes PDF de tu nutricionista y visualizá todos tus datos de forma clara e intuitiva.

![Stack](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python-009688?style=flat-square&logo=fastapi)
![Stack](https://img.shields.io/badge/Deploy-Vercel%20%2B%20Railway-black?style=flat-square)

---

## Qué hace

- **Subís el PDF** del informe de composición corporal (formato Luciana Nutrición)
- **El sistema parsea automáticamente** todos los datos: masas, pliegues, diámetros, perímetros, somatotipo
- **Ves un dashboard completo** con gráficos interactivos
- **Subís múltiples PDFs** y ves la evolución histórica
- **Definís tu objetivo** y recibís insights personalizados

## Features

| Feature | Descripción |
|---------|------------|
| 📊 Fraccionamiento 5 masas | Donut chart con Masa Adiposa, Muscular, Ósea, Residual, Piel |
| 📈 Score Z | Gráfico horizontal con referencia ±2 para cada masa corporal |
| 📋 Mediciones detalladas | Tabla con tabs: Básicos / Diámetros / Perímetros / Pliegues |
| 🎯 Somatocarta | Canvas interactivo Heath & Carter con punto actual vs anterior |
| 🏆 Clasificaciones | Cards con rating (Excelente / Muy bueno / Bueno / Aceptable) |
| 📉 Evolución histórica | Charts de peso y composición a lo largo del tiempo |
| 💡 Insights automáticos | Análisis basado en datos + objetivo del paciente |
| ℹ️ Tooltips educativos | Explicación de cada término técnico (Score Z, IMC, somatotipo, etc.) |
| 👩‍⚕️ Multi-paciente | La nutricionista puede ver y gestionar todos sus pacientes |

---

## Stack

```
Frontend  →  React 18 + TypeScript + Tailwind CSS + Recharts   (Vercel)
Backend   →  FastAPI + SQLAlchemy + pdfplumber                  (Railway)
Database  →  SQLite (dev) / PostgreSQL (producción)             (Railway)
```

---

## Setup local

### Requisitos
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
copy .env.example .env         # Windows
# cp .env.example .env         # Mac/Linux
uvicorn main:app --reload
```

El backend corre en `http://localhost:8000`. Al iniciar crea automáticamente la base de datos SQLite (`nutri.db`).

### Frontend

```bash
cd frontend
npm install
copy .env.example .env         # Windows
# cp .env.example .env         # Mac/Linux
npm run dev
```

El frontend corre en `http://localhost:5173`.

### Variables de entorno

**backend/.env**
```env
# Desarrollo local (SQLite, sin instalar nada)
DATABASE_URL=sqlite+aiosqlite:///./nutri.db

# Producción (PostgreSQL en Railway)
# DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/nutri_db

CORS_ORIGINS=http://localhost:5173,https://tu-app.vercel.app
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:8000
```

---

## Deploy

### Backend → Railway

1. Crear cuenta en [railway.app](https://railway.app)
2. **New Project → Deploy from GitHub repo**
3. Seleccionar este repo, configurar **Root Directory**: `backend`
4. Agregar servicio **PostgreSQL** en el mismo proyecto
5. Variables de entorno:
   - `DATABASE_URL` → Railway lo genera automáticamente al linkear PostgreSQL
   - `CORS_ORIGINS` → `https://tu-app.vercel.app`

### Frontend → Vercel

1. Importar el repo en [vercel.com](https://vercel.com)
2. **Root Directory**: `frontend`
3. Variables de entorno:
   - `VITE_API_URL` → URL del backend en Railway (ej: `https://nutri-api.railway.app`)

---

## Estructura del proyecto

```
nutri-dashboard/
├── backend/
│   ├── main.py                 # FastAPI app + lifespan
│   ├── config.py               # Settings (pydantic-settings)
│   ├── database.py             # SQLAlchemy async engine
│   ├── models/
│   │   ├── patient.py          # Modelo paciente (id, name, age, sex, goal)
│   │   └── measurement.py      # Modelo medición (patient_id, date, data JSON)
│   ├── routers/
│   │   ├── patients.py         # CRUD pacientes + PATCH goal
│   │   └── measurements.py     # Upload PDF, get insights, CRUD mediciones
│   ├── utils/
│   │   ├── pdf_parser.py       # Parser pdfplumber — extrae las 5 páginas del informe
│   │   └── insights.py         # Motor de insights rule-based
│   ├── requirements.txt        # Dependencias (dev/local)
│   ├── requirements-prod.txt   # + asyncpg para producción
│   ├── Procfile                # Railway start command
│   └── railway.json            # Railway config
│
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── api/client.ts       # Axios API client
    │   ├── types/index.ts      # TypeScript types
    │   ├── components/
    │   │   ├── Layout.tsx
    │   │   ├── BodyMassChart.tsx       # Donut 5 masas
    │   │   ├── ScoreZChart.tsx         # Horizontal bar Score Z
    │   │   ├── MeasurementsTable.tsx   # Tabla con tabs
    │   │   ├── SomatotypeChart.tsx     # Canvas somatocarta
    │   │   ├── ClassificationsPanel.tsx
    │   │   ├── EvolutionChart.tsx      # Charts históricos
    │   │   ├── InsightsPanel.tsx       # Panel de insights
    │   │   ├── GoalSelector.tsx        # Selector de objetivo
    │   │   ├── UploadPDFModal.tsx      # Modal drag & drop
    │   │   ├── RatingBadge.tsx
    │   │   └── Tooltip.tsx             # InfoTooltip con definiciones
    │   └── pages/
    │       ├── HomePage.tsx            # Lista de pacientes
    │       └── PatientPage.tsx         # Dashboard completo
    └── vercel.json
```

---

## API endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/patients/` | Listar pacientes |
| POST | `/patients/` | Crear paciente |
| GET | `/patients/{id}` | Obtener paciente |
| PATCH | `/patients/{id}` | Actualizar paciente (incluye goal) |
| DELETE | `/patients/{id}` | Eliminar paciente |
| GET | `/patients/goals` | Listar objetivos disponibles |
| POST | `/measurements/upload/{patient_id}` | Subir y parsear PDF |
| GET | `/measurements/patient/{patient_id}` | Historial de mediciones |
| GET | `/measurements/insights/{patient_id}` | Generar insights |
| DELETE | `/measurements/{id}` | Eliminar medición |

---

## Formato de PDF compatible

El parser está diseñado para el formato **Informe de Composición Corporal de Luciana Nutrición**, que incluye:

- **Página 1**: Básicos (peso, talla), diámetros, perímetros, pliegues cutáneos + Score Z
- **Página 2**: Fraccionamiento 5 masas (Kerr, 1988) con kg y porcentajes
- **Página 3**: Datos adicionales (IMC, BSA, índices)
- **Página 4**: Somatocarta de Heath & Carter (1990)
- **Página 5**: Clasificación de composición corporal ideal (Biosystem)

---

## Próximos pasos / Roadmap

- [ ] Autenticación (login nutri / acceso paciente por link)
- [ ] Comparación side-by-side entre 2 mediciones
- [ ] Exportar dashboard como PDF
- [ ] Soporte para otros formatos de informe
- [ ] Notificaciones cuando se sube un nuevo informe

---

## Tecnologías usadas

- [FastAPI](https://fastapi.tiangolo.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/) (async)
- [pdfplumber](https://github.com/jsvine/pdfplumber)
- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [Lucide React](https://lucide.dev/)
