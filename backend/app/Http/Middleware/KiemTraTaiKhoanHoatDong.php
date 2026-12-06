<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class KiemTraTaiKhoanHoatDong
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if ($user && $user->trang_thai !== 1) {
            // Thu hồi ngay token hiện tại nếu tài khoản vừa bị Admin khóa
            $user->currentAccessToken()?->delete();

            return response()->json([
                'message' => 'Tài khoản của bạn đã bị khóa. Lý do: ' . ($user->ly_do_khoa ?? 'Vi phạm quy định hệ thống.'),
                'code' => 'ACCOUNT_LOCKED',
            ], 403);
        }

        return $next($request);
    }
}