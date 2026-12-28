import { Card } from "../ui.jsx";

export default function About() {
  return (
    <Card title="About and methodology">
      <p>CampusCycle studies how time and weather affect hourly bike rental demand.</p>
      <ul>
        <li>Data: <a href="https://www.kaggle.com/c/bike-sharing-demand">Kaggle Bike Sharing Demand</a> (Washington, D.C., 2011-2012).</li>
        <li>Cleaning: Pandas and NumPy. EDA: Matplotlib and Seaborn.</li>
        <li>Model: Linear Regression with a chronological train/test split, compared with a mean baseline.</li>
        <li>Assistant: LangChain, Gemini embeddings and FAISS. Dataset numbers are calculated with Pandas.</li>
        <li>Limitations: one city, two years, no station-level data; predictions are estimates.</li>
      </ul>
    </Card>
  );
}
