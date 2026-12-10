<?php

namespace App\Services;

use App\Models\NguoiDung;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ThongKeService
{
    public function layThongKeTongQuan(NguoiDung $nguoiDung, array $boLoc = []): array
    {
        $thang = (int) ($boLoc['thang'] ?? now()->month);
        $nam = (int) ($boLoc['nam'] ?? now()->year);
        $loaiLoc = $boLoc['loai'] ?? 'tat_ca';

        $cotGhiChu = Schema::getColumnListing('ghi_chu_chi_tieu');
        $cotDanhMuc = Schema::getColumnListing('danh_muc');
        $coDeletedAt = in_array('deleted_at', $cotGhiChu, true);

        $cotLoai = in_array('loai_giao_dich', $cotGhiChu, true) ? 'loai_giao_dich' : 'loai';
        $cotNoiDung = collect(['noi_dung_ghi_chu', 'noi_dung', 'tieu_de', 'mo_ta', 'ghi_chu', 'ten_ghi_chu'])
            ->first(fn ($c) => in_array($c, $cotGhiChu, true));
        $cotTenDm = collect(['ten_danh_muc', 'ten', 'tieu_de'])
            ->first(fn ($c) => in_array($c, $cotDanhMuc, true));
        $cotBieuTuongDm = collect(['bieu_tuong', 'icon'])
            ->first(fn ($c) => in_array($c, $cotDanhMuc, true));
        $cotMauDm = collect(['mau_sac', 'ma_mau', 'color'])
            ->first(fn ($c) => in_array($c, $cotDanhMuc, true));

        $dauThang = Carbon::createFromDate($nam, $thang, 1)->startOfMonth();
        $ngayDauThang = $dauThang->format('Y-m-d');
        $ngayCuoiThang = $dauThang->copy()->endOfMonth()->format('Y-m-d');
        $soNgayTrongThang = $dauThang->daysInMonth;

        $queryKy = DB::table('ghi_chu_chi_tieu')
            ->where('nguoi_dung_id', $nguoiDung->id)
            ->when($coDeletedAt, fn ($q) => $q->whereNull('deleted_at'))
            ->whereBetween('ngay_giao_dich', [$ngayDauThang, $ngayCuoiThang]);

        $tongQuan = (clone $queryKy)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN {$cotLoai} IN ('thu', 'thu_nhap') THEN so_tien ELSE 0 END), 0) as tong_thu,
                COALESCE(SUM(CASE WHEN {$cotLoai} IN ('chi', 'chi_tieu') THEN so_tien ELSE 0 END), 0) as tong_chi,
                COUNT(*) as so_giao_dich
            ")
            ->first();

        $tongThu = (float) ($tongQuan->tong_thu ?? 0);
        $tongChi = (float) ($tongQuan->tong_chi ?? 0);
        $soGiaoDich = (int) ($tongQuan->so_giao_dich ?? 0);

        // Biểu đồ biến động theo ngày trong tháng
        $bieuThucNgay = DB::getDriverName() === 'sqlite'
            ? "CAST(strftime('%d', ngay_giao_dich) AS INTEGER)"
            : 'DAY(ngay_giao_dich)';

        $duLieuTheoNgay = (clone $queryKy)
            ->select([
                DB::raw("{$bieuThucNgay} as ngay"),
                DB::raw("SUM(CASE WHEN {$cotLoai} IN ('thu', 'thu_nhap') THEN so_tien ELSE 0 END) as thu"),
                DB::raw("SUM(CASE WHEN {$cotLoai} IN ('chi', 'chi_tieu') THEN so_tien ELSE 0 END) as chi"),
            ])
            ->groupBy(DB::raw($bieuThucNgay))
            ->get()
            ->keyBy('ngay');

        $bieuDoNgay = [];
        for ($d = 1; $d <= $soNgayTrongThang; $d++) {
            $row = $duLieuTheoNgay->get($d);
            $bieuDoNgay[] = [
                'ngay' => $d,
                'nhan' => sprintf('%02d/%02d', $d, $thang),
                'thu'  => (float) ($row->thu ?? 0),
                'chi'  => (float) ($row->chi ?? 0),
            ];
        }

        // Tỷ trọng theo danh mục
        $loaiTyTrong = $loaiLoc === 'thu' ? 'thu_nhap' : 'chi_tieu';
        $tyTrongRaw = DB::table('ghi_chu_chi_tieu')
            ->leftJoin('danh_muc', 'ghi_chu_chi_tieu.danh_muc_id', '=', 'danh_muc.id')
            ->where('ghi_chu_chi_tieu.nguoi_dung_id', $nguoiDung->id)
            ->when($coDeletedAt, fn ($q) => $q->whereNull('ghi_chu_chi_tieu.deleted_at'))
            ->whereBetween('ghi_chu_chi_tieu.ngay_giao_dich', [$ngayDauThang, $ngayCuoiThang])
            ->where("ghi_chu_chi_tieu.{$cotLoai}", $loaiTyTrong)
            ->select([
                'ghi_chu_chi_tieu.danh_muc_id',
                $cotTenDm ? "danh_muc.{$cotTenDm} as ten_danh_muc" : DB::raw("'Chưa phân loại' as ten_danh_muc"),
                $cotBieuTuongDm ? "danh_muc.{$cotBieuTuongDm} as bieu_tuong" : DB::raw('NULL as bieu_tuong'),
                $cotMauDm ? "danh_muc.{$cotMauDm} as mau_sac" : DB::raw("'#043947' as mau_sac"),
                DB::raw('SUM(ghi_chu_chi_tieu.so_tien) as tong_tien'),
                DB::raw('COUNT(*) as so_luong'),
            ])
            ->groupBy([
                'ghi_chu_chi_tieu.danh_muc_id',
                ...($cotTenDm ? ["danh_muc.{$cotTenDm}"] : []),
                ...($cotBieuTuongDm ? ["danh_muc.{$cotBieuTuongDm}"] : []),
                ...($cotMauDm ? ["danh_muc.{$cotMauDm}"] : []),
            ])
            ->orderByDesc('tong_tien')
            ->get();

        $tongNhomTyTrong = (float) $tyTrongRaw->sum('tong_tien');
        $tyTrongDanhMuc = $tyTrongRaw->map(function ($item) use ($tongNhomTyTrong) {
            $tien = (float) $item->tong_tien;
            return [
                'danh_muc_id'  => (int) $item->danh_muc_id,
                'ten_danh_muc' => $item->ten_danh_muc ?? 'Chưa phân loại',
                'bieu_tuong'   => $item->bieu_tuong ?? null,
                'mau_sac'      => $item->mau_sac ?? '#043947',
                'tong_tien'    => $tien,
                'so_luong'     => (int) $item->so_luong,
                'ty_le'        => $tongNhomTyTrong > 0 ? round(($tien / $tongNhomTyTrong) * 100, 1) : 0,
            ];
        })->values();

        // 5 ghi chú thu chi gần đây nhất trong kỳ
        $queryGanDay = DB::table('ghi_chu_chi_tieu')
            ->leftJoin('danh_muc', 'ghi_chu_chi_tieu.danh_muc_id', '=', 'danh_muc.id')
            ->where('ghi_chu_chi_tieu.nguoi_dung_id', $nguoiDung->id)
            ->when($coDeletedAt, fn ($q) => $q->whereNull('ghi_chu_chi_tieu.deleted_at'))
            ->whereBetween('ghi_chu_chi_tieu.ngay_giao_dich', [$ngayDauThang, $ngayCuoiThang]);

        if (in_array($loaiLoc, ['thu', 'chi'], true)) {
            $queryGanDay->where("ghi_chu_chi_tieu.{$cotLoai}", $loaiLoc === 'thu' ? 'thu_nhap' : 'chi_tieu');
        }

        $giaoDichGanDay = $queryGanDay
            ->select([
                'ghi_chu_chi_tieu.id',
                'ghi_chu_chi_tieu.danh_muc_id',
                $cotNoiDung ? "ghi_chu_chi_tieu.{$cotNoiDung} as noi_dung" : DB::raw("'' as noi_dung"),
                'ghi_chu_chi_tieu.so_tien',
                "ghi_chu_chi_tieu.{$cotLoai} as loai_giao_dich",
                'ghi_chu_chi_tieu.ngay_giao_dich',
                $cotTenDm ? "danh_muc.{$cotTenDm} as ten_danh_muc" : DB::raw("'Chưa phân loại' as ten_danh_muc"),
                $cotBieuTuongDm ? "danh_muc.{$cotBieuTuongDm} as bieu_tuong" : DB::raw('NULL as bieu_tuong'),
                $cotMauDm ? "danh_muc.{$cotMauDm} as mau_sac" : DB::raw("'#043947' as mau_sac"),
            ])
            ->orderByDesc('ghi_chu_chi_tieu.ngay_giao_dich')
            ->orderByDesc('ghi_chu_chi_tieu.id')
            ->limit(5)
            ->get()
            ->map(fn ($item) => [
                'id'             => (int) $item->id,
                'danh_muc_id'    => (int) $item->danh_muc_id,
                'ten_danh_muc'   => $item->ten_danh_muc ?? 'Chưa phân loại',
                'bieu_tuong'     => $item->bieu_tuong ?? null,
                'mau_sac'        => $item->mau_sac ?? '#043947',
                'noi_dung'       => $item->noi_dung ?? '',
                'so_tien'        => (float) $item->so_tien,
                'loai_giao_dich' => in_array($item->loai_giao_dich, ['thu', 'thu_nhap'], true) ? 'thu' : 'chi',
                'ngay_giao_dich' => Carbon::parse($item->ngay_giao_dich)->format('Y-m-d'),
            ])
            ->values();

        return [
            'tong_quan' => [
                'tong_thu'     => $tongThu,
                'tong_chi'     => $tongChi,
                'so_du'        => $tongThu - $tongChi,
                'so_giao_dich' => $soGiaoDich,
            ],
            'bieu_do_ngay'      => $bieuDoNgay,
            'ty_trong_danh_muc' => $tyTrongDanhMuc,
            'giao_dich_gan_day' => $giaoDichGanDay,
        ];
    }
}