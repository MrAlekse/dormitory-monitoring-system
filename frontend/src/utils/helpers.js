export const STORAGE_KEY = 'dormsys_pro_state_v3';

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const thisMonthISO = () => todayISO().slice(0, 7);

export const nowText = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const peso = (v) => `₱${Number(v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const roomFloor = (roomNumber) => {
  const s = String(roomNumber || '');
  return s.length >= 3 && /^\d/.test(s) ? `Floor ${s[0]}` : 'Other Rooms';
};

export const durationLabel = (entry, exit) => {
  if (!entry || !exit) return 'Active';
  const a = new Date(entry.replace(' ', 'T'));
  const b = new Date(exit.replace(' ', 'T'));
  if (isNaN(a) || isNaN(b) || b < a) return '—';
  const mins = Math.round((b - a) / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
};
