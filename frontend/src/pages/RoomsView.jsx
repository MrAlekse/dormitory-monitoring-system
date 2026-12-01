import React, { useState, useEffect } from 'react';
import { peso } from '../utils/helpers';
import { StatusPill } from '../components/UI';

export function RoomsView({ rooms, statusFilter, setStatusFilter, editingRoom, onEdit, onCancelEdit, onSave, onDelete }) {
  const [form, setForm] = useState({ room_number: '', capacity: 2, monthly_rate: '', details: '', maintenance: false });
  useEffect(() => {
    if (editingRoom) {
      setForm({ room_number: editingRoom.room_number, capacity: editingRoom.capacity, monthly_rate: editingRoom.monthly_rate, details: editingRoom.details || '', maintenance: editingRoom.status === 'maintenance' });
    } else {
      setForm({ room_number: '', capacity: 2, monthly_rate: '', details: '', maintenance: false });
    }
  }, [editingRoom]);

  const filtered = rooms.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Rooms</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Configure capacity, monthly rates, and maintenance availability.</p>
        </div>
        <div className="flex items-center gap-1.5">
          {['all', 'available', 'occupied', 'maintenance'].map((st) => (
            <button key={st} type="button" onClick={() => setStatusFilter(st)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${statusFilter === st ? 'bg-lagoon-500 text-white' : 'glass-panel text-ink-600 dark:text-slate-300'}`}>
              {st}
            </button>
          ))}
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">
            {editingRoom ? `Edit Room ${editingRoom.room_number}` : 'Add a Room'}
          </h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onSave(form, editingRoom?.room_id || null);
              if (!editingRoom) setForm({ room_number: '', capacity: 2, monthly_rate: '', details: '', maintenance: false });
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Room number *</label>
                <input value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} required placeholder="e.g. 204" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Capacity *</label>
                <input type="number" min="1" max="20" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Monthly rate (₱) *</label>
              <input type="number" min="0" step="0.01" value={form.monthly_rate} onChange={(e) => setForm({ ...form, monthly_rate: e.target.value })} required placeholder="1800" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Room details</label>
              <textarea rows={3} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="Floor, beds, air conditioning, lockers..." className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <label className="flex items-center gap-2.5 text-xs font-medium text-ink-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={form.maintenance} onChange={(e) => setForm({ ...form, maintenance: e.target.checked })} className="rounded accent-lagoon-500 w-4 h-4" />
              Under maintenance (hide from students)
            </label>
            <div className="flex items-center gap-2 pt-1">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white text-sm font-semibold shadow-sm transition">
                {editingRoom ? 'Save Changes' : 'Add Room'}
              </button>
              {editingRoom && (
                <button type="button" onClick={onCancelEdit} className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium">Cancel</button>
              )}
            </div>
          </form>
        </section>

        <section className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2.5 pr-3">Room</th>
                  <th className="py-2.5 px-3">Beds</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  <th className="py-2.5 px-3">Occupants</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {filtered.map((room) => (
                  <tr key={room.room_id} className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-ink-900 dark:text-white tabular-nums">Room {room.room_number}</div>
                      <div className="text-xs text-ink-400 max-w-[200px] truncate">{room.details || 'No details'}</div>
                    </td>
                    <td className="py-3 px-3 tabular-nums font-medium">{room.occupants} / {room.capacity}</td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold">{peso(room.monthly_rate)}</td>
                    <td className="py-3 px-3 text-xs text-ink-600 dark:text-slate-300">{room.occupantNames.join(', ') || '—'}</td>
                    <td className="py-3 px-3"><StatusPill status={room.status} /></td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                      <button type="button" onClick={() => onEdit(room.room_id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">Edit</button>
                      <button type="button" disabled={room.occupants > 0} onClick={() => onDelete(room)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
