"""OOP classes for CHRONOBYTE — Dormitory Monitoring System.

Shows the four OOP concepts:
- Abstraction:   Person is an abstract class; the Database class (db.py) hides SQL.
- Inheritance:   Resident, Administrator and StudentUser inherit from Person.
- Encapsulation: passwords are private (__password); room status and request
                 status can only change through methods that validate them.
- Polymorphism:  every Person subclass has its own show_info().
"""
from abc import ABC, abstractmethod
from datetime import date, datetime

from werkzeug.security import check_password_hash


def now_text():
    """Current local time as 'YYYY-MM-DD HH:MM'."""
    return datetime.now().strftime("%Y-%m-%d %H:%M")


# ---------------------------------------------------------------- people
class Person(ABC):
    """Parent class with the details every person in the system shares."""

    def __init__(self, person_id, name, contact="", university=""):
        self._id = person_id
        self._name = name
        self._contact = contact
        self._university = university

    @property
    def id(self):
        return self._id

    @property
    def name(self):
        return self._name

    @property
    def contact(self):
        return self._contact

    @property
    def university(self):
        return self._university

    @abstractmethod
    def show_info(self):
        """Each kind of person describes itself differently (polymorphism)."""


class Resident(Person):
    def __init__(
        self,
        person_id,
        name,
        contact,
        address="",
        emergency_contact="",
        room_id=None,
        university="",
        avatar=None,
    ):
        super().__init__(person_id, name, contact, university)
        self.address = address
        self.emergency_contact = emergency_contact
        self.room_id = room_id
        self.avatar = avatar

    def show_info(self):
        room = f"room {self.room_id}" if self.room_id else "no room yet"
        return f"{self.name}, resident ({room})"

    def update_details(self, name, contact, address, emergency_contact, avatar=None):
        name, contact = name.strip(), contact.strip()
        if not name or not contact:
            raise ValueError("Name and contact number are required.")
        self._name = name
        self._contact = contact
        self.address = address.strip()
        self.emergency_contact = emergency_contact.strip()
        if avatar is not None:
            self.avatar = avatar


class Administrator(Person):
    def __init__(self, person_id, name, username, password_hash, university=""):
        super().__init__(person_id, name, "", university)
        self.username = username
        self.__password = password_hash          # private: never read outside the class

    def check_password(self, password):
        return check_password_hash(self.__password, password)

    def show_info(self):
        return f"{self.name}, administrator ({self.university})" if self.university else f"{self.name}, administrator"


class StudentUser(Person):
    """A student who logs in to view rooms and request a reservation."""

    def __init__(self, person_id, name, contact, username, password_hash, university="", avatar=None):
        super().__init__(person_id, name, contact, university)
        self.username = username
        self.avatar = avatar
        self.__password = password_hash

    @property
    def student_id(self):
        return self._id

    def login(self, password):
        return bool(self.__password) and check_password_hash(self.__password, password)

    def view_available_rooms(self, rooms):
        """Keep only the Room objects a student is allowed to reserve."""
        return [room for room in rooms if room.is_available()]

    def submit_reservation(self, room):
        if not room.is_available():
            raise ValueError(f"Room {room.room_number} is no longer available.")
        return Reservation(None, self.student_id, room.room_id).create_request()

    def show_info(self):
        return f"{self.name}, student ({self.university})" if self.university else f"{self.name}, student"


# ---------------------------------------------------------------- rooms
class Room:
    STATUSES = ("available", "occupied", "maintenance")

    def __init__(
        self,
        room_id,
        room_number,
        capacity,
        monthly_rate,
        status="available",
        details="",
        occupants=0,
        university="",
    ):
        try:
            capacity, monthly_rate = int(capacity), float(monthly_rate)
        except (TypeError, ValueError):
            raise ValueError("Capacity and monthly rate must be numbers.")
        if capacity < 1:
            raise ValueError("Capacity must be at least 1.")
        if monthly_rate < 0:
            raise ValueError("Monthly rate cannot be negative.")
        self.room_id = room_id
        self.university = university
        self.room_number = str(room_number).strip()
        self.capacity = int(capacity)
        self.monthly_rate = float(monthly_rate)
        self.details = details or ""
        self.occupants = int(occupants or 0)
        self._status = status

    @classmethod
    def from_row(cls, row):
        return cls(
            row["room_id"],
            row["room_number"],
            row["capacity"],
            row["monthly_rate"],
            row["status"],
            row.get("details"),
            row.get("occupants", 0),
            row.get("university", ""),
        )

    @property
    def status(self):
        return self._status

    @property
    def floor(self):
        """'201' -> 'Floor 2'; used to group rooms on the dashboard floor map."""
        number = self.room_number
        return f"Floor {number[0]}" if len(number) >= 3 and number[0].isdigit() else "Other rooms"

    @property
    def slots_left(self):
        return max(self.capacity - self.occupants, 0)

    def is_available(self):
        return self._status != "maintenance" and self.occupants < self.capacity

    def update_status(self, under_maintenance=None):
        """Recalculate status from occupancy; maintenance is kept unless turned off."""
        if under_maintenance is not None:
            self._status = "maintenance" if under_maintenance else "available"
        if self._status != "maintenance":
            self._status = "occupied" if self.occupants >= self.capacity else "available"
        return self._status


# ---------------------------------------------------------------- records
class Payment:
    def __init__(self, payment_id, resident_id, amount, payment_date, month_covered, status=None):
        try:
            amount = float(amount)
        except (TypeError, ValueError):
            raise ValueError("Amount must be a number.")
        self.payment_id = payment_id
        self.resident_id = resident_id
        self.amount = amount
        self.payment_date = payment_date
        self.month_covered = month_covered
        self.status = status

    def record_payment(self, monthly_rate, already_paid=0.0):
        """Validate the payment and decide whether the month is fully paid."""
        if self.amount <= 0:
            raise ValueError("Amount must be greater than zero.")
        if not self.payment_date or not self.month_covered:
            raise ValueError("Payment date and month covered are required.")
        total = already_paid + self.amount
        self.status = "paid" if total >= float(monthly_rate) else "partial"
        return self.status

    def get_payment_details(self):
        return f"₱{self.amount:,.2f} for {self.month_covered} ({self.status})"


class Visitor:
    def __init__(self, visitor_id, visitor_name, resident_id, entry_time=None, exit_time=None):
        self.visitor_id = visitor_id
        self.visitor_name = visitor_name.strip()
        self.resident_id = resident_id
        self.entry_time = entry_time
        self.exit_time = exit_time

    def record_entry(self, when=None):
        if not self.visitor_name:
            raise ValueError("Visitor name is required.")
        self.entry_time = (when or now_text()).replace("T", " ")
        return self.entry_time

    def record_exit(self, when=None):
        if self.exit_time:
            raise ValueError("This visitor's exit was already recorded.")
        self.exit_time = when or now_text()
        return self.exit_time


class Maintenance:
    STATUSES = ("pending", "in progress", "completed")

    def __init__(self, request_id, resident_id, description, date_reported=None, status="pending"):
        self.request_id = request_id
        self.resident_id = resident_id
        self.description = description.strip()
        self.date_reported = date_reported or date.today().isoformat()
        self._status = status
        if not self.description:
            raise ValueError("Describe the maintenance concern.")

    @property
    def status(self):
        return self._status

    def update_status(self, new_status):
        if new_status not in self.STATUSES:
            raise ValueError("Unknown maintenance status.")
        self._status = new_status
        return self._status

    def get_request_details(self):
        return f"#{self.request_id}: {self.description} ({self._status})"


class Reservation:
    def __init__(
        self,
        reservation_id,
        student_id,
        room_id,
        request_date=None,
        status="pending",
        admin_remarks="",
    ):
        self.reservation_id = reservation_id
        self.student_id = student_id
        self.room_id = room_id
        self.request_date = request_date
        self._status = status
        self.admin_remarks = admin_remarks or ""

    @classmethod
    def from_row(cls, row):
        return cls(
            row["reservation_id"],
            row["resident_id"],
            row["room_id"],
            row["request_date"],
            row["status"],
            row.get("admin_remarks"),
        )

    @property
    def status(self):
        return self._status

    def _require_pending(self):
        if self._status != "pending":
            raise ValueError(f"This request is already {self._status}.")

    def create_request(self):
        self.request_date = now_text()
        self._status = "pending"
        return self

    def approve(self, remarks=""):
        self._require_pending()
        self._status = "approved"
        self.admin_remarks = remarks.strip()

    def reject(self, remarks=""):
        self._require_pending()
        self._status = "rejected"
        self.admin_remarks = remarks.strip()

    def cancel(self):
        self._require_pending()
        self._status = "cancelled"
