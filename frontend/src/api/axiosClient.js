import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    Accept: 'application/json',
  },
});

const PUBLIC_AUTH_ROUTES = [
  '/auth/dang-nhap',
  '/auth/dang-ky',
  '/auth/quen-mat-khau',
  '/auth/dat-lai-mat-khau',
];

function xoaPhienLocal() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('nguoi_dung');
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('nguoi_dung');
}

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
    const status = error.response?.status;
    const data = error.response?.data;
    const requestUrl = error.config?.url || '';
    const laPublicAuth = PUBLIC_AUTH_ROUTES.some((route) => requestUrl.includes(route));

    if (!laPublicAuth && (status === 401 || status === 403 || data?.code === 'ACCOUNT_LOCKED')) {
      xoaPhienLocal();

      const thongBao =
        data?.message ||
        (status === 403
          ? 'Tài khoản bị khóa hoặc bạn không có quyền truy cập.'
          : 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');

      window.dispatchEvent(
        new CustomEvent('auth:unauthorized', {
          detail: {
            status: status || 401,
            code: data?.code || null,
            message: thongBao,
          },
        })
      );
    }

    return Promise.reject(data || { message: 'Lỗi kết nối máy chủ.' });
  }
);

export default axiosClient;
