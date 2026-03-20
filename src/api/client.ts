import axios from 'axios';

const API_BASE_URL = 'https://mageebackend.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('magee_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ───────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  verifyOtp: (otp: string, pendingToken: string) =>
    api.post('/auth/verify-otp', { otp, pendingToken }),

  resendOtp: (pendingToken: string) =>
    api.post('/auth/resend-otp', { pendingToken }),

  getMe: () =>
    api.get('/auth/me'),
};

// ─── Services ───────────────────────────────────────
export const servicesApi = {
  getAll: () => api.get('/services'),
};

// ─── Bookings ───────────────────────────────────────
export const bookingsApi = {
  create: (data: {
    service_id: string;
    service_type: 'home' | 'shop';
    booking_date: string;
    booking_time: string;
    address?: string;
    notes?: string;
    image_url?: string;
    transport_fee?: number;
    payment_reference?: string;
  }) => api.post('/bookings', data),

  getMy: () => api.get('/bookings/my'),
};

// ─── Upload ─────────────────────────────────────────
export const uploadApi = {
  image: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

// ─── Salon Info ─────────────────────────────────────
export const salonApi = {
  getPublicSettings: () => api.get('/admin/settings/public'),
};

export default api;
