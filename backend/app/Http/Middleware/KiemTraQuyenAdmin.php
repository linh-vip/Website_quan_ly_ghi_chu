<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class KiemTraQuyenAdmin
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user || !$user->laQuanTriVien()) {
            return response()->json([
                'message' => 'Bạn không có quyền truy cập khu vực Quản trị viên.',
            ], 403);
        }

        return $next($request);
    }
}