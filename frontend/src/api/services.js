import api from './axios';

// Secure token storage utility
const tokenStorage = {
  set: (token, remember = false) => {
    if (remember) {
      localStorage.setItem('token', token);
    } else {
      sessionStorage.setItem('token', token);
    }
  },
  get: () => {
    return sessionStorage.getItem('token') || localStorage.getItem('token');
  },
  remove: () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
  }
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
  login: async (email, password, remember = false) => {
    try {
      const response = await api.post('/login', { email, password, remember });
      console.log('Login response:', response.data);
      
      if (response.data.token && response.data.user) {
        // Store token
        if (remember) {
          localStorage.setItem('token', response.data.token);
          sessionStorage.removeItem('token');
        } else {
          sessionStorage.setItem('token', response.data.token);
          localStorage.removeItem('token');
        }
        
        // Store complete user data including profile fields
        const userData = {
          user_id: response.data.user.user_id,
          nama: response.data.user.nama,
          email: response.data.user.email,
          role: response.data.user.role,
          jabatan: response.data.user.jabatan || "",
          departemen: response.data.user.departemen || "",
          alamat: response.data.user.alamat || "",
          telepon: response.data.user.telepon || ""
        };
        
        const userDataString = JSON.stringify(userData);
        if (remember) {
          localStorage.setItem('user', userDataString);
          sessionStorage.removeItem('user');
        } else {
          sessionStorage.setItem('user', userDataString);
          localStorage.removeItem('user');
        }
        
        console.log('Token stored successfully:', response.data.token.substring(0, 20) + '...');
        console.log('User data stored:', userData);
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all stored data
      tokenStorage.remove();
      sessionStorage.removeItem('user');
      localStorage.removeItem('user');
      console.log('All tokens and user data cleared');
    }
  },

  getUser: async () => {
    const response = await api.get('/user');
    return response.data;
  },

  getCurrentUser: () => {
    const userData = sessionStorage.getItem('user') || localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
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
    if (data instanceof FormData) {
        data.append('_method', 'POST');
    }
    const response = await api.post(`/tugas/${validId}/progress`, data);
    return response.data;
  },

  // ── Review oleh mentor ──
  review: async (id, data) => {
    const validId = validateId(id);
    // Backend TugasController@review menggunakan POST (bukan PUT)
    const response = await api.post(`/tugas/${validId}/review`, data);
    return response.data;
  },

  // ── Workflow: Karyawan ──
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

  // startRevision — transisi Revision Required → Revision In Progress
  startRevision: async (id) => {
    const validId = validateId(id);
    // Coba endpoint khusus dulu, fallback ke /start jika tidak ada
    try {
      const response = await api.post(`/tugas/${validId}/start-revision`);
      return response.data;
    } catch (err) {
      if (err.response?.status === 404) {
        // Fallback: pakai endpoint start biasa
        const response = await api.post(`/tugas/${validId}/start`);
        return response.data;
      }
      throw err;
    }
  },

  // submit — Karyawan kirim tugas pertama kali (In Progress → Submitted)
  // Body: catatan_karyawan, project_file (ZIP/RAR), elapsed_time
  submit: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/submit`, data);
    return response.data;
  },

  // ── Klarifikasi ──
  requestClarification: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/request-clarification`, data);
    return response.data;
  },

  answerClarification: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/answer-clarification`, data);
    return response.data;
  },

  // ── Misc ──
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

export const revisionService = {
  // Mentor mengirim catatan revisi
  sendRevision: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/revision`, data);
    return response.data;
  },

  // Mentor melihat status revisi
  getRevisionStatus: async (id) => {
    const validId = validateId(id);
    const response = await api.get(`/tugas/${validId}/revision-status`);
    return response.data;
  },

  // Karyawan melihat revisi
  getRevisions: async (id) => {
    const validId = validateId(id);
    const response = await api.get(`/tugas/${validId}/revisions`);
    return response.data;
  },

  // submitRevision — Karyawan kirim revisi (Revision In Progress → Revision Submitted)
  // Body: catatan_karyawan, project_file (ZIP/RAR), elapsed_time
  submitRevision: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/submit-revision`, data);
    return response.data;
  },

  // Mentor approve revisi
  approveRevision: async (id, data) => {
    const validId = validateId(id);
    const response = await api.post(`/tugas/${validId}/approve-revision`, data);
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
    console.log('🔑 updatePassword data yang dikirim:', JSON.stringify(data));
    const response = await api.put('/profile/password', {
      old_password: data.old_password,
      new_password: data.new_password,
      new_password_confirmation: data.new_password_confirmation,
    });
    return response.data;
  }
};

export const laporanService = {
  download: async (karyawanId = null) => {
    const url = karyawanId
      ? `/laporan/download?karyawan_id=${karyawanId}`
      : '/laporan/download';
    const response = await api.get(url, { responseType: 'blob' });
    return response;
  }
};