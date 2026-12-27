# CampusCycle: Smart Bicycle Demand Intelligence

Semester project, Introduction to Data Science. A web app that explores bike rental demand,
predicts hourly rentals and answers domain questions with cited sources.

- **Live dashboard:** [paste Render static site URL]
- **Backend API docs:** [paste Render web service URL]/docs
- **Dataset:** [Kaggle Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand) (not committed; download it yourself)

## Problem
Bike-sharing operators need to know when demand is high. This project studies how hour, season,
weather and holidays relate to rentals.

## Features
KPI cards, filters, Recharts charts, demand heatmap, searchable and sortable table,
10 EDA figures, scenario prediction, model evaluation, RAG assistant with sources.

## Technologies
Python, Pandas, NumPy, Matplotlib, Seaborn, Scikit-learn, LangChain, FAISS, Gemini API,
FastAPI, React, Recharts, Docker, Render.

## Architecture
React (static site) -> FastAPI (web service) -> Pandas analytics / Linear Regression / RAG (FAISS + Gemini)

## Setup
1. Download `train.csv` from Kaggle into `backend/data/`.
2. Backend:
   ```
   cd backend
   python -m venv .venv
   .venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
   pip install -r requirements-dev.txt
   copy .env.example .env          # macOS/Linux: cp
   python train.py
   uvicorn app.main:app --reload
   ```
3. Frontend: `cd frontend`, `npm install`, `npm run dev`, open http://localhost:5173
4. Docker: `docker compose up --build`

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /health | status |
| GET | /api/kpis, /api/charts, /api/records | dashboard data (filterable) |
| GET | /api/insights, /api/metrics | findings and model evaluation |
| POST | /api/predict | hourly demand estimate |
| POST | /api/ask | RAG assistant |

## Cleaning decisions
See `backend/app/data.py` and `backend/knowledge/methodology.md`.

## Results
[paste the table printed by `python train.py`, then 2-3 sentences on what it means]

## Screenshots
[add images: ![Overview](screenshots/overview.png)]

## Limitations
One city, 2011-2012, no station or event data, linear model, free hosting sleeps when idle.

## AI assistance
AI tools were used for coding help. I tested the code and can explain it.
