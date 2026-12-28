import { useState } from "react";
import Overview from "./pages/Overview.jsx";
import Explore from "./pages/Explore.jsx";
import Insights from "./pages/Insights.jsx";
import Predict from "./pages/Predict.jsx";
import Assistant from "./pages/Assistant.jsx";
import About from "./pages/About.jsx";

const PAGES = {
  Overview, "Explore Data": Explore, "EDA & Insights": Insights,
  Predictions: Predict, "AI Assistant": Assistant, About,
};

export default function App() {
  const [page, setPage] = useState("Overview");
  const [filters, setFilters] = useState({});
  const Page = PAGES[page];
  return (
    <>
      <header>
        <h1>CampusCycle</h1>
        <nav>
          {Object.keys(PAGES).map((name) => (
            <button key={name} className={name === page ? "active" : ""} onClick={() => setPage(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main><Page filters={filters} setFilters={setFilters} /></main>
    </>
  );
}
