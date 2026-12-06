<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LichSuDangNhap extends Model
{
    protected $table = 'lich_su_dang_nhap';
    public $timestamps = false;

    protected $fillable = [
        'nguoi_dung_id',
        'email_dang_nhap',
        'dia_chi_ip',
        'trinh_duyet_thiet_bi',
        'trang_thai_dang_nhap',
        'ly_do_that_bai',
        'thoi_gian_dang_nhap',
    ];

    protected function casts(): array
    {
        return [
            'thoi_gian_dang_nhap' => 'datetime',
        ];
    }

    public function nguoiDung()
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_dung_id');
    }
}