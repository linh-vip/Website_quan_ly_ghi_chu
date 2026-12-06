<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('danh_muc', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nguoi_dung_id')->nullable()
                  ->constrained('nguoi_dung')->cascadeOnDelete()->cascadeOnUpdate();
            $table->string('ten_danh_muc', 100);
            $table->enum('loai_giao_dich', ['thu_nhap', 'chi_tieu'])->default('chi_tieu');
            $table->string('ma_mau', 20)->default('#3B82F6');
            $table->string('bieu_tuong', 50)->nullable()->default('tag');
            $table->timestamp('ngay_tao')->useCurrent();
            $table->timestamp('ngay_cap_nhat')->useCurrent()->useCurrentOnUpdate();

            $table->index(['nguoi_dung_id', 'loai_giao_dich'], 'idx_danhmuc_nguoidung_loai');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('danh_muc');
    }
};