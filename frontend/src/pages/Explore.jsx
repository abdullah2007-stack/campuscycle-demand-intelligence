import { useState } from "react";
import { query, useApi } from "../api.js";
import { Card, Filters, Status } from "../ui.jsx";

const COLUMNS = ["datetime", "season", "weather", "workingday", "temp", "humidity", "windspeed", "count"];

export default function Explore({ filters, setFilters }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ sort: "datetime", order: "desc" });
  const [page, setPage] = useState(1);
  const { data, error } = useApi("/api/records" + query({ ...filters, ...sort, search, page }));
  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

  const sortBy = (column) => {
    setSort({ sort: column, order: sort.sort === column && sort.order === "desc" ? "asc" : "desc" });
    setPage(1);
  };

  return (
    <>
      <Filters value={filters} onChange={(f) => { setFilters(f); setPage(1); }} />
      <Card title="Hourly records">
        <input placeholder="Search date, season or weather" value={search}
               onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        {!data ? <Status error={error} /> : (
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr>{COLUMNS.map((c) => (
                    <th key={c} onClick={() => sortBy(c)}>
                      {c}{sort.sort === c ? (sort.order === "asc" ? " ▲" : " ▼") : ""}
                    </th>
                  ))}</tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => (
                    <tr key={row.datetime}>{COLUMNS.map((c) => <td key={c}>{row[c]}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              {" "}Page {page} of {pages} ({data.total} records){" "}
              <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
            </p>
          </>
        )}
      </Card>
    </>
  );
}
