import React, { useState } from 'react';
import { thisMonthISO, peso } from '../utils/helpers';
import { StatusPill, BedBars, Avatar, AvatarPicker } from '../components/UI';
import PasswordInput from '../components/PasswordInput';

export function StudentRoomsView({ rooms, university, hasRoom, hasPending, onRequest, onGoHome }) {
  return (
    <div className="gsap-page space-y-6">
      <header>
        <div className="text-xs font-bold uppercase tracking-wider text-lagoon-600 dark:text-lagoon-400">{university || 'CHRONOBYTE'}</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Available Rooms</h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Explore open dormitory rooms at your university and request a slot. Reservations are confirmed upon administrator approval.</p>
      </header>

      {hasRoom && (
        <div className="glass-panel rounded-2xl p-4 border-l-4 border-l-lagoon-500 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>You already have an assigned room. View your room details, payment history, and maintenance tickets in <strong>My Room & Requests</strong>.</span>
          <button type="button" onClick={onGoHome} className="px-3 py-1.5 rounded-xl bg-lagoon-500 text-white text-xs font-semibold">View My Room</button>
        </div>
      )}
      {!hasRoom && hasPending && (
        <div className="glass-panel rounded-2xl p-4 border-l-4 border-l-amber-500 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>You have a pending reservation request waiting for review. Cancel it first if you want to select another room.</span>
          <button type="button" onClick={onGoHome} className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-semibold">Manage Request</button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rooms.map((room) => (
          <article key={room.room_id} className="gsap-stagger glass-panel rounded-2xl p-5 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl transition-all">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-lagoon-600 dark:text-lagoon-400">{room.floor}</span>
                  <h2 className="text-2xl font-extrabold text-ink-900 dark:text-white tabular-nums">Room {room.room_number}</h2>
                  <div className="text-xs text-ink-400">{room.capacity} {room.capacity === 1 ? 'bed' : 'beds'} capacity</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-lagoon-600 dark:text-lagoon-400 tabular-nums">{peso(room.monthly_rate)}</div>
                  <div className="text-[11px] text-ink-400">per month</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-ink-600 dark:text-slate-300 leading-relaxed">{room.details || 'Standard dormitory room.'}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <BedBars capacity={room.capacity} occupants={room.occupants} />
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">{room.slots_left} {room.slots_left === 1 ? 'bed' : 'beds'} free</span>
              </div>
              <button
                type="button"
                disabled={hasRoom || hasPending}
                onClick={() => onRequest(room)}
                className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
              >
                Request This Room
              </button>
            </div>
          </article>
        ))}
        {rooms.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 glass-panel rounded-2xl p-10 text-center text-ink-400">
            <strong className="block text-ink-900 dark:text-white">Every room is full right now</strong>
            Check back later or contact your university’s CHRONOBYTE dormitory administrator.
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentHomeView({ student, reservations, payments, maintenanceList, onCancel, onGoRooms, onReportMaintenance, onViewReceipt }) {
  const [issue, setIssue] = useState('');
  const curMonth = thisMonthISO();
  const paidThisMonth = payments.filter((p) => p.month_covered === curMonth).reduce((s, p) => s + Number(p.amount), 0);
  const balance = student.room_id ? Math.max(Number(student.monthly_rate) - paidThisMonth, 0) : 0;

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Avatar src={student.avatar} name={student.name} size="lg" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">My Room & Requests</h1>
            <p className="mt-0.5 text-sm text-ink-600 dark:text-slate-300">
              {student.name}{student.university ? ` · ${student.university}` : ''}
            </p>
          </div>
        </div>
        <button type="button" onClick={onGoRooms} className="px-4 py-2 rounded-xl text-xs font-semibold glass-panel hover:border-lagoon-500/40 transition">Browse Available Rooms</button>
      </header>

      <section className="glass-panel rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div><span className="text-xs text-ink-400">Assigned Room</span><div className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{student.room_number ? `Room ${student.room_number}` : 'Not assigned yet'}</div></div>
        <div><span className="text-xs text-ink-400">Monthly Rate</span><div className="mt-1 text-lg font-bold tabular-nums">{student.room_id ? peso(student.monthly_rate) : '—'}</div></div>
        <div><span className="text-xs text-ink-400">Balance ({curMonth})</span><div className="mt-1 text-lg font-bold tabular-nums text-lagoon-600 dark:text-lagoon-400">{student.room_id ? peso(balance) : '—'}</div></div>
        <div><span className="text-xs text-ink-400">Contact / Emergency</span><div className="mt-1 text-sm font-semibold">{student.contact}</div><div className="text-xs text-ink-400 truncate">{student.emergency_contact || '—'}</div></div>
      </section>

      {student.room_id && (
        <section className="gsap-scroll-reveal glass-panel rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-ink-900 dark:text-white">Maintenance Tickets</h2>
            <p className="text-xs text-ink-400">Report a concern in your room or floor and track repair status.</p>
          </div>
          <form
            className="flex flex-col sm:flex-row gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!issue.trim()) return;
              onReportMaintenance(issue);
              setIssue('');
            }}
          >
            <input value={issue} onChange={(e) => setIssue(e.target.value)} required placeholder="Describe what needs fixing..." className="flex-1 px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white text-sm font-semibold transition">Submit Ticket</button>
          </form>
          {maintenanceList.length > 0 && (
            <ul className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {maintenanceList.map((m) => (
                <li key={m.request_id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="font-medium text-ink-900 dark:text-white">{m.description}</span>
                    <span className="block text-xs text-ink-400">Reported {m.date_reported}</span>
                  </div>
                  <StatusPill status={m.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="grid lg:grid-cols-2 gap-5">
        <section className="gsap-scroll-reveal glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">Reservation History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2 pr-3">Room</th>
                  <th className="py-2 px-3">Sent</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {reservations.map((r) => (
                  <tr key={r.reservation_id}>
                    <td className="py-2.5 pr-3"><div className="font-semibold">Room {r.room_number}</div><div className="text-xs text-ink-400">{r.admin_remarks || (r.status === 'pending' ? 'Waiting for review' : '—')}</div></td>
                    <td className="py-2.5 px-3 text-xs tabular-nums">{r.request_date}</td>
                    <td className="py-2.5 px-3"><StatusPill status={r.status} /></td>
                    <td className="py-2.5 pl-3 text-right">
                      {r.status === 'pending' && (
                        <button type="button" onClick={() => onCancel(r)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 transition">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
                {reservations.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-xs text-ink-400">No requests yet. Browse available rooms to send your first one.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="gsap-scroll-reveal glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">My Payment History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                  <th className="py-2 pr-3">Month</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {payments.map((p) => (
                  <tr key={p.payment_id}>
                    <td className="py-2.5 pr-3"><div className="font-semibold tabular-nums">{p.month_covered}</div><div className="text-xs text-ink-400 tabular-nums">{p.payment_date}</div></td>
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums">{peso(p.amount)}</td>
                    <td className="py-2.5 px-3"><StatusPill status={p.status} /></td>
                    <td className="py-2.5 pl-3 text-right">
                      <button type="button" onClick={() => onViewReceipt(p)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">View</button>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-xs text-ink-400">No payments recorded for your account yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export function StudentProfileView({ student, onSave }) {
  const [form, setForm] = useState({
    name: student.name || '',
    contact: student.contact || '',
    address: student.address || '',
    emergency_contact: student.emergency_contact || '',
    avatar: student.avatar || '',
    currentPassword: '',
    newPassword: ''
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <div className="gsap-page max-w-2xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">My Profile</h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Update your profile picture, contact details, emergency contact, and password.</p>
      </header>

      <section className="glass-panel rounded-2xl p-6">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
            setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
          }}
        >
          <AvatarPicker
            value={form.avatar}
            name={form.name || student.name}
            onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
            label="Profile Picture"
          />

          <div>
            <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">University</label>
            <input value={student.university || 'Not specified'} disabled className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-ink-500 dark:text-slate-400 cursor-not-allowed" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Full name *</label>
            <input value={form.name} onChange={set('name')} required className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Contact number *</label>
              <input value={form.contact} onChange={set('contact')} required className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Emergency contact</label>
              <input value={form.emergency_contact} onChange={set('emergency_contact')} className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Home address</label>
            <input value={form.address} onChange={set('address')} className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
          </div>
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Current password</label>
              <PasswordInput value={form.currentPassword} onChange={set('currentPassword')} required={Boolean(form.newPassword)} placeholder="Only if changing password" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">New password</label>
              <PasswordInput value={form.newPassword} onChange={set('newPassword')} required={false} minLength={6} autoComplete="new-password" placeholder="Min. 6 characters" />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white text-sm font-semibold shadow-sm transition">
            Save Profile Changes
          </button>
        </form>
      </section>
    </div>
  );
}
