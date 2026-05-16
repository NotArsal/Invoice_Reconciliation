import React, { useState } from 'react';
import axios from 'axios';

export default function App() {
  const [invoicesFile, setInvoicesFile] = useState(null);
  const [paymentsFile, setPaymentsFile] = useState(null);
  const [results, setResults] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!invoicesFile || !paymentsFile) { alert('Select both files'); return; }
    const fd = new FormData();
    fd.append('invoices', invoicesFile);
    fd.append('payments', paymentsFile);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' }});
      setResults(res.data.results || []);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">Upload CSV files</h3>
      <div className="card p-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label">Invoices CSV</label>
          <input type="file" className="form-control" accept=".csv" onChange={(e)=>setInvoicesFile(e.target.files[0])} />
        </div>
        <div className="mb-3">
          <label className="form-label">Payments CSV</label>
          <input type="file" className="form-control" accept=".csv" onChange={(e)=>setPaymentsFile(e.target.files[0])} />
        </div>
        <button className="btn btn-primary w-100" onClick={handleUpload}>Upload & Reconcile</button>
      </div>

      {results && results.length>0 && (
        <div className="card mt-4 p-3">
          <h5>Sample results</h5>
          <div style={{maxHeight:300, overflow:'auto'}}>
            <table className="table table-sm">
              <thead><tr><th>InvoiceID</th><th>Payer</th><th>Amount</th><th>Status</th><th>PaymentID</th></tr></thead>
              <tbody>
                {results.map((r,i)=>(
                  <tr key={i}>
                    <td>{r.InvoiceID}</td>
                    <td>{r.Payer}</td>
                    <td>{r.Amount}</td>
                    <td>{r.Status}</td>
                    <td>{r.PaymentID ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
