<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('lich_su_dang_nhap', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nguoi_dung_id')->nullable()
                  ->constrained('nguoi_dung')->nullOnDelete()->cascadeOnUpdate();
            $table->string('email_dang_nhap', 150);
            $table->string('dia_chi_ip', 45)->nullable();
            $table->string('trinh_duyet_thiet_bi', 255)->nullable();
            $table->enum('trang_thai_dang_nhap', ['thanh_cong', 'that_bai'])->default('thanh_cong');
            $table->string('ly_do_that_bai', 255)->nullable();
            $table->timestamp('thoi_gian_dang_nhap')->useCurrent();

            $table->index(['nguoi_dung_id', 'thoi_gian_dang_nhap'], 'idx_lichsu_nguoidung_thoigian');
            $table->index('thoi_gian_dang_nhap', 'idx_lichsu_thoigian');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lich_su_dang_nhap');
    }
};