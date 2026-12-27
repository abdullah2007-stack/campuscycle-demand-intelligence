"""Load and clean the Kaggle Bike Sharing Demand data, and build summaries."""
import os
from pathlib import Path

import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
REQUIRED = ["datetime", "season", "holiday", "workingday", "weather",
            "temp", "atemp", "humidity", "windspeed", "count"]
SEASONS = {1: "Spring", 2: "Summer", 3: "Fall", 4: "Winter"}
WEATHER = {1: "Clear", 2: "Mist/Cloudy", 3: "Light rain/snow", 4: "Heavy rain/snow"}


def data_path() -> Path:
    """DATA_PATH env var first, then the Render secret file, then backend/data/."""
    candidates = [os.getenv("DATA_PATH"), "/etc/secrets/train.csv",
                  BASE_DIR / "data" / "train.csv"]
    for item in candidates:
        if item and Path(item).exists():
            return Path(item)
    raise FileNotFoundError("train.csv not found. Put it in backend/data/ or set DATA_PATH.")


def clean(raw: pd.DataFrame):
    """Return (clean_dataframe, report). Every cleaning rule is recorded in report."""
    missing = [c for c in REQUIRED if c not in raw.columns]
    if missing:
        raise ValueError(f"Dataset is missing columns: {missing}")

    df = raw.copy()
    report = {"rows_raw": len(df), "missing_values": int(df.isna().sum().sum())}

    df["datetime"] = pd.to_datetime(df["datetime"], errors="coerce")
    bad_dates = int(df["datetime"].isna().sum())
    df = df.dropna(subset=REQUIRED)
    report["invalid_dates"] = bad_dates

    before = len(df)
    df = df.drop_duplicates(subset="datetime", keep="first")
    report["duplicate_timestamps_removed"] = before - len(df)

    before = len(df)
    valid = (df["count"] >= 0) & df["humidity"].between(0, 100) & (df["windspeed"] >= 0) \
        & df["season"].isin(list(SEASONS)) & df["weather"].isin(list(WEATHER))
    df = df[valid]
    report["invalid_rows_removed"] = before - len(df)

    # Humidity of exactly 0 is physically implausible: replace with that day's median.
    zero_humidity = df["humidity"] == 0
    report["zero_humidity_fixed"] = int(zero_humidity.sum())
    df["humidity"] = df["humidity"].astype(float).mask(zero_humidity)
    day_median = df.groupby(df["datetime"].dt.date)["humidity"].transform("median")
    df["humidity"] = df["humidity"].fillna(day_median).fillna(df["humidity"].median())

    # Outliers are reported but kept: very busy hours are real demand, not errors.
    q1, q3 = np.percentile(df["count"], [25, 75])
    report["high_demand_outliers_kept"] = int((df["count"] > q3 + 1.5 * (q3 - q1)).sum())

    df = add_time_features(df.sort_values("datetime").reset_index(drop=True))
    report["rows_clean"] = len(df)
    return df, report


def add_time_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    dt = df["datetime"].dt
    df["year"] = dt.year
    df["month"] = dt.month
    df["hour"] = dt.hour
    df["weekday"] = dt.dayofweek  # 0 = Monday
    return df


def load_data():
    return clean(pd.read_csv(data_path()))


def apply_filters(df, year=None, season=None, weather=None, workingday=None,
                  start=None, end=None):
    mask = pd.Series(True, index=df.index)
    for column, value in [("year", year), ("season", season),
                          ("weather", weather), ("workingday", workingday)]:
        if value is not None:
            mask &= df[column] == value
    if start:
        mask &= df["datetime"] >= pd.Timestamp(start)
    if end:  # include the whole end date
        mask &= df["datetime"] < pd.Timestamp(end) + pd.Timedelta(days=1)
    return df[mask]


def _mean_by(df, column):
    grouped = df.groupby(column)["count"].mean().round(1)
    return [{column: int(k), "avg": float(v)} for k, v in grouped.items()]


def kpis(df):
    if df.empty:
        return {"total": 0, "avg_per_hour": 0, "peak_hour": None,
                "start": None, "end": None, "records": 0}
    return {
        "total": int(df["count"].sum()),
        "avg_per_hour": round(float(df["count"].mean()), 1),
        "peak_hour": int(df.groupby("hour")["count"].mean().idxmax()),
        "start": str(df["datetime"].min().date()),
        "end": str(df["datetime"].max().date()),
        "records": len(df),
    }


def charts(df):
    if df.empty:
        return {"hourly": [], "monthly": [], "day_type": [], "weather": [], "heatmap": []}

    day_type = df.pivot_table(index="hour", columns="workingday", values="count", aggfunc="mean")
    day_rows = []
    for hour, row in day_type.iterrows():
        item = {"hour": int(hour)}
        if pd.notna(row.get(1)):
            item["working"] = round(float(row[1]), 1)
        if pd.notna(row.get(0)):
            item["non_working"] = round(float(row[0]), 1)
        day_rows.append(item)

    weather = df.groupby("weather")["count"].agg(["mean", "size"])
    heat = df.groupby(["weekday", "hour"])["count"].mean()
    return {
        "hourly": _mean_by(df, "hour"),
        "monthly": _mean_by(df, "month"),
        "day_type": day_rows,
        "weather": [{"weather": WEATHER[int(k)], "avg": round(float(r["mean"]), 1),
                     "hours": int(r["size"])} for k, r in weather.iterrows()],
        "heatmap": [{"weekday": int(d), "hour": int(h), "avg": round(float(v), 1)}
                    for (d, h), v in heat.items()],
    }


def insights(df):
    """Plain-language findings, computed from the data every time."""
    hour = df.groupby("hour")["count"].mean()
    season = df.groupby("season")["count"].mean()
    weather = df.groupby("weather")["count"].mean()
    year = df.groupby("year")["count"].mean()
    work = df.groupby("workingday")["count"].mean()
    corr = df[["temp", "humidity", "windspeed", "count"]].corr()["count"]

    out = [f"Demand peaks at {hour.idxmax()}:00 (average {hour.max():.0f} rentals) and is "
           f"lowest at {hour.idxmin()}:00 (average {hour.min():.0f}).",
           f"{SEASONS[season.idxmax()]} is the busiest season label and "
           f"{SEASONS[season.idxmin()]} the quietest.",
           f"Correlation with rentals: temperature {corr['temp']:+.2f}, humidity "
           f"{corr['humidity']:+.2f}, wind speed {corr['windspeed']:+.2f}."]
    if 1 in weather and 3 in weather:
        change = (weather[3] - weather[1]) / weather[1] * 100
        out.append(f"Light rain/snow hours average {change:+.0f}% compared with clear hours.")
    if len(year) > 1:
        change = (year.iloc[-1] - year.iloc[0]) / year.iloc[0] * 100
        out.append(f"Average hourly demand changed {change:+.0f}% from {year.index[0]} "
                   f"to {year.index[-1]}.")
    if len(work) == 2:
        out.append(f"Working days average {work[1]:.0f} rentals per hour, other days "
                   f"{work[0]:.0f}. Compare the hourly shapes, not only the averages.")
    return out


def records(df, search="", sort="datetime", order="desc", page=1, size=15):
    columns = ["datetime", "season", "weather", "workingday", "temp",
               "humidity", "windspeed", "count"]
    table = df[columns].copy()
    table["season"] = table["season"].map(SEASONS)
    table["weather"] = table["weather"].map(WEATHER)
    table["datetime"] = table["datetime"].dt.strftime("%Y-%m-%d %H:%M")
    if search:
        text = table[["datetime", "season", "weather"]].agg(" ".join, axis=1)
        table = table[text.str.contains(search, case=False, regex=False)]
    if sort not in columns:
        sort = "datetime"
    table = table.sort_values(sort, ascending=(order == "asc"), kind="stable")
    start = (page - 1) * size
    return {"total": len(table), "page": page, "size": size,
            "rows": table.iloc[start:start + size].to_dict(orient="records")}
