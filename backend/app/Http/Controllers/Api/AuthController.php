<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\DangKyRequest;
use App\Http\Requests\Auth\DangNhapRequest;
use App\Http\Requests\Auth\DoiMatKhauRequest;
use App\Services\AuthService;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private AuthService $authService) {}

    public function dangKy(DangKyRequest $request)
    {
        $result = $this->authService->dangKy($request->validated());
        return response()->json([
            'message' => 'Đăng ký tài khoản thành công.',
            'data' => $result,
        ], 201);
    }

    public function dangNhap(DangNhapRequest $request)
    {
        $result = $this->authService->dangNhap($request->validated(), $request);
        return response()->json([
            'message' => 'Đăng nhập thành công.',
            'data' => $result,
        ]);
    }

    public function thongTinCaNhan(Request $request)
    {
        return response()->json([
            'data' => $request->user(),
        ]);
    }

    public function capNhatHoSo(Request $request)
    {
        $validated = $request->validate([
            'ho_ten' => ['required', 'string', 'max:100'],
        ]);

        $request->user()->update($validated);

        return response()->json([
            'message' => 'Cập nhật hồ sơ thành công.',
            'data' => $request->user()->fresh(),
        ]);
    }

    public function doiMatKhau(DoiMatKhauRequest $request)
    {
        $this->authService->doiMatKhau(
            $request->user(),
            $request->mat_khau_cu,
            $request->mat_khau_moi
        );

        return response()->json([
            'message' => 'Đổi mật khẩu thành công.',
        ]);
    }

    public function quenMatKhau(Request $request)
    {
        $request->validate(['email' => ['required', 'email']]);
        $this->authService->taoMaKhoiPhucMatKhau($request->email);

        return response()->json([
            'message' => 'Mã xác nhận 6 số đã được gửi đến email của bạn (hiệu lực 15 phút).',
        ]);
    }

    public function datLaiMatKhau(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'ma_xac_thuc' => ['required', 'string'],
            'mat_khau_moi' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $this->authService->datLaiMatKhau($request->email, $request->ma_xac_thuc, $request->mat_khau_moi);

        return response()->json([
            'message' => 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.',
        ]);
    }

    public function dangXuat(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Đã đăng xuất khỏi hệ thống.']);
    }
}