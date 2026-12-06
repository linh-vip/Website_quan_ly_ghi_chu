<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('danh_muc') && !Schema::hasColumn('danh_muc', 'bieu_tuong')) {
            Schema::table('danh_muc', function (Blueprint $table) {
                $table->string('bieu_tuong', 50)->nullable()->default('tag')->after('loai_giao_dich');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('danh_muc') && Schema::hasColumn('danh_muc', 'bieu_tuong')) {
            Schema::table('danh_muc', function (Blueprint $table) {
                $table->dropColumn('bieu_tuong');
            });
        }
    }
};