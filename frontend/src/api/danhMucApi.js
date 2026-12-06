import axiosClient from './axiosClient';

export const danhMucApi = {
  layDanhSach: (params = {}) => axiosClient.get('/danh-muc', { params }),
  taoMoi: (payload) => axiosClient.post('/danh-muc', payload),
  capNhat: (id, payload) => axiosClient.put(`/danh-muc/${id}`, payload),
  xoa: (id) => axiosClient.delete(`/danh-muc/${id}`),
  khoiPhuc: (id) => axiosClient.patch(`/danh-muc/${id}/khoi-phuc`),
  xoaVinhVien: (id) => axiosClient.delete(`/danh-muc/${id}/xoa-vinh-vien`),
};