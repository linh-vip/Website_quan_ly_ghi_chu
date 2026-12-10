<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\GhiChuVanBan\LuuGhiChuVanBanRequest;
use App\Services\GhiChuVanBanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GhiChuVanBanController extends Controller
{
    public function __construct(
        private readonly GhiChuVanBanService $ghiChuVanBanService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $ketQua = $this->ghiChuVanBanService->layDanhSach(
            $request->user(),
            $request->only(['tu_khoa', 'mau_sac', 'chi_ghim'])
        );

        return response()->json([
            'status'  => true,
            'message' => 'Lấy danh sách ghi chú văn bản thành công.',
            'data'    => $ketQua,
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $ghiChu = $this->ghiChuVanBanService->layChiTiet($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Lấy chi tiết ghi chú văn bản thành công.',
            'data'    => $ghiChu,
        ]);
    }

    public function store(LuuGhiChuVanBanRequest $request): JsonResponse
    {
        $ghiChu = $this->ghiChuVanBanService->taoMoi(
            $request->user(),
            $request->validated()
        );

        return response()->json([
            'status'  => true,
            'message' => 'Đã tạo ghi chú văn bản mới.',
            'data'    => $ghiChu,
        ], 201);
    }

    public function update(LuuGhiChuVanBanRequest $request, int $id): JsonResponse
    {
        $ghiChu = $this->ghiChuVanBanService->capNhat(
            $request->user(),
            $id,
            $request->validated()
        );

        return response()->json([
            'status'  => true,
            'message' => 'Đã cập nhật ghi chú văn bản.',
            'data'    => $ghiChu,
        ]);
    }

    public function toggleGhim(Request $request, int $id): JsonResponse
    {
        $ghiChu = $this->ghiChuVanBanService->toggleGhim($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => $ghiChu->ghim ? 'Đã ghim ghi chú.' : 'Đã bỏ ghim ghi chú.',
            'data'    => $ghiChu,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->ghiChuVanBanService->xoa($request->user(), $id);

        return response()->json([
            'status'  => true,
            'message' => 'Đã xóa ghi chú văn bản.',
        ]);
    }
}
