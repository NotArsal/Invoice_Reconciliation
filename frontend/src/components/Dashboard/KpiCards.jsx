import React from "react";
import { fmtInt, fmtMoney } from "../../utils/format";

export default function KpiCards({ a }) {
  if (!a) return null;
  const total = a.total_invoices ?? a.totalInvoices ?? 0;
  const matched = a.matched_invoices ?? a.matchedInvoices ?? 0;
  const unmatched = a.unmatched_invoices ?? a.unmatchedInvoices ?? Math.max(0, total - matched);
  const reconciledAmt = a.matched_amount ?? a.reconciled_amount ?? a.matchedAmount ?? 0;
  const matchRate = a.match_rate ?? a.matchRate ?? (total ? (matched / total) * 100 : 0);

  const cards = [
    { label: "Total Invoices", value: fmtInt(total) },
    { label: "Matched Invoices", value: fmtInt(matched) },
    { label: "Unmatched Invoices", value: fmtInt(unmatched) },
    { label: "Reconciled Amount", value: fmtMoney(reconciledAmt) },
    { label: "Match Rate", value: `${(matchRate ?? 0).toFixed(2)}%` },
  ];

  return (
    <div className="row g-3">
      {cards.map((c, i) => (
        <div className="col-lg-2 col-md-4 col-6" key={i}>
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body text-center">
              <div className="text-muted small">{c.label}</div>
              <div className="fs-4 fw-bold text-primary mt-1">{c.value}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
