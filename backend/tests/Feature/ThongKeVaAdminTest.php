<?php

namespace Tests\Feature;

use App\Models\NguoiDung;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ThongKeVaAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_thong_ke_tong_hop_khop_chinh_xac_voi_giao_dich_da_tao(): void
    {
        $user = NguoiDung::create([
            'ho_ten'     => 'Người dùng Thống kê',
            'email'      => 'thongke@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        Sanctum::actingAs($user);

        $dmThuId = $this->postJson('/api/danh-muc', [
            'ten_danh_muc'   => 'Lương',
            'loai_giao_dich' => 'thu',
            'mau_sac'        => '#10B981',
        ])->assertStatus(201)->json('data.id');

        $dmChiId = $this->postJson('/api/danh-muc', [
            'ten_danh_muc'   => 'Ăn uống',
            'loai_giao_dich' => 'chi',
            'mau_sac'        => '#E11D48',
        ])->assertStatus(201)->json('data.id');

        $homNay = now()->format('Y-m-d');
        $thang = (int) now()->month;
        $nam = (int) now()->year;

        $this->postJson('/api/ghi-chu', [
            'danh_muc_id'    => $dmThuId,
            'loai_giao_dich' => 'thu',
            'so_tien'        => 10000000,
            'ngay_giao_dich' => $homNay,
            'noi_dung'       => 'Lương chính',
        ])->assertStatus(201);

        $this->postJson('/api/ghi-chu', [
            'danh_muc_id'    => $dmChiId,
            'loai_giao_dich' => 'chi',
            'so_tien'        => 150000,
            'ngay_giao_dich' => $homNay,
            'noi_dung'       => 'Ăn trưa',
        ])->assertStatus(201);

        $ghiChuBiXoaId = $this->postJson('/api/ghi-chu', [
            'danh_muc_id'    => $dmChiId,
            'loai_giao_dich' => 'chi',
            'so_tien'        => 900000,
            'ngay_giao_dich' => $homNay,
            'noi_dung'       => 'Ghi chú sẽ xóa mềm',
        ])->assertStatus(201)->json('data.id');

        // Xóa mềm ghi chú thứ 3 để xác nhận không tính vào thống kê
        $this->deleteJson("/api/ghi-chu/{$ghiChuBiXoaId}")->assertStatus(200);

        $res = $this->getJson("/api/thong-ke?thang={$thang}&nam={$nam}&loai_giao_dich=tat_ca");
        $res->assertStatus(200)
            ->assertJsonPath('data.tong_quan.tong_thu', 10000000)
            ->assertJsonPath('data.tong_quan.tong_chi', 150000)
            ->assertJsonPath('data.tong_quan.so_du', 9850000)
            ->assertJsonPath('data.tong_quan.so_giao_dich', 2);
    }

    public function test_middleware_admin_chan_nguoi_dung_thuong_va_cho_phep_quan_tri_vien(): void
    {
        $nguoiDungThuong = NguoiDung::create([
            'ho_ten'     => 'Người dùng thường',
            'email'      => 'thuong@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        $admin = NguoiDung::create([
            'ho_ten'     => 'Quản trị viên',
            'email'      => 'admin@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'quan_tri_vien',
            'trang_thai' => 1,
        ]);

        // Người dùng thường bị chặn 403 trên các API quản trị
        Sanctum::actingAs($nguoiDungThuong);
        $this->getJson('/api/admin/thong-ke')->assertStatus(403);
        $this->getJson('/api/admin/tai-khoan')->assertStatus(403);
        $this->getJson('/api/admin/tro-giup')->assertStatus(403);

        // Quản trị viên truy cập thành công và có thể khóa/mở khóa tài khoản
        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/thong-ke')->assertStatus(200);

        $this->patchJson("/api/admin/tai-khoan/{$nguoiDungThuong->id}/khoa", [
            'ly_do_khoa' => 'Kiểm thử khóa tài khoản',
        ])->assertStatus(200)->assertJsonPath('data.trang_thai', 0);

        $this->patchJson("/api/admin/tai-khoan/{$nguoiDungThuong->id}/mo-khoa")
            ->assertStatus(200)
            ->assertJsonPath('data.trang_thai', 1);
    }
}
