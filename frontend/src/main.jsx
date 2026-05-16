import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

import DashboardPage from './components/Dashboard/DashboardPage.jsx';
import App from './components/App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <nav className="navbar navbar-light bg-light shadow-sm">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold">Reconciliation</Link>
          <div className="d-flex gap-2">
            <Link to="/" className="btn btn-outline-secondary">Upload</Link>
            <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
