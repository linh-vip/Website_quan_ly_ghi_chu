import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nguoi_dung') || sessionStorage.getItem('nguoi_dung');
    return saved ? JSON.parse(saved) : null;
  });

  const luuPhienDangNhap = (nguoiDung, token, ghiNho = false) => {
    // Xóa dữ liệu phiên cũ ở cả 2 nơi để tránh xung đột
    localStorage.removeItem('access_token');
    localStorage.removeItem('nguoi_dung');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('nguoi_dung');

    const storage = ghiNho ? localStorage : sessionStorage;
    storage.setItem('access_token', token);
    storage.setItem('nguoi_dung', JSON.stringify(nguoiDung));
    setUser(nguoiDung);
  };

  const capNhatUserLocal = (nguoiDung) => {
    const storage = localStorage.getItem('nguoi_dung') ? localStorage : sessionStorage;
    storage.setItem('nguoi_dung', JSON.stringify(nguoiDung));
    setUser(nguoiDung);
  };

  const dangXuat = async () => {
    try {
      await authApi.dangXuat();
    } catch (_) {
      // Bỏ qua nếu token đã hết hạn
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('nguoi_dung');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('nguoi_dung');
      setUser(null);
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