from fastapi import APIRouter
from database import get_driver

router = APIRouter()

@router.get('/analytics')
def analytics_summary():
    drv = get_driver()
    with drv.session() as s:
        total_invoices = s.run("MATCH (i:Invoice) RETURN count(i) AS c").single().get('c',0) or 0
        total_amount = s.run("MATCH (i:Invoice) RETURN sum(i.amount) AS amt").single().get('amt',0) or 0.0
        matched_row = s.run(
            """
            MATCH (p:Payer)-[:HAS_INVOICE]->(i:Invoice)
            MATCH (p)-[:MADE_PAYMENT]->(pay:Payment)
            WHERE abs(i.amount - pay.amount) <= 5
            RETURN count(DISTINCT i) AS matched_count, sum(i.amount) AS matched_amount
            """
        ).single() or {}
        matched_invoices = matched_row.get('matched_count', 0) or 0
        matched_amount = matched_row.get('matched_amount', 0) or 0.0
        unmatched = total_invoices - matched_invoices
        match_rate = round((matched_invoices / total_invoices) * 100, 2) if total_invoices else 0.0

        return {
            "total_invoices": total_invoices,
            "matched_invoices": matched_invoices,
            "unmatched_invoices": unmatched,
            "total_amount": total_amount,
            "matched_amount": matched_amount,
            "outstanding_amount": (total_amount or 0) - (matched_amount or 0),
            "match_rate": match_rate
        }

@router.get('/aging')
def aging_buckets():
    drv = get_driver()
    with drv.session() as s:
        row = s.run(
            """
            MATCH (i:Invoice)
            WITH i, duration.inDays(date(i.due_date), date()).days AS days_overdue
            RETURN
              sum(CASE WHEN days_overdue <= 30 THEN 1 ELSE 0 END) AS _0_30,
              sum(CASE WHEN days_overdue > 30 AND days_overdue <= 60 THEN 1 ELSE 0 END) AS _31_60,
              sum(CASE WHEN days_overdue > 60 AND days_overdue <= 90 THEN 1 ELSE 0 END) AS _61_90,
              sum(CASE WHEN days_overdue > 90 THEN 1 ELSE 0 END) AS _90_plus
            """
        ).single()
        if not row:
            return {"0_30":0,"31_60":0,"61_90":0,"90_plus":0}
        return {"0_30": row.get('_0_30',0) or 0, "31_60": row.get('_31_60',0) or 0, "61_90": row.get('_61_90',0) or 0, "90_plus": row.get('_90_plus',0) or 0}

@router.get('/top-payers')
def top_payers():
    drv = get_driver()
    with drv.session() as s:
        res = s.run(
            """
            MATCH (p:Payer)-[:HAS_INVOICE]->(i:Invoice)
            OPTIONAL MATCH (p)-[:MADE_PAYMENT]->(pay:Payment)
            WITH p, i, collect(pay) AS pays
            WITH p, i, any(x IN pays WHERE abs(x.amount - i.amount) <= 5) AS is_matched
            WHERE NOT is_matched
            RETURN p.name AS payer, sum(i.amount) AS unpaid_amount
            ORDER BY unpaid_amount DESC LIMIT 10
            """
        )
        return [r.data() for r in res]
