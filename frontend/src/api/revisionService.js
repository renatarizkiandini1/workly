import api from './axios';

// Input validation utility
const validateId = (id) => {
  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId <= 0) {
    throw new Error('Invalid ID parameter');
  }
  return numId;
};

export const revisionService = {
  // Mentor mengirim revisi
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

  // Karyawan submit revisi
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
