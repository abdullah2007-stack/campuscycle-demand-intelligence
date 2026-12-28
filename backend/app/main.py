"""FastAPI backend. Run: uvicorn app.main:app --reload"""
import os
from contextlib import asynccontextmanager
from datetime import date, datetime
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

from . import data, model, rag  # noqa: E402  (must come after load_dotenv)

state = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    state["df"], state["report"] = data.load_data()
    state["model"], state["metrics"] = model.train(state["df"])  # takes a few seconds
    yield


app = FastAPI(title="CampusCycle API", lifespan=lifespan)
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(CORSMiddleware,
                   allow_origins=[o.strip().rstrip("/") for o in origins],
                   allow_methods=["*"], allow_headers=["*"])


def filtered(year: Optional[int] = None, season: Optional[int] = None,
             weather: Optional[int] = None, workingday: Optional[int] = None,
             start: Optional[date] = None, end: Optional[date] = None):
    return data.apply_filters(state["df"], year, season, weather, workingday, start, end)


class PredictRequest(BaseModel):
    when: datetime
    temp: float = Field(ge=-10, le=45)
    humidity: float = Field(ge=0, le=100)
    windspeed: float = Field(ge=0, le=60)
    weather: int = Field(ge=1, le=4)
    holiday: bool = False


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=400)


@app.get("/health")
def health():
    return {"status": "ok", "rows": len(state["df"])}


@app.get("/api/kpis")
def get_kpis(df=Depends(filtered)):
    return data.kpis(df)


@app.get("/api/charts")
def get_charts(df=Depends(filtered)):
    return data.charts(df)


@app.get("/api/records")
def get_records(search: str = "", sort: str = "datetime", order: str = "desc",
                page: int = 1, size: int = 15, df=Depends(filtered)):
    return data.records(df, search, sort, order, max(page, 1), min(max(size, 1), 100))


@app.get("/api/insights")
def get_insights():
    return {"insights": data.insights(state["df"]), "cleaning": state["report"]}


@app.get("/api/metrics")
def get_metrics():
    return state["metrics"]


@app.post("/api/predict")
def post_predict(req: PredictRequest):
    value = model.predict(state["model"], req.when, req.temp, req.humidity,
                          req.windspeed, req.weather, req.holiday)
    return {"predicted_rentals": value,
            "note": "Model estimate from 2011-2012 data, not a live operational forecast."}


@app.post("/api/ask")
def post_ask(req: Question):
    return rag.ask(req.question, state["df"])
