<?php

namespace App\Services;

use App\Models\LichSuDangNhap;
use App\Models\NguoiDung;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminTaiKhoanService
{
    public function thongKeHeThong(): array
    {
        return [
            'tong_tai_khoan' => NguoiDung::count(),
            'dang_hoat_dong' => NguoiDung::where('trang_thai', 1)->count(),
            'bi_khoa' => NguoiDung::where('trang_thai', 0)->count(),
            'quan_tri_vien' => NguoiDung::where('vai_tro', 'quan_tri_vien')->count(),
            'dang_nhap_hom_nay' => LichSuDangNhap::whereDate('thoi_gian_dang_nhap', today())
                ->where('trang_thai_dang_nhap', 'thanh_cong')->count(),
            'dang_nhap_that_bai_hom_nay' => LichSuDangNhap::whereDate('thoi_gian_dang_nhap', today())
                ->where('trang_thai_dang_nhap', 'that_bai')->count(),
        ];
    }

    public function danhSachTaiKhoan(array $filters)
    {
        return NguoiDung::query()
            ->when(!empty($filters['tu_khoa']), function ($q) use ($filters) {
                $kw = '%' . $filters['tu_khoa'] . '%';
                $q->where(fn($sub) => $sub->where('ho_ten', 'like', $kw)->orWhere('email', 'like', $kw));
            })
            ->when(isset($filters['trang_thai']) && $filters['trang_thai'] !== '', function ($q) use ($filters) {
                $q->where('trang_thai', (int) $filters['trang_thai']);
            })
            ->when(!empty($filters['vai_tro']), function ($q) use ($filters) {
                $q->where('vai_tro', $filters['vai_tro']);
            })
            ->orderByDesc('ngay_tao')
            ->paginate($filters['per_page'] ?? 10);
    }

    public function taoTaiKhoan(array $data): NguoiDung
    {
        return NguoiDung::create([
            'ho_ten' => $data['ho_ten'],
            'email' => $data['email'],
            'mat_khau' => Hash::make($data['mat_khau']),
            'vai_tro' => $data['vai_tro'],
            'trang_thai' => 1,
        ]);
    }

    public function capNhatTaiKhoan(int $id, array $data): NguoiDung
    {
        $taiKhoan = NguoiDung::findOrFail($id);
        $updateData = [
            'ho_ten' => $data['ho_ten'],
            'email' => $data['email'],
            'vai_tro' => $data['vai_tro'],
        ];

        if (!empty($data['mat_khau'])) {
            $updateData['mat_khau'] = Hash::make($data['mat_khau']);
        }

        $taiKhoan->update($updateData);
        return $taiKhoan->fresh();
    }

    public function khoaTaiKhoan(int $id, int $adminId, string $lyDoKhoa): NguoiDung
    {
        if ($id === $adminId) {
            throw ValidationException::withMessages([
                'id' => ['Không thể tự khóa tài khoản quản trị đang đăng nhập.'],
            ]);
        }

        $taiKhoan = NguoiDung::findOrFail($id);
        $taiKhoan->update([
            'trang_thai' => 0,
            'ly_do_khoa' => $lyDoKhoa,
        ]);

        // Thu hồi toàn bộ token đang hoạt động của tài khoản bị khóa
        $taiKhoan->tokens()->delete();

        return $taiKhoan->fresh();
    }

    public function moKhoaTaiKhoan(int $id): NguoiDung
    {
        $taiKhoan = NguoiDung::findOrFail($id);
        $taiKhoan->update([
            'trang_thai' => 1,
            'ly_do_khoa' => null,
        ]);

        return $taiKhoan->fresh();
    }

    public function datLaiMatKhauChoUser(int $id, string $matKhauMoi): void
    {
        $taiKhoan = NguoiDung::findOrFail($id);
        $taiKhoan->update([
            'mat_khau' => Hash::make($matKhauMoi),
        ]);

        // Đăng xuất các phiên cũ để người dùng đăng nhập lại bằng mật khẩu mới
        $taiKhoan->tokens()->delete();
    }

    public function danhSachLichSuDangNhap(array $filters)
    {
        return LichSuDangNhap::with('nguoiDung:id,ho_ten,email,vai_tro')
            ->when(!empty($filters['nguoi_dung_id']), fn($q) => $q->where('nguoi_dung_id', $filters['nguoi_dung_id']))
            ->when(!empty($filters['tu_khoa']), function ($q) use ($filters) {
                $kw = '%' . $filters['tu_khoa'] . '%';
                $q->where(fn($sub) => $sub->where('email_dang_nhap', 'like', $kw)->orWhere('dia_chi_ip', 'like', $kw));
            })
            ->when(!empty($filters['trang_thai_dang_nhap']), fn($q) => $q->where('trang_thai_dang_nhap', $filters['trang_thai_dang_nhap']))
            ->orderByDesc('thoi_gian_dang_nhap')
            ->paginate($filters['per_page'] ?? 15);
    }
}