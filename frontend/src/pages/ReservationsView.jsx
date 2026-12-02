import React, { useState } from 'react';
import { peso } from '../utils/helpers';
import { StatusPill, Avatar } from '../components/UI';

export function ReservationsView({ reservations, filter, setFilter, onReview }) {
  const [remarksMap, setRemarksMap] = useState({});
  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Reservation Requests</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Approving assigns the student immediately. When a room reaches capacity, other pending requests auto-reject.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {['pending', 'approved', 'rejected', 'cancelled', 'all'].map((st) => (
            <button key={st} type="button" onClick={() => setFilter(st)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${filter === st ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>
              {st}
            </button>
          ))}
        </div>
      </header>

      <section className="glass-panel rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                <th className="py-2.5 pr-3">No.</th>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Room Requested</th>
                <th className="py-2.5 px-3">Sent</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3">Review / Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {reservations.map((r) => (
                <tr key={r.reservation_id}>
                  <td className="py-3 pr-3 text-xs text-ink-400 tabular-nums">#{r.reservation_id}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={r.avatar} name={r.name} size="sm" />
                      <div>
                        <div className="font-semibold text-ink-900 dark:text-white">{r.name}</div>
                        <div className="text-xs text-ink-400">{r.contact}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">Room {r.room_number}</div>
                    <div className="text-xs text-ink-400">{peso(r.monthly_rate)}/mo · {r.occupants} of {r.capacity} beds taken</div>
                  </td>
                  <td className="py-3 px-3 text-xs tabular-nums">{r.request_date}</td>
                  <td className="py-3 px-3"><StatusPill status={r.status} /></td>
                  <td className="py-3 pl-3">
                    {r.status === 'pending' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input value={remarksMap[r.reservation_id] || ''} onChange={(e) => setRemarksMap((m) => ({ ...m, [r.reservation_id]: e.target.value }))} placeholder="Remarks (optional)" className="px-2.5 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-xs w-44" />
                        <button type="button" onClick={() => onReview(r, 'approve', remarksMap[r.reservation_id] || '')} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white transition">Approve</button>
                        <button type="button" onClick={() => onReview(r, 'reject', remarksMap[r.reservation_id] || '')} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 transition">Reject</button>
                      </div>
                    ) : (
                      <span className="text-xs text-ink-400">{r.admin_remarks || 'No remarks'}</span>
                    )}
                  </td>
                </tr>
              ))}
              {reservations.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-sm text-ink-400">No {filter === 'all' ? '' : filter} reservation requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
