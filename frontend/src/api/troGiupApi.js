import axiosClient from './axiosClient';

export const troGiupApi = {
  kiemTraEmail: (email) => axiosClient.post('/tro-giup/kiem-tra', { email }),
  guiYeuCau: (formData) =>
    axiosClient.post('/tro-giup', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  layDanhSachAdmin: (params = {}) => axiosClient.get('/admin/tro-giup', { params }),
  giaiQuyet: (id, data) => axiosClient.put(`/admin/tro-giup/${id}/giai-quyet`, data),
};
