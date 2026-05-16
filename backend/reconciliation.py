import pandas as pd
from neo4j import GraphDatabase

# ======================================================
# 🔐 Neo4j Database Connection
# ======================================================
NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = "failedcoders"  # Update if needed

driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
BATCH_SIZE = 500


# ======================================================
# 🚀 Load DataFrames into Neo4j Graph
# ======================================================
def load_to_graph(invoices_df: pd.DataFrame, payments_df: pd.DataFrame, drv=None):
    drv = drv or driver

    # --- Normalize and simplify column names ---
    invoices_df.columns = invoices_df.columns.str.strip().str.lower()
    payments_df.columns = payments_df.columns.str.strip().str.lower()

    # --- Map known column names ---
    rename_invoice_map = {
        "invoice_id": "InvoiceID",
        "vendor": "PayerName",
        "amount": "Amount",
        "invoice_date": "DueDate"
    }

    rename_payment_map = {
        "payment_id": "PaymentID",
        "vendor": "PayerName",
        "amount": "Amount",
        "payment_date": "Date"
    }

    invoices_df = invoices_df.rename(columns=rename_invoice_map)
    payments_df = payments_df.rename(columns=rename_payment_map)

    # --- Safety checks ---
    required_invoice_cols = {"InvoiceID", "PayerName"}
    required_payment_cols = {"PaymentID", "PayerName"}

    if not required_invoice_cols.issubset(invoices_df.columns) or not required_payment_cols.issubset(payments_df.columns):
        raise KeyError(
            f"❌ Missing required columns.\n"
            f"Invoices have: {invoices_df.columns.tolist()}\n"
            f"Payments have: {payments_df.columns.tolist()}"
        )

    # --- Clean data ---
    invoices_df = invoices_df.dropna(subset=["InvoiceID", "PayerName"])
    payments_df = payments_df.dropna(subset=["PaymentID", "PayerName"])
    invoices_df["PayerName"] = invoices_df["PayerName"].astype(str).str.strip()
    payments_df["PayerName"] = payments_df["PayerName"].astype(str).str.strip()

    with drv.session() as session:
        # Create constraints
        session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (p:Payer) REQUIRE p.name IS UNIQUE")
        session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (i:Invoice) REQUIRE i.id IS UNIQUE")
        session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (pay:Payment) REQUIRE pay.id IS UNIQUE")

        # --- Batch insert invoices ---
        invoice_records = invoices_df.to_dict(orient="records")
        for i in range(0, len(invoice_records), BATCH_SIZE):
            batch = invoice_records[i:i + BATCH_SIZE]
            session.run(
                """
                UNWIND $batch AS row
                MERGE (p:Payer {name: row.PayerName})
                MERGE (inv:Invoice {id: row.InvoiceID})
                SET inv.amount = toFloat(row.Amount),
                    inv.due_date = row.DueDate
                MERGE (p)-[:HAS_INVOICE]->(inv)
                """,
                batch=batch
            )

        # --- Batch insert payments ---
        payment_records = payments_df.to_dict(orient="records")
        for i in range(0, len(payment_records), BATCH_SIZE):
            batch = payment_records[i:i + BATCH_SIZE]
            session.run(
                """
                UNWIND $batch AS row
                MERGE (p:Payer {name: row.PayerName})
                MERGE (pay:Payment {id: row.PaymentID})
                SET pay.amount = toFloat(row.Amount),
                    pay.date = row.Date
                MERGE (p)-[:MADE_PAYMENT]->(pay)
                """,
                batch=batch
            )


# ======================================================
# 🔍 Reconcile Invoices ↔ Payments
# ======================================================
def reconcile_data(drv=None, tolerance=5):
    drv = drv or driver
    with drv.session() as s:
        s.run(
            """
            MATCH (p:Payer)-[:HAS_INVOICE]->(i:Invoice),
                  (p)-[:MADE_PAYMENT]->(pay:Payment)
            WHERE abs(i.amount - pay.amount) <= $tol
            MERGE (i)-[:MATCHED_WITH]->(pay)
            """,
            tol=tolerance
        )

        res = s.run(
            """
            MATCH (p:Payer)-[:HAS_INVOICE]->(i:Invoice)
            OPTIONAL MATCH (i)-[:MATCHED_WITH]->(pay:Payment)
            RETURN i.id AS InvoiceID,
                   p.name AS Payer,
                   i.amount AS Amount,
                   CASE WHEN pay IS NOT NULL THEN 'Matched' ELSE 'Pending' END AS Status,
                   pay.id AS PaymentID
            ORDER BY i.id
            """
        )
        return [r.data() for r in res]
