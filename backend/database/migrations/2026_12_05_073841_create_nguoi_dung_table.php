<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('nguoi_dung', function (Blueprint $table) {
            $table->id();
            $table->string('ho_ten', 100);
            $table->string('email', 150)->unique();
            $table->string('mat_khau', 255);
            $table->string('anh_dai_dien', 255)->nullable();
            $table->enum('vai_tro', ['nguoi_dung', 'quan_tri_vien'])->default('nguoi_dung');
            $table->tinyInteger('trang_thai')->default(1)->comment('1: Hoat dong, 0: Bi khoa');
            $table->string('ly_do_khoa', 255)->nullable();
            $table->timestamp('ngay_tao')->useCurrent();
            $table->timestamp('ngay_cap_nhat')->useCurrent()->useCurrentOnUpdate();

            $table->index(['vai_tro', 'trang_thai'], 'idx_nguoidung_vaitro_trangthai');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nguoi_dung');
    }
};