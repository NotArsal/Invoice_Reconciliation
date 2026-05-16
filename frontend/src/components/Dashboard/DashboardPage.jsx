import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import KpiCards from "./KpiCards.jsx";
import MatchDonutChart from "./MatchDonutChart.jsx";
import AmountBarChart from "./AmountBarChart.jsx";
import AgingChart from "./AgingChart.jsx";
import TopPayersTable from "./TopPayersTable.jsx";
import QuickActions from "./QuickActions.jsx";

const API = "http://127.0.0.1:8000/api";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [aging, setAging] = useState(null);
  const [topPayers, setTopPayers] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const a = await axios.get(`${API}/analytics`).then(r=>r.data);
      setAnalytics(a);
      try { const ag = await axios.get(`${API}/aging`).then(r=>r.data); setAging(ag); } catch { setAging(null); }
      try { const tp = await axios.get(`${API}/top-payers`).then(r=>r.data); setTopPayers(tp); } catch { setTopPayers(null); }
    } catch (e) {
      console.error('Failed to load analytics', e);
    } finally { setLoading(false); }
  }, []);

  useEffect(()=>{ load(); }, [load]);

  if (loading) return <div className="container py-5 text-center">Loading dashboard…</div>;
  if (!analytics) return <div className="container py-5 text-center text-danger">No analytics available.</div>;

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center mb-3">
        <h3 className="m-0">Reconciliation Analytics</h3>
        <div className="ms-auto"><QuickActions analytics={analytics} aging={aging} topPayers={topPayers} onRefresh={load} /></div>
      </div>

      <KpiCards a={analytics} />

      <div className="row g-3 mt-1">
        <div className="col-lg-6"><MatchDonutChart a={analytics} /></div>
        <div className="col-lg-6"><AmountBarChart a={analytics} /></div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-lg-6">{aging ? <AgingChart aging={aging} /> : null}</div>
        <div className="col-lg-6">{topPayers ? <TopPayersTable rows={topPayers} /> : null}</div>
      </div>
    </div>
  );
}
