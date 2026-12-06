<?php

namespace App\Services;

use App\Mail\MaKhoiPhucMatKhauMail;
use App\Models\LichSuDangNhap;
use App\Models\MaKhoiPhucMatKhau;
use App\Models\NguoiDung;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthService
{
    private const GIOI_HAN_GUI_OTP_MOI_NGAY = 3;

    public function dangKy(array $data): array
    {
        $nguoiDung = NguoiDung::create([
            'ho_ten' => $data['ho_ten'],
            'email' => $data['email'],
            'mat_khau' => Hash::make($data['mat_khau']),
            'vai_tro' => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        $token = $nguoiDung->createToken('auth_token')->plainTextToken;

        return [
            'nguoi_dung' => $nguoiDung,
            'token' => $token,
        ];
    }

    public function dangNhap(array $data, Request $request): array
    {
        $email = $data['email'];
        $ghiNho = (bool) ($data['ghi_nho'] ?? false);
        $nguoiDung = NguoiDung::where('email', $email)->first();

        // 1. Không tìm thấy email
        if (!$nguoiDung) {
            $this->ghiLichSuDangNhap(null, $email, $request, 'that_bai', 'Email không tồn tại trong hệ thống');
            throw ValidationException::withMessages([
                'email' => ['Thông tin đăng nhập không chính xác.'],
            ]);
        }

        // 2. Tài khoản đang bị Admin khóa
        if ($nguoiDung->trang_thai !== 1) {
            $lyDo = 'Tài khoản bị khóa: ' . ($nguoiDung->ly_do_khoa ?? 'Liên hệ quản trị viên');
            $this->ghiLichSuDangNhap($nguoiDung->id, $email, $request, 'that_bai', $lyDo);
            throw ValidationException::withMessages([
                'email' => [$lyDo],
            ]);
        }

        // 3. Sai mật khẩu
        if (!Hash::check($data['mat_khau'], $nguoiDung->mat_khau)) {
            $this->ghiLichSuDangNhap($nguoiDung->id, $email, $request, 'that_bai', 'Sai mật khẩu');
            throw ValidationException::withMessages([
                'email' => ['Thông tin đăng nhập không chính xác.'],
            ]);
        }

        // 4. Đăng nhập thành công -> Cấp Token theo thời hạn Ghi nhớ
        $this->ghiLichSuDangNhap($nguoiDung->id, $email, $request, 'thanh_cong', null);

        $thoiHanToken = $ghiNho ? now()->addDays(30) : now()->addHours(2);
        $token = $nguoiDung->createToken('auth_token', ['*'], $thoiHanToken)->plainTextToken;

        return [
            'nguoi_dung' => $nguoiDung,
            'token' => $token,
            'ghi_nho' => $ghiNho,
        ];
    }

    public function ghiLichSuDangNhap(
        ?int $nguoiDungId,
        string $email,
        Request $request,
        string $trangThai,
        ?string $lyDoThatBai
    ): void {
        LichSuDangNhap::create([
            'nguoi_dung_id' => $nguoiDungId,
            'email_dang_nhap' => $email,
            'dia_chi_ip' => $request->ip(),
            'trinh_duyet_thiet_bi' => Str::limit($request->userAgent() ?? 'Unknown', 250),
            'trang_thai_dang_nhap' => $trangThai,
            'ly_do_that_bai' => $lyDoThatBai,
            'thoi_gian_dang_nhap' => now(),
        ]);
    }

    public function doiMatKhau(NguoiDung $nguoiDung, string $matKhauCu, string $matKhauMoi): void
    {
        if (!Hash::check($matKhauCu, $nguoiDung->mat_khau)) {
            throw ValidationException::withMessages([
                'mat_khau_cu' => ['Mật khẩu hiện tại không đúng.'],
            ]);
        }

        $nguoiDung->update([
            'mat_khau' => Hash::make($matKhauMoi),
        ]);
    }

    public function taoMaKhoiPhucMatKhau(string $email): string
    {
        $nguoiDung = NguoiDung::where('email', $email)->first();
        if (!$nguoiDung) {
            throw ValidationException::withMessages([
                'email' => ['Email không tồn tại trong hệ thống.'],
            ]);
        }

        $cacheKey = 'quen_mat_khau_gioi_han:' . mb_strtolower(trim($nguoiDung->email)) . ':' . Carbon::today()->toDateString();
        $soLanDaGui = (int) Cache::get($cacheKey, 0);

        if ($soLanDaGui >= self::GIOI_HAN_GUI_OTP_MOI_NGAY) {
            throw ValidationException::withMessages([
                'email' => ['Bạn đã vượt quá giới hạn gửi mã khôi phục (tối đa 3 lần/ngày). Vui lòng thử lại vào ngày mai.'],
            ]);
        }

        // Tạo mã OTP 6 chữ số hiệu lực trong 15 phút
        $otp = (string) random_int(100000, 999999);

        MaKhoiPhucMatKhau::updateOrCreate(
            ['email' => $email],
            [
                'ma_xac_thuc' => Hash::make($otp),
                'thoi_gian_het_han' => Carbon::now()->addMinutes(15),
                'ngay_tao' => now(),
            ]
        );

        try {
            Mail::to($nguoiDung->email)->send(new MaKhoiPhucMatKhauMail($nguoiDung, $otp));
        } catch (\Throwable $e) {
            Log::error('Gửi email khôi phục mật khẩu thất bại', [
                'email' => $email,
                'error' => $e->getMessage(),
            ]);

            throw ValidationException::withMessages([
                'email' => ['Không thể gửi email khôi phục mật khẩu. Vui lòng thử lại sau.'],
            ]);
        }

        Cache::put($cacheKey, $soLanDaGui + 1, Carbon::now()->endOfDay());

        return $otp;
    }

    public function datLaiMatKhau(string $email, string $otp, string $matKhauMoi): void
    {
        $banGhi = MaKhoiPhucMatKhau::where('email', $email)->first();

        if (!$banGhi || Carbon::now()->greaterThan($banGhi->thoi_gian_het_han) || !Hash::check($otp, $banGhi->ma_xac_thuc)) {
            throw ValidationException::withMessages([
                'ma_xac_thuc' => ['Mã xác thực không hợp lệ hoặc đã hết hạn.'],
            ]);
        }

        NguoiDung::where('email', $email)->update([
            'mat_khau' => Hash::make($matKhauMoi),
        ]);

        $banGhi->delete();
    }
}
