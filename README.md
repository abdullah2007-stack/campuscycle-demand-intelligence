# CampusCycle: Smart Bicycle Demand Intelligence

Semester project, Introduction to Data Science. A web app that explores bike rental demand,
predicts hourly rentals and answers domain questions with cited sources.

- **Live dashboard:** https://campuscycle-api1.onrender.com
- **Backend API docs:** https://campuscycle-api-vyzk.onrender.com/docs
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
   .venv\Scripts\activate          
   pip install -r requirements-dev.txt
   copy .env.example .env         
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

The free backend sleeps when idle, so the first load can take about a minute.

## Knowledge sources
The assistant answers from the files in `backend/knowledge/`, including the methodology notes
and a research paper ([arXiv:2006.07563](https://arxiv.org/abs/2006.07563)).

## Cleaning decisions
See `backend/app/data.py` and `backend/knowledge/methodology.md`.

## Results
Chronological 80/20 split (8,708 training hours, 2,178 test hours).

| Model | MAE | RMSE | R² |
|---|---|---|---|
| Baseline | 176.6 | 233.9 | -0.156 |
| Linear Regression (simple) | 98.1 | 131.0 | 0.638 |
| Linear Regression (hour × day type) | 73.1 | 97.6 | 0.799 |

Letting the hourly pattern differ between working and non-working days gave the best result.
It lowers the average error from 98.1 to 73.1 rentals per hour compared with the simple model.

## Screenshots
### Overview
![Overview](screenshots/overview.png)

### Explore Data
![Data table](screenshots/table.png)

### Prediction
![Prediction](screenshots/prediction.png)

### AI Assistant
![AI assistant](screenshots/assistant.png)

## Limitations
One city, 2011-2012, no station or event data, linear model, free hosting sleeps when idle.

## AI assistance
AI tools were used for coding help. I tested the code and can explain it.
