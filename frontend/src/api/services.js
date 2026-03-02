import api from './axios';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
    }
  },

  getUser: async () => {
    const response = await api.get('/user');
    return response.data;
  }
};

export const dashboardService = {
  getData: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  }
};

export const tugasService = {
  getAll: async () => {
    const response = await api.get('/tugas');
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/tugas', data);
    return response.data;
  },

  updateProgress: async (id, data) => {
    const response = await api.put(`/tugas/${id}/progress`, data);
    return response.data;
  },

  review: async (id, data) => {
    const response = await api.put(`/tugas/${id}/review`, data);
    return response.data;
  }
};

export const karyawanService = {
  create: async (data) => {
    const response = await api.post('/karyawan', data);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/karyawan');
    return response.data;
  }
};

export const profileService = {
  get: async () => {
    const response = await api.get('/profile');
    return response.data;
  },

  update: async (data) => {
    const response = await api.put('/profile', data);
    return response.data;
  },

  updatePassword: async (data) => {
    const response = await api.put('/profile/password', data);
    return response.data;
  }
};
