import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { useUi } from './UiContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showLoader, hideLoader, showAlert, invalidateThongKeCache } = useUi();
  const location = useLocation();
  const navigate = useNavigate();
  const dangDieuHuongLoiPhienRef = useRef(false);

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nguoi_dung') || sessionStorage.getItem('nguoi_dung');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (location.pathname !== '/dang-nhap') {
      dangDieuHuongLoiPhienRef.current = false;
    }
  }, [location.pathname]);

  useEffect(() => {
    const xuLyHetPhien = (event) => {
      if (dangDieuHuongLoiPhienRef.current) return;
      if (['/dang-nhap', '/dang-ky', '/tro-giup'].includes(location.pathname)) {
        return;
      }

      dangDieuHuongLoiPhienRef.current = true;
      const detail = event.detail || {};

      localStorage.removeItem('access_token');
      localStorage.removeItem('nguoi_dung');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('nguoi_dung');
      invalidateThongKeCache();
      setUser(null);

      showAlert(
        detail.status === 403 ? 'error' : 'warning',
        detail.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
      );

      const duongDanHienTai = `${location.pathname}${location.search}`;
      navigate(`/dang-nhap?redirect=${encodeURIComponent(duongDanHienTai)}`, { replace: true });
    };

    window.addEventListener('auth:unauthorized', xuLyHetPhien);
    return () => window.removeEventListener('auth:unauthorized', xuLyHetPhien);
  }, [location.pathname, location.search, navigate, showAlert, invalidateThongKeCache]);

  const luuPhienDangNhap = (nguoiDung, token, ghiNho = false) => {
    // Xóa dữ liệu phiên cũ ở cả 2 nơi để tránh xung đột
    localStorage.removeItem('access_token');
    localStorage.removeItem('nguoi_dung');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('nguoi_dung');

    const storage = ghiNho ? localStorage : sessionStorage;
    storage.setItem('access_token', token);
    storage.setItem('nguoi_dung', JSON.stringify(nguoiDung));
    invalidateThongKeCache();
    dangDieuHuongLoiPhienRef.current = false;
    setUser(nguoiDung);
  };

  const capNhatUserLocal = (nguoiDung) => {
    const storage = localStorage.getItem('nguoi_dung') ? localStorage : sessionStorage;
    storage.setItem('nguoi_dung', JSON.stringify(nguoiDung));
    setUser(nguoiDung);
  };

  const dangXuat = async () => {
    showLoader();
    try {
      await authApi.dangXuat();
    } catch {
      // Bỏ qua nếu token đã hết hạn
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('nguoi_dung');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('nguoi_dung');
      invalidateThongKeCache();
      setUser(null);
      hideLoader();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.vai_tro === 'quan_tri_vien',
        luuPhienDangNhap,
        capNhatUserLocal,
        dangXuat,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
