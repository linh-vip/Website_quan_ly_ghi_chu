<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaKhoiPhucMatKhau extends Model
{
    protected $table = 'ma_khoi_phuc_mat_khau';
    protected $primaryKey = 'email';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $fillable = [
        'email',
        'ma_xac_thuc',
        'thoi_gian_het_han',
        'ngay_tao',
    ];

    protected function casts(): array
    {
        return [
            'thoi_gian_het_han' => 'datetime',
            'ngay_tao' => 'datetime',
        ];
    }
}