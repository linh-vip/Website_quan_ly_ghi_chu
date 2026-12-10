<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TroGiupService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TroGiupController extends Controller
{
    public function __construct(
        private readonly TroGiupService $troGiupService
    ) {}

    public function guiYeuCau(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ho_ten'         => ['required', 'string', 'max:100'],
            'email_lien_he'  => ['required', 'email', 'max:150'],
            'loai_van_de'    => ['required', 'string', 'in:tai_khoan_bi_khoa,khong_nhan_duoc_otp,loi_dang_nhap,khac'],
            'tieu_de'        => ['nullable', 'string', 'max:200'],
            'noi_dung'       => ['required', 'string', 'max:2000'],
            'anh_minh_chung' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:10240'],
        ], [
            'ho_ten.required'        => 'Vui lòng nhập họ và tên.',
            'ho_ten.max'             => 'Họ và tên tối đa 100 ký tự.',
            'email_lien_he.required' => 'Vui lòng nhập email nhận phản hồi.',
            'email_lien_he.email'    => 'Địa chỉ email không hợp lệ.',
            'loai_van_de.required'   => 'Vui lòng chọn chủ đề sự cố.',
            'loai_van_de.in'         => 'Chủ đề sự cố không hợp lệ.',
            'noi_dung.required'      => 'Vui lòng nhập nội dung chi tiết.',
            'anh_minh_chung.image'   => 'Tệp đính kèm phải là hình ảnh hợp lệ.',
            'anh_minh_chung.mimes'   => 'Ảnh minh chứng chỉ hỗ trợ JPG, PNG, WEBP, GIF.',
            'anh_minh_chung.max'     => 'Dung lượng ảnh minh chứng tối đa 10MB.',
        ]);

        $yeuCau = $this->troGiupService->guiYeuCau(
            $validated,
            $request->file('anh_minh_chung')
        );

        return response()->json([
            'message' => 'Đã gửi yêu cầu trợ giúp thành công.',
            'data'    => $yeuCau,
        ], 201);
    }

    public function danhSachAdmin(Request $request): JsonResponse
    {
        return response()->json(
            $this->troGiupService->danhSachAdmin(
                $request->only(['trang_thai', 'loai_van_de', 'tu_khoa', 'per_page'])
            )
        );
    }

    public function giaiQuyet(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'trang_thai'        => ['required', 'string', 'in:da_giai_quyet,tu_choi'],
            'phan_hoi_admin'    => ['required', 'string', 'max:2000'],
            'mo_khoa_tai_khoan' => ['nullable', 'boolean'],
        ], [
            'trang_thai.required'     => 'Vui lòng chọn trạng thái xử lý.',
            'trang_thai.in'           => 'Trạng thái xử lý không hợp lệ.',
            'phan_hoi_admin.required' => 'Vui lòng nhập nội dung phản hồi gửi người dùng.',
        ]);

        return response()->json(
            $this->troGiupService->giaiQuyet($id, $validated, $request->user()->id)
        );
    }
}
