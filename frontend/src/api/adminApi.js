import axiosClient from './axiosClient';

export const adminApi = {
  layThongKe: () => axiosClient.get('/admin/thong-ke'),
  layDanhSachTaiKhoan: (params) => axiosClient.get('/admin/tai-khoan', { params }),
  taoTaiKhoan: (data) => axiosClient.post('/admin/tai-khoan', data),
  capNhatTaiKhoan: (id, data) => axiosClient.put(`/admin/tai-khoan/${id}`, data),
  khoaTaiKhoan: (id, data) => axiosClient.patch(`/admin/tai-khoan/${id}/khoa`, data),
  moKhoaTaiKhoan: (id) => axiosClient.patch(`/admin/tai-khoan/${id}/mo-khoa`),
  doiMatKhauTaiKhoan: (id, data) => axiosClient.patch(`/admin/tai-khoan/${id}/doi-mat-khau`, data),
  layLichSuDangNhap: (params) => axiosClient.get('/admin/lich-su-dang-nhap', { params }),
};