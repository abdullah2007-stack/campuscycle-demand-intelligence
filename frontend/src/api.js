import { useEffect, useState } from "react";

const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

export async function api(path, body) {
  const options = body
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    : undefined;
  const response = await fetch(BASE + path, options);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

// Turns a filter object into "?year=2011&season=2", skipping empty values.
export function query(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== "" && v != null);
  return "?" + new URLSearchParams(clean).toString();
}

export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let active = true; // ignore answers that arrive after the filters changed
    api(path)
      .then((data) => active && setState({ data, error: null }))
      .catch((e) => active && setState({ data: null, error: e.message }));
    return () => { active = false; };
  }, [path]);
  return state;
}
