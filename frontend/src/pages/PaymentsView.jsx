import React, { useState, useEffect, useMemo } from 'react';
import { todayISO, peso } from '../utils/helpers';
import Icon from '../components/Icon';
import { StatusPill } from '../components/UI';

export function PaymentsView({ month, setMonth, assignedResidents, payments, onRecord, onDelete, onViewReceipt, onExport }) {
  const [residentId, setResidentId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(todayISO());
  const [monthCovered, setMonthCovered] = useState(month);

  useEffect(() => { setMonthCovered(month); }, [month]);

  const balances = useMemo(() => {
    return assignedResidents.map((res) => {
      const paid = payments.filter((p) => p.resident_id === res.resident_id).reduce((s, p) => s + Number(p.amount), 0);
      const balance = Math.max(Number(res.monthly_rate) - paid, 0);
      const state = balance === 0 ? 'paid' : (paid > 0 ? 'partial' : 'unpaid');
      return { ...res, paid, balance, state };
    });
  }, [assignedResidents, payments]);

  const totals = useMemo(() => {
    const collected = balances.reduce((s, b) => s + b.paid, 0);
    const outstanding = balances.reduce((s, b) => s + b.balance, 0);
    const expected = collected + outstanding;
    return {
      collected,
      outstanding,
      unpaid: balances.filter((b) => b.state !== 'paid').length,
      ratePct: expected > 0 ? Math.round((collected / expected) * 100) : 0
    };
  }, [balances]);

  const handleSelectResident = (id) => {
    setResidentId(id);
    const found = balances.find((b) => String(b.resident_id) === String(id));
    if (found && found.balance > 0) setAmount(String(found.balance));
  };

  return (
    <div className="gsap-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Payments</h1>
          <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Track monthly rent collections, partial payments, and printable receipts.</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-1.5 rounded-xl glass-panel text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lagoon-500" aria-label="Select month" />
          <button type="button" onClick={() => onExport(balances)} disabled={!balances.length} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-panel hover:border-lagoon-500/40 disabled:opacity-40 transition">
            <Icon name="download" className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 glass-panel rounded-2xl p-5">
          <h2 className="text-base font-bold text-ink-900 dark:text-white mb-4">Record a Payment</h2>
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              onRecord(residentId, amount, paymentDate, monthCovered);
              setAmount('');
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Resident</label>
              <select value={residentId} onChange={(e) => handleSelectResident(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500">
                <option value="">Choose an assigned resident</option>
                {assignedResidents.map((r) => <option key={r.resident_id} value={r.resident_id}>{r.name} (Room {r.room_number})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Amount (₱)</label>
              <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="e.g. 1800" className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Payment date</label>
                <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Month covered</label>
                <input type="month" value={monthCovered} onChange={(e) => setMonthCovered(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={!assignedResidents.length} className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition">
              Save Payment
            </button>
          </form>
        </section>

        <div className="lg:col-span-8 space-y-5">
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-ink-900 dark:text-white">Balances for {month}</h2>
                <div className="mt-1.5 w-48 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-lagoon-500 rounded-full transition-all duration-500" style={{ width: `${totals.ratePct}%` }} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-5 text-xs">
                <div><span className="block text-ink-400">Collected</span><strong className="text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">{peso(totals.collected)}</strong></div>
                <div><span className="block text-ink-400">Outstanding</span><strong className="text-sm text-rose-600 dark:text-rose-400 tabular-nums">{peso(totals.outstanding)}</strong></div>
                <div><span className="block text-ink-400">Unpaid / Partial</span><strong className="text-sm text-ink-900 dark:text-white tabular-nums">{totals.unpaid}</strong></div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                    <th className="py-2 pr-3">Resident</th>
                    <th className="py-2 px-3">Room</th>
                    <th className="py-2 px-3 text-right">Rate</th>
                    <th className="py-2 px-3 text-right">Paid</th>
                    <th className="py-2 px-3 text-right">Balance</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                  {balances.map((b) => (
                    <tr key={b.resident_id}>
                      <td className="py-2.5 pr-3 font-semibold text-ink-900 dark:text-white">{b.name}</td>
                      <td className="py-2.5 px-3 tabular-nums">Room {b.room_number}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{peso(b.monthly_rate)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-emerald-700 dark:text-emerald-400">{peso(b.paid)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold">{peso(b.balance)}</td>
                      <td className="py-2.5 pl-3"><StatusPill status={b.state} /></td>
                    </tr>
                  ))}
                  {balances.length === 0 && (
                    <tr><td colSpan={6} className="py-8 text-center text-xs text-ink-400">Assign residents to rooms to view monthly balances.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-base font-bold text-ink-900 dark:text-white mb-3">Payment History ({month})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs uppercase text-ink-400">
                    <th className="py-2 pr-3">Resident</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                  {payments.map((p) => (
                    <tr key={p.payment_id}>
                      <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                      <td className="py-2.5 px-3 tabular-nums text-xs">{p.payment_date}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold">{peso(p.amount)}</td>
                      <td className="py-2.5 px-3"><StatusPill status={p.status} /></td>
                      <td className="py-2.5 pl-3 text-right whitespace-nowrap space-x-1.5">
                        <button type="button" onClick={() => onViewReceipt(p)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition">Receipt</button>
                        <button type="button" onClick={() => onDelete(p.payment_id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition">Delete</button>
                      </td>
                    </tr>
                  ))}
                  {payments.length === 0 && (
                    <tr><td colSpan={5} className="py-6 text-center text-xs text-ink-400">No payments recorded for {month}.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
