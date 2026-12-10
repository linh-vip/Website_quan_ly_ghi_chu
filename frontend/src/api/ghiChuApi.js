import axiosClient from './axiosClient';

export const ghiChuApi = {
  layDanhSach: (params = {}) => axiosClient.get('/ghi-chu', { params }),
  layDanhMucTuyChon: () => axiosClient.get('/ghi-chu/danh-muc'),
  taoMoi: (formData) =>
    axiosClient.post('/ghi-chu', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  capNhat: (id, formData) => {
    formData.append('_method', 'PUT');
    return axiosClient.post(`/ghi-chu/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  xoa: (id) => axiosClient.delete(`/ghi-chu/${id}`),
  khoiPhuc: (id) => axiosClient.patch(`/ghi-chu/${id}/khoi-phuc`),
  xoaVinhVien: (id) => axiosClient.delete(`/ghi-chu/${id}/xoa-vinh-vien`),
};
