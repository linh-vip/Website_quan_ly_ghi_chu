<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('danh_muc') && !Schema::hasColumn('danh_muc', 'deleted_at')) {
            Schema::table('danh_muc', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('ghi_chu_chi_tieu') && !Schema::hasColumn('ghi_chu_chi_tieu', 'deleted_at')) {
            Schema::table('ghi_chu_chi_tieu', function (Blueprint $table) {
                $table->softDeletes();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('danh_muc') && Schema::hasColumn('danh_muc', 'deleted_at')) {
            Schema::table('danh_muc', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('ghi_chu_chi_tieu') && Schema::hasColumn('ghi_chu_chi_tieu', 'deleted_at')) {
            Schema::table('ghi_chu_chi_tieu', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }
    }
};