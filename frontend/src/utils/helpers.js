export const STORAGE_KEY = 'chronobyte_state_v4';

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

export const getInitials = (name) => {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Resize and center-crop an uploaded image file to a compact square JPEG data URL
 * so student profile pictures stay lightweight in localStorage and SQLite.
 */
export const compressImageToDataUrl = (file, maxSize = 256, quality = 0.82) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
