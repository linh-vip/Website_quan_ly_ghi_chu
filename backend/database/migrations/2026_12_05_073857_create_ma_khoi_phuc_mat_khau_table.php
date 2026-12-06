<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ma_khoi_phuc_mat_khau', function (Blueprint $table) {
            $table->string('email', 150)->primary();
            $table->string('ma_xac_thuc', 255);
            $table->timestamp('thoi_gian_het_han');
            $table->timestamp('ngay_tao')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ma_khoi_phuc_mat_khau');
    }
};