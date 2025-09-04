from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from datetime import datetime
from .db import get_db_connection
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ---- Pydantic model for request ----
class Scan(BaseModel):
    tag_id: str
    sku: str
    zone: str
    event: str
    timestamp: datetime
    rssi_dbm: int
    confidence: float

# ---- API endpoint ----
@app.post("/rfid-scan")
def insert_scan(scan: Scan):
 
    try:
        #check if item exist in database
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM items WHERE tag_id = %s", (scan.tag_id,))
        if cur.fetchone() is None:
            raise HTTPException(status_code=404, detail="Item not found")

        #insert scan into database
        cur.execute(
            """
            INSERT INTO scans (tag_id, zone, event, timestamp, rssi_dbm, confidence)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (scan.tag_id, scan.zone, scan.event, scan.timestamp, scan.rssi_dbm, scan.confidence)
        )
        conn.commit()
        return {"status": "ok", "tag_id": scan.tag_id}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analytics/summary")
def summary():
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Total items on hand
        cur.execute("""
            SELECT SUM(stock) 
            FROM (
                SELECT i.sku,
                       GREATEST(
                           COUNT(*) FILTER (WHERE s.event='IN') -
                           COUNT(*) FILTER (WHERE s.event='OUT'),
                           0
                       ) AS stock
                FROM scans s
                JOIN items i ON s.tag_id = i.tag_id
                GROUP BY i.sku
            ) sub;
        """)
        total_items = cur.fetchone()[0] or 0

        # SKUs below reorder point
        reorder_point = 10
        cur.execute("""
            SELECT COUNT(*) 
            FROM (
                SELECT i.sku,
                       GREATEST(
                           COUNT(*) FILTER (WHERE s.event='IN') -
                           COUNT(*) FILTER (WHERE s.event='OUT'),
                           0
                       ) AS stock
                FROM scans s
                JOIN items i ON s.tag_id = i.tag_id
                GROUP BY i.sku
                HAVING GREATEST(
                           COUNT(*) FILTER (WHERE s.event='IN') -
                           COUNT(*) FILTER (WHERE s.event='OUT'),
                           0
                       ) < %s
            ) sub;
        """, (reorder_point,))
        low_stock_count = cur.fetchone()[0]

        # Urgent items (stock == 0)
        cur.execute("""
            SELECT COUNT(*) 
            FROM (
                SELECT i.sku,
                       GREATEST(
                           COUNT(*) FILTER (WHERE s.event='IN') -
                           COUNT(*) FILTER (WHERE s.event='OUT'),
                           0
                       ) AS stock
                FROM scans s
                JOIN items i ON s.tag_id = i.tag_id
                GROUP BY i.sku
                HAVING GREATEST(
                           COUNT(*) FILTER (WHERE s.event='IN') -
                           COUNT(*) FILTER (WHERE s.event='OUT'),
                           0
                       ) = 0
            ) sub;
        """)
        urgent_items = cur.fetchone()[0]

        # Fast movers in last 24h
        cur.execute("""
            SELECT COUNT(*) 
            FROM (
                SELECT i.sku, COUNT(*) AS out_count
                FROM scans s
                JOIN items i ON s.tag_id = i.tag_id
                WHERE s.event='OUT' AND s.timestamp > NOW() - INTERVAL '1 day'
                GROUP BY i.sku
                HAVING COUNT(*) > 20
            ) sub;
        """)
        fast_movers = cur.fetchone()[0]

        conn.close()
        return {
            "total_items_on_hand": total_items,
            "skus_below_reorder_point": low_stock_count,
            "urgent_items": urgent_items,
            "top_movers_last_24h": fast_movers
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.get("/analytics/low-stock")
def low_stock(threshold: int = 10):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        query = """
            SELECT i.sku,
                GREATEST(
                    COUNT(*) FILTER (WHERE s.event='IN') -
                    COUNT(*) FILTER (WHERE s.event='OUT'),
                    0
                ) AS stock
            FROM scans s
            JOIN items i ON s.tag_id = i.tag_id
            GROUP BY i.sku
            HAVING GREATEST(
                    COUNT(*) FILTER (WHERE s.event='IN') -
                    COUNT(*) FILTER (WHERE s.event='OUT'),
                    0
                ) < %s;
        """
        cur.execute(query, (threshold,))
        results = [{"sku": sku, "stock": stock} for (sku, stock) in cur.fetchall()]
        conn.close()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/analytics/fast-moving")
def fast_moving(limit: int = 50):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        query = """
            SELECT i.sku, COUNT(*) AS out_count
            FROM scans s
            JOIN items i ON s.tag_id = i.tag_id
            WHERE s.event='OUT' AND s.timestamp > NOW() - INTERVAL '1 day'
            GROUP BY i.sku
            HAVING COUNT(*) > %s;
        """
        cur.execute(query, (limit,))
        results = [{"sku": sku, "out_count": out_count} for (sku, out_count) in cur.fetchall()]
        conn.close()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}

@app.get("/analytics/movement")
def stock_movement():
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        query = """
            SELECT DATE(timestamp) as day,
                   COUNT(*) FILTER (WHERE event='IN') AS in_count,
                   COUNT(*) FILTER (WHERE event='OUT') AS out_count
            FROM scans
            GROUP BY day
            ORDER BY day;
        """
        cur.execute(query)
        results = [
            {"day": str(day), "in_count": in_count, "out_count": out_count}
            for (day, in_count, out_count) in cur.fetchall()
        ]
        conn.close()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))