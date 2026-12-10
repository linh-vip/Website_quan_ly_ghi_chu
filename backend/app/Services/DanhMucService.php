<?php

namespace App\Services;

use App\Models\NguoiDung;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class DanhMucService
{
    public function layDanhSach(NguoiDung $nguoiDung, array $boLoc = []): array
    {
        $schema = $this->phanTichCotBang();
        $cotNguoiDung = $schema['cot_nguoi_dung'];
        $xemThungRac = filter_var($boLoc['thung_rac'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $soLuongThungRac = $schema['co_deleted_at']
            ? DB::table('danh_muc')
                ->where($cotNguoiDung, $nguoiDung->id)
                ->whereNotNull('deleted_at')
                ->count()
            : 0;

        // Danh mục đang hoạt động của người dùng (dùng cho thống kê 3 tab)
        $activeQuery = DB::table('danh_muc')
            ->where("danh_muc.{$cotNguoiDung}", $nguoiDung->id);
        if ($schema['co_deleted_at']) {
            $activeQuery->whereNull('danh_muc.deleted_at');
        }

        $tatCaHoatDong = (clone $activeQuery)->get();
        $soDanhMucChi = $schema['cot_loai']
            ? $tatCaHoatDong->filter(fn ($item) => $this->chuyenLoaiTuDb($item->{$schema['cot_loai']} ?? null) === 'chi')->count()
            : $tatCaHoatDong->count();
        $soDanhMucThu = $schema['cot_loai']
            ? $tatCaHoatDong->filter(fn ($item) => $this->chuyenLoaiTuDb($item->{$schema['cot_loai']} ?? null) === 'thu')->count()
            : 0;

        // Query chính hiển thị theo chế độ Hoạt động hoặc Thùng rác
        $baseQuery = DB::table('danh_muc')
            ->where("danh_muc.{$cotNguoiDung}", $nguoiDung->id);

        if ($schema['co_deleted_at']) {
            if ($xemThungRac) {
                $baseQuery->whereNotNull('danh_muc.deleted_at');
            } else {
                $baseQuery->whereNull('danh_muc.deleted_at');
            }
        }

        if (!$xemThungRac && !empty($boLoc['loai']) && in_array($boLoc['loai'], ['thu', 'chi'], true) && $schema['cot_loai']) {
            $baseQuery->where("danh_muc.{$schema['cot_loai']}", $this->chuyenLoaiSangDb($boLoc['loai']));
        }

        if (!empty($boLoc['tu_khoa'])) {
            $tuKhoa = trim($boLoc['tu_khoa']);
            $baseQuery->where(function ($q) use ($tuKhoa, $schema) {
                $q->where("danh_muc.{$schema['cot_ten']}", 'like', "%{$tuKhoa}%");
                if ($schema['cot_mo_ta']) {
                    $q->orWhere("danh_muc.{$schema['cot_mo_ta']}", 'like', "%{$tuKhoa}%");
                }
            });
        }

        // Chỉ thống kê các ghi chú chưa bị xóa mềm
        $querySuDung = DB::table('ghi_chu_chi_tieu')
            ->where('nguoi_dung_id', $nguoiDung->id);
        if ($schema['co_deleted_at_gc']) {
            $querySuDung->whereNull('deleted_at');
        }

        $thongKeSuDung = $querySuDung
            ->select([
                'danh_muc_id',
                DB::raw('COUNT(*) as so_ghi_chu'),
                DB::raw('SUM(so_tien) as tong_tien'),
            ])
            ->groupBy('danh_muc_id')
            ->get()
            ->keyBy('danh_muc_id');

        $danhSach = $baseQuery
            ->select([
                'danh_muc.id',
                "danh_muc.{$cotNguoiDung} as nguoi_dung_id",
                "danh_muc.{$schema['cot_ten']} as ten_danh_muc",
                $schema['cot_loai']
                    ? "danh_muc.{$schema['cot_loai']} as loai_giao_dich"
                    : DB::raw("'chi' as loai_giao_dich"),
                $schema['cot_bieu_tuong']
                    ? "danh_muc.{$schema['cot_bieu_tuong']} as bieu_tuong"
                    : DB::raw('NULL as bieu_tuong'),
                $schema['cot_mau']
                    ? "danh_muc.{$schema['cot_mau']} as mau_sac"
                    : DB::raw("'#043947' as mau_sac"),
                $schema['cot_mo_ta']
                    ? "danh_muc.{$schema['cot_mo_ta']} as mo_ta"
                    : DB::raw("'' as mo_ta"),
                $schema['co_deleted_at']
                    ? 'danh_muc.deleted_at'
                    : DB::raw('NULL as deleted_at'),
            ])
            ->when(
                $xemThungRac && $schema['co_deleted_at'],
                fn ($q) => $q->orderByDesc('danh_muc.deleted_at'),
                fn ($q) => $q->orderByDesc('danh_muc.id')
            )
            ->get()
            ->map(function ($item) use ($thongKeSuDung) {
                $suDung = $thongKeSuDung->get($item->id);

                return [
                    'id'             => (int) $item->id,
                    'ten_danh_muc'   => $item->ten_danh_muc,
                    'loai_giao_dich' => $this->chuyenLoaiTuDb($item->loai_giao_dich),
                    'bieu_tuong'     => $item->bieu_tuong ?: null,
                    'mau_sac'        => $item->mau_sac ?: '#043947',
                    'mo_ta'          => $item->mo_ta ?? '',
                    'la_mac_dinh'    => false,
                    'so_ghi_chu'     => (int) ($suDung->so_ghi_chu ?? 0),
                    'tong_tien'      => (float) ($suDung->tong_tien ?? 0),
                    'deleted_at'     => $item->deleted_at ?? null,
                ];
            })
            ->values();

        return [
            'danh_sach'          => $danhSach,
            'so_luong_thung_rac' => $soLuongThungRac,
            'thong_ke'           => [
                'tong_danh_muc'   => $tatCaHoatDong->count(),
                'so_danh_muc_chi' => $soDanhMucChi,
                'so_danh_muc_thu' => $soDanhMucThu,
            ],
        ];
    }

    public function taoMoi(NguoiDung $nguoiDung, array $duLieu): array
    {
        $schema = $this->phanTichCotBang();
        $this->kiemTraTrungTen($nguoiDung, $duLieu['ten_danh_muc'], $duLieu['loai_giao_dich'], $schema);

        $bieuTuong = trim((string) ($duLieu['bieu_tuong'] ?? '')) ?: 'tag';

        $payload = [
            $schema['cot_nguoi_dung'] => $nguoiDung->id,
            $schema['cot_ten']        => trim($duLieu['ten_danh_muc']),
        ];

        if ($schema['cot_loai']) {
            $payload[$schema['cot_loai']] = $this->chuyenLoaiSangDb($duLieu['loai_giao_dich']);
        }
        if ($schema['cot_bieu_tuong']) {
            $payload[$schema['cot_bieu_tuong']] = $bieuTuong;
        }
        if ($schema['cot_mau']) {
            $payload[$schema['cot_mau']] = strtoupper($duLieu['mau_sac']);
        }
        if ($schema['cot_mo_ta']) {
            $payload[$schema['cot_mo_ta']] = trim((string) ($duLieu['mo_ta'] ?? ''));
        }
        if (in_array('created_at', $schema['tat_ca_cot'], true)) {
            $payload['created_at'] = now();
        }
        if (in_array('updated_at', $schema['tat_ca_cot'], true)) {
            $payload['updated_at'] = now();
        }

        $id = DB::table('danh_muc')->insertGetId($payload);

        return [
            'id'             => (int) $id,
            'ten_danh_muc'   => trim($duLieu['ten_danh_muc']),
            'loai_giao_dich' => $duLieu['loai_giao_dich'],
            'bieu_tuong'     => $bieuTuong,
            'mau_sac'        => strtoupper($duLieu['mau_sac']),
            'mo_ta'          => trim((string) ($duLieu['mo_ta'] ?? '')),
            'la_mac_dinh'    => false,
            'so_ghi_chu'     => 0,
            'tong_tien'      => 0,
        ];
    }

    public function capNhat(NguoiDung $nguoiDung, int $id, array $duLieu): array
    {
        $schema = $this->phanTichCotBang();
        $danhMuc = $this->timDanhMucSoHuu($nguoiDung, $id, $schema);

        $this->kiemTraTrungTen($nguoiDung, $duLieu['ten_danh_muc'], $duLieu['loai_giao_dich'], $schema, $id);

        $bieuTuong = trim((string) ($duLieu['bieu_tuong'] ?? '')) ?: 'tag';

        $payload = [
            $schema['cot_ten'] => trim($duLieu['ten_danh_muc']),
        ];

        if ($schema['cot_loai']) {
            $payload[$schema['cot_loai']] = $this->chuyenLoaiSangDb($duLieu['loai_giao_dich']);
        }
        if ($schema['cot_bieu_tuong']) {
            $payload[$schema['cot_bieu_tuong']] = $bieuTuong;
        }
        if ($schema['cot_mau']) {
            $payload[$schema['cot_mau']] = strtoupper($duLieu['mau_sac']);
        }
        if ($schema['cot_mo_ta']) {
            $payload[$schema['cot_mo_ta']] = trim((string) ($duLieu['mo_ta'] ?? ''));
        }
        if (in_array('updated_at', $schema['tat_ca_cot'], true)) {
            $payload['updated_at'] = now();
        }

        DB::table('danh_muc')
            ->where('id', $id)
            ->where($schema['cot_nguoi_dung'], $nguoiDung->id)
            ->update($payload);

        return [
            'id'             => (int) $danhMuc->id,
            'ten_danh_muc'   => trim($duLieu['ten_danh_muc']),
            'loai_giao_dich' => $duLieu['loai_giao_dich'],
            'bieu_tuong'     => $bieuTuong,
            'mau_sac'        => strtoupper($duLieu['mau_sac']),
            'mo_ta'          => trim((string) ($duLieu['mo_ta'] ?? '')),
            'la_mac_dinh'    => false,
        ];
    }

    /**
     * Xóa mềm danh mục (chỉ chặn nếu đang có ghi chú hoạt động gắn với danh mục này)
     */
    public function xoaMem(NguoiDung $nguoiDung, int $id): void
    {
        $schema = $this->phanTichCotBang();
        $this->timDanhMucSoHuu($nguoiDung, $id, $schema);

        $queryGhiChu = DB::table('ghi_chu_chi_tieu')
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->where('danh_muc_id', $id);
        if ($schema['co_deleted_at_gc']) {
            $queryGhiChu->whereNull('deleted_at');
        }

        $soGhiChuHoatDong = $queryGhiChu->count();
        if ($soGhiChuHoatDong > 0) {
            throw new ConflictHttpException(
                "Danh mục này đang gắn với {$soGhiChuHoatDong} ghi chú hoạt động. Vui lòng chuyển hoặc xóa các ghi chú liên quan trước."
            );
        }

        if (!$schema['co_deleted_at']) {
            $this->xoaCung($nguoiDung, $id);
            return;
        }

        DB::table('danh_muc')
            ->where('id', $id)
            ->where($schema['cot_nguoi_dung'], $nguoiDung->id)
            ->update(['deleted_at' => now()]);
    }

    /**
     * Khôi phục danh mục từ thùng rác
     */
    public function khoiPhuc(NguoiDung $nguoiDung, int $id): void
    {
        $schema = $this->phanTichCotBang();
        $danhMuc = $this->timDanhMucSoHuu($nguoiDung, $id, $schema, true);

        $ten = $danhMuc->{$schema['cot_ten']} ?? '';
        $loai = $schema['cot_loai'] ? $this->chuyenLoaiTuDb($danhMuc->{$schema['cot_loai']} ?? null) : 'chi';
        $this->kiemTraTrungTen($nguoiDung, $ten, $loai, $schema, $id);

        DB::table('danh_muc')
            ->where('id', $id)
            ->where($schema['cot_nguoi_dung'], $nguoiDung->id)
            ->update(['deleted_at' => null]);
    }

    /**
     * Xóa cứng danh mục (chặn nếu còn bất kỳ ghi chú nào kể cả trong thùng rác đang tham chiếu)
     */
    public function xoaCung(NguoiDung $nguoiDung, int $id): void
    {
        $schema = $this->phanTichCotBang();
        $this->timDanhMucSoHuu($nguoiDung, $id, $schema, true);

        $tongGhiChuLienQuan = DB::table('ghi_chu_chi_tieu')
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->where('danh_muc_id', $id)
            ->count();

        if ($tongGhiChuLienQuan > 0) {
            throw new ConflictHttpException(
                "Không thể xóa vĩnh viễn vì còn {$tongGhiChuLienQuan} ghi chú (bao gồm cả trong thùng rác) đang thuộc danh mục này."
            );
        }

        DB::table('danh_muc')
            ->where('id', $id)
            ->where($schema['cot_nguoi_dung'], $nguoiDung->id)
            ->delete();
    }

    private function timDanhMucSoHuu(NguoiDung $nguoiDung, int $id, array $schema, bool $baoGomDaXoa = false): object
    {
        $query = DB::table('danh_muc')->where('id', $id);

        if (!$baoGomDaXoa && $schema['co_deleted_at']) {
            $query->whereNull('deleted_at');
        }

        $danhMuc = $query->first();

        if (!$danhMuc) {
            throw new NotFoundHttpException('Không tìm thấy danh mục.');
        }

        if ((int) ($danhMuc->{$schema['cot_nguoi_dung']} ?? 0) !== (int) $nguoiDung->id) {
            throw new AccessDeniedHttpException('Bạn không có quyền thao tác trên danh mục này.');
        }

        return $danhMuc;
    }

    private function kiemTraTrungTen(
        NguoiDung $nguoiDung,
        string $tenDanhMuc,
        string $loaiGiaoDich,
        array $schema,
        ?int $loaiTruId = null
    ): void {
        $query = DB::table('danh_muc')
            ->where($schema['cot_nguoi_dung'], $nguoiDung->id)
            ->whereRaw("LOWER({$schema['cot_ten']}) = ?", [mb_strtolower(trim($tenDanhMuc))]);

        if ($schema['co_deleted_at']) {
            $query->whereNull('deleted_at');
        }

        if ($schema['cot_loai']) {
            $query->where($schema['cot_loai'], $this->chuyenLoaiSangDb($loaiGiaoDich));
        }

        if ($loaiTruId !== null) {
            $query->where('id', '!=', $loaiTruId);
        }

        if ($query->exists()) {
            $nhanLoai = $this->chuyenLoaiTuDb($loaiGiaoDich) === 'thu' ? 'khoản thu' : 'khoản chi';
            throw new ConflictHttpException("Tên danh mục \"{$tenDanhMuc}\" đã tồn tại trong nhóm {$nhanLoai}.");
        }
    }

    private function phanTichCotBang(): array
    {
        $cot = Schema::getColumnListing('danh_muc');
        $cotGhiChu = Schema::getColumnListing('ghi_chu_chi_tieu');

        return [
            'tat_ca_cot'       => $cot,
            'co_deleted_at'    => in_array('deleted_at', $cot, true),
            'co_deleted_at_gc' => in_array('deleted_at', $cotGhiChu, true),
            'cot_nguoi_dung'   => collect(['nguoi_dung_id', 'id_nguoi_dung', 'user_id'])
                ->first(fn ($c) => in_array($c, $cot, true)) ?? 'nguoi_dung_id',
            'cot_ten'          => collect(['ten_danh_muc', 'ten', 'tieu_de'])
                ->first(fn ($c) => in_array($c, $cot, true)) ?? 'ten_danh_muc',
            'cot_loai'         => collect(['loai_giao_dich', 'loai'])
                ->first(fn ($c) => in_array($c, $cot, true)),
            'cot_bieu_tuong'   => collect(['bieu_tuong', 'icon'])
                ->first(fn ($c) => in_array($c, $cot, true)),
            'cot_mau'          => collect(['mau_sac', 'ma_mau', 'color'])
                ->first(fn ($c) => in_array($c, $cot, true)),
            'cot_mo_ta'        => collect(['mo_ta', 'ghi_chu', 'description'])
                ->first(fn ($c) => in_array($c, $cot, true)),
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
}