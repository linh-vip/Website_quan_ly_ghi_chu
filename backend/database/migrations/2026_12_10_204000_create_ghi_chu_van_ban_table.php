<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ghi_chu_van_ban', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nguoi_dung_id')
                ->constrained('nguoi_dung')
                ->cascadeOnDelete();
            $table->string('tieu_de', 255)->nullable();
            $table->longText('noi_dung');
            $table->string('mau_sac', 30)->default('mac-dinh');
            $table->boolean('ghim')->default(false);
            $table->string('nhan', 100)->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['nguoi_dung_id', 'ghim', 'updated_at'], 'idx_ghichuvb_nguoidung_ghim_updated');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ghi_chu_van_ban');
    }
};
