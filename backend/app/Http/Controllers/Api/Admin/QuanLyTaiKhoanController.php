<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\KhoaTaiKhoanRequest;
use App\Http\Requests\Admin\LuuTaiKhoanRequest;
use App\Services\AdminTaiKhoanService;
use Illuminate\Http\Request;

class QuanLyTaiKhoanController extends Controller
{
    public function __construct(private AdminTaiKhoanService $adminService) {}

    public function thongKe()
    {
        return response()->json(['data' => $this->adminService->thongKeHeThong()]);
    }

    public function index(Request $request)
    {
        return response()->json(
            $this->adminService->danhSachTaiKhoan($request->only(['tu_khoa', 'trang_thai', 'vai_tro', 'per_page']))
        );
    }

    public function store(LuuTaiKhoanRequest $request)
    {
        $taiKhoan = $this->adminService->taoTaiKhoan($request->validated());
        return response()->json([
            'message' => 'Tạo tài khoản mới thành công.',
            'data' => $taiKhoan,
        ], 201);
    }

    public function update(LuuTaiKhoanRequest $request, int $id)
    {
        $taiKhoan = $this->adminService->capNhatTaiKhoan($id, $request->validated());
        return response()->json([
            'message' => 'Cập nhật thông tin tài khoản thành công.',
            'data' => $taiKhoan,
        ]);
    }

    public function khoa(KhoaTaiKhoanRequest $request, int $id)
    {
        $taiKhoan = $this->adminService->khoaTaiKhoan($id, $request->user()->id, $request->ly_do_khoa);
        return response()->json([
            'message' => 'Đã khóa tài khoản thành công.',
            'data' => $taiKhoan,
        ]);
    }

    public function moKhoa(int $id)
    {
        $taiKhoan = $this->adminService->moKhoaTaiKhoan($id);
        return response()->json([
            'message' => 'Đã mở khóa tài khoản thành công.',
            'data' => $taiKhoan,
        ]);
    }

    public function doiMatKhau(Request $request, int $id)
    {
        $request->validate([
            'mat_khau_moi' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $this->adminService->datLaiMatKhauChoUser($id, $request->mat_khau_moi);

        return response()->json([
            'message' => 'Đã thay đổi mật khẩu cho tài khoản thành công.',
        ]);
    }
}