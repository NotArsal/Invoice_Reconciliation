from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import uvicorn
from neo4j import GraphDatabase

from analytics import router as analytics_router

# ======================================================
# 🔐 Direct Neo4j Database Credentials (edit if needed)
# ======================================================
NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = "failedcoders"  # ⚠️ Replace this

# Create Neo4j driver instance
driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))

# ======================================================
# ⚙️ FastAPI App Setup
# ======================================================
app = FastAPI(title="Invoice Reconciliation Backend")

# Include analytics routes
app.include_router(analytics_router, prefix="/api")

# Enable CORS for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ======================================================
# 🧩 Import reconciliation logic (now passes driver)
# ======================================================
from reconciliation import load_to_graph, reconcile_data


# ======================================================
# 📤 File Upload Endpoint
# ======================================================
@app.post("/api/upload")
async def upload(invoices: UploadFile = File(...), payments: UploadFile = File(...)):
    """
    Accepts two CSV files:
    - invoices.csv
    - payments.csv
    Loads data into Neo4j and runs reconciliation logic.
    """
    try:
        i_df = pd.read_csv(invoices.file)
        p_df = pd.read_csv(payments.file)
    except Exception as e:
        return {"error": "Invalid CSV", "detail": str(e)}

    # Load into Neo4j Graph
    load_to_graph(i_df, p_df, driver)

    # Run reconciliation analysis
    result = reconcile_data(driver)

    return {"results": result}


# ======================================================
# 🧠 Root Test Endpoint
# ======================================================
@app.get("/")
def root():
    return {"message": "Invoice Reconciliation Backend Running ✅"}


# ======================================================
# 🚀 Start Server
# ======================================================
if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
