<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('yeu_cau_tro_giup', function (Blueprint $table) {
            $table->id();
            $table->string('ma_yeu_cau', 20)->unique();
            $table->string('ho_ten', 100);
            $table->string('email_lien_he', 150)->index();
            $table->string('loai_van_de', 50);
            $table->string('tieu_de', 200);
            $table->text('noi_dung');
            $table->string('anh_minh_chung', 500)->nullable();
            $table->string('trang_thai', 30)->default('cho_xu_ly');
            $table->text('phan_hoi_admin')->nullable();
            $table->unsignedBigInteger('admin_xu_ly_id')->nullable();
            $table->timestamp('thoi_gian_xu_ly')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('yeu_cau_tro_giup');
    }
};
