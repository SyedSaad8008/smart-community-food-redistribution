"""Automatic sample data initialization and reset for Hyderabad demo records."""

from __future__ import annotations

from datetime import datetime, timedelta
import sqlite3

from backend.database import init_schema


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


def seed_database(conn: sqlite3.Connection, force_reset: bool = False) -> None:
    """Populate initial Hyderabad sample data if the database is empty or reset is requested."""
    init_schema(conn)

    if force_reset:
        conn.executescript(
            """
            DELETE FROM donations;
            DELETE FROM donors;
            DELETE FROM ngos;
            DELETE FROM volunteers;
            DELETE FROM sqlite_sequence WHERE name IN ('donations', 'donors', 'ngos', 'volunteers');
            """
        )

    existing_donations = conn.execute("SELECT COUNT(*) FROM donations").fetchone()[0]
    existing_ngos = conn.execute("SELECT COUNT(*) FROM ngos").fetchone()[0]
    if existing_donations > 0 and existing_ngos > 0 and not force_reset:
        return

    now = datetime.now()
    seed_ts = _iso(now - timedelta(hours=5))

    donors = [
        (
            "Lords College Cafeteria",
            "College Cafeteria",
            "Lords College Campus, Himayatnagar, Hyderabad",
            "+91 98490 11223",
            seed_ts,
        ),
        (
            "Green Leaf Restaurant",
            "Restaurant",
            "Road No. 12, Banjara Hills, Hyderabad",
            "+91 98490 44556",
            seed_ts,
        ),
        (
            "City Event Catering",
            "Event Organizer",
            "HITEX Exhibition Grounds, Madhapur, Hyderabad",
            "+91 98490 77889",
            seed_ts,
        ),
    ]
    conn.executemany(
        """
        INSERT OR IGNORE INTO donors (name, organization_type, location, contact, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        donors,
    )

    ngos = [
        (
            "Hope Shelter",
            "Nampally Station Road, Hyderabad",
            "+91 90001 22334",
            150,
            seed_ts,
        ),
        (
            "Helping Hands Foundation",
            "Paradise Circle, Secunderabad, Hyderabad",
            "+91 90001 55667",
            200,
            seed_ts,
        ),
        (
            "Community Care Center",
            "KPHB Phase 3, Kukatpally, Hyderabad",
            "+91 90001 88990",
            120,
            seed_ts,
        ),
    ]
    conn.executemany(
        """
        INSERT OR IGNORE INTO ngos (name, location, contact, capacity_meals, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        ngos,
    )

    volunteers = [
        (
            "Ahmed",
            "+91 91234 10001",
            "Central Hyderabad (Himayatnagar / Nampally)",
            "Two-Wheeler Cargo",
            seed_ts,
        ),
        (
            "Rahul",
            "+91 91234 10002",
            "West Hyderabad (Madhapur / Kukatpally)",
            "Mini Delivery Van",
            seed_ts,
        ),
        (
            "Priya",
            "+91 91234 10003",
            "Banjara Hills & Secunderabad",
            "Hatchback Car",
            seed_ts,
        ),
    ]
    conn.executemany(
        """
        INSERT OR IGNORE INTO volunteers (name, phone, zone, vehicle_type, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        volunteers,
    )

    donor_map = {
        row["name"]: row["id"]
        for row in conn.execute("SELECT id, name FROM donors").fetchall()
    }
    ngo_map = {
        row["name"]: row["id"]
        for row in conn.execute("SELECT id, name FROM ngos").fetchall()
    }
    volunteer_map = {
        row["name"]: row["id"]
        for row in conn.execute("SELECT id, name FROM volunteers").fetchall()
    }

    donations = [
        (
            "DON-1001",
            "Vegetable Biryani",
            "Cooked Meals",
            80,
            "meals",
            "Vegetarian",
            donor_map["Lords College Cafeteria"],
            "Lords College Cafeteria",
            "Lords College Campus, Himayatnagar, Hyderabad",
            (now - timedelta(hours=1)).strftime("%I:%M %p, Today"),
            (now + timedelta(hours=3)).strftime("%I:%M %p, Today"),
            "+91 98490 11223 (Cafeteria Manager)",
            "Freshly prepared surplus veg biryani packed in hygienic insulated steel containers with raita.",
            "Available",
            None,
            None,
            _iso(now - timedelta(minutes=45)),
            None,
            None,
            None,
            None,
            None,
        ),
        (
            "DON-1002",
            "Fresh Chapati and Curry",
            "Cooked Meals",
            50,
            "meals",
            "Vegetarian",
            donor_map["Green Leaf Restaurant"],
            "Green Leaf Restaurant",
            "Road No. 12, Banjara Hills, Hyderabad",
            (now - timedelta(hours=1, minutes=30)).strftime("%I:%M %p, Today"),
            (now + timedelta(hours=2, minutes=30)).strftime("%I:%M %p, Today"),
            "+91 98490 44556 (Chef Karthik)",
            "Warm whole-wheat chapatis and paneer-vegetable curry sealed in food-grade foil trays.",
            "Available",
            None,
            None,
            _iso(now - timedelta(hours=1, minutes=10)),
            None,
            None,
            None,
            None,
            None,
        ),
        (
            "DON-1003",
            "Event Lunch Packets",
            "Packed Meal Boxes",
            100,
            "meals",
            "Mixed",
            donor_map["City Event Catering"],
            "City Event Catering",
            "HITEX Exhibition Grounds, Madhapur, Hyderabad",
            (now - timedelta(hours=2, minutes=15)).strftime("%I:%M %p, Today"),
            (now + timedelta(hours=2)).strftime("%I:%M %p, Today"),
            "+91 98490 77889 (Event Coordinator)",
            "Individually sealed conference lunch boxes (60 veg & 40 chicken) untouched from corporate seminar.",
            "Accepted",
            ngo_map["Hope Shelter"],
            None,
            _iso(now - timedelta(hours=2)),
            _iso(now - timedelta(minutes=50)),
            None,
            None,
            None,
            None,
        ),
        (
            "DON-1004",
            "Fresh Rice and Dal",
            "Cooked Meals",
            40,
            "meals",
            "Vegetarian",
            donor_map["Lords College Cafeteria"],
            "Lords College Cafeteria",
            "Lords College Campus, Himayatnagar, Hyderabad",
            (now - timedelta(hours=5)).strftime("%I:%M %p, Today"),
            (now - timedelta(hours=1)).strftime("%I:%M %p, Today"),
            "+91 98490 11223 (Cafeteria Manager)",
            "Steamed sona masoori rice and yellow moong dal safely delivered to evening shelter residents.",
            "Completed",
            ngo_map["Helping Hands Foundation"],
            volunteer_map["Ahmed"],
            _iso(now - timedelta(hours=4, minutes=45)),
            _iso(now - timedelta(hours=4, minutes=20)),
            _iso(now - timedelta(hours=4)),
            _iso(now - timedelta(hours=3, minutes=20)),
            _iso(now - timedelta(hours=2, minutes=30)),
            _iso(now - timedelta(hours=2, minutes=10)),
        ),
    ]

    conn.executemany(
        """
        INSERT OR IGNORE INTO donations (
            donation_code, food_name, food_category, quantity, quantity_unit,
            dietary_type, donor_id, donor_name, pickup_location,
            preparation_time, pickup_deadline, contact_info, description,
            status, ngo_id, volunteer_id, created_at, accepted_at,
            assigned_at, collected_at, delivered_at, completed_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        donations,
    )
