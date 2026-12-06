<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class NguoiDung extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'nguoi_dung';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ho_ten',
        'email',
        'mat_khau',
        'anh_dai_dien',
        'vai_tro',
        'trang_thai',
        'ly_do_khoa',
    ];

    protected $hidden = [
        'mat_khau',
    ];

    protected function casts(): array
    {
        return [
            'trang_thai' => 'integer',
            'ngay_tao' => 'datetime',
            'ngay_cap_nhat' => 'datetime',
        ];
    }

    // Chỉ định cột mật khẩu tiếng Việt cho hệ thống xác thực Laravel
    public function getAuthPassword(): string
    {
        return $this->mat_khau;
    }

    public function laQuanTriVien(): bool
    {
        return $this->vai_tro === 'quan_tri_vien';
    }

    public function lichSuDangNhap()
    {
        return $this->hasMany(LichSuDangNhap::class, 'nguoi_dung_id');
    }
}