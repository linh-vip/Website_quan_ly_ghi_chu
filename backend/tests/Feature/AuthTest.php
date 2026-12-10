<?php

namespace Tests\Feature;

use App\Mail\MaKhoiPhucMatKhauMail;
use App\Models\MaKhoiPhucMatKhau;
use App\Models\NguoiDung;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_nguoi_dung_co_the_dang_ky_va_nhan_token(): void
    {
        $response = $this->postJson('/api/auth/dang-ky', [
            'ho_ten'                => 'Nguyễn Văn An',
            'email'                 => 'an@example.com',
            'mat_khau'              => '123456',
            'mat_khau_confirmation' => '123456',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'data' => [
                    'nguoi_dung' => ['id', 'ho_ten', 'email', 'vai_tro', 'trang_thai'],
                    'token',
                ],
            ]);

        $this->assertDatabaseHas('nguoi_dung', [
            'email'      => 'an@example.com',
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);
    }

    public function test_nguoi_dung_co_the_dang_nhap_va_truy_cap_thong_tin_ca_nhan(): void
    {
        NguoiDung::create([
            'ho_ten'     => 'Trần Thị Bình',
            'email'      => 'binh@example.com',
            'mat_khau'   => Hash::make('matkhau123'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        $loginRes = $this->postJson('/api/auth/dang-nhap', [
            'email'    => 'binh@example.com',
            'mat_khau' => 'matkhau123',
        ]);

        $loginRes->assertStatus(200)
            ->assertJsonStructure(['data' => ['token', 'nguoi_dung']]);

        $token = $loginRes->json('data.token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('data.email', 'binh@example.com');
    }

    public function test_luong_quen_mat_khau_va_dat_lai_mat_khau_bang_otp(): void
    {
        Mail::fake();

        NguoiDung::create([
            'ho_ten'     => 'Lê Văn Cường',
            'email'      => 'cuong@example.com',
            'mat_khau'   => Hash::make('matkhaucu'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 1,
        ]);

        $this->postJson('/api/auth/quen-mat-khau', [
            'email' => 'cuong@example.com',
        ])->assertStatus(200);

        $otpGuiDi = null;
        Mail::assertSent(MaKhoiPhucMatKhauMail::class, function (MaKhoiPhucMatKhauMail $mail) use (&$otpGuiDi) {
            $otpGuiDi = $mail->otp;
            return $mail->hasTo('cuong@example.com');
        });

        $this->assertNotEmpty($otpGuiDi);
        $this->assertDatabaseHas('ma_khoi_phuc_mat_khau', ['email' => 'cuong@example.com']);

        $this->postJson('/api/auth/dat-lai-mat-khau', [
            'email'                   => 'cuong@example.com',
            'ma_xac_thuc'             => $otpGuiDi,
            'mat_khau_moi'            => 'matkhaumoi123',
            'mat_khau_moi_confirmation' => 'matkhaumoi123',
        ])->assertStatus(200);

        $this->assertNull(MaKhoiPhucMatKhau::where('email', 'cuong@example.com')->first());

        $this->postJson('/api/auth/dang-nhap', [
            'email'    => 'cuong@example.com',
            'mat_khau' => 'matkhaumoi123',
        ])->assertStatus(200);
    }

    public function test_middleware_kiem_tra_tai_khoan_hoat_dong_chan_tai_khoan_bi_khoa(): void
    {
        $nguoiDung = NguoiDung::create([
            'ho_ten'     => 'Phạm Văn Dũng',
            'email'      => 'dung@example.com',
            'mat_khau'   => Hash::make('123456'),
            'vai_tro'    => 'nguoi_dung',
            'trang_thai' => 0,
            'ly_do_khoa' => 'Vi phạm quy định',
        ]);

        Sanctum::actingAs($nguoiDung);

        $this->getJson('/api/auth/me')
            ->assertStatus(403)
            ->assertJsonPath('code', 'ACCOUNT_LOCKED');
    }
}
