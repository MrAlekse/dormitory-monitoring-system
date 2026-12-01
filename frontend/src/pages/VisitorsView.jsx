import React, { useState } from 'react';
import { nowText, durationLabel } from '../utils/helpers';
import { StatusPill } from '../components/UI';

export function VisitorsView({ visitors, residents, insideOnly, setInsideOnly, onCheckIn, onCheckOut }) {
  const [visitorName, setVisitorName] = useState('');
  const [residentId, setResidentId] = useState('');
  const [entryTime, setEntryTime] = useState(nowText().replace(' ', 'T'));

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Visitor Log</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Check visitors in at the front desk and log departures with automatic visit duration.</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setInsideOnly(false)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${!insideOnly ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>All Visits</button>
          <button type="button" onClick={() => setInsideOnly(true)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${insideOnly ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>Inside Now</button>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">Check In Visitor</h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onCheckIn(visitorName, residentId, entryTime);
              setVisitorName('');
              setEntryTime(nowText().replace(' ', 'T'));
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Visitor name *</label>
              <input value={visitorName} onChange={(e) => setVisitorName(e.target.value)} required placeholder="Full name" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Visiting resident *</label>
              <select value={residentId} onChange={(e) => setResidentId(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm">
                <option value="">Choose a resident</option>
                {residents.map((r) => <option key={r.resident_id} value={r.resident_id}>{r.name}{r.room_number ? ` (Room ${r.room_number})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Entry time</label>
              <input type="datetime-local" value={entryTime} onChange={(e) => setEntryTime(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <button type="submit" disabled={!residents.length} className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition">Check In</button>
          </form>
        </section>

        <section className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2.5 pr-3">Visitor</th>
                  <th className="py-2.5 px-3">Visiting</th>
                  <th className="py-2.5 px-3">Entry / Exit</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {visitors.map((v) => (
                  <tr key={v.visitor_id}>
                    <td className="py-3 pr-3 font-semibold text-ink-900 dark:text-white">{v.visitor_name}</td>
                    <td className="py-3 px-3">
                      <div>{v.resident_name}</div>
                      {v.room_number && <div className="text-xs text-ink-400">Room {v.room_number}</div>}
                    </td>
                    <td className="py-3 px-3 text-xs tabular-nums">
                      <div>In: {v.entry_time}</div>
                      <div className="text-ink-400">Out: {v.exit_time || '—'}</div>
                    </td>
                    <td className="py-3 px-3 text-xs tabular-nums text-ink-600 dark:text-slate-300">{durationLabel(v.entry_time, v.exit_time)}</td>
                    <td className="py-3 px-3">{v.exit_time ? <StatusPill status="left" label="Left" /> : <StatusPill status="inside" label="Inside" />}</td>
                    <td className="py-3 pl-3 text-right">
                      {!v.exit_time && (
                        <button type="button" onClick={() => onCheckOut(v)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-lagoon-500/15 text-lagoon-700 dark:text-lagoon-300 hover:bg-lagoon-500/25 transition">Check Out</button>
                      )}
                    </td>
                  </tr>
                ))}
                {visitors.length === 0 && (
                  <tr><td colSpan={6} className="py-8 text-center text-sm text-ink-400">No visits recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
