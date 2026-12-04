"""SQLite database connection and schema initialization."""

from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from typing import Iterator

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "smart_community.db")


def get_connection() -> sqlite3.Connection:
    """Return a SQLite connection with row access by column name and FK enforcement."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def db_session() -> Iterator[sqlite3.Connection]:
    """Context manager yielding a committed/rolled-back SQLite connection."""
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_schema(conn: sqlite3.Connection) -> None:
    """Create database tables if they do not already exist."""
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS donors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            organization_type TEXT NOT NULL,
            location TEXT NOT NULL,
            contact TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS ngos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            location TEXT NOT NULL,
            contact TEXT NOT NULL,
            capacity_meals INTEGER NOT NULL DEFAULT 100,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS volunteers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            phone TEXT NOT NULL,
            zone TEXT NOT NULL,
            vehicle_type TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS donations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            donation_code TEXT NOT NULL UNIQUE,
            food_name TEXT NOT NULL,
            food_category TEXT NOT NULL,
            quantity REAL NOT NULL CHECK (quantity > 0),
            quantity_unit TEXT NOT NULL,
            dietary_type TEXT NOT NULL,
            donor_id INTEGER REFERENCES donors(id),
            donor_name TEXT NOT NULL,
            pickup_location TEXT NOT NULL,
            preparation_time TEXT NOT NULL,
            pickup_deadline TEXT NOT NULL,
            contact_info TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL,
            ngo_id INTEGER REFERENCES ngos(id),
            volunteer_id INTEGER REFERENCES volunteers(id),
            created_at TEXT NOT NULL,
            accepted_at TEXT,
            assigned_at TEXT,
            collected_at TEXT,
            delivered_at TEXT,
            completed_at TEXT
        );
        """
    )
