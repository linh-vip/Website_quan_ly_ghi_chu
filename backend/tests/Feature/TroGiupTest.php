<?php

namespace Tests\Feature;

use App\Mail\PhanHoiTroGiupMail;
use App\Models\NguoiDung;
use App\Models\YeuCauTroGiup;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TroGiupTest extends TestCase
{
    use RefreshDatabase;

    public function test_khach_chua_dang_nhap_co_the_gui_yeu_cau_tro_giup(): void
    {
        $response = $this->postJson('/api/tro-giup', [
            'ho_ten'        => 'Khách Hỗ Trợ',
            'email_lien_he' => 'khach@example.com',
            'loai_van_de'   => 'loi_dang_nhap',
            'noi_dung'      => 'Tôi nhập đúng mật khẩu nhưng hệ thống báo lỗi đăng nhập.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.email_lien_he', 'khach@example.com')
            ->assertJsonPath('data.loai_van_de', 'loi_dang_nhap')
            ->assertJsonPath('data.trang_thai', 'cho_xu_ly')
            ->assertJsonPath('data.nguoi_dung_id', null);

        $this->assertDatabaseHas('yeu_cau_tro_giup', [
            'email_lien_he' => 'khach@example.com',
            'nguoi_dung_id' => null,
            'loai_van_de'   => 'loi_dang_nhap',
            'tieu_de'       => 'Lỗi đăng nhập',
        ]);
    }

    public function test_yeu_cau_cong_khai_tu_dong_gan_nguoi_dung_id_neu_email_khop_tai_khoan(): void
    {
        $taiKhoan = NguoiDung::create([
            'ho_ten'     => 'Nguyễn Văn Khóa',
            'email'      => 'khoa@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 0,
            'ly_do_khoa' => 'Nhập sai quá nhiều lần',
        ]);

        $response = $this->postJson('/api/tro-giup', [
            'ho_ten'        => 'Nguyễn Văn Khóa',
            'email_lien_he' => 'KHOA@example.com',
            'loai_van_de'   => 'tai_khoan_bi_khoa',
            'noi_dung'      => 'Nhờ quản trị viên kiểm tra và mở khóa giúp tài khoản.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.nguoi_dung_id', $taiKhoan->id);

        $this->assertDatabaseHas('yeu_cau_tro_giup', [
            'nguoi_dung_id' => $taiKhoan->id,
            'loai_van_de'   => 'tai_khoan_bi_khoa',
        ]);
    }

    public function test_validate_du_lieu_bat_buoc_khi_gui_tro_giup(): void
    {
        $this->postJson('/api/tro-giup', [
            'ho_ten'        => '',
            'email_lien_he' => 'email-khong-hop-le',
            'loai_van_de'   => 'khong_ton_tai',
            'noi_dung'      => '',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['ho_ten', 'email_lien_he', 'loai_van_de', 'noi_dung']);
    }

    public function test_chi_admin_moi_duoc_xem_va_giai_quyet_tro_giup(): void
    {
        Mail::fake();

        $taiKhoanBiKhoa = NguoiDung::create([
            'ho_ten'     => 'Người Dùng Bị Khóa',
            'email'      => 'bikhoa@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 0,
            'ly_do_khoa' => 'Tạm khóa',
        ]);

        $nguoiDungThuong = NguoiDung::create([
            'ho_ten'     => 'Người Dùng Thường',
            'email'      => 'thuong@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        $admin = NguoiDung::create([
            'ho_ten'     => 'Quản Trị Viên',
            'email'      => 'admin@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'quan_tri_vien',
            'trang_thai' => 1,
        ]);

        $yeuCau = YeuCauTroGiup::create([
            'ma_yeu_cau'    => 'TG-TEST01',
            'nguoi_dung_id' => $taiKhoanBiKhoa->id,
            'ho_ten'        => $taiKhoanBiKhoa->ho_ten,
            'email_lien_he' => $taiKhoanBiKhoa->email,
            'loai_van_de'   => 'tai_khoan_bi_khoa',
            'tieu_de'       => 'Tài khoản bị khóa',
            'noi_dung'      => 'Cần mở khóa tài khoản.',
            'trang_thai'    => 'cho_xu_ly',
        ]);

        // Khách chưa đăng nhập bị chặn 401
        $this->getJson('/api/admin/tro-giup')->assertStatus(401);
        $this->putJson("/api/admin/tro-giup/{$yeuCau->id}/giai-quyet", [
            'trang_thai'     => 'da_giai_quyet',
            'phan_hoi_admin' => 'Đã mở khóa',
        ])->assertStatus(401);

        // Người dùng thường bị chặn 403
        Sanctum::actingAs($nguoiDungThuong);
        $this->getJson('/api/admin/tro-giup')->assertStatus(403);
        $this->putJson("/api/admin/tro-giup/{$yeuCau->id}/giai-quyet", [
            'trang_thai'     => 'da_giai_quyet',
            'phan_hoi_admin' => 'Đã mở khóa',
        ])->assertStatus(403);

        // Admin xem danh sách, xử lý, mở khóa tài khoản và gửi email phản hồi
        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/tro-giup')
            ->assertStatus(200)
            ->assertJsonPath('so_luong_cho_xu_ly', 1);

        $this->putJson("/api/admin/tro-giup/{$yeuCau->id}/giai-quyet", [
            'trang_thai'        => 'da_giai_quyet',
            'phan_hoi_admin'    => 'Tài khoản của bạn đã được mở khóa.',
            'mo_khoa_tai_khoan' => true,
        ])->assertStatus(200)
            ->assertJsonPath('da_mo_khoa', true)
            ->assertJsonPath('email_da_gui', true);

        $this->assertDatabaseHas('nguoi_dung', [
            'id'         => $taiKhoanBiKhoa->id,
            'trang_thai' => 1,
            'ly_do_khoa' => null,
        ]);

        Mail::assertSent(PhanHoiTroGiupMail::class, function (PhanHoiTroGiupMail $mail) use ($taiKhoanBiKhoa) {
            return $mail->hasTo($taiKhoanBiKhoa->email) && $mail->daMoKhoaTaiKhoan === true;
        });
    }
}
