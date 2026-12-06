<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DanhMuc\LuuDanhMucRequest;
use App\Services\DanhMucService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DanhMucController extends Controller
{
    public function __construct(
        private readonly DanhMucService $danhMucService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $ketQua = $this->danhMucService->layDanhSach(
            $request->user(),
            $request->only(['loai', 'tu_khoa', 'thung_rac'])
        );

        return response()->json([
            'status'  => true,
            'message' => 'Lấy danh sách danh mục thành công.',
            'data'    => $ketQua,
        ]);
    }

    public function store(LuuDanhMucRequest $request): JsonResponse
    {
        $danhMuc = $this->danhMucService->taoMoi(
            $request->user(),
            $request->validated()
        );

        return response()->json([
            'status'  => true,
            'message' => 'Tạo danh mục mới thành công.',
            'data'    => $danhMuc,
        ], 201);
    }

    public function update(LuuDanhMucRequest $request, int $id): JsonResponse
    {
        $danhMuc = $this->danhMucService->capNhat(
            $request->user(),
            $id,
            $request->validated()
        );

        return response()->json([
            'status'  => true,
            'message' => 'Cập nhật danh mục thành công.',
            'data'    => $danhMuc,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->danhMucService->xoaMem($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã chuyển danh mục vào thùng rác.',
        ]);
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $this->danhMucService->khoiPhuc($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã khôi phục danh mục thành công.',
        ]);
    }

    public function forceDestroy(Request $request, int $id): JsonResponse
    {
        $this->danhMucService->xoaCung($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã xóa vĩnh viễn danh mục.',
        ]);
    }
}