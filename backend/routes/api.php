<?php

use App\Http\Controllers\Api\Admin\LichSuDangNhapController;
use App\Http\Controllers\Api\Admin\QuanLyTaiKhoanController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ThongKeController;
use App\Http\Controllers\Api\TroGiupController;
use App\Http\Controllers\Api\GhiChuController;
use App\Http\Controllers\Api\GhiChuVanBanController;
use App\Http\Controllers\Api\DanhMucController;
use Illuminate\Support\Facades\Route;

// Nhóm API công khai (Chưa đăng nhập) — giới hạn tần suất chống brute-force / spam
Route::prefix('auth')->group(function () {
    Route::post('/dang-ky', [AuthController::class, 'dangKy'])->middleware('throttle:5,10');
    Route::post('/dang-nhap', [AuthController::class, 'dangNhap'])->middleware('throttle:10,1');
    Route::post('/quen-mat-khau', [AuthController::class, 'quenMatKhau'])->middleware('throttle:5,10');
    Route::post('/dat-lai-mat-khau', [AuthController::class, 'datLaiMatKhau'])->middleware('throttle:10,10');
});

// Gửi yêu cầu trợ giúp công khai từ màn hình Đăng nhập (chống spam bằng throttle)
Route::post('/tro-giup', [TroGiupController::class, 'guiYeuCau'])->middleware('throttle:5,1');

// Nhóm API yêu cầu đã đăng nhập & tài khoản đang hoạt động
Route::middleware(['auth:sanctum', 'hoat_dong'])->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'thongTinCaNhan']);
        Route::put('/ho-so', [AuthController::class, 'capNhatHoSo']);
        Route::put('/doi-mat-khau', [AuthController::class, 'doiMatKhau']);
        Route::post('/dang-xuat', [AuthController::class, 'dangXuat']);
    });

    // Thống kê thu chi của người dùng
    // Bên trong Route::middleware(['auth:sanctum', 'hoat_dong'])->group(function () {
    Route::get('/thong-ke', [ThongKeController::class, 'index']);

    // Bên trong Route::middleware(['auth:sanctum', 'hoat_dong'])->group(function () {
    Route::get('/ghi-chu/danh-muc', [GhiChuController::class, 'danhMucTuyChon']);
    Route::get('/ghi-chu', [GhiChuController::class, 'index']);
    Route::post('/ghi-chu', [GhiChuController::class, 'store']);
    Route::put('/ghi-chu/{id}', [GhiChuController::class, 'update']);
    Route::delete('/ghi-chu/{id}', [GhiChuController::class, 'destroy']);
    Route::patch('/ghi-chu/{id}/khoi-phuc', [GhiChuController::class, 'restore']);
    Route::delete('/ghi-chu/{id}/xoa-vinh-vien', [GhiChuController::class, 'forceDestroy']);

    // Ghi chú văn bản của người dùng
    Route::get('/ghi-chu-van-ban', [GhiChuVanBanController::class, 'index']);
    Route::get('/ghi-chu-van-ban/{id}', [GhiChuVanBanController::class, 'show']);
    Route::post('/ghi-chu-van-ban', [GhiChuVanBanController::class, 'store']);
    Route::put('/ghi-chu-van-ban/{id}', [GhiChuVanBanController::class, 'update']);
    Route::patch('/ghi-chu-van-ban/{id}/ghim', [GhiChuVanBanController::class, 'toggleGhim']);
    Route::delete('/ghi-chu-van-ban/{id}', [GhiChuVanBanController::class, 'destroy']);

    // Bên trong Route::middleware(['auth:sanctum', 'hoat_dong'])->group(function () {
    Route::get('/danh-muc', [DanhMucController::class, 'index']);
    Route::post('/danh-muc', [DanhMucController::class, 'store']);
    Route::put('/danh-muc/{id}', [DanhMucController::class, 'update']);
    Route::delete('/danh-muc/{id}', [DanhMucController::class, 'destroy']);
    Route::patch('/danh-muc/{id}/khoi-phuc', [DanhMucController::class, 'restore']);
    Route::delete('/danh-muc/{id}/xoa-vinh-vien', [DanhMucController::class, 'forceDestroy']);



    // Nhóm API dành riêng cho Quản trị viên (Admin)
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/thong-ke', [QuanLyTaiKhoanController::class, 'thongKe']);
        Route::get('/tai-khoan', [QuanLyTaiKhoanController::class, 'index']);
        Route::post('/tai-khoan', [QuanLyTaiKhoanController::class, 'store']);
        Route::put('/tai-khoan/{id}', [QuanLyTaiKhoanController::class, 'update']);
        Route::patch('/tai-khoan/{id}/khoa', [QuanLyTaiKhoanController::class, 'khoa']);
        Route::patch('/tai-khoan/{id}/mo-khoa', [QuanLyTaiKhoanController::class, 'moKhoa']);
        Route::patch('/tai-khoan/{id}/doi-mat-khau', [QuanLyTaiKhoanController::class, 'doiMatKhau']);

        Route::get('/lich-su-dang-nhap', [LichSuDangNhapController::class, 'index']);

        Route::get('/tro-giup', [TroGiupController::class, 'danhSachAdmin']);
        Route::put('/tro-giup/{id}/giai-quyet', [TroGiupController::class, 'giaiQuyet']);
    });
});
