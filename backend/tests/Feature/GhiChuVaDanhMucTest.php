<?php

namespace Tests\Feature;

use App\Models\NguoiDung;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GhiChuVaDanhMucTest extends TestCase
{
    use RefreshDatabase;

    private function taoNguoiDung(string $email): NguoiDung
    {
        return NguoiDung::create([
            'ho_ten'     => 'Người dùng Test',
            'email'      => $email,
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);
    }

    public function test_co_the_tao_sua_xoa_mem_khoi_phuc_va_xoa_vinh_vien_danh_muc_va_ghi_chu(): void
    {
        Storage::fake('public');
        $nguoiDung = $this->taoNguoiDung('user1@example.com');
        Sanctum::actingAs($nguoiDung);

        // 1. Tạo danh mục
        $dmRes = $this->postJson('/api/danh-muc', [
            'ten_danh_muc'   => 'Ăn uống',
            'loai_giao_dich' => 'chi',
            'bieu_tuong'     => 'utensils',
            'mau_sac'        => '#043947',
            'mo_ta'          => 'Chi phí ăn uống hàng ngày',
        ]);
        $dmRes->assertStatus(201)->assertJsonPath('data.ten_danh_muc', 'Ăn uống');
        $danhMucId = $dmRes->json('data.id');

        // 2. Cập nhật danh mục
        $this->putJson("/api/danh-muc/{$danhMucId}", [
            'ten_danh_muc'   => 'Ăn uống & Cafe',
            'loai_giao_dich' => 'chi',
            'bieu_tuong'     => 'coffee',
            'mau_sac'        => '#10B981',
        ])->assertStatus(200)->assertJsonPath('data.ten_danh_muc', 'Ăn uống & Cafe');

        // 3. Tạo ghi chú (kèm tệp PDF hợp lệ)
        $pdfFile = UploadedFile::fake()->create('hoa-don.pdf', 120, 'application/pdf');
        $gcRes = $this->post('/api/ghi-chu', [
            'danh_muc_id'    => $danhMucId,
            'loai_giao_dich' => 'chi',
            'so_tien'        => 65000,
            'ngay_giao_dich' => now()->format('Y-m-d'),
            'noi_dung'       => 'Cà phê sáng',
            'tep_dinh_kem'   => $pdfFile,
        ], ['Accept' => 'application/json']);

        $gcRes->assertStatus(201)
            ->assertJsonPath('data.noi_dung', 'Cà phê sáng')
            ->assertJsonPath('data.loai_tep', 'tai_lieu');
        $ghiChuId = $gcRes->json('data.id');

        // 4. Sửa ghi chú
        $this->post("/api/ghi-chu/{$ghiChuId}", [
            '_method'        => 'PUT',
            'danh_muc_id'    => $danhMucId,
            'loai_giao_dich' => 'chi',
            'so_tien'        => 75000,
            'ngay_giao_dich' => now()->format('Y-m-d'),
            'noi_dung'       => 'Cà phê sáng đã sửa',
            'xoa_tep_cu'     => '0',
        ], ['Accept' => 'application/json'])
            ->assertStatus(200)
            ->assertJsonPath('data.so_tien', 75000);

        // 5. Xóa mềm -> Khôi phục -> Xóa vĩnh viễn ghi chú -> Xóa vĩnh viễn danh mục
        $this->deleteJson("/api/ghi-chu/{$ghiChuId}")->assertStatus(200);
        $this->patchJson("/api/ghi-chu/{$ghiChuId}/khoi-phuc")->assertStatus(200);
        $this->deleteJson("/api/ghi-chu/{$ghiChuId}/xoa-vinh-vien")->assertStatus(200);
        $this->deleteJson("/api/danh-muc/{$danhMucId}")->assertStatus(200);
        $this->deleteJson("/api/danh-muc/{$danhMucId}/xoa-vinh-vien")->assertStatus(200);
    }

    public function test_nguoi_dung_khong_the_sua_hoac_xoa_du_lieu_cua_nguoi_dung_khac(): void
    {
        $userA = $this->taoNguoiDung('usera@example.com');
        $userB = $this->taoNguoiDung('userb@example.com');

        // User A tạo danh mục và ghi chú
        Sanctum::actingAs($userA);
        $dmId = $this->postJson('/api/danh-muc', [
            'ten_danh_muc'   => 'Lương',
            'loai_giao_dich' => 'thu',
            'mau_sac'        => '#10B981',
        ])->assertStatus(201)->json('data.id');

        $gcId = $this->postJson('/api/ghi-chu', [
            'danh_muc_id'    => $dmId,
            'loai_giao_dich' => 'thu',
            'so_tien'        => 5000000,
            'ngay_giao_dich' => now()->format('Y-m-d'),
            'noi_dung'       => 'Lương tháng',
        ])->assertStatus(201)->json('data.id');

        // User B cố tình truy cập/sửa/xóa dữ liệu của User A -> bị chặn 403
        Sanctum::actingAs($userB);

        $this->putJson("/api/danh-muc/{$dmId}", [
            'ten_danh_muc'   => 'Sửa trộm',
            'loai_giao_dich' => 'thu',
            'mau_sac'        => '#043947',
        ])->assertStatus(403);

        $this->deleteJson("/api/danh-muc/{$dmId}")->assertStatus(403);

        $this->putJson("/api/ghi-chu/{$gcId}", [
            'danh_muc_id'    => $dmId,
            'loai_giao_dich' => 'thu',
            'so_tien'        => 1000,
            'ngay_giao_dich' => now()->format('Y-m-d'),
            'noi_dung'       => 'Sửa trộm ghi chú',
        ])->assertStatus(403);

        $this->deleteJson("/api/ghi-chu/{$gcId}")->assertStatus(403);
        $this->deleteJson("/api/ghi-chu/{$gcId}/xoa-vinh-vien")->assertStatus(403);
    }
}
