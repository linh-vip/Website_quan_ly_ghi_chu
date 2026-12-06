import axiosClient from './axiosClient';

export const thongKeApi = {
  layThongKeTongHop: (params = {}) => axiosClient.get('/thong-ke', { params }),
  layTongQuan: (params = {}) => axiosClient.get('/thong-ke', { params }),
};