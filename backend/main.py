"""FastAPI backend for Smart Community Food Surplus Redistribution Platform."""

from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import datetime
import os
import sqlite3
from typing import Any, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.database import db_session, init_schema
from backend.models import (
    AcceptDonationRequest,
    AssignVolunteerRequest,
    DonationCreate,
    DonationUpdate,
)
from backend.seed import seed_database

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(BASE_DIR, "dist")


def _now_iso() -> str:
    return datetime.now().replace(microsecond=0).isoformat()


def _format_donation(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "donation_code": row["donation_code"],
        "food_name": row["food_name"],
        "food_category": row["food_category"],
        "quantity": int(row["quantity"]) if float(row["quantity"]).is_integer() else row["quantity"],
        "quantity_unit": row["quantity_unit"],
        "dietary_type": row["dietary_type"],
        "donor_id": row["donor_id"],
        "donor_name": row["donor_name"],
        "pickup_location": row["pickup_location"],
        "preparation_time": row["preparation_time"],
        "pickup_deadline": row["pickup_deadline"],
        "contact_info": row["contact_info"],
        "description": row["description"],
        "status": row["status"],
        "ngo_id": row["ngo_id"],
        "ngo_name": row["ngo_name"],
        "ngo_location": row["ngo_location"],
        "volunteer_id": row["volunteer_id"],
        "volunteer_name": row["volunteer_name"],
        "volunteer_phone": row["volunteer_phone"],
        "created_at": row["created_at"],
        "accepted_at": row["accepted_at"],
        "assigned_at": row["assigned_at"],
        "collected_at": row["collected_at"],
        "delivered_at": row["delivered_at"],
        "completed_at": row["completed_at"],
    }


def _fetch_donation_by_id(conn: sqlite3.Connection, donation_id: int) -> Optional[dict[str, Any]]:
    row = conn.execute(
        """
        SELECT d.*,
               n.name AS ngo_name, n.location AS ngo_location,
               v.name AS volunteer_name, v.phone AS volunteer_phone
        FROM donations d
        LEFT JOIN ngos n ON d.ngo_id = n.id
        LEFT JOIN volunteers v ON d.volunteer_id = v.id
        WHERE d.id = ?
        """,
        (donation_id,),
    ).fetchone()
    return _format_donation(row) if row else None


@asynccontextmanager
async def lifespan(_: FastAPI):
    with db_session() as conn:
        init_schema(conn)
        seed_database(conn, force_reset=False)
    yield


app = FastAPI(
    title="Smart Community Food Surplus Redistribution API",
    description="Local REST API backed by SQLite for Team NUTRINEX (Smart • Local • Fast).",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "smart-community-api",
        "database": "sqlite",
    }


@app.get("/api/donors")
def list_donors():
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM donors ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]


@app.get("/api/ngos")
def list_ngos():
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM ngos ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]


@app.get("/api/volunteers")
def list_volunteers():
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM volunteers ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]


@app.get("/api/donations")
def list_donations(status: Optional[str] = Query(default=None)):
    with db_session() as conn:
        base_query = """
            SELECT d.*,
                   n.name AS ngo_name, n.location AS ngo_location,
                   v.name AS volunteer_name, v.phone AS volunteer_phone
            FROM donations d
            LEFT JOIN ngos n ON d.ngo_id = n.id
            LEFT JOIN volunteers v ON d.volunteer_id = v.id
        """
        if status and status != "All":
            rows = conn.execute(
                base_query + " WHERE d.status = ? ORDER BY d.id DESC",
                (status,),
            ).fetchall()
        else:
            rows = conn.execute(base_query + " ORDER BY d.id DESC").fetchall()
        return [_format_donation(r) for r in rows]


@app.get("/api/donations/{donation_id}")
def get_donation(donation_id: int):
    with db_session() as conn:
        item = _fetch_donation_by_id(conn, donation_id)
        if not item:
            raise HTTPException(status_code=404, detail="Donation not found.")
        return item


@app.post("/api/donations", status_code=201)
def create_donation(payload: DonationCreate):
    now = _now_iso()
    with db_session() as conn:
        donor = conn.execute(
            "SELECT id FROM donors WHERE LOWER(name) = LOWER(?)",
            (payload.donor_name,),
        ).fetchone()
        if donor:
            donor_id = donor["id"]
        else:
            cursor = conn.execute(
                """
                INSERT INTO donors (name, organization_type, location, contact, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    payload.donor_name,
                    "Community Donor",
                    payload.pickup_location,
                    payload.contact_info,
                    now,
                ),
            )
            donor_id = cursor.lastrowid

        next_num_row = conn.execute("SELECT COALESCE(MAX(id), 0) + 1001 AS next_num FROM donations").fetchone()
        donation_code = f"DON-{next_num_row['next_num']}"

        cursor = conn.execute(
            """
            INSERT INTO donations (
                donation_code, food_name, food_category, quantity, quantity_unit,
                dietary_type, donor_id, donor_name, pickup_location,
                preparation_time, pickup_deadline, contact_info, description,
                status, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?)
            """,
            (
                donation_code,
                payload.food_name,
                payload.food_category,
                payload.quantity,
                payload.quantity_unit,
                payload.dietary_type,
                donor_id,
                payload.donor_name,
                payload.pickup_location,
                payload.preparation_time,
                payload.pickup_deadline,
                payload.contact_info,
                payload.description,
                now,
            ),
        )
        created = _fetch_donation_by_id(conn, cursor.lastrowid)
        return created


@app.put("/api/donations/{donation_id}")
def update_donation(donation_id: int, payload: DonationUpdate):
    with db_session() as conn:
        existing = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Donation not found.")

        updates = payload.model_dump(exclude_unset=True)
        if not updates:
            return _fetch_donation_by_id(conn, donation_id)

        set_clause = ", ".join(f"{field} = ?" for field in updates)
        values = list(updates.values()) + [donation_id]
        conn.execute(f"UPDATE donations SET {set_clause} WHERE id = ?", values)
        return _fetch_donation_by_id(conn, donation_id)


@app.post("/api/donations/{donation_id}/accept")
def accept_donation(donation_id: int, payload: AcceptDonationRequest):
    with db_session() as conn:
        donation = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found.")
        if donation["status"] != "Available":
            raise HTTPException(
                status_code=409,
                detail=f"Donation is already '{donation['status']}' and cannot be claimed again.",
            )

        ngo = conn.execute("SELECT id FROM ngos WHERE id = ?", (payload.ngo_id,)).fetchone()
        if not ngo:
            raise HTTPException(status_code=404, detail="Selected NGO not found.")

        conn.execute(
            """
            UPDATE donations
            SET status = 'Accepted', ngo_id = ?, accepted_at = ?
            WHERE id = ? AND status = 'Available'
            """,
            (payload.ngo_id, _now_iso(), donation_id),
        )
        return _fetch_donation_by_id(conn, donation_id)


@app.post("/api/donations/{donation_id}/assign-volunteer")
def assign_volunteer(donation_id: int, payload: AssignVolunteerRequest):
    with db_session() as conn:
        donation = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found.")
        if donation["status"] != "Accepted":
            raise HTTPException(
                status_code=409,
                detail="Pickup can only be accepted after an NGO has accepted the donation.",
            )

        volunteer = conn.execute("SELECT id FROM volunteers WHERE id = ?", (payload.volunteer_id,)).fetchone()
        if not volunteer:
            raise HTTPException(status_code=404, detail="Selected volunteer not found.")

        conn.execute(
            """
            UPDATE donations
            SET status = 'Pickup Assigned', volunteer_id = ?, assigned_at = ?
            WHERE id = ? AND status = 'Accepted'
            """,
            (payload.volunteer_id, _now_iso(), donation_id),
        )
        return _fetch_donation_by_id(conn, donation_id)


@app.post("/api/donations/{donation_id}/collect")
def mark_food_collected(donation_id: int):
    with db_session() as conn:
        donation = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found.")
        if donation["status"] != "Pickup Assigned":
            raise HTTPException(
                status_code=409,
                detail="Food can only be marked collected when status is 'Pickup Assigned'.",
            )

        conn.execute(
            """
            UPDATE donations
            SET status = 'Food Collected', collected_at = ?
            WHERE id = ?
            """,
            (_now_iso(), donation_id),
        )
        return _fetch_donation_by_id(conn, donation_id)


@app.post("/api/donations/{donation_id}/deliver")
def mark_delivered(donation_id: int):
    with db_session() as conn:
        donation = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found.")
        if donation["status"] != "Food Collected":
            raise HTTPException(
                status_code=409,
                detail="Food can only be marked delivered after it has been collected.",
            )

        conn.execute(
            """
            UPDATE donations
            SET status = 'Delivered', delivered_at = ?
            WHERE id = ?
            """,
            (_now_iso(), donation_id),
        )
        return _fetch_donation_by_id(conn, donation_id)


@app.post("/api/donations/{donation_id}/complete")
def complete_delivery(donation_id: int):
    with db_session() as conn:
        donation = conn.execute("SELECT * FROM donations WHERE id = ?", (donation_id,)).fetchone()
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found.")
        if donation["status"] != "Delivered":
            raise HTTPException(
                status_code=409,
                detail="Only delivered donations can be marked as completed.",
            )

        conn.execute(
            """
            UPDATE donations
            SET status = 'Completed', completed_at = ?
            WHERE id = ?
            """,
            (_now_iso(), donation_id),
        )
        return _fetch_donation_by_id(conn, donation_id)


@app.get("/api/stats")
def get_stats():
    with db_session() as conn:
        total_donations = conn.execute("SELECT COUNT(*) FROM donations").fetchone()[0]
        available_donations = conn.execute(
            "SELECT COUNT(*) FROM donations WHERE status = 'Available'"
        ).fetchone()[0]
        completed_pickups = conn.execute(
            "SELECT COUNT(*) FROM donations WHERE status IN ('Delivered', 'Completed')"
        ).fetchone()[0]
        strictly_completed = conn.execute(
            "SELECT COUNT(*) FROM donations WHERE status = 'Completed'"
        ).fetchone()[0]
        total_meals_rescued = conn.execute(
            """
            SELECT COALESCE(SUM(quantity), 0)
            FROM donations
            WHERE status IN ('Delivered', 'Completed')
            """
        ).fetchone()[0]
        total_meals_pledged = conn.execute(
            "SELECT COALESCE(SUM(quantity), 0) FROM donations"
        ).fetchone()[0]
        registered_ngos = conn.execute("SELECT COUNT(*) FROM ngos").fetchone()[0]
        active_volunteers = conn.execute("SELECT COUNT(*) FROM volunteers").fetchone()[0]
        registered_donors = conn.execute("SELECT COUNT(*) FROM donors").fetchone()[0]

        status_rows = conn.execute(
            "SELECT status, COUNT(*) AS count, COALESCE(SUM(quantity), 0) AS meals FROM donations GROUP BY status"
        ).fetchall()
        status_breakdown = {
            r["status"]: {
                "count": r["count"],
                "meals": int(r["meals"]) if float(r["meals"]).is_integer() else r["meals"],
            }
            for r in status_rows
        }

        dietary_rows = conn.execute(
            "SELECT dietary_type, COUNT(*) AS count, COALESCE(SUM(quantity), 0) AS meals FROM donations GROUP BY dietary_type"
        ).fetchall()
        dietary_breakdown = {
            r["dietary_type"]: {
                "count": r["count"],
                "meals": int(r["meals"]) if float(r["meals"]).is_integer() else r["meals"],
            }
            for r in dietary_rows
        }

        donor_rows = conn.execute(
            """
            SELECT donor_name, COUNT(*) AS count, COALESCE(SUM(quantity), 0) AS meals
            FROM donations
            GROUP BY donor_name
            ORDER BY meals DESC
            """
        ).fetchall()
        donor_breakdown = [
            {
                "name": r["donor_name"],
                "count": r["count"],
                "meals": int(r["meals"]) if float(r["meals"]).is_integer() else r["meals"],
            }
            for r in donor_rows
        ]

        ngo_rows = conn.execute(
            """
            SELECT n.name AS ngo_name, COUNT(d.id) AS count, COALESCE(SUM(d.quantity), 0) AS meals
            FROM ngos n
            LEFT JOIN donations d ON d.ngo_id = n.id
            GROUP BY n.id, n.name
            ORDER BY meals DESC
            """
        ).fetchall()
        ngo_breakdown = [
            {
                "name": r["ngo_name"],
                "count": r["count"],
                "meals": int(r["meals"]) if float(r["meals"]).is_integer() else r["meals"],
            }
            for r in ngo_rows
        ]

        rescued_num = int(total_meals_rescued) if float(total_meals_rescued).is_integer() else round(float(total_meals_rescued), 1)
        pledged_num = int(total_meals_pledged) if float(total_meals_pledged).is_integer() else round(float(total_meals_pledged), 1)

        return {
            "total_donations": total_donations,
            "available_donations": available_donations,
            "completed_pickups": completed_pickups,
            "strictly_completed": strictly_completed,
            "total_meals_rescued": rescued_num,
            "total_meals_pledged": pledged_num,
            "estimated_food_kg_saved": round(float(total_meals_rescued) * 0.4, 1),
            "registered_ngos": registered_ngos,
            "active_volunteers": active_volunteers,
            "registered_donors": registered_donors,
            "status_breakdown": status_breakdown,
            "dietary_breakdown": dietary_breakdown,
            "donor_breakdown": donor_breakdown,
            "ngo_breakdown": ngo_breakdown,
        }


@app.post("/api/reset")
def reset_demo_data():
    with db_session() as conn:
        seed_database(conn, force_reset=True)
    return {"status": "ok", "message": "Sample data reset to initial Hyderabad demo records."}


# Serve built Vite frontend automatically when running locally via FastAPI
if os.path.isdir(DIST_DIR):
    assets_dir = os.path.join(DIST_DIR, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found.")
        candidate = os.path.join(DIST_DIR, full_path)
        if full_path and os.path.isfile(candidate):
            return FileResponse(candidate)
        return FileResponse(os.path.join(DIST_DIR, "index.html"))
