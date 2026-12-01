import { STORAGE_KEY } from '../utils/helpers';

export const createInitialData = () => ({
  admins: [
    { admin_id: 1, name: 'Dorm Office', username: 'admin', password: 'admin123' }
  ],
  residents: [],
  rooms: [
    { room_id: 1, room_number: '101', capacity: 2, monthly_rate: 1800, details: 'Ground floor, near the study hall. Shared bathroom.', status: 'available' },
    { room_id: 2, room_number: '102', capacity: 2, monthly_rate: 1800, details: 'Ground floor, window facing the garden.', status: 'available' },
    { room_id: 3, room_number: '103', capacity: 4, monthly_rate: 1200, details: 'Bunk beds, 4 lockers, ceiling fan.', status: 'available' },
    { room_id: 4, room_number: '201', capacity: 1, monthly_rate: 2500, details: 'Single room with private bathroom and air conditioning.', status: 'available' },
    { room_id: 5, room_number: '202', capacity: 4, monthly_rate: 1200, details: 'Bunk beds, 4 lockers, balcony access.', status: 'available' },
    { room_id: 6, room_number: '203', capacity: 2, monthly_rate: 2000, details: 'Second floor, air conditioning, two study desks.', status: 'available' }
  ],
  assignments: [],
  payments: [],
  visitors: [],
  maintenance: [],
  reservations: []
});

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
