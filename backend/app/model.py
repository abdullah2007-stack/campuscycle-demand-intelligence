"""Linear Regression for hourly rental demand, with a baseline and a chronological split."""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

# casual and registered are NOT used: casual + registered = count (target leakage).
# atemp is left out because it is almost the same information as temp.
CATEGORICAL = ["hour_type", "month", "weekday", "year", "weather", "holiday"]
NUMERIC = ["temp", "humidity", "windspeed"]


def features(df: pd.DataFrame) -> pd.DataFrame:
    x = df.copy()
    # Commute peaks happen only on working days, so hour and day type are combined.
    x["hour_type"] = x["hour"].astype(str) + "_" + x["workingday"].astype(str)
    return x[CATEGORICAL + NUMERIC]


def _pipeline(categorical):
    prep = ColumnTransformer([
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),
        ("num", StandardScaler(), NUMERIC),
    ])
    return Pipeline([("prep", prep), ("model", LinearRegression())])


def chronological_split(df, test_size=0.2):
    df = df.sort_values("datetime")
    cut = int(len(df) * (1 - test_size))
    return df.iloc[:cut], df.iloc[cut:]


def _scores(y_true, y_pred):
    return {"MAE": round(float(mean_absolute_error(y_true, y_pred)), 1),
            "RMSE": round(float(np.sqrt(mean_squared_error(y_true, y_pred))), 1),
            "R2": round(float(r2_score(y_true, y_pred)), 3)}


def train(df: pd.DataFrame):
    train_df, test_df = chronological_split(df)
    y_train, y_test = train_df["count"], test_df["count"]

    baseline = DummyRegressor(strategy="mean").fit(features(train_df), y_train)

    # Simpler comparison model: hour and working day are separate (no interaction).
    simple_cols = ["hour", "workingday", "month", "weekday", "year", "weather", "holiday"]
    simple = _pipeline(simple_cols)
    simple.fit(train_df[simple_cols + NUMERIC], y_train)

    final = _pipeline(CATEGORICAL).fit(features(train_df), y_train)
    pred = np.clip(final.predict(features(test_df)), 0, None)  # no negative rentals

    by_hour = pd.DataFrame({"hour": test_df["hour"], "error": np.abs(y_test - pred)})
    daily = pd.DataFrame({"date": test_df["datetime"].dt.strftime("%Y-%m-%d"),
                          "actual": y_test, "predicted": pred}).groupby("date").sum()

    metrics = {
        "train_rows": len(train_df),
        "test_rows": len(test_df),
        "test_starts": str(test_df["datetime"].min().date()),
        "models": {
            "Baseline (mean)": _scores(y_test, baseline.predict(features(test_df))),
            "Linear (simple)": _scores(y_test, np.clip(
                simple.predict(test_df[simple_cols + NUMERIC]), 0, None)),
            "Linear (hour x day type)": _scores(y_test, pred),
        },
        "mae_by_hour": [{"hour": int(h), "mae": round(float(v), 1)}
                        for h, v in by_hour.groupby("hour")["error"].mean().items()],
        "actual_vs_predicted": [
            {"date": d, "actual": int(r["actual"]), "predicted": int(r["predicted"])}
            for d, r in daily.iterrows()],
    }
    return final, metrics


def save(model, metrics):
    MODEL_DIR.mkdir(exist_ok=True)
    joblib.dump(model, MODEL_DIR / "model.joblib")
    (MODEL_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2))


def predict(model, when, temp, humidity, windspeed, weather, holiday):
    when = pd.Timestamp(when)
    working = int(when.dayofweek < 5 and not holiday)
    row = pd.DataFrame([{
        "hour": when.hour, "month": when.month, "weekday": when.dayofweek,
        # The data covers 2011-2012, so later dates are treated as the last year seen.
        "year": min(max(when.year, 2011), 2012),
        "workingday": working, "holiday": int(holiday), "weather": weather,
        "temp": temp, "humidity": humidity, "windspeed": windspeed,
    }])
    return max(0, round(float(model.predict(features(row))[0])))
