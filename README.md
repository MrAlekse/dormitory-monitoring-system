# Dormitory Monitoring System v2 — Vite + React + Tailwind + GSAP

Modular Vite React frontend with a moving constellation particle-network background, Tailwind CSS frosted-glass UI, GSAP 3 + ScrollTrigger animations, and the original OOP Python Flask + SQLite backend.

## Project Structure
```
DormSystem_v2/
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── models.py
│   ├── schema.sql
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── utils/helpers.js
        ├── data/seedData.js
        ├── components/
        │   ├── ParticleBackground.jsx
        │   ├── Icon.jsx
        │   ├── UI.jsx
        │   └── AuthViews.jsx
        └── pages/
            ├── DashboardView.jsx
            ├── ResidentsView.jsx
            ├── RoomsView.jsx
            ├── AssignmentsView.jsx
            ├── PaymentsView.jsx
            ├── VisitorsView.jsx
            ├── MaintenanceView.jsx
            ├── ReservationsView.jsx
            └── StudentViews.jsx
```

## Run Frontend (Vite + React)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Run Backend (Flask + SQLite)
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
