import React, { useMemo } from 'react';
import { todayISO, peso } from '../utils/helpers';
import { AnimatedNumber, StatusPill, BedBars, Avatar } from '../components/UI';

export function DashboardView({ university, summary, rooms, pendingReservations, openMaintenance, onNavigate, onInspectRoom, onQuickApprove, onQuickReject }) {
  const floors = useMemo(() => {
    const grouped = {};
    rooms.forEach((r) => {
      grouped[r.floor] = grouped[r.floor] || [];
      grouped[r.floor].push(r);
    });
    return Object.entries(grouped);
  }, [rooms]);

  const kpis = [
    { label: 'Residents', val: summary.residents, sub: `${summary.occupiedBeds} of ${summary.totalBeds} active beds`, accent: 'text-lagoon-600 dark:text-lagoon-400', target: 'residents' },
    { label: 'Rooms', val: summary.rooms, sub: `${summary.available} open · ${summary.occupied} full`, accent: 'text-ink-900 dark:text-white', target: 'rooms' },
    { label: 'Bed Occupancy', val: summary.occupancyPct, fmt: (v) => `${Math.round(v)}%`, sub: summary.maintenance_rooms ? `${summary.maintenance_rooms} under maintenance` : 'All rooms active', accent: 'text-emerald-600 dark:text-emerald-400', target: 'assignments' },
    { label: 'Collected This Month', val: summary.collected, fmt: peso, sub: `${summary.payments} payments recorded`, accent: 'text-lagoon-600 dark:text-lagoon-400', target: 'payments' },
    { label: 'Open Maintenance', val: summary.pending_maintenance, sub: 'Pending or in progress', accent: 'text-amber-600 dark:text-amber-400', target: 'maintenance' },
    { label: 'Visitors Inside', val: summary.visitors_inside, sub: `${summary.pending_reservations} pending reservations`, accent: 'text-sky-600 dark:text-sky-400', target: 'visitors' }
  ];

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-lagoon-600 dark:text-lagoon-400">{university || 'CHRONOBYTE'}</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Live CHRONOBYTE overview for {todayISO()} — occupancy, collections, and action queues.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onNavigate('residents')} className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white shadow-sm transition">
            + Add Resident
          </button>
          <button type="button" onClick={() => onNavigate('assignments')} className="px-3.5 py-2 rounded-xl text-xs font-semibold glass-panel text-ink-800 dark:text-slate-200 hover:border-lagoon-500/40 transition">
            Assign Room
          </button>
          <button type="button" onClick={() => onNavigate('payments')} className="px-3.5 py-2 rounded-xl text-xs font-semibold glass-panel text-ink-800 dark:text-slate-200 hover:border-lagoon-500/40 transition">
            Record Payment
          </button>
        </div>
      </header>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5" aria-label="Key metrics">
        {kpis.map((k, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onNavigate(k.target)}
            className="gsap-stagger glass-panel rounded-2xl p-4 text-left hover:-translate-y-0.5 hover:border-lagoon-500/40 transition-all"
          >
            <div className="text-xs font-medium text-ink-600 dark:text-slate-400">{k.label}</div>
            <div className={`mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight ${k.accent}`}>
              <AnimatedNumber value={k.val} format={k.fmt} />
            </div>
            <div className="mt-1 text-[11px] text-ink-400 truncate">{k.sub}</div>
          </button>
        ))}
      </section>

      {/* Interactive Floor Map */}
      <section className="gsap-scroll-reveal glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-bold text-ink-900 dark:text-white">Interactive Floor Map</h2>
            <p className="text-xs text-ink-600 dark:text-slate-400">Click any room tile to inspect occupants, assign a resident, or edit details.</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Has space</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-lagoon-500" /> Full</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Maintenance</span>
          </div>
        </div>

        <div className="space-y-5">
          {floors.map(([floor, floorRooms]) => (
            <div key={floor}>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-400 mb-2.5">{floor}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {floorRooms.map((room) => (
                  <button
                    key={room.room_id}
                    type="button"
                    onClick={() => onInspectRoom(room.room_id)}
                    className={`gsap-stagger text-left rounded-2xl p-4 border transition-all hover:-translate-y-0.5 hover:shadow-md ${
                      room.status === 'maintenance'
                        ? 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-800/50'
                        : room.status === 'occupied'
                        ? 'bg-lagoon-50/70 dark:bg-lagoon-900/25 border-lagoon-200/80 dark:border-lagoon-700/50'
                        : 'bg-white/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-ink-900 dark:text-white tabular-nums">Room {room.room_number}</span>
                      <StatusPill status={room.status} />
                    </div>
                    <div className="mt-3">
                      <BedBars capacity={room.capacity} occupants={room.occupants} maintenance={room.status === 'maintenance'} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-ink-600 dark:text-slate-300">
                      <span className="tabular-nums">
                        {room.status === 'maintenance' ? 'Hidden from students' : `${room.occupants} of ${room.capacity} ${room.capacity === 1 ? 'bed' : 'beds'} taken`}
                      </span>
                      <span className="font-semibold text-ink-900 dark:text-white tabular-nums">{peso(room.monthly_rate)}/mo</span>
                    </div>
                    {room.occupantNames.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/50 text-[11px] text-ink-400 truncate">
                        {room.occupantNames.join(', ')}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Split Queues */}
      <div className="gsap-scroll-reveal grid lg:grid-cols-2 gap-5">
        <section className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-900 dark:text-white">Pending Reservations</h2>
            <button type="button" onClick={() => onNavigate('reservations')} className="text-xs font-semibold text-lagoon-600 dark:text-lagoon-400 hover:underline">
              Review all →
            </button>
          </div>
          {pendingReservations.length === 0 ? (
            <p className="text-sm text-ink-400 py-6 text-center">No reservation requests waiting for review.</p>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {pendingReservations.slice(0, 5).map((r) => (
                <li key={r.reservation_id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={r.avatar} name={r.name} size="sm" />
                    <div>
                      <div className="text-sm font-semibold text-ink-900 dark:text-white">{r.name}</div>
                      <div className="text-xs text-ink-400">Room {r.room_number} · sent {r.request_date}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => onQuickApprove(r)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white transition">Approve</button>
                    <button type="button" onClick={() => onQuickReject(r)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 transition">Reject</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-900 dark:text-white">Open Maintenance</h2>
            <button type="button" onClick={() => onNavigate('maintenance')} className="text-xs font-semibold text-lagoon-600 dark:text-lagoon-400 hover:underline">
              Manage all →
            </button>
          </div>
          {openMaintenance.length === 0 ? (
            <p className="text-sm text-ink-400 py-6 text-center">No open maintenance concerns.</p>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {openMaintenance.slice(0, 5).map((m) => (
                <li key={m.request_id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink-900 dark:text-white line-clamp-2">{m.description}</div>
                    <div className="text-xs text-ink-400 mt-0.5">{m.resident_name}{m.room_number ? ` · Room ${m.room_number}` : ''} · {m.date_reported}</div>
                  </div>
                  <StatusPill status={m.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
