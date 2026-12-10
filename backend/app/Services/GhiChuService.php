<?php

namespace App\Services;

use App\Models\NguoiDung;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class GhiChuService
{
    public function layDanhSach(NguoiDung $nguoiDung, array $boLoc = []): array
    {
        $schema = $this->phanTichCotBang();
        $xemThungRac = filter_var($boLoc['thung_rac'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $soLuongThungRac = $schema['co_deleted_at']
            ? DB::table('ghi_chu_chi_tieu')
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->whereNotNull('deleted_at')
            ->count()
            : 0;

        $query = DB::table('ghi_chu_chi_tieu')
            ->leftJoin('danh_muc', 'ghi_chu_chi_tieu.danh_muc_id', '=', 'danh_muc.id')
            ->where('ghi_chu_chi_tieu.nguoi_dung_id', $nguoiDung->id);

        if ($schema['co_deleted_at']) {
            if ($xemThungRac) {
                $query->whereNotNull('ghi_chu_chi_tieu.deleted_at');
            } else {
                $query->whereNull('ghi_chu_chi_tieu.deleted_at');
            }
        }

        $loaiLoc = $boLoc['loai'] ?? $boLoc['loai_giao_dich'] ?? '';
        if (!empty($loaiLoc) && in_array($loaiLoc, ['thu', 'chi'], true)) {
            $query->where("ghi_chu_chi_tieu.{$schema['cot_loai']}", $this->chuyenLoaiSangDb($loaiLoc));
        }

        if (!empty($boLoc['danh_muc_id'])) {
            $query->where('ghi_chu_chi_tieu.danh_muc_id', (int) $boLoc['danh_muc_id']);
        }

        if (!empty($boLoc['tu_khoa'])) {
            $tuKhoa = trim($boLoc['tu_khoa']);
            $query->where(function ($sub) use ($tuKhoa, $schema) {
                if ($schema['cot_noi_dung']) {
                    $sub->where("ghi_chu_chi_tieu.{$schema['cot_noi_dung']}", 'like', "%{$tuKhoa}%");
                }
                if ($schema['cot_ten_danh_muc']) {
                    $sub->orWhere("danh_muc.{$schema['cot_ten_danh_muc']}", 'like', "%{$tuKhoa}%");
                }
            });
        }

        // Thống kê ngày chỉ tính các ghi chú đang hoạt động
        $thongKeNgay = [];
        if (!$xemThungRac) {
            $queryThongKeNgay = (clone $query);
            $this->apDungLocThangNam($queryThongKeNgay, $boLoc);

            $thongKeNgay = $queryThongKeNgay
                ->select([
                    DB::raw('DATE(ghi_chu_chi_tieu.ngay_giao_dich) as ngay'),
                    DB::raw("SUM(CASE WHEN ghi_chu_chi_tieu.{$schema['cot_loai']} IN ('chi', 'chi_tieu') THEN ghi_chu_chi_tieu.so_tien ELSE 0 END) as tong_chi"),
                    DB::raw("SUM(CASE WHEN ghi_chu_chi_tieu.{$schema['cot_loai']} IN ('thu', 'thu_nhap') THEN ghi_chu_chi_tieu.so_tien ELSE 0 END) as tong_thu"),
                ])
                ->groupBy(DB::raw('DATE(ghi_chu_chi_tieu.ngay_giao_dich)'))
                ->get()
                ->mapWithKeys(fn($row) => [
                    $row->ngay => [
                        'tong_chi' => (float) $row->tong_chi,
                        'tong_thu' => (float) $row->tong_thu,
                    ],
                ])
                ->all();
        }

        if (!$xemThungRac) {
            $coChonKhoangNgay = !empty($boLoc['tu_ngay']) && !empty($boLoc['den_ngay']);
            $mangCacNgay = [];

            if (!empty($boLoc['cac_ngay'])) {
                $mangCacNgay = is_array($boLoc['cac_ngay'])
                    ? $boLoc['cac_ngay']
                    : array_filter(array_map('trim', explode(',', (string) $boLoc['cac_ngay'])));
            }

            if (!empty($boLoc['ngay'])) {
                $query->whereDate('ghi_chu_chi_tieu.ngay_giao_dich', $boLoc['ngay']);
            } elseif ($coChonKhoangNgay) {
                $query->whereDate('ghi_chu_chi_tieu.ngay_giao_dich', '>=', $boLoc['tu_ngay'])
                    ->whereDate('ghi_chu_chi_tieu.ngay_giao_dich', '<=', $boLoc['den_ngay']);
            } elseif (!empty($mangCacNgay)) {
                $query->whereIn(DB::raw('DATE(ghi_chu_chi_tieu.ngay_giao_dich)'), $mangCacNgay);
            } else {
                $this->apDungLocThangNam($query, $boLoc);
            }
        }

        $tongHopRow = (clone $query)
            ->selectRaw("
                COUNT(*) as tong_ban_ghi,
                COALESCE(SUM(CASE WHEN ghi_chu_chi_tieu.{$schema['cot_loai']} IN ('thu', 'thu_nhap') THEN ghi_chu_chi_tieu.so_tien ELSE 0 END), 0) as tong_thu,
                COALESCE(SUM(CASE WHEN ghi_chu_chi_tieu.{$schema['cot_loai']} IN ('chi', 'chi_tieu') THEN ghi_chu_chi_tieu.so_tien ELSE 0 END), 0) as tong_chi
            ")
            ->first();

        $tongBanGhi = (int) ($tongHopRow->tong_ban_ghi ?? 0);
        $tongThu = (float) ($tongHopRow->tong_thu ?? 0);
        $tongChi = (float) ($tongHopRow->tong_chi ?? 0);

        $perPage = min(50, max(5, (int) ($boLoc['per_page'] ?? 10)));
        $page = max(1, (int) ($boLoc['page'] ?? 1));

        $danhSach = $query
            ->select([
                'ghi_chu_chi_tieu.id',
                'ghi_chu_chi_tieu.danh_muc_id',
                $schema['cot_noi_dung']
                    ? "ghi_chu_chi_tieu.{$schema['cot_noi_dung']} as noi_dung"
                    : DB::raw("'' as noi_dung"),
                'ghi_chu_chi_tieu.so_tien',
                "ghi_chu_chi_tieu.{$schema['cot_loai']} as loai_giao_dich",
                'ghi_chu_chi_tieu.ngay_giao_dich',
                $schema['co_deleted_at']
                    ? 'ghi_chu_chi_tieu.deleted_at'
                    : DB::raw('NULL as deleted_at'),
                $schema['cot_tep']
                    ? "ghi_chu_chi_tieu.{$schema['cot_tep']} as duong_dan_tep"
                    : DB::raw('NULL as duong_dan_tep'),
                $schema['cot_loai_tep']
                    ? "ghi_chu_chi_tieu.{$schema['cot_loai_tep']} as loai_tep"
                    : DB::raw('NULL as loai_tep'),
                $schema['cot_ten_danh_muc']
                    ? "danh_muc.{$schema['cot_ten_danh_muc']} as ten_danh_muc"
                    : DB::raw("'Chưa phân loại' as ten_danh_muc"),
                $schema['cot_bieu_tuong_dm']
                    ? "danh_muc.{$schema['cot_bieu_tuong_dm']} as bieu_tuong"
                    : DB::raw('NULL as bieu_tuong'),
                $schema['cot_mau_danh_muc']
                    ? "danh_muc.{$schema['cot_mau_danh_muc']} as mau_sac"
                    : DB::raw("'#043947' as mau_sac"),
            ])
            ->when(
                $xemThungRac && $schema['co_deleted_at'],
                fn($q) => $q->orderByDesc('ghi_chu_chi_tieu.deleted_at'),
                fn($q) => $q->orderByDesc('ghi_chu_chi_tieu.ngay_giao_dich')->orderByDesc('ghi_chu_chi_tieu.id')
            )
            ->forPage($page, $perPage)
            ->get()
            ->map(fn($item) => $this->dinhDangBanGhi($item))
            ->values();

        return [
            'danh_sach'          => $danhSach,
            'thong_ke_ngay'      => $thongKeNgay,
            'so_luong_thung_rac' => $soLuongThungRac,
            'tong_hop'           => [
                'tong_thu' => $tongThu,
                'tong_chi' => $tongChi,
                'so_du'    => $tongThu - $tongChi,
            ],
            'phan_trang' => [
                'current_page' => $page,
                'per_page'     => $perPage,
                'total'        => $tongBanGhi,
                'last_page'    => max(1, (int) ceil($tongBanGhi / $perPage)),
            ],
        ];
    }

    private function apDungLocThangNam($query, array $boLoc): void
    {
        if (!empty($boLoc['thang']) && !empty($boLoc['nam'])) {
            $dauThang = Carbon::createFromDate((int) $boLoc['nam'], (int) $boLoc['thang'], 1)->startOfMonth();
            $query->whereBetween('ghi_chu_chi_tieu.ngay_giao_dich', [
                $dauThang->format('Y-m-d'),
                $dauThang->copy()->endOfMonth()->format('Y-m-d'),
            ]);
            return;
        }

        if (!empty($boLoc['thang'])) {
            $query->whereMonth('ghi_chu_chi_tieu.ngay_giao_dich', (int) $boLoc['thang']);
        }
        if (!empty($boLoc['nam'])) {
            $query->whereYear('ghi_chu_chi_tieu.ngay_giao_dich', (int) $boLoc['nam']);
        }
    }

    public function layDanhMucTuyChon(NguoiDung $nguoiDung): array
    {
        $schema = $this->phanTichCotBang();

        $query = DB::table('danh_muc')
            ->where($schema['cot_nguoi_dung_dm'], $nguoiDung->id);

        if ($schema['co_deleted_at_dm']) {
            $query->whereNull('deleted_at');
        }

        return $query
            ->select([
                'id',
                $schema['cot_ten_danh_muc']
                    ? "{$schema['cot_ten_danh_muc']} as ten_danh_muc"
                    : DB::raw("'Danh mục' as ten_danh_muc"),
                $schema['cot_bieu_tuong_dm']
                    ? "{$schema['cot_bieu_tuong_dm']} as bieu_tuong"
                    : DB::raw('NULL as bieu_tuong'),
                $schema['cot_mau_danh_muc']
                    ? "{$schema['cot_mau_danh_muc']} as mau_sac"
                    : DB::raw("'#043947' as mau_sac"),
                $schema['cot_loai_dm']
                    ? "{$schema['cot_loai_dm']} as loai_giao_dich"
                    : DB::raw("NULL as loai_giao_dich"),
            ])
            ->orderByDesc('id')
            ->get()
            ->map(function ($item) {
                $item->loai_giao_dich = $item->loai_giao_dich
                    ? $this->chuyenLoaiTuDb($item->loai_giao_dich)
                    : null;
                return $item;
            })
            ->all();
    }

    public function taoMoi(NguoiDung $nguoiDung, array $duLieu, ?UploadedFile $tep = null): array
    {
        $this->kiemTraQuyenDanhMuc($nguoiDung, (int) $duLieu['danh_muc_id']);
        $schema = $this->phanTichCotBang();

        $thongTinTep = $tep ? $this->taiLenTep($nguoiDung->id, $tep) : null;

        $payload = [
            'nguoi_dung_id'     => $nguoiDung->id,
            'danh_muc_id'       => (int) $duLieu['danh_muc_id'],
            'so_tien'           => (float) $duLieu['so_tien'],
            $schema['cot_loai'] => $this->chuyenLoaiSangDb($duLieu['loai_giao_dich']),
            'ngay_giao_dich'    => Carbon::parse($duLieu['ngay_giao_dich'])->format('Y-m-d'),
        ];

        if ($schema['cot_noi_dung']) {
            $payload[$schema['cot_noi_dung']] = $duLieu['noi_dung'] ?? '';
        }
        if ($schema['cot_tep'] && $thongTinTep) {
            $payload[$schema['cot_tep']] = $thongTinTep['url'];
        }
        if ($schema['cot_loai_tep']) {
            $payload[$schema['cot_loai_tep']] = $thongTinTep
                ? $this->chuyenLoaiTepSangDb($thongTinTep['loai_tep'])
                : 'khong_co';
        }
        if (in_array('created_at', $schema['cot_ghi_chu'], true)) {
            $payload['created_at'] = now();
        }
        if (in_array('updated_at', $schema['cot_ghi_chu'], true)) {
            $payload['updated_at'] = now();
        }

        $id = DB::table('ghi_chu_chi_tieu')->insertGetId($payload);

        return $this->layChiTiet($nguoiDung, $id);
    }

    public function capNhat(NguoiDung $nguoiDung, int $id, array $duLieu, ?UploadedFile $tep = null): array
    {
        $banGhi = $this->timBanGhiCuaNguoiDung($nguoiDung, $id);
        $this->kiemTraQuyenDanhMuc($nguoiDung, (int) $duLieu['danh_muc_id']);
        $schema = $this->phanTichCotBang();

        $payload = [
            'danh_muc_id'       => (int) $duLieu['danh_muc_id'],
            'so_tien'           => (float) $duLieu['so_tien'],
            $schema['cot_loai'] => $this->chuyenLoaiSangDb($duLieu['loai_giao_dich']),
            'ngay_giao_dich'    => Carbon::parse($duLieu['ngay_giao_dich'])->format('Y-m-d'),
        ];

        if ($schema['cot_noi_dung']) {
            $payload[$schema['cot_noi_dung']] = $duLieu['noi_dung'] ?? '';
        }

        $duongDanCu = $schema['cot_tep'] ? ($banGhi->{$schema['cot_tep']} ?? null) : null;

        if ($tep) {
            if ($duongDanCu) {
                $this->xoaTepKhoiStorage($duongDanCu);
            }
            $thongTinTep = $this->taiLenTep($nguoiDung->id, $tep);
            if ($schema['cot_tep']) {
                $payload[$schema['cot_tep']] = $thongTinTep['url'];
            }
            if ($schema['cot_loai_tep']) {
                $payload[$schema['cot_loai_tep']] = $this->chuyenLoaiTepSangDb($thongTinTep['loai_tep']);
            }
        } elseif (!empty($duLieu['xoa_tep_cu']) && $duongDanCu) {
            $this->xoaTepKhoiStorage($duongDanCu);
            if ($schema['cot_tep']) {
                $payload[$schema['cot_tep']] = null;
            }
            if ($schema['cot_loai_tep']) {
                $payload[$schema['cot_loai_tep']] = 'khong_co';
            }
        }

        if (in_array('updated_at', $schema['cot_ghi_chu'], true)) {
            $payload['updated_at'] = now();
        }

        DB::table('ghi_chu_chi_tieu')
            ->where('id', $id)
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->update($payload);

        return $this->layChiTiet($nguoiDung, $id);
    }

    /**
     * Xóa mềm: chuyển ghi chú vào thùng rác, giữ nguyên tệp đính kèm
     */
    public function xoaMem(NguoiDung $nguoiDung, int $id): void
    {
        $this->timBanGhiCuaNguoiDung($nguoiDung, $id);
        $schema = $this->phanTichCotBang();

        if (!$schema['co_deleted_at']) {
            $this->xoaCung($nguoiDung, $id);
            return;
        }

        DB::table('ghi_chu_chi_tieu')
            ->where('id', $id)
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->update(['deleted_at' => now()]);
    }

    /**
     * Khôi phục ghi chú từ thùng rác
     */
    public function khoiPhuc(NguoiDung $nguoiDung, int $id): void
    {
        $banGhi = $this->timBanGhiCuaNguoiDung($nguoiDung, $id, true);
        $schema = $this->phanTichCotBang();

        if ($schema['co_deleted_at_dm']) {
            $danhMucBiXoaMem = DB::table('danh_muc')
                ->where('id', $banGhi->danh_muc_id)
                ->whereNotNull('deleted_at')
                ->exists();

            if ($danhMucBiXoaMem) {
                throw new ConflictHttpException(
                    'Danh mục của ghi chú này đang nằm trong thùng rác. Vui lòng khôi phục danh mục trước.'
                );
            }
        }

        DB::table('ghi_chu_chi_tieu')
            ->where('id', $id)
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->update(['deleted_at' => null]);
    }

    /**
     * Xóa cứng: xóa vĩnh viễn bản ghi và xóa tệp trên R2 / Local storage
     */
    public function xoaCung(NguoiDung $nguoiDung, int $id): void
    {
        $banGhi = $this->timBanGhiCuaNguoiDung($nguoiDung, $id, true);
        $schema = $this->phanTichCotBang();

        $duongDanCu = $schema['cot_tep'] ? ($banGhi->{$schema['cot_tep']} ?? null) : null;
        if ($duongDanCu) {
            $this->xoaTepKhoiStorage($duongDanCu);
        }

        DB::table('ghi_chu_chi_tieu')
            ->where('id', $id)
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->delete();
    }

    private function layChiTiet(NguoiDung $nguoiDung, int $id): array
    {
        $schema = $this->phanTichCotBang();

        $item = DB::table('ghi_chu_chi_tieu')
            ->leftJoin('danh_muc', 'ghi_chu_chi_tieu.danh_muc_id', '=', 'danh_muc.id')
            ->where('ghi_chu_chi_tieu.nguoi_dung_id', $nguoiDung->id)
            ->where('ghi_chu_chi_tieu.id', $id)
            ->select([
                'ghi_chu_chi_tieu.id',
                'ghi_chu_chi_tieu.danh_muc_id',
                $schema['cot_noi_dung']
                    ? "ghi_chu_chi_tieu.{$schema['cot_noi_dung']} as noi_dung"
                    : DB::raw("'' as noi_dung"),
                'ghi_chu_chi_tieu.so_tien',
                "ghi_chu_chi_tieu.{$schema['cot_loai']} as loai_giao_dich",
                'ghi_chu_chi_tieu.ngay_giao_dich',
                $schema['co_deleted_at']
                    ? 'ghi_chu_chi_tieu.deleted_at'
                    : DB::raw('NULL as deleted_at'),
                $schema['cot_tep']
                    ? "ghi_chu_chi_tieu.{$schema['cot_tep']} as duong_dan_tep"
                    : DB::raw('NULL as duong_dan_tep'),
                $schema['cot_loai_tep']
                    ? "ghi_chu_chi_tieu.{$schema['cot_loai_tep']} as loai_tep"
                    : DB::raw('NULL as loai_tep'),
                $schema['cot_ten_danh_muc']
                    ? "danh_muc.{$schema['cot_ten_danh_muc']} as ten_danh_muc"
                    : DB::raw("'Chưa phân loại' as ten_danh_muc"),
                $schema['cot_bieu_tuong_dm']
                    ? "danh_muc.{$schema['cot_bieu_tuong_dm']} as bieu_tuong"
                    : DB::raw('NULL as bieu_tuong'),
                $schema['cot_mau_danh_muc']
                    ? "danh_muc.{$schema['cot_mau_danh_muc']} as mau_sac"
                    : DB::raw("'#043947' as mau_sac"),
            ])
            ->first();

        return $this->dinhDangBanGhi($item);
    }

    private function dinhDangBanGhi(object $item): array
    {
        $urlTep = $item->duong_dan_tep;
        if ($urlTep && !Str::startsWith($urlTep, ['http://', 'https://'])) {
            $urlTep = asset('storage/' . ltrim($urlTep, '/'));
        }

        $loaiTep = $this->chuyenLoaiTepTuDb($item->loai_tep);
        if (!$loaiTep && $urlTep) {
            $ext = strtolower(pathinfo(parse_url($urlTep, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION));
            $loaiTep = in_array($ext, ['mp4', 'mov', 'webm'], true)
                ? 'video'
                : ($ext === 'pdf' ? 'tai_lieu' : 'image');
        }

        return [
            'id'             => (int) $item->id,
            'danh_muc_id'    => (int) $item->danh_muc_id,
            'ten_danh_muc'   => $item->ten_danh_muc ?? 'Chưa phân loại',
            'bieu_tuong'     => $item->bieu_tuong ?? null,
            'mau_sac'        => $item->mau_sac ?? '#043947',
            'noi_dung'       => $item->noi_dung ?? '',
            'so_tien'        => (float) $item->so_tien,
            'loai_giao_dich' => $this->chuyenLoaiTuDb($item->loai_giao_dich),
            'ngay_giao_dich' => Carbon::parse($item->ngay_giao_dich)->format('Y-m-d'),
            'duong_dan_tep'  => $urlTep,
            'loai_tep'       => $loaiTep,
            'deleted_at'     => $item->deleted_at ?? null,
        ];
    }

    private function timBanGhiCuaNguoiDung(NguoiDung $nguoiDung, int $id, bool $baoGomDaXoa = false): object
    {
        $schema = $this->phanTichCotBang();
        $query = DB::table('ghi_chu_chi_tieu')->where('id', $id);

        if (!$baoGomDaXoa && $schema['co_deleted_at']) {
            $query->whereNull('deleted_at');
        }

        $banGhi = $query->first();

        if (!$banGhi) {
            throw new NotFoundHttpException('Không tìm thấy ghi chú chi tiêu.');
        }

        if ((int) $banGhi->nguoi_dung_id !== (int) $nguoiDung->id) {
            throw new AccessDeniedHttpException('Bạn không có quyền thao tác trên ghi chú này.');
        }

        return $banGhi;
    }

    private function kiemTraQuyenDanhMuc(NguoiDung $nguoiDung, int $danhMucId): void
    {
        $schema = $this->phanTichCotBang();

        $query = DB::table('danh_muc')
            ->where('id', $danhMucId)
            ->where($schema['cot_nguoi_dung_dm'], $nguoiDung->id);

        if ($schema['co_deleted_at_dm']) {
            $query->whereNull('deleted_at');
        }

        if (!$query->exists()) {
            throw new AccessDeniedHttpException('Danh mục không tồn tại, đã bị xóa hoặc không thuộc quyền quản lý của bạn.');
        }
    }

    private function taiLenTep(int $nguoiDungId, UploadedFile $tep): array
    {
        $mime = $tep->getMimeType() ?? '';
        $ext = strtolower($tep->getClientOriginalExtension());
        $loaiTep = Str::startsWith($mime, 'video/')
            ? 'video'
            : (($mime === 'application/pdf' || $ext === 'pdf') ? 'tai_lieu' : 'image');
        $thuMuc = "ghi-chu/{$nguoiDungId}/" . date('Y/m');
        $tenTep = Str::uuid() . '.' . $ext;

        if (config('filesystems.disks.r2.key')) {
            $duongDan = Storage::disk('r2')->putFileAs($thuMuc, $tep, $tenTep, [
                'visibility'   => 'public',
                'CacheControl' => 'public, max-age=31536000',
                'ContentType'  => $tep->getMimeType(),
            ]);

            return [
                'url'      => Storage::disk('r2')->url($duongDan),
                'loai_tep' => $loaiTep,
            ];
        }

        $duongDan = $tep->storeAs($thuMuc, $tenTep, 'public');

        return [
            'url'      => asset('storage/' . $duongDan),
            'loai_tep' => $loaiTep,
        ];
    }

    private function xoaTepKhoiStorage(string $url): void
    {
        $path = ltrim((string) (parse_url($url, PHP_URL_PATH) ?? ''), '/');
        if ($path === '') {
            return;
        }

        if (Str::startsWith($path, 'storage/')) {
            $relative = Str::after($path, 'storage/');
            Storage::disk('public')->delete($relative);
            return;
        }

        if (config('filesystems.disks.r2.key')) {
            Storage::disk('r2')->delete($path);
        }
    }

    private function phanTichCotBang(): array
    {
        $cotGhiChu = Schema::getColumnListing('ghi_chu_chi_tieu');
        $cotDanhMuc = Schema::getColumnListing('danh_muc');

        return [
            'cot_ghi_chu'       => $cotGhiChu,
            'co_deleted_at'     => in_array('deleted_at', $cotGhiChu, true),
            'co_deleted_at_dm'  => in_array('deleted_at', $cotDanhMuc, true),
            'cot_noi_dung'      => collect(['noi_dung_ghi_chu', 'noi_dung', 'tieu_de', 'mo_ta', 'ghi_chu', 'ten_ghi_chu'])
                ->first(fn($c) => in_array($c, $cotGhiChu, true)),
            'cot_loai'          => in_array('loai_giao_dich', $cotGhiChu, true) ? 'loai_giao_dich' : 'loai',
            'cot_tep'           => collect(['duong_dan_tep', 'tep_dinh_kem', 'url_tep'])
                ->first(fn($c) => in_array($c, $cotGhiChu, true)),
            'cot_loai_tep'      => in_array('loai_tep', $cotGhiChu, true) ? 'loai_tep' : null,
            'cot_nguoi_dung_dm' => collect(['nguoi_dung_id', 'id_nguoi_dung', 'user_id'])
                ->first(fn($c) => in_array($c, $cotDanhMuc, true)) ?? 'nguoi_dung_id',
            'cot_ten_danh_muc'  => collect(['ten_danh_muc', 'ten', 'tieu_de'])
                ->first(fn($c) => in_array($c, $cotDanhMuc, true)),
            'cot_loai_dm'       => collect(['loai_giao_dich', 'loai'])
                ->first(fn($c) => in_array($c, $cotDanhMuc, true)),
            'cot_bieu_tuong_dm' => collect(['bieu_tuong', 'icon'])
                ->first(fn($c) => in_array($c, $cotDanhMuc, true)),
            'cot_mau_danh_muc'  => collect(['mau_sac', 'ma_mau', 'color'])
                ->first(fn($c) => in_array($c, $cotDanhMuc, true)),
        ];
    }

    private function chuyenLoaiSangDb(string $loai): string
    {
        return match ($loai) {
            'thu', 'thu_nhap' => 'thu_nhap',
            default           => 'chi_tieu',
        };
    }

    private function chuyenLoaiTuDb(?string $loai): string
    {
        return match ($loai) {
            'thu', 'thu_nhap' => 'thu',
            default           => 'chi',
        };
    }

    private function chuyenLoaiTepSangDb(?string $loaiTep): string
    {
        return match ($loaiTep) {
            'image', 'hinh_anh' => 'hinh_anh',
            'video'             => 'video',
            default             => 'khong_co',
        };
    }

    private function chuyenLoaiTepTuDb(?string $loaiTep): ?string
    {
        return match ($loaiTep) {
            'hinh_anh', 'image' => 'image',
            'video'             => 'video',
            default             => null,
        };
    }
}
