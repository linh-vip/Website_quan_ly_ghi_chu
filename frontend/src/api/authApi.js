import axiosClient from './axiosClient';

export const authApi = {
  dangKy: (data) => axiosClient.post('/auth/dang-ky', data),
  dangNhap: (data) => axiosClient.post('/auth/dang-nhap', data),
  layThongTinMe: () => axiosClient.get('/auth/me'),
  capNhatHoSo: (data) => axiosClient.put('/auth/ho-so', data),
  doiMatKhau: (data) => axiosClient.put('/auth/doi-mat-khau', data),
  quenMatKhau: (data) => axiosClient.post('/auth/quen-mat-khau', data),
  datLaiMatKhau: (data) => axiosClient.post('/auth/dat-lai-mat-khau', data),
  dangXuat: () => axiosClient.post('/auth/dang-xuat'),
};