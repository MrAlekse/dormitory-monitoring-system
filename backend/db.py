"""Database class: the only place in the project that contains SQL (abstraction).

The Flask routes call methods such as add_resident() or get_rooms() and never
write SQL themselves. All records are saved in dormitory.db (SQLite).
"""
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from werkzeug.security import generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_PATH = os.getenv("DORM_DB", str(BASE_DIR / "dormitory.db"))

# Active assignment = a row in room_assignments that has not been vacated yet.
ROOM_WITH_OCCUPANTS = """
    SELECT r.*,
           (SELECT COUNT(*) FROM room_assignments a
             WHERE a.room_id = r.room_id AND a.date_vacated IS NULL) AS occupants
      FROM rooms r
"""


class Database:
    def __init__(self, path=DEFAULT_PATH):
        self.__path = path

    # ------------------------------------------------------------ helpers
    def _connect(self):
        connection = sqlite3.connect(self.__path)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

    def _all(self, sql, params=()):
        with closing(self._connect()) as conn:
            return [dict(row) for row in conn.execute(sql, params).fetchall()]

    def _one(self, sql, params=()):
        rows = self._all(sql, params)
        return rows[0] if rows else None

    def _run(self, sql, params=()):
        with closing(self._connect()) as conn:
            cursor = conn.execute(sql, params)
            conn.commit()
            return cursor.lastrowid

    def setup(self):
        """Create the tables, plus a default admin and sample rooms on first run."""
        with closing(self._connect()) as conn:
            conn.executescript((BASE_DIR / "schema.sql").read_text(encoding="utf-8"))
            first_run = conn.execute("SELECT COUNT(*) FROM administrator").fetchone()[0] == 0
            if first_run:
                conn.execute("INSERT INTO administrator (name, username, password) VALUES (?, ?, ?)",
                             ("Dorm Office", "admin", generate_password_hash("admin123")))
                if conn.execute("SELECT COUNT(*) FROM rooms").fetchone()[0] == 0:
                    conn.executemany(
                        "INSERT INTO rooms (room_number, capacity, monthly_rate, details) VALUES (?, ?, ?, ?)",
                        [("101", 2, 1800, "Ground floor, near the study hall. Shared bathroom."),
                         ("102", 2, 1800, "Ground floor, window facing the garden."),
                         ("103", 4, 1200, "Bunk beds, 4 lockers, ceiling fan."),
                         ("201", 1, 2500, "Single room with private bathroom and air conditioning."),
                         ("202", 4, 1200, "Bunk beds, 4 lockers, balcony access."),
                         ("203", 2, 2000, "Second floor, air conditioning, two study desks.")])
            conn.commit()

    # ------------------------------------------------------------ accounts
    def get_admin_by_username(self, username):
        return self._one("SELECT * FROM administrator WHERE username = ?", (username,))

    def get_admin(self, admin_id):
        return self._one("SELECT * FROM administrator WHERE admin_id = ?", (admin_id,))

    def get_student_by_username(self, username):
        return self._one("SELECT * FROM residents WHERE username = ?", (username,))

    def username_taken(self, username):
        return bool(self._one("SELECT 1 FROM residents WHERE username = ?", (username,))
                    or self.get_admin_by_username(username))

    # ------------------------------------------------------------ residents
    def add_resident(self, name, contact, address="", emergency_contact="", username=None, password=None):
        return self._run("""INSERT INTO residents (name, contact, address, emergency_contact, username, password)
                            VALUES (?, ?, ?, ?, ?, ?)""",
                         (name, contact, address, emergency_contact, username,
                          generate_password_hash(password) if password else None))

    def update_resident(self, resident_id, name, contact, address, emergency_contact):
        self._run("""UPDATE residents SET name = ?, contact = ?, address = ?, emergency_contact = ?
                     WHERE resident_id = ?""", (name, contact, address, emergency_contact, resident_id))

    def delete_resident(self, resident_id):
        self._run("DELETE FROM residents WHERE resident_id = ?", (resident_id,))

    def get_resident(self, resident_id):
        return self._one("""SELECT res.*, a.room_id, rm.room_number, rm.monthly_rate
                              FROM residents res
                              LEFT JOIN room_assignments a
                                     ON a.resident_id = res.resident_id AND a.date_vacated IS NULL
                              LEFT JOIN rooms rm ON rm.room_id = a.room_id
                             WHERE res.resident_id = ?""", (resident_id,))

    def get_residents(self, search=""):
        sql = """SELECT res.resident_id, res.name, res.contact, res.address, res.emergency_contact,
                        res.username, a.room_id, rm.room_number
                   FROM residents res
                   LEFT JOIN room_assignments a
                          ON a.resident_id = res.resident_id AND a.date_vacated IS NULL
                   LEFT JOIN rooms rm ON rm.room_id = a.room_id"""
        params = ()
        if search:
            sql += " WHERE res.name LIKE ? OR CAST(res.resident_id AS TEXT) = ?"
            params = (f"%{search}%", search.lstrip("#"))
        return self._all(sql + " ORDER BY res.name", params)

    def get_unassigned_residents(self):
        return self._all("""SELECT * FROM residents res
                             WHERE NOT EXISTS (SELECT 1 FROM room_assignments a
                                               WHERE a.resident_id = res.resident_id AND a.date_vacated IS NULL)
                             ORDER BY name""")

    # ------------------------------------------------------------ rooms
    def add_room(self, room_number, capacity, monthly_rate, details, status="available"):
        return self._run("""INSERT INTO rooms (room_number, capacity, monthly_rate, details, status)
                            VALUES (?, ?, ?, ?, ?)""", (room_number, capacity, monthly_rate, details, status))

    def update_room(self, room_id, room_number, capacity, monthly_rate, details, status):
        self._run("""UPDATE rooms SET room_number = ?, capacity = ?, monthly_rate = ?, details = ?, status = ?
                     WHERE room_id = ?""", (room_number, capacity, monthly_rate, details, status, room_id))

    def set_room_status(self, room_id, status):
        self._run("UPDATE rooms SET status = ? WHERE room_id = ?", (status, room_id))

    def delete_room(self, room_id):
        self._run("DELETE FROM rooms WHERE room_id = ?", (room_id,))

    def room_number_taken(self, room_number, except_id=None):
        return bool(self._one("SELECT 1 FROM rooms WHERE room_number = ? AND room_id != ?",
                              (room_number, except_id or 0)))

    def get_rooms(self):
        return self._all(ROOM_WITH_OCCUPANTS + " ORDER BY r.room_number")

    def get_room(self, room_id):
        return self._one(ROOM_WITH_OCCUPANTS + " WHERE r.room_id = ?", (room_id,))

    def get_room_occupants(self):
        """{room_id: [resident names]} for the rooms page."""
        result = {}
        for row in self._all("""SELECT a.room_id, res.name FROM room_assignments a
                                  JOIN residents res ON res.resident_id = a.resident_id
                                 WHERE a.date_vacated IS NULL ORDER BY res.name"""):
            result.setdefault(row["room_id"], []).append(row["name"])
        return result

    # ------------------------------------------------------------ assignments
    def assign_room(self, resident_id, room_id, date_assigned):
        return self._run("""INSERT INTO room_assignments (resident_id, room_id, date_assigned)
                            VALUES (?, ?, ?)""", (resident_id, room_id, date_assigned))

    def vacate_room(self, assignment_id, date_vacated):
        self._run("UPDATE room_assignments SET date_vacated = ? WHERE assignment_id = ?",
                  (date_vacated, assignment_id))

    def get_assignment(self, assignment_id):
        return self._one("SELECT * FROM room_assignments WHERE assignment_id = ?", (assignment_id,))

    def get_active_assignment(self, resident_id):
        return self._one("""SELECT * FROM room_assignments
                             WHERE resident_id = ? AND date_vacated IS NULL""", (resident_id,))

    def get_assignments(self):
        return self._all("""SELECT a.*, res.name, rm.room_number FROM room_assignments a
                              JOIN residents res ON res.resident_id = a.resident_id
                              JOIN rooms rm ON rm.room_id = a.room_id
                             ORDER BY a.date_vacated IS NOT NULL, a.date_assigned DESC, a.assignment_id DESC""")

    # ------------------------------------------------------------ payments
    def record_payment(self, resident_id, amount, payment_date, month_covered, status):
        return self._run("""INSERT INTO payments (resident_id, amount, payment_date, month_covered, status)
                            VALUES (?, ?, ?, ?, ?)""", (resident_id, amount, payment_date, month_covered, status))

    def delete_payment(self, payment_id):
        self._run("DELETE FROM payments WHERE payment_id = ?", (payment_id,))

    def get_paid_total(self, resident_id, month):
        row = self._one("""SELECT COALESCE(SUM(amount), 0) AS total FROM payments
                            WHERE resident_id = ? AND month_covered = ?""", (resident_id, month))
        return row["total"]

    def get_payments(self, month=None):
        sql = """SELECT p.*, res.name FROM payments p
                   JOIN residents res ON res.resident_id = p.resident_id"""
        params = ()
        if month:
            sql += " WHERE p.month_covered = ?"
            params = (month,)
        return self._all(sql + " ORDER BY p.payment_date DESC, p.payment_id DESC", params)

    def get_balances(self, month):
        """Rate, amount paid and balance for every resident who currently has a room."""
        return self._all("""SELECT res.resident_id, res.name, rm.room_number, rm.monthly_rate,
                                   COALESCE((SELECT SUM(p.amount) FROM payments p
                                              WHERE p.resident_id = res.resident_id
                                                AND p.month_covered = ?), 0) AS paid
                              FROM residents res
                              JOIN room_assignments a
                                ON a.resident_id = res.resident_id AND a.date_vacated IS NULL
                              JOIN rooms rm ON rm.room_id = a.room_id
                             ORDER BY res.name""", (month,))

    # ------------------------------------------------------------ visitors
    def add_visitor(self, visitor_name, resident_id, entry_time):
        return self._run("INSERT INTO visitors (visitor_name, resident_id, entry_time) VALUES (?, ?, ?)",
                         (visitor_name, resident_id, entry_time))

    def get_visitor(self, visitor_id):
        return self._one("SELECT * FROM visitors WHERE visitor_id = ?", (visitor_id,))

    def record_visitor_exit(self, visitor_id, exit_time):
        self._run("UPDATE visitors SET exit_time = ? WHERE visitor_id = ?", (exit_time, visitor_id))

    def get_visitors(self, inside_only=False):
        sql = """SELECT v.*, res.name AS resident_name, rm.room_number FROM visitors v
                   JOIN residents res ON res.resident_id = v.resident_id
                   LEFT JOIN room_assignments a ON a.resident_id = res.resident_id AND a.date_vacated IS NULL
                   LEFT JOIN rooms rm ON rm.room_id = a.room_id"""
        if inside_only:
            sql += " WHERE v.exit_time IS NULL"
        return self._all(sql + " ORDER BY v.exit_time IS NOT NULL, v.entry_time DESC")

    # ------------------------------------------------------------ maintenance
    def add_maintenance(self, resident_id, description, date_reported, status="pending"):
        return self._run("""INSERT INTO maintenance (resident_id, description, date_reported, status)
                            VALUES (?, ?, ?, ?)""", (resident_id, description, date_reported, status))

    def get_maintenance_request(self, request_id):
        return self._one("SELECT * FROM maintenance WHERE request_id = ?", (request_id,))

    def update_maintenance_status(self, request_id, status):
        self._run("UPDATE maintenance SET status = ? WHERE request_id = ?", (status, request_id))

    def delete_maintenance(self, request_id):
        self._run("DELETE FROM maintenance WHERE request_id = ?", (request_id,))

    def get_maintenance(self, status=None):
        sql = """SELECT m.*, res.name AS resident_name, rm.room_number FROM maintenance m
                   JOIN residents res ON res.resident_id = m.resident_id
                   LEFT JOIN room_assignments a ON a.resident_id = res.resident_id AND a.date_vacated IS NULL
                   LEFT JOIN rooms rm ON rm.room_id = a.room_id"""
        params = ()
        if status:
            sql += " WHERE m.status = ?"
            params = (status,)
        return self._all(sql + """ ORDER BY CASE m.status WHEN 'pending' THEN 0 WHEN 'in progress' THEN 1 ELSE 2 END,
                                    m.date_reported DESC""", params)

    # ------------------------------------------------------------ reservations
    def add_reservation(self, resident_id, room_id, request_date):
        return self._run("""INSERT INTO reservations (resident_id, room_id, request_date, status)
                            VALUES (?, ?, ?, 'pending')""", (resident_id, room_id, request_date))

    def get_reservation(self, reservation_id):
        return self._one("SELECT * FROM reservations WHERE reservation_id = ?", (reservation_id,))

    def update_reservation(self, reservation_id, status, remarks=""):
        self._run("UPDATE reservations SET status = ?, admin_remarks = ? WHERE reservation_id = ?",
                  (status, remarks, reservation_id))

    def get_pending_for_room(self, room_id):
        return self._all("SELECT * FROM reservations WHERE room_id = ? AND status = 'pending'", (room_id,))

    def has_pending_reservation(self, resident_id):
        return bool(self._one("SELECT 1 FROM reservations WHERE resident_id = ? AND status = 'pending'",
                              (resident_id,)))

    def get_reservations(self, status=None, resident_id=None):
        sql = """SELECT rv.*, res.name, res.contact, rm.room_number, rm.capacity, rm.monthly_rate,
                        (SELECT COUNT(*) FROM room_assignments a
                          WHERE a.room_id = rv.room_id AND a.date_vacated IS NULL) AS occupants
                   FROM reservations rv
                   JOIN residents res ON res.resident_id = rv.resident_id
                   JOIN rooms rm ON rm.room_id = rv.room_id WHERE 1 = 1"""
        params = []
        if status:
            sql += " AND rv.status = ?"
            params.append(status)
        if resident_id:
            sql += " AND rv.resident_id = ?"
            params.append(resident_id)
        return self._all(sql + " ORDER BY rv.status != 'pending', rv.request_date DESC", params)

    # ------------------------------------------------------------ dashboard
    def get_records(self, table):
        """Return every row of one table (only known tables are allowed)."""
        allowed = {"residents", "rooms", "room_assignments", "payments", "visitors",
                   "maintenance", "reservations"}
        if table not in allowed:
            raise ValueError("Unknown table.")
        return self._all(f"SELECT * FROM {table}")

    def get_summary(self, month):
        def count(sql, params=()):
            return self._one(sql, params)["n"]
        return {
            "residents": count("SELECT COUNT(*) AS n FROM residents"),
            "rooms": count("SELECT COUNT(*) AS n FROM rooms"),
            "occupied": count("SELECT COUNT(*) AS n FROM rooms WHERE status = 'occupied'"),
            "available": count("SELECT COUNT(*) AS n FROM rooms WHERE status = 'available'"),
            "maintenance_rooms": count("SELECT COUNT(*) AS n FROM rooms WHERE status = 'maintenance'"),
            "payments": count("SELECT COUNT(*) AS n FROM payments"),
            "collected": self._one("SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE month_covered = ?",
                                   (month,))["n"],
            "pending_maintenance": count("SELECT COUNT(*) AS n FROM maintenance WHERE status != 'completed'"),
            "pending_reservations": count("SELECT COUNT(*) AS n FROM reservations WHERE status = 'pending'"),
            "visitors_inside": count("SELECT COUNT(*) AS n FROM visitors WHERE exit_time IS NULL"),
        }
