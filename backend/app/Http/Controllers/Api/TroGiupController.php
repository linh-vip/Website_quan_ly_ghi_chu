<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PhanHoiTroGiupMail;
use App\Models\NguoiDung;
use App\Models\YeuCauTroGiup;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class TroGiupController extends Controller
{
    public function kiemTraEmail(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:150'],
        ], [
            'email.required' => 'Vui lòng nhập địa chỉ email tài khoản.',
            'email.email'    => 'Địa chỉ email không hợp lệ.',
        ]);

        $emailChuan = mb_strtolower(trim($validated['email']));
        $nguoiDung = NguoiDung::whereRaw('LOWER(email) = ?', [$emailChuan])->first();

        if (!$nguoiDung) {
            return response()->json([
                'message' => 'Email này không tồn tại trong hệ thống. Vui lòng kiểm tra lại.',
                'errors'  => [
                    'email' => ['Email này không tồn tại trong hệ thống. Vui lòng kiểm tra lại.'],
                ],
            ], 422);
        }

        $yeuCauChoXuLy = YeuCauTroGiup::whereRaw('LOWER(email_lien_he) = ?', [$emailChuan])
            ->where('trang_thai', 'cho_xu_ly')
            ->orderByDesc('created_at')
            ->get([
                'id',
                'ma_yeu_cau',
                'ho_ten',
                'email_lien_he',
                'loai_van_de',
                'tieu_de',
                'noi_dung',
                'anh_minh_chung',
                'trang_thai',
                'created_at',
            ]);

        return response()->json([
            'message' => $yeuCauChoXuLy->isNotEmpty()
                ? 'Tài khoản của bạn đang có yêu cầu trợ giúp chưa được xử lý.'
                : 'Email hợp lệ. Bạn có thể tạo yêu cầu trợ giúp mới.',
            'data' => [
                'nguoi_dung' => [
                    'ho_ten'     => $nguoiDung->ho_ten,
                    'email'      => $nguoiDung->email,
                    'trang_thai' => (int) $nguoiDung->trang_thai,
                    'bi_khoa'    => (int) $nguoiDung->trang_thai === 0,
                ],
                'co_yeu_cau_cho_xu_ly' => $yeuCauChoXuLy->isNotEmpty(),
                'yeu_cau_cho_xu_ly'    => $yeuCauChoXuLy,
            ],
        ]);
    }

    public function guiYeuCau(Request $request)
    {
        $validated = $request->validate([
            'ho_ten'         => ['nullable', 'string', 'max:100'],
            'email_lien_he'  => ['required', 'email', 'max:150'],
            'loai_van_de'    => ['required', 'string', 'in:tai_khoan_bi_khoa,khong_nhan_duoc_otp,khac'],
            'tieu_de'        => ['required', 'string', 'max:200'],
            'noi_dung'       => ['required', 'string', 'max:2000'],
            'anh_minh_chung' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:10240'],
        ], [
            'email_lien_he.required' => 'Vui lòng nhập email tài khoản.',
            'email_lien_he.email'    => 'Địa chỉ email không hợp lệ.',
            'loai_van_de.required'   => 'Vui lòng chọn loại vấn đề.',
            'loai_van_de.in'         => 'Loại vấn đề không hợp lệ.',
            'tieu_de.required'       => 'Vui lòng nhập tiêu đề yêu cầu.',
            'noi_dung.required'      => 'Vui lòng nhập nội dung chi tiết.',
            'anh_minh_chung.image'   => 'Tệp đính kèm phải là hình ảnh hợp lệ.',
            'anh_minh_chung.mimes'   => 'Ảnh minh chứng chỉ hỗ trợ JPG, PNG, WEBP, GIF.',
            'anh_minh_chung.max'     => 'Dung lượng ảnh minh chứng tối đa 10MB.',
        ]);

        $emailChuan = mb_strtolower(trim($validated['email_lien_he']));
        $nguoiDung = NguoiDung::whereRaw('LOWER(email) = ?', [$emailChuan])->first();

        if (!$nguoiDung) {
            return response()->json([
                'message' => 'Email này không tồn tại trong hệ thống. Vui lòng kiểm tra lại.',
                'errors'  => [
                    'email_lien_he' => ['Email này không tồn tại trong hệ thống. Vui lòng kiểm tra lại.'],
                ],
            ], 422);
        }

        $daCoChoXuLy = YeuCauTroGiup::whereRaw('LOWER(email_lien_he) = ?', [$emailChuan])
            ->where('trang_thai', 'cho_xu_ly')
            ->exists();

        if ($daCoChoXuLy) {
            return response()->json([
                'message' => 'Tài khoản này đang có yêu cầu trợ giúp chưa được xử lý. Vui lòng chờ quản trị viên phản hồi trước khi tạo yêu cầu mới.',
            ], 422);
        }

        $urlAnh = $request->hasFile('anh_minh_chung')
            ? $this->taiLenAnhMinhChung($request->file('anh_minh_chung'))
            : null;

        $yeuCau = YeuCauTroGiup::create([
            'ma_yeu_cau'     => $this->taoMaYeuCauDuyNhat(),
            'ho_ten'         => mb_substr($nguoiDung->ho_ten, 0, 100),
            'email_lien_he'  => $nguoiDung->email,
            'loai_van_de'    => $validated['loai_van_de'],
            'tieu_de'        => trim($validated['tieu_de']),
            'noi_dung'       => trim($validated['noi_dung']),
            'anh_minh_chung' => $urlAnh,
            'trang_thai'     => 'cho_xu_ly',
        ]);

        return response()->json([
            'message' => 'Đã gửi yêu cầu trợ giúp thành công.',
            'data'    => $yeuCau,
        ], 201);
    }

    public function danhSachAdmin(Request $request)
    {
        $query = YeuCauTroGiup::query();

        if ($request->filled('trang_thai')) {
            $query->where('trang_thai', $request->string('trang_thai')->toString());
        }

        if ($request->filled('loai_van_de')) {
            $query->where('loai_van_de', $request->string('loai_van_de')->toString());
        }

        if ($request->filled('tu_khoa')) {
            $tuKhoa = trim($request->string('tu_khoa')->toString());
            $query->where(function ($q) use ($tuKhoa) {
                $q->where('email_lien_he', 'like', "%{$tuKhoa}%")
                    ->orWhere('ma_yeu_cau', 'like', "%{$tuKhoa}%")
                    ->orWhere('ho_ten', 'like', "%{$tuKhoa}%")
                    ->orWhere('tieu_de', 'like', "%{$tuKhoa}%");
            });
        }

        $perPage = min(50, max(5, (int) $request->input('per_page', 10)));
        $paginator = $query
            ->orderByRaw("CASE WHEN trang_thai = 'cho_xu_ly' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->paginate($perPage);

        $items = collect($paginator->items());
        $emails = $items->pluck('email_lien_he')
            ->map(fn($e) => mb_strtolower(trim($e)))
            ->unique()
            ->values();

        $nguoiDungMap = $emails->isEmpty()
            ? collect()
            : NguoiDung::whereIn(DB::raw('LOWER(email)'), $emails)
                ->get()
                ->keyBy(fn($u) => mb_strtolower(trim($u->email)));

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

        return response()->json([
            'data'              => $danhSach,
            'so_luong_cho_xu_ly' => YeuCauTroGiup::where('trang_thai', 'cho_xu_ly')->count(),
            'phan_trang'        => [
                'current_page' => $paginator->currentPage(),
                'per_page'     => $paginator->perPage(),
                'total'        => $paginator->total(),
                'last_page'    => $paginator->lastPage(),
            ],
        ]);
    }

    public function giaiQuyet(Request $request, int $id)
    {
        $validated = $request->validate([
            'trang_thai'        => ['required', 'string', 'in:da_giai_quyet,tu_choi'],
            'phan_hoi_admin'    => ['required', 'string', 'max:2000'],
            'mo_khoa_tai_khoan' => ['nullable', 'boolean'],
        ], [
            'trang_thai.required'     => 'Vui lòng chọn trạng thái xử lý.',
            'trang_thai.in'           => 'Trạng thái xử lý không hợp lệ.',
            'phan_hoi_admin.required' => 'Vui lòng nhập nội dung phản hồi gửi người dùng.',
        ]);

        $yeuCau = YeuCauTroGiup::findOrFail($id);
        $daMoKhoa = false;

        DB::transaction(function () use ($request, $validated, $yeuCau, &$daMoKhoa) {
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
                'trang_thai'     => $validated['trang_thai'],
                'phan_hoi_admin' => trim($validated['phan_hoi_admin']),
                'admin_xu_ly_id' => $request->user()->id,
                'thoi_gian_xu_ly' => now(),
            ]);
        });

        $emailDaGui = true;
        try {
            Mail::to($yeuCau->email_lien_he)->send(new PhanHoiTroGiupMail($yeuCau->fresh(), $daMoKhoa));
        } catch (\Throwable $e) {
            $emailDaGui = false;
            Log::error('Gửi email phản hồi trợ giúp thất bại', [
                'ma_yeu_cau' => $yeuCau->ma_yeu_cau,
                'email'      => $yeuCau->email_lien_he,
                'error'      => $e->getMessage(),
            ]);
        }

        return response()->json([
            'message' => $emailDaGui
                ? 'Đã cập nhật xử lý và gửi email phản hồi cho người dùng.'
                : 'Đã cập nhật xử lý (lưu ý: gửi email phản hồi chưa thành công).',
            'data'         => $yeuCau->fresh(),
            'da_mo_khoa'   => $daMoKhoa,
            'email_da_gui' => $emailDaGui,
        ]);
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
