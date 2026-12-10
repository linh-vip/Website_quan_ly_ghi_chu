import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UiProvider } from './contexts/UiContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import GlobalLoader from './components/common/GlobalLoader';
import ErrorBoundary from './components/common/ErrorBoundary';

// Cụm xác thực
const DangNhapPage = lazy(() => import('./pages/DangNhapPage'));
const DangKyPage = lazy(() => import('./pages/DangKyPage'));

// Cụm người dùng
const ThongKePage = lazy(() => import('./pages/nguoi-dung/ThongKePage'));
const GhiChuPage = lazy(() => import('./pages/nguoi-dung/GhiChuPage'));
const GhiChuVanBanPage = lazy(() => import('./pages/nguoi-dung/GhiChuVanBanPage'));
const DanhMucPage = lazy(() => import('./pages/nguoi-dung/DanhMucPage'));
const TroGiupPage = lazy(() => import('./pages/TroGiupPage'));

// Cụm quản trị
const QuanLyTaiKhoanPage = lazy(() => import('./pages/admin/QuanLyTaiKhoanPage'));
const QuanLyTroGiupPage = lazy(() => import('./pages/admin/QuanLyTroGiupPage'));

function TrangDieuHuongGoc() {
  const { isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/admin/tai-khoan" replace />;
  return <ThongKePage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <UiProvider>
          <AuthProvider>
            <Suspense fallback={<GlobalLoader />}>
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
                    <Route path="/ghi-chu-van-ban" element={<GhiChuVanBanPage />} />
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
            </Suspense>
          </AuthProvider>
        </UiProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
