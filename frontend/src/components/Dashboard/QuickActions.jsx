import React from "react";

export default function QuickActions({ analytics, aging, topPayers, onRefresh }) {
  const exportCsv = () => {
    const rows = [];
    if (analytics) rows.push(['Metric','Value'], ['total_invoices', analytics.total_invoices ?? ''], ['matched_invoices', analytics.matched_invoices ?? ''], ['match_rate', analytics.match_rate ?? ''], ['total_amount', analytics.total_amount ?? ''], ['matched_amount', analytics.matched_amount ?? '']);
    if (aging) rows.push([], ['AGING'], ['0_30', aging['0_30'] ?? 0], ['31_60', aging['31_60'] ?? 0], ['61_90', aging['61_90'] ?? 0], ['90_plus', aging['90_plus'] ?? 0]);
    if (topPayers && topPayers.length) {
      rows.push([], ['TOP_PAYERS'], ['payer','unpaid_amount']);
      topPayers.forEach(p => rows.push([p.payer ?? p.name, p.unpaid_amount ?? p.amount]));
    }
    const csv = rows.map(r => r.map(x => `\"${String(x).replace(/\"/g,'\"\"')}\"`).join(',')).join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'reconciliation_analytics.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="d-flex gap-2 justify-content-end">
      <button className="btn btn-outline-secondary" onClick={onRefresh}>Refresh</button>
      <button className="btn btn-outline-primary" onClick={exportCsv}>Export CSV</button>
    </div>
  );
}
