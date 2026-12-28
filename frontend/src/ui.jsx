export function Status({ error }) {
  return (
    <p className={error ? "error" : "muted"}>
      {error ? `${error}. Is the backend running?` : "Loading… (a sleeping free server can take about a minute)"}
    </p>
  );
}

export function Card({ title, children }) {
  return (
    <section className="card">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

const SELECTS = {
  year: ["Year", [[2011, "2011"], [2012, "2012"]]],
  season: ["Season", [[1, "Spring"], [2, "Summer"], [3, "Fall"], [4, "Winter"]]],
  weather: ["Weather", [[1, "Clear"], [2, "Mist/Cloudy"], [3, "Light rain/snow"], [4, "Heavy rain/snow"]]],
  workingday: ["Day type", [[1, "Working day"], [0, "Weekend/holiday"]]],
};

export function Filters({ value, onChange }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });
  return (
    <div className="filters">
      {Object.entries(SELECTS).map(([key, [label, options]]) => (
        <label key={key}>{label}
          <select value={value[key] ?? ""} onChange={set(key)}>
            <option value="">All</option>
            {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
          </select>
        </label>
      ))}
      <label>From <input type="date" value={value.start ?? ""} onChange={set("start")} /></label>
      <label>To <input type="date" value={value.end ?? ""} onChange={set("end")} /></label>
      <button onClick={() => onChange({})}>Reset</button>
    </div>
  );
}
