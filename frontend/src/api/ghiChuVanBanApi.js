import axiosClient from './axiosClient';

export const ghiChuVanBanApi = {
  layDanhSach: (params = {}) => axiosClient.get('/ghi-chu-van-ban', { params }),
  taoMoi: (data) => axiosClient.post('/ghi-chu-van-ban', data),
  capNhat: (id, data) => axiosClient.put(`/ghi-chu-van-ban/${id}`, data),
  doiTrangThaiGhim: (id) => axiosClient.patch(`/ghi-chu-van-ban/${id}/ghim`),
  xoa: (id) => axiosClient.delete(`/ghi-chu-van-ban/${id}`),
};
