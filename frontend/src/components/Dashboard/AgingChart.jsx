import React from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title } from "chart.js";
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

export default function AgingChart({ aging }) {
  if (!aging) return null;
  const labels = ['0–30','31–60','61–90','90+'];
  const values = [aging['0_30'] ?? 0, aging['31_60'] ?? 0, aging['61_90'] ?? 0, aging['90_plus'] ?? 0];
  const data = { labels, datasets: [{ label: 'Invoices', data: values }] };
  const options = { plugins: { title: { display: true, text: 'Aging Analysis' } }, responsive: true };
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body"><Bar data={data} options={options} /></div>
    </div>
  );
}
