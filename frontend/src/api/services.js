import api from './axios';

// Secure token storage utility
const tokenStorage = {
  set: (token) => {
    // Use sessionStorage instead of localStorage for better security
    sessionStorage.setItem('token', token);
  },
  get: () => sessionStorage.getItem('token'),
  remove: () => sessionStorage.removeItem('token')
};

// Input validation utility
const validateId = (id) => {
  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId <= 0) {
    throw new Error('Invalid ID parameter');
  }
  return numId;
};

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      tokenStorage.set(response.data.token);
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenStorage.remove();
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
    const validId = validateId(id);
    const response = await api.put(`/tugas/${validId}/progress`, data);
    return response.data;
  },

  review: async (id, data) => {
    const validId = validateId(id);
    const response = await api.put(`/tugas/${validId}/review`, data);
    return response.data;
  },

  // Workflow Professional
  acknowledge: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/acknowledge`, data);
    return response.data;
  },

  start: async (id) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/start`);
    return response.data;
  },

  submit: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/submit`, data);
    return response.data;
  },

  workflowReview: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/workflow-review`, data);
    return response.data;
  },

  archive: async (id) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/archive`);
    return response.data;
  },

  getWorkflowHistory: async (id) => {
    const validId = validateId(id);
    const response = await api.get(`/tugas/${validId}/workflow-history`);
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
  },

  getById: async (id) => {
    const validId = validateId(id);
    const response = await api.get(`/karyawan/${validId}`);
    return response.data;
  },

  update: async (id, data) => {
    const validId = validateId(id);
    const response = await api.put(`/karyawan/${validId}`, data);
    return response.data;
  },

  delete: async (id) => {
    const validId = validateId(id);
    const response = await api.delete(`/karyawan/${validId}`);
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
