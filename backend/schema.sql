-- CHRONOBYTE — Dormitory Monitoring System (SQLite schema)
-- The app runs this file automatically on first start and creates dormitory.db.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS administrator (
    admin_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    username   TEXT NOT NULL UNIQUE,
    password   TEXT NOT NULL,             -- stored as a hash, never plain text
    university TEXT NOT NULL UNIQUE       -- enforces 1 administrator per university
);

CREATE TABLE IF NOT EXISTS residents (
    resident_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT NOT NULL,
    contact           TEXT NOT NULL,
    address           TEXT,
    emergency_contact TEXT,
    university        TEXT NOT NULL DEFAULT '',
    avatar            TEXT,               -- base64 data URL or image path for easy identification
    username          TEXT UNIQUE,        -- filled in when a student registers
    password          TEXT                -- hash
);

CREATE TABLE IF NOT EXISTS rooms (
    room_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    university   TEXT NOT NULL DEFAULT '',
    room_number  TEXT NOT NULL,
    capacity     INTEGER NOT NULL CHECK (capacity > 0),
    monthly_rate REAL NOT NULL CHECK (monthly_rate >= 0),
    details      TEXT,
    status       TEXT NOT NULL DEFAULT 'available'
                 CHECK (status IN ('available', 'occupied', 'maintenance')),
    UNIQUE (university, room_number)
);

CREATE TABLE IF NOT EXISTS room_assignments (
    assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id   INTEGER NOT NULL REFERENCES residents(resident_id) ON DELETE CASCADE,
    room_id       INTEGER NOT NULL REFERENCES rooms(room_id) ON DELETE CASCADE,
    date_assigned TEXT NOT NULL,
    date_vacated  TEXT                    -- NULL while the resident still lives there
);

CREATE TABLE IF NOT EXISTS payments (
    payment_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id   INTEGER NOT NULL REFERENCES residents(resident_id) ON DELETE CASCADE,
    amount        REAL NOT NULL CHECK (amount > 0),
    payment_date  TEXT NOT NULL,
    month_covered TEXT NOT NULL,          -- YYYY-MM
    status        TEXT NOT NULL CHECK (status IN ('paid', 'partial'))
);

CREATE TABLE IF NOT EXISTS visitors (
    visitor_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_name TEXT NOT NULL,
    resident_id  INTEGER NOT NULL REFERENCES residents(resident_id) ON DELETE CASCADE,
    entry_time   TEXT NOT NULL,
    exit_time    TEXT
);

CREATE TABLE IF NOT EXISTS maintenance (
    request_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id   INTEGER NOT NULL REFERENCES residents(resident_id) ON DELETE CASCADE,
    description   TEXT NOT NULL,
    date_reported TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'in progress', 'completed'))
);

CREATE TABLE IF NOT EXISTS reservations (
    reservation_id INTEGER PRIMARY KEY AUTOINCREMENT,
    resident_id    INTEGER NOT NULL REFERENCES residents(resident_id) ON DELETE CASCADE,
    room_id        INTEGER NOT NULL REFERENCES rooms(room_id) ON DELETE CASCADE,
    request_date   TEXT NOT NULL,
    status         TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    admin_remarks  TEXT
);
