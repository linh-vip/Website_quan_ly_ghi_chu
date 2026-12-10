<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('yeu_cau_tro_giup', function (Blueprint $table) {
            if (!Schema::hasColumn('yeu_cau_tro_giup', 'nguoi_dung_id')) {
                $table->foreignId('nguoi_dung_id')
                    ->nullable()
                    ->after('ma_yeu_cau')
                    ->constrained('nguoi_dung')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('yeu_cau_tro_giup', function (Blueprint $table) {
            if (Schema::hasColumn('yeu_cau_tro_giup', 'nguoi_dung_id')) {
                $table->dropConstrainedForeignId('nguoi_dung_id');
            }
        });
    }
};
