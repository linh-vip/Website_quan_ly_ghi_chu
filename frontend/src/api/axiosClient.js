import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    Accept: 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 || error.response?.data?.code === 'ACCOUNT_LOCKED') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('nguoi_dung');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('nguoi_dung');

      if (window.location.pathname !== '/dang-nhap') {
        window.location.href = '/dang-nhap';
      }
    }
    return Promise.reject(error.response?.data || { message: 'Lỗi kết nối máy chủ.' });
  }
);

export default axiosClient;