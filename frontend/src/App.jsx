import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORAGE_KEY, todayISO, thisMonthISO, nowText, peso, roomFloor } from './utils/helpers';
import { UNIVERSITIES, buildStarterRoomsForUniversity, createInitialData, loadInitialState } from './data/seedData';
import Icon from './components/Icon';
import ParticleBackground from './components/ParticleBackground';
import { Avatar, ConfirmModal, RoomDetailModal, ReceiptModal, ToastBanner } from './components/UI';
import { LoginCard, RegisterCard } from './components/AuthViews';
import { DashboardView } from './pages/DashboardView';
import { ResidentsView } from './pages/ResidentsView';
import { RoomsView } from './pages/RoomsView';
import { AssignmentsView } from './pages/AssignmentsView';
import { PaymentsView } from './pages/PaymentsView';
import { VisitorsView } from './pages/VisitorsView';
import { MaintenanceView } from './pages/MaintenanceView';
import { ReservationsView } from './pages/ReservationsView';
import { SettingsView } from './pages/SettingsView';
import { StudentRoomsView, StudentHomeView, StudentProfileView } from './pages/StudentViews';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [db, setDb] = useState(loadInitialState);
  const [session, setSession] = useState({ role: null, uid: null });
  const [view, setView] = useState('login');
  const [authRole, setAuthRole] = useState('admin');
  const [registerRole, setRegisterRole] = useState('student');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [inspectedRoomId, setInspectedRoomId] = useState(null);
  const [activeReceipt, setActiveReceipt] = useState(null);

  // View filter/edit states
  const [residentSearch, setResidentSearch] = useState('');
  const [residentFilter, setResidentFilter] = useState('all');
  const [editingResidentId, setEditingResidentId] = useState(null);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomStatusFilter, setRoomStatusFilter] = useState('all');
  const [assignmentFilter, setAssignmentFilter] = useState('all');
  const [paymentMonth, setPaymentMonth] = useState(thisMonthISO());
  const [visitorInsideOnly, setVisitorInsideOnly] = useState(false);
  const [maintenanceFilter, setMaintenanceFilter] = useState('all');
  const [reservationFilter, setReservationFilter] = useState('pending');

  const mainRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
  }, [db]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // GSAP View Transition + ScrollTrigger Reveals
  useEffect(() => {
    if (!gsap || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.gsap-page', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform' });
      const cards = gsap.utils.toArray('.gsap-stagger');
      if (cards.length) {
        gsap.fromTo(cards, { opacity: 0, y: 20, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.48, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' });
      }
      gsap.utils.toArray('.gsap-scroll-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.52, ease: 'power2.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
        );
      });
    }, mainRef);
    if (ScrollTrigger) ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [view, session.role, session.uid]);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  // Active university scoping based on signed-in account
  const activeUniversity = useMemo(() => {
    if (session.role === 'admin') {
      return db.admins.find((a) => a.admin_id === session.uid)?.university || '';
    }
    if (session.role === 'student') {
      return db.residents.find((r) => r.resident_id === session.uid)?.university || '';
    }
    return '';
  }, [session, db.admins, db.residents]);

  const takenAdminUniversities = useMemo(
    () => db.admins.map((a) => a.university).filter(Boolean),
    [db.admins]
  );

  // Scoped datasets for the active university
  const scopedRooms = useMemo(
    () => (activeUniversity ? db.rooms.filter((r) => r.university === activeUniversity) : db.rooms),
    [db.rooms, activeUniversity]
  );

  const scopedResidents = useMemo(
    () => (activeUniversity ? db.residents.filter((r) => r.university === activeUniversity) : db.residents),
    [db.residents, activeUniversity]
  );

  const scopedResidentIds = useMemo(
    () => new Set(scopedResidents.map((r) => r.resident_id)),
    [scopedResidents]
  );

  const scopedAssignments = useMemo(
    () => db.assignments.filter((a) => scopedResidentIds.has(a.resident_id)),
    [db.assignments, scopedResidentIds]
  );

  const scopedPayments = useMemo(
    () => db.payments.filter((p) => scopedResidentIds.has(p.resident_id)),
    [db.payments, scopedResidentIds]
  );

  const scopedVisitors = useMemo(
    () => db.visitors.filter((v) => scopedResidentIds.has(v.resident_id)),
    [db.visitors, scopedResidentIds]
  );

  const scopedMaintenance = useMemo(
    () => db.maintenance.filter((m) => scopedResidentIds.has(m.resident_id)),
    [db.maintenance, scopedResidentIds]
  );

  const scopedReservations = useMemo(
    () => db.reservations.filter((r) => scopedResidentIds.has(r.resident_id)),
    [db.reservations, scopedResidentIds]
  );

  // Derived Relational Data
  const activeAssignments = useMemo(() => db.assignments.filter((a) => !a.date_vacated), [db.assignments]);

  const roomsEnriched = useMemo(() => {
    return [...scopedRooms]
      .sort((a, b) => String(a.room_number).localeCompare(String(b.room_number), undefined, { numeric: true }))
      .map((r) => {
        const roomActive = activeAssignments.filter((a) => a.room_id === r.room_id);
        const occupants = roomActive.length;
        const occupantNames = roomActive
          .map((a) => db.residents.find((res) => res.resident_id === a.resident_id)?.name)
          .filter(Boolean);
        const computedStatus = r.status === 'maintenance' ? 'maintenance' : (occupants >= r.capacity ? 'occupied' : 'available');
        return {
          ...r,
          occupants,
          occupantNames,
          slots_left: Math.max(r.capacity - occupants, 0),
          status: computedStatus,
          isAvailable: computedStatus !== 'maintenance' && occupants < r.capacity,
          floor: roomFloor(r.room_number)
        };
      });
  }, [scopedRooms, activeAssignments, db.residents]);

  const residentsEnriched = useMemo(() => {
    return [...scopedResidents]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((res) => {
        const active = activeAssignments.find((a) => a.resident_id === res.resident_id);
        const room = active ? roomsEnriched.find((r) => r.room_id === active.room_id) : null;
        return {
          ...res,
          room_id: room ? room.room_id : null,
          room_number: room ? room.room_number : null,
          monthly_rate: room ? room.monthly_rate : 0
        };
      });
  }, [scopedResidents, activeAssignments, roomsEnriched]);

  const currentUser = useMemo(() => {
    if (session.role === 'admin') {
      const a = db.admins.find((x) => x.admin_id === session.uid);
      return a ? { ...a, info: `${a.name}, administrator` } : null;
    }
    if (session.role === 'student') {
      const s = residentsEnriched.find((x) => x.resident_id === session.uid);
      return s ? { ...s, info: `${s.name}, student` } : null;
    }
    return null;
  }, [session, db.admins, residentsEnriched]);

  const summary = useMemo(() => {
    const curMonth = thisMonthISO();
    const collected = scopedPayments
      .filter((p) => p.month_covered === curMonth)
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
    const totalBeds = roomsEnriched.reduce((acc, r) => acc + (r.status === 'maintenance' ? 0 : r.capacity), 0);
    const occupiedBeds = roomsEnriched.reduce((acc, r) => acc + r.occupants, 0);
    return {
      residents: scopedResidents.length,
      rooms: roomsEnriched.length,
      occupied: roomsEnriched.filter((r) => r.status === 'occupied').length,
      available: roomsEnriched.filter((r) => r.status === 'available').length,
      maintenance_rooms: roomsEnriched.filter((r) => r.status === 'maintenance').length,
      payments: scopedPayments.length,
      collected,
      pending_maintenance: scopedMaintenance.filter((m) => m.status !== 'completed').length,
      pending_reservations: scopedReservations.filter((r) => r.status === 'pending').length,
      visitors_inside: scopedVisitors.filter((v) => !v.exit_time).length,
      totalBeds,
      occupiedBeds,
      occupancyPct: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
    };
  }, [scopedResidents, scopedPayments, scopedMaintenance, scopedReservations, scopedVisitors, roomsEnriched]);

  const withSyncedRooms = (state) => {
    const active = state.assignments.filter((a) => !a.date_vacated);
    const rooms = state.rooms.map((r) => {
      if (r.status === 'maintenance') return r;
      const occ = active.filter((a) => a.room_id === r.room_id).length;
      return { ...r, status: occ >= r.capacity ? 'occupied' : 'available' };
    });
    return { ...state, rooms };
  };

  // ------------------------------------------------------------------
  // Auth & Account Actions
  // ------------------------------------------------------------------
  const handleLogin = (role, username, password) => {
    const u = username.trim().toLowerCase();
    if (!u || !password) return notify('Please enter both username and password.', 'error');
    if (role === 'admin') {
      const found = db.admins.find((a) => a.username.toLowerCase() === u && a.password === password);
      if (!found) return notify('Incorrect administrator username or password.', 'error');
      setSession({ role: 'admin', uid: found.admin_id });
      setView('dashboard');
      notify(`Welcome back, ${found.name}.`);
    } else {
      const found = db.residents.find((r) => r.username && r.username.toLowerCase() === u && r.password === password);
      if (!found) return notify('Incorrect student username or password.', 'error');
      setSession({ role: 'student', uid: found.resident_id });
      setView('student_rooms');
      notify(`Signed in as ${found.name}.`);
    }
  };

  const handleRegister = ({ role = 'student', university, name, contact, address, emergency_contact, avatar, username, password, confirmPassword }) => {
    const cleanUni = String(university || '').trim();
    const cleanName = name.trim();
    const cleanUser = username.trim().toLowerCase();

    if (!cleanUni) return notify('Please choose a university.', 'error');
    if (!cleanName) return notify('Full name is required.', 'error');
    if (cleanUser.length < 3 || !/^[a-z0-9]+$/i.test(cleanUser)) {
      return notify('Username needs at least 3 letters or numbers, with no spaces.', 'error');
    }
    if (password.length < 6) return notify('Password needs at least 6 characters.', 'error');
    if (password !== confirmPassword) return notify('Passwords do not match.', 'error');

    const taken = db.residents.some((r) => r.username && r.username.toLowerCase() === cleanUser) ||
      db.admins.some((a) => a.username.toLowerCase() === cleanUser);
    if (taken) return notify('That username is already taken.', 'error');

    if (role === 'admin') {
      if (db.admins.some((a) => a.university === cleanUni)) {
        return notify(`${cleanUni} already has a registered administrator. Each university can only have one admin.`, 'error');
      }
      const nextAdminId = Math.max(0, ...db.admins.map((a) => a.admin_id)) + 1;
      const newAdmin = {
        admin_id: nextAdminId,
        name: cleanName,
        username: cleanUser,
        password,
        university: cleanUni
      };
      setDb((prev) => {
        const hasRooms = prev.rooms.some((r) => r.university === cleanUni);
        const startRoomId = Math.max(0, ...prev.rooms.map((r) => r.room_id)) + 1;
        const nextRooms = hasRooms ? prev.rooms : [...prev.rooms, ...buildStarterRoomsForUniversity(cleanUni, startRoomId)];
        return { ...prev, admins: [...prev.admins, newAdmin], rooms: nextRooms };
      });
      setSession({ role: 'admin', uid: nextAdminId });
      setView('dashboard');
      notify(`Administrator account created for ${cleanUni}!`);
      return;
    }

    const cleanContact = String(contact || '').trim();
    if (!cleanContact) return notify('Contact number is required.', 'error');

    const nextId = Math.max(0, ...db.residents.map((r) => r.resident_id)) + 1;
    const newRes = {
      resident_id: nextId,
      name: cleanName,
      contact: cleanContact,
      address: String(address || '').trim(),
      emergency_contact: String(emergency_contact || '').trim(),
      university: cleanUni,
      avatar: avatar || '',
      username: cleanUser,
      password
    };
    setDb((prev) => ({ ...prev, residents: [...prev.residents, newRes] }));
    setSession({ role: 'student', uid: nextId });
    setView('student_rooms');
    notify(`Account created for ${cleanUni}! Pick an available room to send a reservation request.`);
  };

  const handleLogout = () => {
    setSession({ role: null, uid: null });
    setView('login');
    notify('You have logged out.');
  };

  const updateAdminProfile = ({ name, username, currentPassword, newPassword }) => {
    const admin = db.admins.find((a) => a.admin_id === session.uid);
    if (!admin) return;
    const cleanName = name.trim();
    const cleanUser = username.trim().toLowerCase();
    if (!cleanName || cleanUser.length < 3) return notify('Name and valid username (min 3 chars) are required.', 'error');
    const takenByOther = db.admins.some((a) => a.admin_id !== admin.admin_id && a.username.toLowerCase() === cleanUser) ||
      db.residents.some((r) => r.username && r.username.toLowerCase() === cleanUser);
    if (takenByOther) return notify('That username is already taken.', 'error');
    if (newPassword) {
      if (currentPassword !== admin.password) return notify('Current password is incorrect.', 'error');
      if (newPassword.length < 6) return notify('New password must be at least 6 characters.', 'error');
    }
    setDb((prev) => ({
      ...prev,
      admins: prev.admins.map((a) =>
        a.admin_id === admin.admin_id
          ? { ...a, name: cleanName, username: cleanUser, password: newPassword || a.password }
          : a
      )
    }));
    notify(newPassword ? 'Administrator profile and password updated.' : 'Administrator profile updated.');
  };

  const updateStudentProfile = ({ name, contact, address, emergency_contact, avatar, currentPassword, newPassword }) => {
    const student = db.residents.find((r) => r.resident_id === session.uid);
    if (!student) return;
    if (!name.trim() || !contact.trim()) return notify('Full name and contact number are required.', 'error');
    if (newPassword) {
      if (currentPassword !== student.password) return notify('Current password is incorrect.', 'error');
      if (newPassword.length < 6) return notify('New password must be at least 6 characters.', 'error');
    }
    setDb((prev) => ({
      ...prev,
      residents: prev.residents.map((r) =>
        r.resident_id === student.resident_id
          ? {
              ...r,
              name: name.trim(),
              contact: contact.trim(),
              address: address.trim(),
              emergency_contact: emergency_contact.trim(),
              avatar: avatar ?? r.avatar ?? '',
              password: newPassword || r.password
            }
          : r
      )
    }));
    notify(newPassword ? 'Profile and password updated.' : 'Profile details updated.');
  };

  // ------------------------------------------------------------------
  // Core CHRONOBYTE Business Actions
  // ------------------------------------------------------------------
  const saveResident = (data, editId = null) => {
    const name = data.name.trim();
    const contact = data.contact.trim();
    if (!name || !contact) return notify('Name and contact number are required.', 'error');
    setDb((prev) => {
      if (editId) {
        return {
          ...prev,
          residents: prev.residents.map((r) =>
            r.resident_id === editId
              ? {
                  ...r,
                  name,
                  contact,
                  address: data.address.trim(),
                  emergency_contact: data.emergency_contact.trim(),
                  avatar: data.avatar ?? r.avatar ?? ''
                }
              : r
          )
        };
      }
      const nextId = Math.max(0, ...prev.residents.map((r) => r.resident_id)) + 1;
      return {
        ...prev,
        residents: [...prev.residents, {
          resident_id: nextId,
          name,
          contact,
          address: data.address.trim(),
          emergency_contact: data.emergency_contact.trim(),
          university: activeUniversity,
          avatar: data.avatar || '',
          username: null,
          password: null
        }]
      };
    });
    setEditingResidentId(null);
    notify(editId ? `${name}'s record was updated.` : `${name} was added to residents.`);
  };

  const deleteResident = (resident) => {
    setModal({
      title: `Delete ${resident.name}?`,
      message: 'This permanently removes the resident along with their room assignments, payments, visitor logs, maintenance requests, and reservations.',
      confirmLabel: 'Delete resident',
      danger: true,
      onConfirm: () => {
        setDb((prev) => withSyncedRooms({
          ...prev,
          residents: prev.residents.filter((r) => r.resident_id !== resident.resident_id),
          assignments: prev.assignments.filter((a) => a.resident_id !== resident.resident_id),
          payments: prev.payments.filter((p) => p.resident_id !== resident.resident_id),
          visitors: prev.visitors.filter((v) => v.resident_id !== resident.resident_id),
          maintenance: prev.maintenance.filter((m) => m.resident_id !== resident.resident_id),
          reservations: prev.reservations.filter((rv) => rv.resident_id !== resident.resident_id)
        }));
        if (editingResidentId === resident.resident_id) setEditingResidentId(null);
        notify(`${resident.name} and their records were deleted.`);
      }
    });
  };

  const saveRoom = (data, editId = null) => {
    const room_number = String(data.room_number || '').trim();
    const capacity = parseInt(data.capacity, 10);
    const monthly_rate = parseFloat(data.monthly_rate);
    if (!room_number) return notify('Room number is required.', 'error');
    if (isNaN(capacity) || capacity < 1) return notify('Capacity must be at least 1.', 'error');
    if (isNaN(monthly_rate) || monthly_rate < 0) return notify('Monthly rate cannot be negative.', 'error');
    const dup = scopedRooms.some((r) => r.room_number.toLowerCase() === room_number.toLowerCase() && r.room_id !== editId);
    if (dup) return notify(`Room ${room_number} already exists for your university.`, 'error');

    const existing = editId ? roomsEnriched.find((r) => r.room_id === editId) : null;
    if (existing && capacity < existing.occupants) {
      return notify(`Capacity cannot be lower than the ${existing.occupants} current occupants.`, 'error');
    }
    const status = data.maintenance ? 'maintenance' : ((existing?.occupants || 0) >= capacity ? 'occupied' : 'available');
    setDb((prev) => withSyncedRooms({
      ...prev,
      rooms: editId
        ? prev.rooms.map((r) => r.room_id === editId ? { ...r, room_number, capacity, monthly_rate, details: data.details.trim(), status } : r)
        : [...prev.rooms, { room_id: Math.max(0, ...prev.rooms.map((r) => r.room_id)) + 1, university: activeUniversity, room_number, capacity, monthly_rate, details: data.details.trim(), status }]
    }));
    setEditingRoomId(null);
    notify(editId ? `Room ${room_number} was updated.` : `Room ${room_number} was added.`);
  };

  const deleteRoom = (room) => {
    if (room.occupants > 0) return notify(`Room ${room.room_number} still has residents. Vacate them first.`, 'error');
    setModal({
      title: `Delete Room ${room.room_number}?`,
      message: 'This removes the room and any past reservation or assignment records linked to it.',
      confirmLabel: 'Delete room',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          rooms: prev.rooms.filter((r) => r.room_id !== room.room_id),
          assignments: prev.assignments.filter((a) => a.room_id !== room.room_id),
          reservations: prev.reservations.filter((rv) => rv.room_id !== room.room_id)
        }));
        if (editingRoomId === room.room_id) setEditingRoomId(null);
        notify(`Room ${room.room_number} was deleted.`);
      }
    });
  };

  const assignRoom = (resident_id, room_id, date_assigned) => {
    const resId = Number(resident_id);
    const rmId = Number(room_id);
    const room = roomsEnriched.find((r) => r.room_id === rmId);
    if (!resId || !room) return notify('Choose a resident and a room.', 'error');
    if (activeAssignments.some((a) => a.resident_id === resId)) return notify('That resident already has a room. Vacate it first.', 'error');
    if (!room.isAvailable) return notify(`Room ${room.room_number} is full or under maintenance.`, 'error');

    setDb((prev) => {
      const nextId = Math.max(0, ...prev.assignments.map((a) => a.assignment_id)) + 1;
      const nextAssignments = [...prev.assignments, { assignment_id: nextId, resident_id: resId, room_id: rmId, date_assigned: date_assigned || todayISO(), date_vacated: null }];
      const newOcc = nextAssignments.filter((a) => a.room_id === rmId && !a.date_vacated).length;
      const roomNowFull = newOcc >= room.capacity;
      const nextReservations = prev.reservations.map((rv) => {
        if (rv.status === 'pending' && rv.resident_id === resId) {
          return { ...rv, status: 'cancelled', admin_remarks: 'Assigned directly by administrator.' };
        }
        if (roomNowFull && rv.status === 'pending' && rv.room_id === rmId) {
          return { ...rv, status: 'rejected', admin_remarks: 'Room is now full.' };
        }
        return rv;
      });
      return withSyncedRooms({ ...prev, assignments: nextAssignments, reservations: nextReservations });
    });
    notify(`Resident assigned to Room ${room.room_number}.`);
  };

  const vacateAssignment = (assignment, resName, roomNum) => {
    setModal({
      title: `Vacate Room ${roomNum}?`,
      message: `Record that ${resName} moved out of Room ${roomNum} today (${todayISO()})? The bed slot will open immediately.`,
      confirmLabel: 'Confirm vacate',
      onConfirm: () => {
        setDb((prev) => withSyncedRooms({
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.assignment_id === assignment.assignment_id ? { ...a, date_vacated: todayISO() } : a
          )
        }));
        notify(`${resName} vacated Room ${roomNum}. Slot is now open.`);
      }
    });
  };

  const recordPayment = (resident_id, amount, payment_date, month_covered) => {
    const resId = Number(resident_id);
    const amt = parseFloat(amount);
    const res = residentsEnriched.find((r) => r.resident_id === resId);
    if (!res || !res.room_id) return notify('Choose a resident who currently has a room.', 'error');
    if (isNaN(amt) || amt <= 0) return notify('Amount must be greater than zero.', 'error');
    if (!payment_date || !month_covered) return notify('Payment date and month covered are required.', 'error');

    const alreadyPaid = db.payments
      .filter((p) => p.resident_id === resId && p.month_covered === month_covered)
      .reduce((acc, p) => acc + Number(p.amount), 0);
    const status = (alreadyPaid + amt) >= Number(res.monthly_rate) ? 'paid' : 'partial';

    setDb((prev) => ({
      ...prev,
      payments: [
        { payment_id: Math.max(0, ...prev.payments.map((p) => p.payment_id)) + 1, resident_id: resId, amount: amt, payment_date, month_covered, status },
        ...prev.payments
      ]
    }));
    setPaymentMonth(month_covered);
    notify(`Saved ${peso(amt)} for ${month_covered} (${status}) from ${res.name}.`);
  };

  const deletePayment = (paymentId) => {
    setModal({
      title: 'Delete payment record?',
      message: 'This will recalculate the resident’s balance for the covered month.',
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({ ...prev, payments: prev.payments.filter((p) => p.payment_id !== paymentId) }));
        notify('Payment record deleted.');
      }
    });
  };

  const checkInVisitor = (visitor_name, resident_id, entry_time) => {
    const name = visitor_name.trim();
    const resId = Number(resident_id);
    if (!name || !resId) return notify('Visitor name and resident are required.', 'error');
    const entry = (entry_time || nowText()).replace('T', ' ');
    setDb((prev) => ({
      ...prev,
      visitors: [
        { visitor_id: Math.max(0, ...prev.visitors.map((v) => v.visitor_id)) + 1, visitor_name: name, resident_id: resId, entry_time: entry, exit_time: null },
        ...prev.visitors
      ]
    }));
    notify(`${name} checked in at ${entry.slice(-5)}.`);
  };

  const checkOutVisitor = (visitor) => {
    const exit = nowText();
    setDb((prev) => ({
      ...prev,
      visitors: prev.visitors.map((v) => v.visitor_id === visitor.visitor_id ? { ...v, exit_time: exit } : v)
    }));
    notify(`${visitor.visitor_name} checked out at ${exit.slice(-5)}.`);
  };

  const addMaintenance = (resident_id, description, date_reported) => {
    const desc = description.trim();
    const resId = Number(resident_id);
    if (!resId || !desc) return notify('Choose a resident and describe the concern.', 'error');
    setDb((prev) => ({
      ...prev,
      maintenance: [
        { request_id: Math.max(0, ...prev.maintenance.map((m) => m.request_id)) + 1, resident_id: resId, description: desc, date_reported: date_reported || todayISO(), status: 'pending' },
        ...prev.maintenance
      ]
    }));
    notify('Maintenance request saved as pending.');
  };

  const updateMaintenanceStatus = (request_id, status) => {
    setDb((prev) => ({
      ...prev,
      maintenance: prev.maintenance.map((m) => m.request_id === request_id ? { ...m, status } : m)
    }));
    notify(`Request #${request_id} marked ${status}.`);
  };

  const deleteMaintenance = (request_id) => {
    setModal({
      title: `Delete maintenance request #${request_id}?`,
      message: 'This permanently removes the maintenance ticket.',
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({ ...prev, maintenance: prev.maintenance.filter((m) => m.request_id !== request_id) }));
        notify(`Request #${request_id} deleted.`);
      }
    });
  };

  const reviewReservation = (resv, action, remarks = '') => {
    if (resv.status !== 'pending') return notify(`This request is already ${resv.status}.`, 'error');
    if (action === 'reject') {
      setDb((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.reservation_id === resv.reservation_id ? { ...r, status: 'rejected', admin_remarks: remarks.trim() } : r
        )
      }));
      return notify(`Request #${resv.reservation_id} was rejected.`);
    }
    const room = roomsEnriched.find((r) => r.room_id === resv.room_id);
    if (activeAssignments.some((a) => a.resident_id === resv.resident_id)) {
      return notify('This student already has a room.', 'error');
    }
    if (!room || !room.isAvailable) {
      return notify(`Room ${room?.room_number || ''} is no longer available. Reject the request instead.`, 'error');
    }
    setDb((prev) => {
      const nextAssignId = Math.max(0, ...prev.assignments.map((a) => a.assignment_id)) + 1;
      const nextAssignments = [...prev.assignments, { assignment_id: nextAssignId, resident_id: resv.resident_id, room_id: resv.room_id, date_assigned: todayISO(), date_vacated: null }];
      const newOcc = nextAssignments.filter((a) => a.room_id === resv.room_id && !a.date_vacated).length;
      const roomNowFull = newOcc >= room.capacity;
      const nextReservations = prev.reservations.map((r) => {
        if (r.reservation_id === resv.reservation_id) {
          return { ...r, status: 'approved', admin_remarks: remarks.trim() };
        }
        if (roomNowFull && r.status === 'pending' && r.room_id === resv.room_id) {
          return { ...r, status: 'rejected', admin_remarks: 'Room is now full.' };
        }
        return r;
      });
      return withSyncedRooms({ ...prev, assignments: nextAssignments, reservations: nextReservations });
    });
    notify(`Request #${resv.reservation_id} approved! Student assigned to Room ${room.room_number}.`);
  };

  const studentRequestRoom = (room) => {
    if (session.role !== 'student' || !currentUser) return;
    if (activeAssignments.some((a) => a.resident_id === currentUser.resident_id)) {
      return notify('You already have a room assigned.', 'error');
    }
    if (db.reservations.some((r) => r.resident_id === currentUser.resident_id && r.status === 'pending')) {
      return notify('You already have a pending request. Cancel it first to choose another room.', 'error');
    }
    if (!room.isAvailable) return notify(`Room ${room.room_number} is no longer available.`, 'error');
    setModal({
      title: `Request Room ${room.room_number}?`,
      message: `Submit a reservation request for Room ${room.room_number} (${peso(room.monthly_rate)}/month)? It remains pending until approved by your university’s CHRONOBYTE administrator.`,
      confirmLabel: 'Send request',
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          reservations: [
            { reservation_id: Math.max(0, ...prev.reservations.map((r) => r.reservation_id)) + 1, resident_id: currentUser.resident_id, room_id: room.room_id, request_date: nowText(), status: 'pending', admin_remarks: '' },
            ...prev.reservations
          ]
        }));
        setView('student_home');
        notify(`Request for Room ${room.room_number} sent!`);
      }
    });
  };

  const studentCancelReservation = (resv) => {
    setModal({
      title: `Cancel request #${resv.reservation_id}?`,
      message: 'You will be able to choose a different available room after cancelling.',
      confirmLabel: 'Cancel request',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          reservations: prev.reservations.map((r) =>
            r.reservation_id === resv.reservation_id ? { ...r, status: 'cancelled' } : r
          )
        }));
        notify('Your reservation request was cancelled.');
      }
    });
  };

  // Export & Import JSON / CSV
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronobyte-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported full CHRONOBYTE backup (JSON).');
  };

  const importJSON = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!Array.isArray(parsed.rooms) || !Array.isArray(parsed.residents)) {
          return notify('Invalid backup file format.', 'error');
        }
        setDb(withSyncedRooms(parsed));
        notify('Backup imported successfully.');
      } catch {
        notify('Could not parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const resetAllData = () => {
    setModal({
      title: 'Reset CHRONOBYTE data?',
      message: 'This clears all residents, assignments, payments, visitors, maintenance tickets, and reservations, keeping only the default starter rooms and default administrator account.',
      confirmLabel: 'Reset system',
      danger: true,
      onConfirm: () => {
        setDb(createInitialData());
        setSession({ role: null, uid: null });
        setView('login');
        notify('CHRONOBYTE reset to fresh initial state.');
      }
    });
  };

  const exportCSV = (filename, headers, rows) => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded ${filename}`);
  };

  const AmbientOrbs = <ParticleBackground darkMode={darkMode} />;

  // ------------------------------------------------------------------
  // Auth Screens (Clean Login & Student/Admin Registration)
  // ------------------------------------------------------------------
  if (!session.role || view === 'login' || view === 'register') {
    return (
      <div ref={mainRef} className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative">
        {AmbientOrbs}
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="glass-panel p-2.5 rounded-xl text-ink-600 dark:text-slate-300 hover:text-lagoon-500 transition"
            aria-label="Toggle theme"
          >
            <Icon name={darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
          </button>
        </div>
        {view === 'register' ? (
          <RegisterCard
            initialRole={registerRole}
            universities={UNIVERSITIES}
            takenAdminUniversities={takenAdminUniversities}
            onRegister={handleRegister}
            onGoLogin={(r) => { setAuthRole(r || 'student'); setView('login'); }}
          />
        ) : (
          <LoginCard
            role={authRole}
            setRole={setAuthRole}
            onLogin={handleLogin}
            onGoRegister={(r) => { setRegisterRole(r || 'student'); setView('register'); }}
          />
        )}
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Student Portal Shell
  // ------------------------------------------------------------------
  if (session.role === 'student' && currentUser) {
    return (
      <div className="min-h-screen flex flex-col relative">
        {AmbientOrbs}
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        <ConfirmModal modal={modal} onClose={() => setModal(null)} />
        <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />

        <header className="sticky top-0 z-30 glass-strong border-b border-slate-200/70 dark:border-slate-800/80 px-4 sm:px-6 py-3 no-print">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-lagoon-500 text-white grid place-items-center shadow-md shadow-lagoon-500/25">
                <Icon name="building" className="w-5 h-5" />
              </span>
              <div>
                <div className="font-extrabold text-sm tracking-wide leading-tight text-ink-900 dark:text-white">CHRONOBYTE</div>
                <div className="text-[11px] text-ink-400 truncate max-w-[200px]">{currentUser.university || 'Student Portal'}</div>
              </div>
            </div>

            <nav className="flex items-center gap-1.5">
              {[
                ['student_rooms', 'Available Rooms'],
                ['student_home', 'My Room & Requests'],
                ['student_profile', 'My Profile']
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                    view === id
                      ? 'bg-lagoon-500 text-white shadow-sm'
                      : 'text-ink-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setView('student_profile')}
                className="flex items-center gap-2 pr-2 pl-1 py-1 rounded-full bg-white/60 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 hover:border-lagoon-500/40 transition"
                title="Edit my profile"
              >
                <Avatar src={currentUser.avatar} name={currentUser.name} size="xs" />
                <span className="text-xs font-semibold text-ink-800 dark:text-slate-200 max-w-[110px] truncate hidden sm:inline">
                  {currentUser.name}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-ink-600 dark:text-slate-300 hover:text-lagoon-500 transition"
                aria-label="Toggle theme"
              >
                <Icon name={darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-ink-600 dark:text-slate-300 hover:bg-rose-500/10 hover:text-rose-600 transition"
              >
                <Icon name="logout" className="w-3.5 h-3.5" /> Log out
              </button>
            </div>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7">
          {view === 'student_rooms' && (
            <StudentRoomsView
              rooms={roomsEnriched.filter((r) => r.isAvailable)}
              university={currentUser.university}
              hasRoom={Boolean(currentUser.room_id)}
              hasPending={db.reservations.some((r) => r.resident_id === currentUser.resident_id && r.status === 'pending')}
              onRequest={studentRequestRoom}
              onGoHome={() => setView('student_home')}
            />
          )}
          {view === 'student_home' && (
            <StudentHomeView
              student={currentUser}
              reservations={db.reservations
                .filter((r) => r.resident_id === currentUser.resident_id)
                .map((rv) => {
                  const rm = db.rooms.find((x) => x.room_id === rv.room_id);
                  return { ...rv, room_number: rm?.room_number || '?', monthly_rate: rm?.monthly_rate || 0 };
                })}
              payments={db.payments.filter((p) => p.resident_id === currentUser.resident_id)}
              maintenanceList={db.maintenance.filter((m) => m.resident_id === currentUser.resident_id)}
              onCancel={studentCancelReservation}
              onGoRooms={() => setView('student_rooms')}
              onReportMaintenance={(desc) => addMaintenance(currentUser.resident_id, desc, todayISO())}
              onViewReceipt={(p) => setActiveReceipt({ ...p, name: currentUser.name, room_number: currentUser.room_number })}
            />
          )}
          {view === 'student_profile' && (
            <StudentProfileView student={currentUser} onSave={updateStudentProfile} />
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Admin Shell
  // ------------------------------------------------------------------
  const navItems = [
    { group: null, items: [{ id: 'dashboard', label: 'Dashboard', icon: 'dashboard' }] },
    {
      group: 'People & Rooms',
      items: [
        { id: 'residents', label: 'Residents', icon: 'users' },
        { id: 'rooms', label: 'Rooms', icon: 'door' },
        { id: 'assignments', label: 'Room Assignments', icon: 'key' },
        { id: 'reservations', label: 'Reservations', icon: 'inbox', badge: summary.pending_reservations }
      ]
    },
    {
      group: 'Daily Records',
      items: [
        { id: 'payments', label: 'Payments', icon: 'wallet' },
        { id: 'visitors', label: 'Visitor Log', icon: 'badge', badge: summary.visitors_inside },
        { id: 'maintenance', label: 'Maintenance', icon: 'wrench', badge: summary.pending_maintenance }
      ]
    },
    {
      group: 'System',
      items: [
        { id: 'settings', label: 'Account & Backup', icon: 'settings' }
      ]
    }
  ];

  const navigate = (id) => {
    setView(id);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inspectedRoom = roomsEnriched.find((r) => r.room_id === inspectedRoomId) || null;

  return (
    <div className="min-h-screen flex relative">
      {AmbientOrbs}
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      <ConfirmModal modal={modal} onClose={() => setModal(null)} />
      <RoomDetailModal
        room={inspectedRoom}
        onClose={() => setInspectedRoomId(null)}
        onEdit={(id) => { setEditingRoomId(id); navigate('rooms'); }}
        onGoAssign={() => navigate('assignments')}
      />
      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden no-print" onClick={() => setMobileNavOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen w-64 shrink-0 glass-strong border-r border-slate-200/70 dark:border-slate-800/80 flex flex-col p-4 transition-transform duration-300 no-print ${
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex items-center justify-between px-2 pb-4">
          <button type="button" onClick={() => navigate('dashboard')} className="flex items-center gap-2.5 text-left group min-w-0">
            <span className="w-9 h-9 rounded-xl bg-lagoon-500 text-white grid place-items-center shadow-md shadow-lagoon-500/25 group-hover:scale-105 transition-transform shrink-0">
              <Icon name="building" className="w-5 h-5" />
            </span>
            <span className="min-w-0">
              <strong className="block text-sm font-extrabold tracking-wide text-ink-900 dark:text-white leading-tight">CHRONOBYTE</strong>
              <small className="block text-[11px] text-ink-400 truncate">{currentUser?.university || 'Dormitory Monitoring'}</small>
            </span>
          </button>
          <button type="button" onClick={() => setMobileNavOpen(false)} className="lg:hidden p-1.5 rounded-lg text-ink-600 dark:text-slate-300" aria-label="Close menu">
            <Icon name="x" className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-4 pr-1" aria-label="Main navigation">
          {navItems.map((sec, idx) => (
            <div key={idx}>
              {sec.group && (
                <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                  {sec.group}
                </div>
              )}
              <div className="space-y-1">
                {sec.items.map((item) => {
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? 'bg-lagoon-500 text-white shadow-md shadow-lagoon-500/25'
                          : 'text-ink-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70 hover:text-ink-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                          active ? 'bg-white/25 text-white' : 'bg-lagoon-500/15 text-lagoon-600 dark:text-lagoon-200'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center justify-between px-1">
            <div className="min-w-0">
              <div className="text-[11px] text-ink-400">Signed in as</div>
              <div className="text-xs font-semibold truncate text-ink-900 dark:text-white">{currentUser?.info}</div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setDarkMode((d) => !d)} className="p-1.5 rounded-lg text-ink-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800 transition" aria-label="Toggle theme">
                <Icon name={darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleLogout} className="p-1.5 rounded-lg text-ink-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-500/10 transition" aria-label="Log out">
                <Icon name="logout" className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 glass-strong border-b border-slate-200/70 dark:border-slate-800 px-4 py-3 flex items-center justify-between no-print">
          <button type="button" onClick={() => setMobileNavOpen(true)} className="p-2 rounded-xl border border-slate-200/70 dark:border-slate-700" aria-label="Open menu">
            <Icon name="menu" className="w-5 h-5" />
          </button>
          <span className="font-extrabold tracking-wide text-sm text-ink-900 dark:text-white">CHRONOBYTE</span>
          <button type="button" onClick={() => setDarkMode((d) => !d)} className="p-2 rounded-xl border border-slate-200/70 dark:border-slate-700" aria-label="Toggle theme">
            <Icon name={darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
          </button>
        </header>

        <main ref={mainRef} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {view === 'dashboard' && (
            <DashboardView
              university={currentUser?.university}
              summary={summary}
              rooms={roomsEnriched}
              pendingReservations={scopedReservations
                .filter((r) => r.status === 'pending')
                .map((r) => {
                  const res = scopedResidents.find((x) => x.resident_id === r.resident_id);
                  return {
                    ...r,
                    name: res?.name || 'Unknown',
                    avatar: res?.avatar || '',
                    room_number: scopedRooms.find((rm) => rm.room_id === r.room_id)?.room_number || '?'
                  };
                })}
              openMaintenance={scopedMaintenance
                .filter((m) => m.status !== 'completed')
                .map((m) => {
                  const res = residentsEnriched.find((x) => x.resident_id === m.resident_id);
                  return { ...m, resident_name: res?.name || 'Unknown', room_number: res?.room_number };
                })}
              onNavigate={navigate}
              onInspectRoom={(roomId) => setInspectedRoomId(roomId)}
              onQuickApprove={(r) => reviewReservation(r, 'approve', 'Approved from dashboard')}
              onQuickReject={(r) => reviewReservation(r, 'reject', 'Declined from dashboard')}
            />
          )}

          {view === 'residents' && (
            <ResidentsView
              residents={residentsEnriched}
              search={residentSearch}
              setSearch={setResidentSearch}
              filter={residentFilter}
              setFilter={setResidentFilter}
              editingResident={residentsEnriched.find((r) => r.resident_id === editingResidentId) || null}
              onEdit={setEditingResidentId}
              onCancelEdit={() => setEditingResidentId(null)}
              onSave={saveResident}
              onDelete={deleteResident}
              onExport={() => exportCSV(
                `chronobyte-residents-${todayISO()}.csv`,
                ['ID', 'Name', 'University', 'Contact', 'Address', 'Emergency Contact', 'Room', 'Account'],
                residentsEnriched.map((r) => [r.resident_id, r.name, r.university || '', r.contact, r.address, r.emergency_contact, r.room_number || 'None', r.username ? 'Student' : 'Manual'])
              )}
            />
          )}

          {view === 'rooms' && (
            <RoomsView
              rooms={roomsEnriched}
              statusFilter={roomStatusFilter}
              setStatusFilter={setRoomStatusFilter}
              editingRoom={roomsEnriched.find((r) => r.room_id === editingRoomId) || null}
              onEdit={setEditingRoomId}
              onCancelEdit={() => setEditingRoomId(null)}
              onSave={saveRoom}
              onDelete={deleteRoom}
            />
          )}

          {view === 'assignments' && (
            <AssignmentsView
              assignments={scopedAssignments.map((a) => ({
                ...a,
                name: scopedResidents.find((r) => r.resident_id === a.resident_id)?.name || 'Unknown',
                room_number: scopedRooms.find((r) => r.room_id === a.room_id)?.room_number || '?'
              })).sort((a, b) => (Boolean(a.date_vacated) - Boolean(b.date_vacated)) || b.date_assigned.localeCompare(a.date_assigned))}
              unassignedResidents={residentsEnriched.filter((r) => !r.room_id)}
              availableRooms={roomsEnriched.filter((r) => r.isAvailable)}
              filter={assignmentFilter}
              setFilter={setAssignmentFilter}
              onAssign={assignRoom}
              onVacate={vacateAssignment}
              onGoResidents={() => navigate('residents')}
            />
          )}

          {view === 'payments' && (
            <PaymentsView
              month={paymentMonth}
              setMonth={setPaymentMonth}
              assignedResidents={residentsEnriched.filter((r) => r.room_id)}
              payments={scopedPayments
                .filter((p) => p.month_covered === paymentMonth)
                .map((p) => {
                  const res = residentsEnriched.find((r) => r.resident_id === p.resident_id);
                  return { ...p, name: res?.name || 'Unknown', room_number: res?.room_number };
                })}
              onRecord={recordPayment}
              onDelete={deletePayment}
              onViewReceipt={setActiveReceipt}
              onExport={(balances) => exportCSV(
                `chronobyte-payments-${paymentMonth}.csv`,
                ['Resident', 'Room', 'Monthly Rate', 'Paid', 'Balance', 'Status'],
                balances.map((b) => [b.name, b.room_number, b.monthly_rate, b.paid, b.balance, b.state])
              )}
            />
          )}

          {view === 'visitors' && (
            <VisitorsView
              visitors={scopedVisitors
                .filter((v) => !visitorInsideOnly || !v.exit_time)
                .map((v) => {
                  const res = residentsEnriched.find((r) => r.resident_id === v.resident_id);
                  return { ...v, resident_name: res?.name || 'Unknown', room_number: res?.room_number };
                })}
              residents={residentsEnriched}
              insideOnly={visitorInsideOnly}
              setInsideOnly={setVisitorInsideOnly}
              onCheckIn={checkInVisitor}
              onCheckOut={checkOutVisitor}
            />
          )}

          {view === 'maintenance' && (
            <MaintenanceView
              requests={scopedMaintenance
                .filter((m) => maintenanceFilter === 'all' || m.status === maintenanceFilter)
                .map((m) => {
                  const res = residentsEnriched.find((r) => r.resident_id === m.resident_id);
                  return { ...m, resident_name: res?.name || 'Unknown', room_number: res?.room_number };
                })}
              residents={residentsEnriched}
              filter={maintenanceFilter}
              setFilter={setMaintenanceFilter}
              onAdd={addMaintenance}
              onUpdateStatus={updateMaintenanceStatus}
              onDelete={deleteMaintenance}
            />
          )}

          {view === 'reservations' && (
            <ReservationsView
              reservations={scopedReservations
                .filter((r) => reservationFilter === 'all' || r.status === reservationFilter)
                .map((r) => {
                  const res = scopedResidents.find((x) => x.resident_id === r.resident_id);
                  const rm = roomsEnriched.find((x) => x.room_id === r.room_id);
                  return {
                    ...r,
                    name: res?.name || 'Unknown',
                    contact: res?.contact || '',
                    avatar: res?.avatar || '',
                    room_number: rm?.room_number || '?',
                    monthly_rate: rm?.monthly_rate || 0,
                    capacity: rm?.capacity || 0,
                    occupants: rm?.occupants || 0
                  };
                })}
              filter={reservationFilter}
              setFilter={setReservationFilter}
              onReview={reviewReservation}
            />
          )}

          {view === 'settings' && (
            <SettingsView
              admin={currentUser}
              onSaveProfile={updateAdminProfile}
              onExportJSON={exportJSON}
              onImportJSON={importJSON}
              onReset={resetAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
