<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\GhiChu\LuuGhiChuRequest;
use App\Services\GhiChuService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GhiChuController extends Controller
{
    public function __construct(
        private readonly GhiChuService $ghiChuService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $ketQua = $this->ghiChuService->layDanhSach(
            $request->user(),
            $request->only([
                'thang',
                'nam',
                'ngay',
                'tu_ngay',
                'den_ngay',
                'cac_ngay',
                'loai',
                'loai_giao_dich',
                'danh_muc_id',
                'tu_khoa',
                'thung_rac',
                'page',
                'per_page',
            ])
        );

        return response()->json([
            'status'  => true,
            'message' => 'Lấy danh sách ghi chú thành công.',
            'data'    => $ketQua,
        ]);
    }

    public function danhMucTuyChon(Request $request): JsonResponse
    {
        $danhMuc = $this->ghiChuService->layDanhMucTuyChon($request->user());

        return response()->json([
            'status'  => true,
            'message' => 'Lấy danh sách danh mục thành công.',
            'data'    => $danhMuc,
        ]);
    }

    public function store(LuuGhiChuRequest $request): JsonResponse
    {
        $ghiChu = $this->ghiChuService->taoMoi(
            $request->user(),
            $request->validated(),
            $request->file('tep_dinh_kem')
        );

        return response()->json([
            'status'  => true,
            'message' => 'Thêm ghi chú thu chi thành công.',
            'data'    => $ghiChu,
        ], 201);
    }

    public function update(LuuGhiChuRequest $request, int $id): JsonResponse
    {
        $ghiChu = $this->ghiChuService->capNhat(
            $request->user(),
            $id,
            $request->validated(),
            $request->file('tep_dinh_kem')
        );

        return response()->json([
            'status'  => true,
            'message' => 'Cập nhật ghi chú thành công.',
            'data'    => $ghiChu,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->ghiChuService->xoaMem($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã chuyển ghi chú vào thùng rác.',
        ]);
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $this->ghiChuService->khoiPhuc($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã khôi phục ghi chú thành công.',
        ]);
    }

    public function forceDestroy(Request $request, int $id): JsonResponse
    {
        $this->ghiChuService->xoaCung($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã xóa vĩnh viễn ghi chú.',
        ]);
    }
}