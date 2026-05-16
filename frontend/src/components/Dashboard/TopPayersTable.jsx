import React from "react";
import { fmtMoney } from "../../utils/format";

export default function TopPayersTable({ rows }) {
  if (!rows || rows.length === 0) return null;
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body">
        <div className="fw-semibold mb-2">Top Payers by Outstanding</div>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead><tr><th>Payer</th><th className="text-end">Unpaid Amount</th></tr></thead>
            <tbody>
              {rows.map((r,i)=>(
                <tr key={i}>
                  <td>{r.payer ?? r.name}</td>
                  <td className="text-end">{fmtMoney(r.unpaid_amount ?? r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
