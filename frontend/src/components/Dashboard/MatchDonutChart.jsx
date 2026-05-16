import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend, Title);

export default function MatchDonutChart({ a }) {
  if (!a) return null;
  const total = a.total_invoices ?? 0;
  const matched = a.matched_invoices ?? 0;
  const unmatched = Math.max(0, total - matched);
  const data = { labels: ['Matched','Unmatched'], datasets: [{ data: [matched, unmatched], backgroundColor: ['#16a34a','#ef4444'] }] };
  const options = { plugins: { title: { display: true, text: 'Invoice Match Ratio' } } };
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body"><Doughnut data={data} options={options} /></div>
    </div>
  );
}
