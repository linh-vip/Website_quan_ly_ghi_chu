<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminTaiKhoanService;
use Illuminate\Http\Request;

class LichSuDangNhapController extends Controller
{
    public function __construct(private AdminTaiKhoanService $adminService) {}

    public function index(Request $request)
    {
        return response()->json(
            $this->adminService->danhSachLichSuDangNhap(
                $request->only(['nguoi_dung_id', 'tu_khoa', 'trang_thai_dang_nhap', 'per_page'])
            )
        );
    }
}