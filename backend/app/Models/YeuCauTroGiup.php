<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class YeuCauTroGiup extends Model
{
    protected $table = 'yeu_cau_tro_giup';

    protected $fillable = [
        'ma_yeu_cau',
        'nguoi_dung_id',
        'ho_ten',
        'email_lien_he',
        'loai_van_de',
        'tieu_de',
        'noi_dung',
        'anh_minh_chung',
        'trang_thai',
        'phan_hoi_admin',
        'admin_xu_ly_id',
        'thoi_gian_xu_ly',
    ];

    protected function casts(): array
    {
        return [
            'thoi_gian_xu_ly' => 'datetime',
        ];
    }

    public function nguoiDung()
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_dung_id');
    }

    public function adminXuLy()
    {
        return $this->belongsTo(NguoiDung::class, 'admin_xu_ly_id');
    }
}
