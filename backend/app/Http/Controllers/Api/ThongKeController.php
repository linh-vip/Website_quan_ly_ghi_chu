<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ThongKe\LocThongKeRequest;
use App\Services\ThongKeService;
use Illuminate\Http\JsonResponse;

class ThongKeController extends Controller
{
    public function __construct(
        private readonly ThongKeService $thongKeService
    ) {}

    public function index(LocThongKeRequest $request): JsonResponse
    {
        $duLieu = $this->thongKeService->layThongKeTongQuan(
            $request->user(),
            $request->validated()
        );

        return response()->json([
            'status'  => true,
            'message' => 'Lấy dữ liệu thống kê thành công.',
            'data'    => $duLieu,
        ]);
    }
}