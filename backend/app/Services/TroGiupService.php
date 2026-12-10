<?php

namespace App\Services;

use App\Mail\PhanHoiTroGiupMail;
use App\Models\NguoiDung;
use App\Models\YeuCauTroGiup;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class TroGiupService
{
    private const NHAN_LOAI_VAN_DE = [
        'tai_khoan_bi_khoa'   => 'Tài khoản bị khóa',
        'khong_nhan_duoc_otp' => 'Không nhận được mã OTP',
        'loi_dang_nhap'       => 'Lỗi đăng nhập',
        'khac'                => 'Vấn đề khác',
    ];

    public function guiYeuCau(array $validated, ?UploadedFile $anhMinhChung = null): YeuCauTroGiup
    {
        $emailLienHe = trim($validated['email_lien_he']);
        $emailChuan = mb_strtolower($emailLienHe);
        $nguoiDung = NguoiDung::whereRaw('LOWER(email) = ?', [$emailChuan])->first();

        $urlAnh = $anhMinhChung
            ? $this->taiLenAnhMinhChung($anhMinhChung)
            : null;

        $tieuDe = trim((string) ($validated['tieu_de'] ?? ''));
        if ($tieuDe === '') {
            $tieuDe = self::NHAN_LOAI_VAN_DE[$validated['loai_van_de']] ?? 'Yêu cầu trợ giúp đăng nhập';
        }

        return YeuCauTroGiup::create([
            'ma_yeu_cau'     => $this->taoMaYeuCauDuyNhat(),
            'nguoi_dung_id'  => $nguoiDung?->id,
            'ho_ten'         => mb_substr(trim($validated['ho_ten']), 0, 100),
            'email_lien_he'  => $emailLienHe,
            'loai_van_de'    => $validated['loai_van_de'],
            'tieu_de'        => $tieuDe,
            'noi_dung'       => trim($validated['noi_dung']),
            'anh_minh_chung' => $urlAnh,
            'trang_thai'     => 'cho_xu_ly',
        ]);
    }

    public function danhSachAdmin(array $boLoc = []): array
    {
        $query = YeuCauTroGiup::query();

        if (!empty($boLoc['trang_thai'])) {
            $query->where('trang_thai', (string) $boLoc['trang_thai']);
        }

        if (!empty($boLoc['loai_van_de'])) {
            $query->where('loai_van_de', (string) $boLoc['loai_van_de']);
        }

        if (!empty($boLoc['tu_khoa'])) {
            $tuKhoa = trim((string) $boLoc['tu_khoa']);
            $query->where(function ($q) use ($tuKhoa) {
                $q->where('email_lien_he', 'like', "%{$tuKhoa}%")
                    ->orWhere('ma_yeu_cau', 'like', "%{$tuKhoa}%")
                    ->orWhere('ho_ten', 'like', "%{$tuKhoa}%")
                    ->orWhere('tieu_de', 'like', "%{$tuKhoa}%");
            });
        }

        $perPage = min(50, max(5, (int) ($boLoc['per_page'] ?? 10)));
        $paginator = $query
            ->orderByRaw("CASE WHEN trang_thai = 'cho_xu_ly' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->paginate($perPage);

        $items = collect($paginator->items());
        $emails = $items->pluck('email_lien_he')
            ->map(fn ($e) => mb_strtolower(trim($e)))
            ->unique()
            ->values();

        $nguoiDungMap = $emails->isEmpty()
            ? collect()
            : NguoiDung::whereIn(DB::raw('LOWER(email)'), $emails)
                ->get()
                ->keyBy(fn ($u) => mb_strtolower(trim($u->email)));

        $danhSach = $items->map(function (YeuCauTroGiup $item) use ($nguoiDungMap) {
            $emailKey = mb_strtolower(trim($item->email_lien_he));
            /** @var NguoiDung|null $user */
            $user = $nguoiDungMap->get($emailKey);

            return [
                'id'                 => $item->id,
                'ma_yeu_cau'         => $item->ma_yeu_cau,
                'ho_ten'             => $item->ho_ten,
                'email_lien_he'      => $item->email_lien_he,
                'loai_van_de'        => $item->loai_van_de,
                'tieu_de'            => $item->tieu_de,
                'noi_dung'           => $item->noi_dung,
                'anh_minh_chung'     => $item->anh_minh_chung,
                'trang_thai'         => $item->trang_thai,
                'phan_hoi_admin'     => $item->phan_hoi_admin,
                'admin_xu_ly_id'     => $item->admin_xu_ly_id,
                'thoi_gian_xu_ly'    => $item->thoi_gian_xu_ly?->toISOString(),
                'created_at'         => $item->created_at?->toISOString(),
                'tai_khoan_khop'     => $user ? [
                    'id'         => $user->id,
                    'ho_ten'     => $user->ho_ten,
                    'trang_thai' => (int) $user->trang_thai,
                    'bi_khoa'    => (int) $user->trang_thai === 0,
                    'ly_do_khoa' => $user->ly_do_khoa,
                ] : null,
            ];
        })->values();

        return [
            'data'               => $danhSach,
            'so_luong_cho_xu_ly' => YeuCauTroGiup::where('trang_thai', 'cho_xu_ly')->count(),
            'phan_trang'         => [
                'current_page' => $paginator->currentPage(),
                'per_page'     => $paginator->perPage(),
                'total'        => $paginator->total(),
                'last_page'    => $paginator->lastPage(),
            ],
        ];
    }

    public function giaiQuyet(int $id, array $validated, int $adminId): array
    {
        $yeuCau = YeuCauTroGiup::findOrFail($id);
        $daMoKhoa = false;

        DB::transaction(function () use ($adminId, $validated, $yeuCau, &$daMoKhoa) {
            if (!empty($validated['mo_khoa_tai_khoan'])) {
                $nguoiDung = NguoiDung::whereRaw('LOWER(email) = ?', [mb_strtolower(trim($yeuCau->email_lien_he))])->first();
                if ($nguoiDung && (int) $nguoiDung->trang_thai === 0) {
                    $nguoiDung->update([
                        'trang_thai' => 1,
                        'ly_do_khoa' => null,
                    ]);
                    $daMoKhoa = true;
                }
            }

            $yeuCau->update([
                'trang_thai'      => $validated['trang_thai'],
                'phan_hoi_admin'  => trim($validated['phan_hoi_admin']),
                'admin_xu_ly_id'  => $adminId,
                'thoi_gian_xu_ly' => now(),
            ]);
        });

        $yeuCauMoi = $yeuCau->fresh();
        $emailDaGui = true;

        try {
            Mail::to($yeuCau->email_lien_he)->send(new PhanHoiTroGiupMail($yeuCauMoi, $daMoKhoa));
        } catch (\Throwable $e) {
            $emailDaGui = false;
            Log::error('Gửi email phản hồi trợ giúp thất bại', [
                'ma_yeu_cau' => $yeuCau->ma_yeu_cau,
                'email'      => $yeuCau->email_lien_he,
                'error'      => $e->getMessage(),
            ]);
        }

        return [
            'message' => $emailDaGui
                ? 'Đã cập nhật xử lý và gửi email phản hồi cho người dùng.'
                : 'Đã cập nhật xử lý (lưu ý: gửi email phản hồi chưa thành công).',
            'data'         => $yeuCauMoi,
            'da_mo_khoa'   => $daMoKhoa,
            'email_da_gui' => $emailDaGui,
        ];
    }

    private function taoMaYeuCauDuyNhat(): string
    {
        do {
            $ma = 'TG-' . strtoupper(Str::random(6));
        } while (YeuCauTroGiup::where('ma_yeu_cau', $ma)->exists());

        return $ma;
    }

    private function taiLenAnhMinhChung(UploadedFile $tep): string
    {
        $thuMuc = 'tro-giup/' . date('Y/m');
        $ext = $tep->getClientOriginalExtension() ?: 'webp';
        $tenTep = Str::uuid() . '.' . $ext;

        if (config('filesystems.disks.r2.key')) {
            $duongDan = Storage::disk('r2')->putFileAs($thuMuc, $tep, $tenTep, [
                'visibility'   => 'public',
                'CacheControl' => 'public, max-age=31536000',
                'ContentType'  => $tep->getMimeType(),
            ]);

            return Storage::disk('r2')->url($duongDan);
        }

        $duongDan = $tep->storeAs($thuMuc, $tenTep, 'public');
        return asset('storage/' . $duongDan);
    }
}
