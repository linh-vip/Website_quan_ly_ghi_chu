import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UiProvider } from './contexts/UiContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import DangNhapPage from './pages/DangNhapPage';
import DangKyPage from './pages/DangKyPage';
import TroGiupPage from './pages/TroGiupPage';
import QuanLyTaiKhoanPage from './pages/admin/QuanLyTaiKhoanPage';
import QuanLyTroGiupPage from './pages/admin/QuanLyTroGiupPage';
import ThongKePage from './pages/nguoi-dung/ThongKePage';
import GhiChuPage from './pages/nguoi-dung/GhiChuPage';
import DanhMucPage from './pages/nguoi-dung/DanhMucPage';

function TrangDieuHuongGoc() {
  const { isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/admin/tai-khoan" replace />;
  return <ThongKePage />;
}

function TrangDangPhatTrien({ tieuDe, moTa }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:p-8">
      <h2 className="text-base font-bold text-slate-900 sm:text-lg">{tieuDe}</h2>
      <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">{moTa}</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <UiProvider>
        <AuthProvider>
          <Routes>
            {/* Các trang công khai */}
            <Route path="/dang-nhap" element={<DangNhapPage />} />
            <Route path="/dang-ky" element={<DangKyPage />} />
            <Route path="/tro-giup" element={<TroGiupPage />} />
            <Route path="/quen-mat-khau" element={<Navigate to="/dang-nhap" replace />} />

            {/* Các trang yêu cầu đã đăng nhập */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<TrangDieuHuongGoc />} />
                <Route path="/ghi-chu" element={<GhiChuPage />} />
                <Route path="/danh-muc" element={<DanhMucPage />} />

                {/* Khu vực dành riêng cho Quản trị viên (Admin) */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/tai-khoan" element={<QuanLyTaiKhoanPage />} />
                  <Route path="/admin/tro-giup" element={<QuanLyTroGiupPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </UiProvider>
    </BrowserRouter>
  );
}