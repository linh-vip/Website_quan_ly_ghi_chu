<?php

namespace Tests\Feature;

use App\Models\NguoiDung;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GhiChuVanBanTest extends TestCase
{
    use RefreshDatabase;

    private function taoNguoiDung(string $email): NguoiDung
    {
        return NguoiDung::create([
            'ho_ten'     => 'Người dùng Văn bản',
            'email'      => $email,
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);
    }

    public function test_co_the_tao_sua_ghim_tim_kiem_va_xoa_ghi_chu_van_ban(): void
    {
        $user = $this->taoNguoiDung('vanban1@example.com');
        Sanctum::actingAs($user);

        // 1. Tạo mới ghi chú văn bản
        $taoRes = $this->postJson('/api/ghi-chu-van-ban', [
            'tieu_de'  => 'Kế hoạch tuần tới',
            'noi_dung' => 'Hoàn thành báo cáo tài chính quý và kiểm tra hợp đồng.',
            'mau_sac'  => 'vang',
            'ghim'     => false,
            'nhan'     => 'công việc',
        ]);

        $taoRes->assertStatus(201)
            ->assertJsonPath('data.tieu_de', 'Kế hoạch tuần tới')
            ->assertJsonPath('data.mau_sac', 'vang')
            ->assertJsonPath('data.ghim', false);

        $id = $taoRes->json('data.id');

        // 2. Tạo ghi chú thứ 2
        $this->postJson('/api/ghi-chu-van-ban', [
            'tieu_de'  => 'Danh sách mua sắm',
            'noi_dung' => 'Sữa, bánh mì, cà phê',
            'mau_sac'  => 'xanh-ngoc',
            'ghim'     => false,
        ])->assertStatus(201);

        // 3. Cập nhật ghi chú thứ 1
        $this->putJson("/api/ghi-chu-van-ban/{$id}", [
            'tieu_de'  => 'Kế hoạch tuần tới (đã cập nhật)',
            'noi_dung' => 'Hoàn thành báo cáo tài chính quý.',
            'mau_sac'  => 'xanh-duong',
            'nhan'     => 'quan trọng',
        ])->assertStatus(200)
            ->assertJsonPath('data.tieu_de', 'Kế hoạch tuần tới (đã cập nhật)')
            ->assertJsonPath('data.mau_sac', 'xanh-duong');

        // 4. Đảo trạng thái ghim
        $this->patchJson("/api/ghi-chu-van-ban/{$id}/ghim")
            ->assertStatus(200)
            ->assertJsonPath('data.ghim', true);

        // 5. Tìm kiếm & lọc theo ghim, màu sắc, từ khóa
        $this->getJson('/api/ghi-chu-van-ban?chi_ghim=1')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.danh_sach')
            ->assertJsonPath('data.danh_sach.0.id', $id);

        $this->getJson('/api/ghi-chu-van-ban?tu_khoa=c%C3%A0%20ph%C3%AA')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.danh_sach')
            ->assertJsonPath('data.danh_sach.0.tieu_de', 'Danh sách mua sắm');

        $this->getJson('/api/ghi-chu-van-ban?mau_sac=xanh-duong')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.danh_sach')
            ->assertJsonPath('data.danh_sach.0.id', $id);

        // 6. Xóa ghi chú văn bản
        $this->deleteJson("/api/ghi-chu-van-ban/{$id}")->assertStatus(200);

        $this->getJson('/api/ghi-chu-van-ban')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.danh_sach');
    }

    public function test_nguoi_dung_khong_the_xem_sua_ghim_hoac_xoa_ghi_chu_van_ban_cua_nguoi_khac(): void
    {
        $userA = $this->taoNguoiDung('usera_vb@example.com');
        $userB = $this->taoNguoiDung('userb_vb@example.com');

        Sanctum::actingAs($userA);
        $id = $this->postJson('/api/ghi-chu-van-ban', [
            'tieu_de'  => 'Bí mật của A',
            'noi_dung' => 'Nội dung riêng tư',
            'mau_sac'  => 'hong',
        ])->assertStatus(201)->json('data.id');

        Sanctum::actingAs($userB);

        // Danh sách của User B không chứa ghi chú của User A
        $this->getJson('/api/ghi-chu-van-ban')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data.danh_sach');

        // Xem chi tiết, sửa, ghim, xóa ghi chú của User A đều bị chặn 403
        $this->getJson("/api/ghi-chu-van-ban/{$id}")->assertStatus(403);

        $this->putJson("/api/ghi-chu-van-ban/{$id}", [
            'tieu_de'  => 'Sửa trộm',
            'noi_dung' => 'Nội dung bị sửa',
        ])->assertStatus(403);

        $this->patchJson("/api/ghi-chu-van-ban/{$id}/ghim")->assertStatus(403);
        $this->deleteJson("/api/ghi-chu-van-ban/{$id}")->assertStatus(403);
    }
}
