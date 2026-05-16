Invoice Reconciliation System
=============================

Structure:
- backend/: FastAPI backend (database.py, reconciliation.py, analytics.py, main.py)
- frontend/: Vite + React frontend (components under src/components)

Quick start (locally):
1. Start Neo4j Desktop and create a DB. Ensure bolt://localhost:7687 is used and set NEO4J_PASSWORD accordingly.
2. Backend:
   cd backend
   python -m pip install -r requirements.txt
   uvicorn main:app --reload
3. Frontend:
   cd frontend
   npm install
   npm run dev
4. UI should be available at http://localhost:5173 and backend at http://127.0.0.1:8000

Notes:
- This is a prototype for demo/assignment. The reconciliation tolerance is ±5 by default.
- No sample data included (per your instruction). Use your CSVs with columns:
    Invoices CSV: PayerName,InvoiceID,Amount,DueDate
    Payments CSV: PayerName,PaymentID,Amount,Date

Cypher snippets (use in Neo4j Browser):
- View graph: MATCH (n) RETURN n LIMIT 50;
- Matched invoices:
  MATCH (p:Payer)-[:HAS_INVOICE]->(i:Invoice), (p)-[:MADE_PAYMENT]->(pay:Payment)
  WHERE abs(i.amount - pay.amount) <= 5
  RETURN p.name, i.id, i.amount, pay.id, pay.amount;
