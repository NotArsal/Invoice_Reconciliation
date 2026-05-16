from neo4j import GraphDatabase
import time

# === HARD-CODE YOUR NEO4J CONNECTION DETAILS HERE ===
NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = "failedcoders"  # ← change if you set a different password
# ====================================================

driver = None

def init_driver():
    """Initialize Neo4j driver and verify connection."""
    global driver
    try:
        driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
        with driver.session() as session:
            result = session.run("RETURN 1 AS ok")
            print(f"✅ Connected to Neo4j at {NEO4J_URI}")
    except Exception as e:
        print("⚠️  Failed to connect to Neo4j. Retrying in 3 seconds...")
        print("Error:", e)
        time.sleep(3)
        try:
            driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
            print(f"✅ Retried and connected to Neo4j at {NEO4J_URI}")
        except Exception as e2:
            print("❌ Unable to establish Neo4j connection.")
            print("Error:", e2)
            driver = None


def get_driver():
    """Return initialized Neo4j driver or raise error."""
    if driver is None:
        raise ConnectionError("Neo4j driver not initialized. Make sure Neo4j is running and credentials are correct.")
    return driver


# Initialize on import
init_driver()
