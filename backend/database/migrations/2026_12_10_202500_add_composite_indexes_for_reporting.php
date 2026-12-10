<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ghi_chu_chi_tieu', function (Blueprint $table) {
            $table->index(
                ['nguoi_dung_id', 'deleted_at', 'ngay_giao_dich'],
                'idx_ghichu_nguoidung_deleted_ngay'
            );
            $table->index(
                ['nguoi_dung_id', 'deleted_at', 'loai_giao_dich', 'ngay_giao_dich'],
                'idx_ghichu_nguoidung_deleted_loai_ngay'
            );
            $table->index(
                ['nguoi_dung_id', 'deleted_at', 'danh_muc_id'],
                'idx_ghichu_nguoidung_deleted_danhmuc'
            );
        });

        Schema::table('danh_muc', function (Blueprint $table) {
            $table->index(
                ['nguoi_dung_id', 'deleted_at', 'loai_giao_dich'],
                'idx_danhmuc_nguoidung_deleted_loai'
            );
        });
    }

    public function down(): void
    {
        Schema::table('ghi_chu_chi_tieu', function (Blueprint $table) {
            $table->dropIndex('idx_ghichu_nguoidung_deleted_ngay');
            $table->dropIndex('idx_ghichu_nguoidung_deleted_loai_ngay');
            $table->dropIndex('idx_ghichu_nguoidung_deleted_danhmuc');
        });

        Schema::table('danh_muc', function (Blueprint $table) {
            $table->dropIndex('idx_danhmuc_nguoidung_deleted_loai');
        });
    }
};
