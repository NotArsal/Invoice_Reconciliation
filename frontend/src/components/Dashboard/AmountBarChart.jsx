import React from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title } from "chart.js";
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

export default function AmountBarChart({ a }) {
  if (!a) return null;
  const totalAmt = a.total_amount ?? a.totalAmount ?? 0;
  const matchedAmt = a.matched_amount ?? a.reconciled_amount ?? a.matchedAmount ?? 0;
  const data = { labels: ['Total Amount','Reconciled Amount'], datasets: [{ label: 'Amount (₹)', data: [totalAmt, matchedAmt] }] };
  const options = { plugins: { title: { display: true, text: 'Amount Reconciled' } }, responsive: true };
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body"><Bar data={data} options={options} /></div>
    </div>
  );
}
