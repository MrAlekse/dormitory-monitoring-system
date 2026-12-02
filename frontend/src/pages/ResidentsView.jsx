import React, { useState, useEffect, useMemo } from 'react';
import Icon from '../components/Icon';
import { StatusPill, Avatar, AvatarPicker } from '../components/UI';

export function ResidentsView({ residents, search, setSearch, filter, setFilter, editingResident, onEdit, onCancelEdit, onSave, onDelete, onExport }) {
  const [form, setForm] = useState({ name: '', contact: '', address: '', emergency_contact: '', avatar: '' });
  useEffect(() => {
    if (editingResident) {
      setForm({
        name: editingResident.name || '',
        contact: editingResident.contact || '',
        address: editingResident.address || '',
        emergency_contact: editingResident.emergency_contact || '',
        avatar: editingResident.avatar || ''
      });
    } else {
      setForm({ name: '', contact: '', address: '', emergency_contact: '', avatar: '' });
    }
  }, [editingResident]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, '');
    return residents.filter((r) => {
      if (filter === 'assigned' && !r.room_id) return false;
      if (filter === 'unassigned' && r.room_id) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || String(r.resident_id) === q || (r.room_number && r.room_number.toLowerCase().includes(q)) || r.contact.toLowerCase().includes(q);
    });
  }, [residents, search, filter]);

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Residents</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Add, edit, search, or remove resident profiles. Students who register under your university appear here with their profile picture.</p>
        </div>
        <button type="button" onClick={onExport} disabled={!residents.length} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-panel hover:border-lagoon-500/40 disabled:opacity-40 transition">
          <Icon name="download" className="w-3.5 h-3.5" /> Export CSV
        </button>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">
            {editingResident ? `Edit Resident #${editingResident.resident_id}` : 'Add a Resident'}
          </h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onSave(form, editingResident?.resident_id || null);
              if (!editingResident) setForm({ name: '', contact: '', address: '', emergency_contact: '', avatar: '' });
            }}
          >
            <AvatarPicker
              value={form.avatar}
              name={form.name || 'Resident'}
              onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
              label="Resident Photo (optional)"
            />
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Full name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Full name" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Contact number *</label>
              <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required placeholder="09XX-XXX-XXXX" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Home address</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="City, Province" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Emergency contact</label>
              <input value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} placeholder="Name and phone number" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white text-sm font-semibold shadow-sm transition">
                {editingResident ? 'Save Changes' : 'Add Resident'}
              </button>
              {editingResident && (
                <button type="button" onClick={onCancelEdit} className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium">Cancel</button>
              )}
            </div>
          </form>
        </section>

        <section className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-1.5">
              {[['all', 'All'], ['assigned', 'Assigned'], ['unassigned', 'Unassigned']].map(([k, lbl]) => (
                <button key={k} type="button" onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${filter === k ? 'bg-lagoon-500 text-white' : 'bg-white/60 dark:bg-slate-800/60 text-ink-600 dark:text-slate-300 hover:bg-white'}`}>
                  {lbl}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"><Icon name="search" className="w-3.5 h-3.5" /></span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, #ID, or room..." className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 px-3">Resident</th>
                  <th className="py-2.5 px-3">Contact</th>
                  <th className="py-2.5 px-3">Room</th>
                  <th className="py-2.5 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r.resident_id} className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 pr-3 tabular-nums text-xs text-ink-400">#{r.resident_id}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={r.avatar} name={r.name} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-ink-900 dark:text-white truncate">{r.name}</div>
                          <div className="text-xs text-ink-400 truncate">{r.address || 'No address'}{r.username ? ` · @${r.username}` : ''}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="tabular-nums text-xs font-medium">{r.contact}</div>
                      <div className="text-[11px] text-ink-400">Emerg: {r.emergency_contact || '—'}</div>
                    </td>
                    <td className="py-3 px-3">
                      {r.room_number ? <StatusPill status="occupied" label={`Room ${r.room_number}`} /> : <span className="text-xs text-ink-400">Unassigned</span>}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                      <button type="button" onClick={() => onEdit(r.resident_id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">Edit</button>
                      <button type="button" onClick={() => onDelete(r)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition">Delete</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="py-10 text-center text-sm text-ink-400">No residents yet. Use the form on the left to add your first resident, or let students register online.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
