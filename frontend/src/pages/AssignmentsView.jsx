import React, { useState } from 'react';
import { todayISO } from '../utils/helpers';
import { StatusPill } from '../components/UI';

export function AssignmentsView({ assignments, unassignedResidents, availableRooms, filter, setFilter, onAssign, onVacate, onGoResidents }) {
  const [residentId, setResidentId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [dateAssigned, setDateAssigned] = useState(todayISO());

  const filtered = assignments.filter((a) => {
    if (filter === 'active') return !a.date_vacated;
    if (filter === 'vacated') return Boolean(a.date_vacated);
    return true;
  });

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Room Assignments</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Assign residents to available rooms or record move-out dates.</p>
        </div>
        <div className="flex items-center gap-1.5">
          {[['all', 'All'], ['active', 'Living Here'], ['vacated', 'Moved Out']].map(([k, lbl]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${filter === k ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>
              {lbl}
            </button>
          ))}
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">Assign a Room</h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onAssign(residentId, roomId, dateAssigned);
              setResidentId('');
              setRoomId('');
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Unassigned Resident</label>
              <select value={residentId} onChange={(e) => setResidentId(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500">
                <option value="">Choose a resident</option>
                {unassignedResidents.map((r) => <option key={r.resident_id} value={r.resident_id}>{r.name} (#{r.resident_id})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Available Room</label>
              <select value={roomId} onChange={(e) => setRoomId(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500">
                <option value="">Choose a room with space</option>
                {availableRooms.map((r) => <option key={r.room_id} value={r.room_id}>Room {r.room_number} ({r.slots_left} of {r.capacity} beds free)</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Date Assigned</label>
              <input type="date" value={dateAssigned} onChange={(e) => setDateAssigned(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <button type="submit" disabled={!unassignedResidents.length || !availableRooms.length} className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition">
              Assign Room
            </button>
            {!unassignedResidents.length && (
              <p className="text-xs text-ink-400">
                No unassigned residents available.{' '}
                <button type="button" onClick={onGoResidents} className="text-lagoon-600 dark:text-lagoon-400 font-semibold hover:underline">Add a resident first</button>.
              </p>
            )}
          </form>
        </section>

        <section className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2.5 pr-3">Resident</th>
                  <th className="py-2.5 px-3">Room</th>
                  <th className="py-2.5 px-3">Assigned</th>
                  <th className="py-2.5 px-3">Vacated</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {filtered.map((a) => (
                  <tr key={a.assignment_id}>
                    <td className="py-3 pr-3 font-semibold text-ink-900 dark:text-white">{a.name}</td>
                    <td className="py-3 px-3 tabular-nums">Room {a.room_number}</td>
                    <td className="py-3 px-3 tabular-nums text-xs">{a.date_assigned}</td>
                    <td className="py-3 px-3 tabular-nums text-xs text-ink-400">{a.date_vacated || '—'}</td>
                    <td className="py-3 px-3">{a.date_vacated ? <StatusPill status="cancelled" label="Moved out" /> : <StatusPill status="occupied" label="Living here" />}</td>
                    <td className="py-3 pl-3 text-right">
                      {!a.date_vacated && (
                        <button type="button" onClick={() => onVacate(a, a.name, a.room_number)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-rose-500/10 hover:text-rose-600 transition">Vacate</button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-ink-400">No room assignments recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
