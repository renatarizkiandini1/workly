import api from './axios';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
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
  }
};
