import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { peso, getInitials, compressImageToDataUrl } from '../utils/helpers';
import { AVATAR_PRESETS } from '../data/seedData';
import Icon from './Icon';

export const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const sizes = {
    xs: 'w-7 h-7 text-[10px]',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-20 h-20 text-xl'
  };
  const dim = sizes[size] || sizes.md;
  if (src) {
    return (
      <img
        src={src}
        alt={name ? `${name} profile` : 'Profile picture'}
        className={`${dim} rounded-full object-cover border-2 border-white/80 dark:border-slate-700 shadow-sm shrink-0 ${className}`}
      />
    );
  }
  return (
    <span
      aria-label={name || 'User avatar'}
      className={`${dim} rounded-full bg-lagoon-500/15 text-lagoon-700 dark:text-lagoon-300 border border-lagoon-500/25 font-bold grid place-items-center shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </span>
  );
};

export const AvatarPicker = ({ value, name, onChange, label = 'Profile picture (optional)' }) => {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err.message || 'Could not process image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-700 dark:text-slate-300">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
          >
            Remove
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3.5">
        <Avatar src={value} name={name} size="lg" />
        <div className="flex-1 min-w-[180px] space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white cursor-pointer shadow-sm transition">
              <Icon name="upload" className="w-3.5 h-3.5" />
              {busy ? 'Processing...' : 'Upload Photo'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={busy} />
            </label>
            <span className="text-[11px] text-ink-400">or pick an avatar below</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {AVATAR_PRESETS.map((preset) => {
              const selected = value === preset.src;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange(preset.src)}
                  title={`Use ${preset.label} avatar`}
                  className={`rounded-full p-0.5 transition ${
                    selected
                      ? 'ring-2 ring-lagoon-500 scale-105'
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <img src={preset.src} alt={preset.label} className="w-7 h-7 rounded-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
};

export const AnimatedNumber = ({ value, format = (v) => Math.round(v).toLocaleString() }) => {
  const spanRef = useRef(null);
  const objRef = useRef({ val: 0 });
  useEffect(() => {
    if (!spanRef.current) return;
    const target = Number(value) || 0;
    if (gsap) {
      gsap.to(objRef.current, {
        val: target,
        duration: 0.85,
        ease: 'power3.out',
        onUpdate: () => {
          if (spanRef.current) spanRef.current.textContent = format(objRef.current.val);
        }
      });
    } else {
      spanRef.current.textContent = format(target);
    }
  }, [value]);
  return <span ref={spanRef} className="tabular-nums">{format(value)}</span>;
};

export const StatusPill = ({ status, label }) => {
  const s = String(status || '').toLowerCase();
  const map = {
    available: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    inside: 'bg-lagoon-500/15 text-lagoon-600 dark:text-lagoon-200 border-lagoon-500/25',
    occupied: 'bg-lagoon-500/15 text-lagoon-600 dark:text-lagoon-200 border-lagoon-500/25',
    'in progress': 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25',
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    maintenance: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
    unpaid: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
    rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
    cancelled: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/25',
    left: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/25'
  };
  const cls = map[s] || 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/25';
  const text = label || (s.charAt(0).toUpperCase() + s.slice(1));
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {text}
    </span>
  );
};

export const BedBars = ({ capacity, occupants, maintenance }) => (
  <div className="flex items-center gap-1.5" aria-label={`${occupants} of ${capacity} beds taken`}>
    {Array.from({ length: Math.min(capacity, 12) }).map((_, i) => (
      <span
        key={i}
        className={`h-2 flex-1 min-w-[14px] max-w-[26px] rounded-full transition-all duration-300 ${
          maintenance
            ? 'bg-rose-400/40 dark:bg-rose-400/30'
            : i < occupants
            ? 'bg-lagoon-500 dark:bg-lagoon-400 shadow-sm'
            : 'bg-slate-300/70 dark:bg-slate-700'
        }`}
      />
    ))}
  </div>
);

export const ConfirmModal = ({ modal, onClose }) => {
  const boxRef = useRef(null);
  useEffect(() => {
    if (modal && boxRef.current && gsap) {
      gsap.fromTo(boxRef.current, { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: 'back.out(1.6)' });
    }
  }, [modal]);
  if (!modal) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print" onClick={onClose}>
      <div ref={boxRef} className="glass-strong rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-ink-900 dark:text-white">{modal.title}</h3>
        <p className="mt-2 text-sm text-ink-600 dark:text-slate-300 leading-relaxed">{modal.message}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-300/70 dark:border-slate-700 text-ink-800 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => { modal.onConfirm(); onClose(); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-sm transition ${
              modal.danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-lagoon-500 hover:bg-lagoon-600'
            }`}
          >
            {modal.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const RoomDetailModal = ({ room, onClose, onEdit, onGoAssign }) => {
  const boxRef = useRef(null);
  useEffect(() => {
    if (room && boxRef.current && gsap) {
      gsap.fromTo(boxRef.current, { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' });
    }
  }, [room]);
  if (!room) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print" onClick={onClose}>
      <div ref={boxRef} className="glass-strong rounded-2xl max-w-lg w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-lagoon-600 dark:text-lagoon-400">{room.floor}</div>
            <h3 className="text-xl font-extrabold text-ink-900 dark:text-white">Room {room.room_number}</h3>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={room.status} />
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-ink-400 hover:text-ink-900 dark:hover:text-white" aria-label="Close modal">
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 text-sm">
          <div><span className="block text-xs text-ink-400">Monthly Rate</span><strong className="tabular-nums text-ink-900 dark:text-white">{peso(room.monthly_rate)}</strong></div>
          <div><span className="block text-xs text-ink-400">Occupancy</span><strong className="tabular-nums text-ink-900 dark:text-white">{room.occupants} / {room.capacity} beds</strong></div>
        </div>

        <div className="mt-4">
          <BedBars capacity={room.capacity} occupants={room.occupants} maintenance={room.status === 'maintenance'} />
        </div>

        <p className="mt-4 text-sm text-ink-600 dark:text-slate-300">{room.details || 'No additional room details recorded.'}</p>

        <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-700/80">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-400 mb-2">Current Occupants</div>
          {room.occupantNames.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {room.occupantNames.map((n, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-lagoon-500/10 text-lagoon-700 dark:text-lagoon-300">{n}</span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-400">No residents currently assigned to this room.</p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {room.isAvailable && (
            <button type="button" onClick={() => { onClose(); onGoAssign(); }} className="px-4 py-2 rounded-xl text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white transition">
              Assign Resident
            </button>
          )}
          <button type="button" onClick={() => { onClose(); onEdit(room.room_id); }} className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            Edit Room
          </button>
        </div>
      </div>
    </div>
  );
};

export const ReceiptModal = ({ receipt, onClose }) => {
  const boxRef = useRef(null);
  useEffect(() => {
    if (receipt && boxRef.current && gsap) {
      gsap.fromTo(boxRef.current, { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' });
    }
  }, [receipt]);
  if (!receipt) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm" onClick={onClose}>
      <div ref={boxRef} className="glass-strong rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-4 border-b border-dashed border-slate-300 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-lagoon-500 text-white grid place-items-center">
              <Icon name="receipt" className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-ink-900 dark:text-white">CHRONOBYTE Receipt</h3>
              <div className="text-xs text-ink-400 tabular-nums">Receipt #{String(receipt.payment_id).padStart(5, '0')}</div>
            </div>
          </div>
          <StatusPill status={receipt.status} />
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-ink-400">Resident</dt><dd className="font-semibold text-ink-900 dark:text-white">{receipt.name}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-400">Room</dt><dd className="font-medium tabular-nums">{receipt.room_number ? `Room ${receipt.room_number}` : '—'}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-400">Month Covered</dt><dd className="font-medium tabular-nums">{receipt.month_covered}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-400">Payment Date</dt><dd className="font-medium tabular-nums">{receipt.payment_date}</dd></div>
          <div className="pt-3 mt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex justify-between items-baseline">
            <dt className="text-xs font-bold uppercase tracking-wider text-ink-400">Amount Paid</dt>
            <dd className="text-xl font-extrabold text-lagoon-600 dark:text-lagoon-400 tabular-nums">{peso(receipt.amount)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex items-center justify-end gap-2 no-print">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition">Close</button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white transition">
            <Icon name="printer" className="w-3.5 h-3.5" /> Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastBanner = ({ toast, onDismiss }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (toast && ref.current && gsap) {
      gsap.fromTo(ref.current, { opacity: 0, y: -18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power3.out' });
    }
  }, [toast]);
  if (!toast) return null;
  const isErr = toast.type === 'error';
  return (
    <div ref={ref} role="status" className={`fixed top-4 right-4 z-50 max-w-md flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-xl no-print ${
      isErr
        ? 'bg-rose-50/95 dark:bg-rose-950/90 border-rose-300/60 dark:border-rose-700/60 text-rose-800 dark:text-rose-200'
        : 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-300/60 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-200'
    }`}>
      <span className={`w-2 h-2 rounded-full shrink-0 ${isErr ? 'bg-rose-500' : 'bg-emerald-500'}`} />
      <span className="text-sm font-medium">{toast.message}</span>
      <button type="button" onClick={onDismiss} className="ml-1 opacity-60 hover:opacity-100 p-1" aria-label="Dismiss notification">
        <Icon name="x" className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
