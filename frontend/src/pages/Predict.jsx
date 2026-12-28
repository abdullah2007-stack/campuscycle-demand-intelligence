import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, useApi } from "../api.js";
import { Card, Status } from "../ui.jsx";

const START = { when: "2012-06-15T08:00", temp: 22, humidity: 55, windspeed: 10, weather: 1, holiday: false };
const NUMBERS = [["temp", "Temperature °C", -10, 45], ["humidity", "Humidity %", 0, 100], ["windspeed", "Wind speed", 0, 60]];

export default function Predict() {
  const [form, setForm] = useState(START);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const metrics = useApi("/api/metrics");
  const set = (key, value) => setForm({ ...form, [key]: value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const result = await api("/api/predict", {
        ...form, temp: Number(form.temp), humidity: Number(form.humidity),
        windspeed: Number(form.windspeed), weather: Number(form.weather),
      });
      setHistory([{ ...form, ...result, id: Date.now() }, ...history].slice(0, 5));
    } catch (err) {
      setError(err.message);
    }
  }

  const m = metrics.data;
  return (
    <>
      <Card title="Scenario simulator">
        <form className="filters" onSubmit={submit}>
          <label>Date and hour
            <input type="datetime-local" required value={form.when} onChange={(e) => set("when", e.target.value)} />
          </label>
          {NUMBERS.map(([key, label, min, max]) => (
            <label key={key}>{label}
              <input type="number" step="any" required min={min} max={max} value={form[key]}
                     onChange={(e) => set(key, e.target.value)} />
            </label>
          ))}
          <label>Weather
            <select value={form.weather} onChange={(e) => set("weather", e.target.value)}>
              <option value="1">Clear</option><option value="2">Mist/Cloudy</option>
              <option value="3">Light rain/snow</option><option value="4">Heavy rain/snow</option>
            </select>
          </label>
          <label>Holiday
            <input type="checkbox" checked={form.holiday} onChange={(e) => set("holiday", e.target.checked)} />
          </label>
          <button type="submit">Predict</button>
        </form>
        {error && <p className="error">{error}</p>}
        {history.length > 0 && (
          <>
            <p className="result">{history[0].predicted_rentals} rentals expected in that hour</p>
            <p className="muted">{history[0].note}</p>
            <h4>Compare your last scenarios</h4>
            <ul>{history.map((h) => (
              <li key={h.id}>{h.when.replace("T", " ")}, {h.temp}°C, weather {h.weather}: <b>{h.predicted_rentals}</b></li>
            ))}</ul>
          </>
        )}
      </Card>

      {!m ? <Status error={metrics.error} /> : (
        <>
          <Card title={`Model evaluation (test data starts ${m.test_starts})`}>
            <table>
              <thead><tr><th>Model</th><th>MAE</th><th>RMSE</th><th>R²</th></tr></thead>
              <tbody>{Object.entries(m.models).map(([name, s]) => (
                <tr key={name}><td>{name}</td><td>{s.MAE}</td><td>{s.RMSE}</td><td>{s.R2}</td></tr>
              ))}</tbody>
            </table>
          </Card>
          <Card title="Actual vs predicted (daily totals of test hours)">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={m.actual_vs_predicted}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" minTickGap={40} /><YAxis /><Tooltip /><Legend />
                <Line dataKey="actual" stroke="#2a78d6" dot={false} />
                <Line dataKey="predicted" stroke="#eb6834" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card title="Where the model is weakest: average error by hour">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={m.mae_by_hour}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><YAxis /><Tooltip />
                <Bar dataKey="mae" name="MAE" fill="#eb6834" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}
    </>
  );
}
