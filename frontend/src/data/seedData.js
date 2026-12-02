import { STORAGE_KEY } from '../utils/helpers';

// ============================================================================
// EDITABLE SYSTEM CONFIGURATION — CHRONOBYTE
// ============================================================================

// 1. Edit this list to add, rename, or remove university choices on Sign Up.
//    Each university can have only ONE administrator account.
export const UNIVERSITIES = [
  'Eastern Visayas State University (EVSU)',
  'Leyte Normal University (LNU)',
  'University of the Philippines Tacloban College',
  'Asian Development Foundation College (ADFC)',
  "St. Scholastica's College Tacloban",
  'Holy Infant College'
];

// 2. Edit these default rooms & monthly prices (in PHP) for newly initialized universities.
//    (Admins can also edit room prices anytime inside the app on the Rooms page.)
export const DEFAULT_ROOM_TEMPLATES = [
  { room_number: '101', capacity: 2, monthly_rate: 1800, details: 'Ground floor, near the study hall. Shared bathroom.' },
  { room_number: '102', capacity: 2, monthly_rate: 1800, details: 'Ground floor, window facing the garden.' },
  { room_number: '103', capacity: 4, monthly_rate: 1200, details: 'Bunk beds, 4 lockers, ceiling fan.' },
  { room_number: '201', capacity: 1, monthly_rate: 2500, details: 'Single room with private bathroom and air conditioning.' },
  { room_number: '202', capacity: 4, monthly_rate: 1200, details: 'Bunk beds, 4 lockers, balcony access.' },
  { room_number: '203', capacity: 2, monthly_rate: 2000, details: 'Second floor, air conditioning, two study desks.' }
];

// 3. Offline-friendly SVG preset avatars students can pick if they don't upload a photo.
const makeAvatarSvg = (bg, accent, hair, skin) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="60" fill="${bg}"/>
      <circle cx="60" cy="46" r="21" fill="${skin}"/>
      <path d="M39 44c0-14 9-23 21-23s21 9 21 23c-5-7-13-11-21-11s-16 4-21 11z" fill="${hair}"/>
      <circle cx="53" cy="47" r="2.2" fill="#1e293b"/>
      <circle cx="67" cy="47" r="2.2" fill="#1e293b"/>
      <path d="M54 55q6 5 12 0" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M24 114c4-22 18-34 36-34s32 12 36 34z" fill="${accent}"/>
    </svg>`
  )}`;

export const AVATAR_PRESETS = [
  { id: 'lagoon', label: 'Teal', src: makeAvatarSvg('#ccfbf1', '#0d9488', '#1e293b', '#f3c6a5') },
  { id: 'sky', label: 'Sky', src: makeAvatarSvg('#e0f2fe', '#0284c7', '#451a03', '#f5cba7') },
  { id: 'indigo', label: 'Indigo', src: makeAvatarSvg('#e0e7ff', '#4f46e5', '#0f172a', '#e0ac69') },
  { id: 'amber', label: 'Amber', src: makeAvatarSvg('#fef3c7', '#d97706', '#3f1d0b', '#f1c27d') },
  { id: 'rose', label: 'Rose', src: makeAvatarSvg('#ffe4e6', '#e11d48', '#1e1b4b', '#ffdbac') },
  { id: 'emerald', label: 'Emerald', src: makeAvatarSvg('#d1fae5', '#059669', '#27272a', '#c68642') }
];

export const buildStarterRoomsForUniversity = (university, startId = 1) =>
  DEFAULT_ROOM_TEMPLATES.map((tpl, idx) => ({
    room_id: startId + idx,
    university,
    ...tpl,
    status: 'available'
  }));

export const createInitialData = () => {
  let nextRoomId = 1;
  const rooms = [];
  UNIVERSITIES.forEach((uni) => {
    const seeded = buildStarterRoomsForUniversity(uni, nextRoomId);
    rooms.push(...seeded);
    nextRoomId += seeded.length;
  });

  return {
    admins: [
      {
        admin_id: 1,
        name: 'CHRONOBYTE Admin',
        username: 'admin',
        password: 'admin123',
        university: UNIVERSITIES[0]
      }
    ],
    residents: [],
    rooms,
    assignments: [],
    payments: [],
    visitors: [],
    maintenance: [],
    reservations: []
  };
};

export const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.rooms) && Array.isArray(parsed.admins)) {
        return parsed;
      }
    }
  } catch (e) {}
  return createInitialData();
};
