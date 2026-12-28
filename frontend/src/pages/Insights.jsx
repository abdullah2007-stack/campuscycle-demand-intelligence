import { useApi } from "../api.js";
import { Card, Status } from "../ui.jsx";

const FIGURES = [
  "01_count_distribution", "02_hourly_by_daytype", "03_monthly_trend", "04_season_boxplot",
  "05_weather", "06_temp_scatter", "07_humidity_wind", "08_weekday_hour_heatmap",
  "09_correlation", "10_casual_registered",
];

export default function Insights() {
  const { data, error } = useApi("/api/insights");
  return (
    <>
      <Card title="Key findings">
        {!data ? <Status error={error} /> : <ul>{data.insights.map((t) => <li key={t}>{t}</li>)}</ul>}
      </Card>
      {data && (
        <Card title="Cleaning report">
          <ul>{Object.entries(data.cleaning).map(([k, v]) => <li key={k}>{k.replaceAll("_", " ")}: {v}</li>)}</ul>
        </Card>
      )}
      <div className="grid">
        {FIGURES.map((name) => (
          <Card key={name} title={name.slice(3).replaceAll("_", " ")}>
            <img src={`/eda/${name}.png`} alt={name} loading="lazy" />
          </Card>
        ))}
      </div>
    </>
  );
}
