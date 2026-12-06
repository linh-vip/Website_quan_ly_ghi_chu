<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Tài khoản Admin mặc định
        DB::table('nguoi_dung')->insert([
            'ho_ten' => 'Quản trị viên Hệ thống',
            'email' => 'admin@chitieucanhan.vn',
            'mat_khau' => Hash::make('12345678'),
            'vai_tro' => 'quan_tri_vien',
            'trang_thai' => 1,
        ]);

        // 10 Danh mục mặc định của hệ thống
        DB::table('danh_muc')->insert([
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Ăn uống', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#EF4444', 'bieu_tuong' => 'utensils'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Di chuyển', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#F59E0B', 'bieu_tuong' => 'car'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Nhà cửa & Hóa đơn', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#8B5CF6', 'bieu_tuong' => 'home'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Mua sắm', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#EC4899', 'bieu_tuong' => 'shopping-bag'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Giải trí', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#06B6D4', 'bieu_tuong' => 'film'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Sức khỏe', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#10B981', 'bieu_tuong' => 'heart'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Chi tiêu khác', 'loai_giao_dich' => 'chi_tieu', 'ma_mau' => '#64748B', 'bieu_tuong' => 'more-horizontal'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Lương chính', 'loai_giao_dich' => 'thu_nhap', 'ma_mau' => '#22C55E', 'bieu_tuong' => 'briefcase'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Thưởng & Phụ cấp', 'loai_giao_dich' => 'thu_nhap', 'ma_mau' => '#3B82F6', 'bieu_tuong' => 'gift'],
            ['nguoi_dung_id' => null, 'ten_danh_muc' => 'Thu nhập khác', 'loai_giao_dich' => 'thu_nhap', 'ma_mau' => '#14B8A6', 'bieu_tuong' => 'plus-circle'],
        ]);
    }
}