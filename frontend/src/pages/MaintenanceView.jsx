import React, { useState } from 'react';
import { todayISO } from '../utils/helpers';
import { StatusPill } from '../components/UI';

export function MaintenanceView({ requests, residents, filter, setFilter, onAdd, onUpdateStatus, onDelete }) {
  const [residentId, setResidentId] = useState('');
  const [description, setDescription] = useState('');
  const [dateReported, setDateReported] = useState(todayISO());

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Maintenance</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Log facility concerns and track progress from pending to completed.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'pending', 'in progress', 'completed'].map((st) => (
            <button key={st} type="button" onClick={() => setFilter(st)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${filter === st ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>
              {st}
            </button>
          ))}
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">Log a Concern</h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onAdd(residentId, description, dateReported);
              setDescription('');
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Reported by *</label>
              <select value={residentId} onChange={(e) => setResidentId(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm">
                <option value="">Choose a resident</option>
                {residents.map((r) => <option key={r.resident_id} value={r.resident_id}>{r.name}{r.room_number ? ` (Room ${r.room_number})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Concern description *</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="e.g. Leaking faucet in shared bathroom" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Date reported</label>
              <input type="date" value={dateReported} onChange={(e) => setDateReported(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <button type="submit" disabled={!residents.length} className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition">Save Request</button>
          </form>
        </section>

        <section className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2.5 pr-3">No.</th>
                  <th className="py-2.5 px-3">Concern</th>
                  <th className="py-2.5 px-3">Reported</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {requests.map((m) => (
                  <tr key={m.request_id}>
                    <td className="py-3 pr-3 text-xs text-ink-400 tabular-nums">#{m.request_id}</td>
                    <td className="py-3 px-3 text-ink-900 dark:text-white max-w-xs">{m.description}</td>
                    <td className="py-3 px-3 text-xs">
                      <div className="font-medium">{m.resident_name}</div>
                      <div className="text-ink-400">{m.room_number ? `Room ${m.room_number} · ` : ''}{m.date_reported}</div>
                    </td>
                    <td className="py-3 px-3"><StatusPill status={m.status} /></td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                      {m.status === 'pending' && (
                        <button type="button" onClick={() => onUpdateStatus(m.request_id, 'in progress')} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">Start work</button>
                      )}
                      {m.status === 'in progress' && (
                        <button type="button" onClick={() => onUpdateStatus(m.request_id, 'completed')} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-lagoon-500 text-white hover:bg-lagoon-600 transition">Complete</button>
                      )}
                      {m.status === 'completed' && (
                        <button type="button" onClick={() => onUpdateStatus(m.request_id, 'pending')} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">Reopen</button>
                      )}
                      <button type="button" onClick={() => onDelete(m.request_id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition">Delete</button>
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-ink-400">No maintenance requests in this view.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
