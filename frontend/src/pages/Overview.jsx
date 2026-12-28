import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { query, useApi } from "../api.js";
import { Card, Filters, Status } from "../ui.jsx";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Chart({ title, children }) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={250}>{children}</ResponsiveContainer>
    </Card>
  );
}

function Heatmap({ cells }) {
  const max = Math.max(...cells.map((c) => c.avg), 1);
  const lookup = Object.fromEntries(cells.map((c) => [`${c.weekday}-${c.hour}`, c.avg]));
  return (
    <div className="scroll">
      <div className="heatmap">
        {DAYS.map((day, d) => (
          <div className="heat-row" key={day}>
            <span>{day}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const v = lookup[`${d}-${h}`];
              return <i key={h} title={`${day} ${h}:00, ${v ?? "no data"}`}
                        style={{ background: `rgba(42,120,214,${v ? 0.08 + 0.92 * (v / max) : 0})` }} />;
            })}
          </div>
        ))}
        <p className="muted">Columns: hour 0 to 23. Darker means higher average demand.</p>
      </div>
    </div>
  );
}

export default function Overview({ filters, setFilters }) {
  const q = query(filters);
  const kpis = useApi("/api/kpis" + q);
  const charts = useApi("/api/charts" + q);
  const k = kpis.data;
  const c = charts.data;

  return (
    <>
      <Filters value={filters} onChange={setFilters} />
      {!k || !c ? <Status error={kpis.error || charts.error} /> : k.records === 0 ? (
        <p>No records match these filters.</p>
      ) : (
        <>
          <div className="kpis">
            <Card><small>Total rentals</small><strong>{k.total.toLocaleString()}</strong></Card>
            <Card><small>Average per hour</small><strong>{k.avg_per_hour}</strong></Card>
            <Card><small>Peak hour</small><strong>{k.peak_hour}:00</strong></Card>
            <Card><small>Date coverage</small><strong className="small">{k.start} to {k.end}</strong></Card>
          </div>
          <div className="grid">
            <Chart title="Average rentals by hour">
              <LineChart data={c.hourly}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><YAxis /><Tooltip />
                <Line dataKey="avg" name="Average" stroke="#2a78d6" strokeWidth={2} />
              </LineChart>
            </Chart>
            <Chart title="Average rentals by month">
              <BarChart data={c.monthly}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip />
                <Bar dataKey="avg" name="Average" fill="#2a78d6" />
              </BarChart>
            </Chart>
            <Chart title="Working days vs other days">
              <LineChart data={c.day_type}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><YAxis /><Tooltip /><Legend />
                <Line dataKey="working" name="Working" stroke="#2a78d6" strokeWidth={2} dot={false} />
                <Line dataKey="non_working" name="Weekend/holiday" stroke="#eb6834" strokeWidth={2} dot={false} />
              </LineChart>
            </Chart>
            <Chart title="Weather impact">
              <BarChart data={c.weather}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="weather" /><YAxis /><Tooltip />
                <Bar dataKey="avg" name="Average" fill="#eb6834" />
              </BarChart>
            </Chart>
          </div>
          <Card title="Demand heatmap: day and hour"><Heatmap cells={c.heatmap} /></Card>
        </>
      )}
    </>
  );
}
