"""Run from backend/: python -m pytest -q  (uses small synthetic data, no download needed)."""
import numpy as np
import pandas as pd

from app import data, model


def sample(rows=24 * 120):
    rng = np.random.default_rng(0)
    times = pd.date_range("2011-01-01", periods=rows, freq="h")
    return pd.DataFrame({
        "datetime": times.astype(str), "season": 1, "holiday": 0,
        "workingday": (times.dayofweek < 5).astype(int),
        "weather": rng.integers(1, 4, rows), "temp": rng.uniform(5, 30, rows),
        "atemp": 20.0, "humidity": rng.integers(20, 90, rows),
        "windspeed": rng.uniform(0, 30, rows), "count": rng.integers(1, 500, rows),
    })


def test_cleaning_removes_duplicates():
    raw = pd.concat([sample(), sample().head(5)])
    df, report = data.clean(raw)
    assert report["duplicate_timestamps_removed"] == 5
    assert df["datetime"].is_unique


def test_split_is_chronological():
    df, _ = data.clean(sample())
    train, test = model.chronological_split(df)
    assert train["datetime"].max() < test["datetime"].min()


def test_filters_change_results():
    df, _ = data.clean(sample())
    assert len(data.apply_filters(df, workingday=1)) < len(df)


def test_prediction_is_not_negative():
    df, _ = data.clean(sample())
    fitted, _ = model.train(df)
    assert model.predict(fitted, "2012-06-01 08:00", 20, 50, 10, 1, False) >= 0
