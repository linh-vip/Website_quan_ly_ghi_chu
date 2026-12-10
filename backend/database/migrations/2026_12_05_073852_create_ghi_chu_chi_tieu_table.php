<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ghi_chu_chi_tieu', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nguoi_dung_id')
                  ->constrained('nguoi_dung')->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreignId('danh_muc_id')
                  ->constrained('danh_muc')->restrictOnDelete()->cascadeOnUpdate();
            $table->enum('loai_giao_dich', ['thu_nhap', 'chi_tieu'])->default('chi_tieu');
            $table->decimal('so_tien', 15, 2);
            $table->text('noi_dung_ghi_chu')->nullable();
            $table->string('duong_dan_tep', 500)->nullable();
            $table->string('khoa_tep_r2', 255)->nullable();
            $table->enum('loai_tep', ['khong_co', 'hinh_anh', 'video'])->default('khong_co');
            $table->unsignedInteger('kich_thuoc_tep')->nullable();
            $table->date('ngay_giao_dich');
            $table->timestamp('ngay_tao')->useCurrent();
            $table->timestamp('ngay_cap_nhat')->useCurrent()->useCurrentOnUpdate();

            $table->index(['nguoi_dung_id', 'ngay_giao_dich'], 'idx_ghichu_nguoidung_ngay');
            $table->index(['nguoi_dung_id', 'loai_giao_dich', 'ngay_giao_dich'], 'idx_ghichu_nguoidung_loai_ngay');
            $table->index(['nguoi_dung_id', 'danh_muc_id'], 'idx_ghichu_nguoidung_danhmuc');
        });

        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('ALTER TABLE ghi_chu_chi_tieu ADD CONSTRAINT chk_ghichu_sotien CHECK (so_tien > 0)');
            DB::statement('ALTER TABLE ghi_chu_chi_tieu ADD CONSTRAINT chk_ghichu_kichthuoctep CHECK (kich_thuoc_tep IS NULL OR (kich_thuoc_tep > 0 AND kich_thuoc_tep <= 5242880))');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('ghi_chu_chi_tieu');
    }
};