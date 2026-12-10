<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class GhiChuVanBan extends Model
{
    use SoftDeletes;

    protected $table = 'ghi_chu_van_ban';

    protected $fillable = [
        'nguoi_dung_id',
        'tieu_de',
        'noi_dung',
        'mau_sac',
        'ghim',
        'nhan',
    ];

    protected function casts(): array
    {
        return [
            'ghim' => 'boolean',
        ];
    }

    public function nguoiDung()
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_dung_id');
    }
}
