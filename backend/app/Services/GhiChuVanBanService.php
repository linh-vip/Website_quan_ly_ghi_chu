<?php

namespace App\Services;

use App\Models\GhiChuVanBan;
use App\Models\NguoiDung;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class GhiChuVanBanService
{
    private const MAU_HOP_LE = ['mac-dinh', 'vang', 'xanh-ngoc', 'xanh-duong', 'hong', 'tim'];

    public function layDanhSach(NguoiDung $nguoiDung, array $boLoc = []): array
    {
        $baseQuery = GhiChuVanBan::query()
            ->where('nguoi_dung_id', $nguoiDung->id);

        $tongSo = (clone $baseQuery)->count();
        $soDaGhim = (clone $baseQuery)->where('ghim', true)->count();

        $query = clone $baseQuery;

        if (!empty($boLoc['tu_khoa'])) {
            $tuKhoa = trim((string) $boLoc['tu_khoa']);
            $query->where(function ($sub) use ($tuKhoa) {
                $sub->where('tieu_de', 'like', "%{$tuKhoa}%")
                    ->orWhere('noi_dung', 'like', "%{$tuKhoa}%")
                    ->orWhere('nhan', 'like', "%{$tuKhoa}%");
            });
        }

        if (!empty($boLoc['mau_sac']) && in_array($boLoc['mau_sac'], self::MAU_HOP_LE, true)) {
            $query->where('mau_sac', $boLoc['mau_sac']);
        }

        $chiGhim = filter_var($boLoc['chi_ghim'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if ($chiGhim) {
            $query->where('ghim', true);
        }

        $danhSach = $query
            ->orderByDesc('ghim')
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get();

        return [
            'danh_sach'  => $danhSach,
            'tong_so'    => $tongSo,
            'so_da_ghim' => $soDaGhim,
        ];
    }

    public function layChiTiet(NguoiDung $nguoiDung, int $id): GhiChuVanBan
    {
        return $this->timBanGhiSoHuu($nguoiDung, $id);
    }

    public function taoMoi(NguoiDung $nguoiDung, array $duLieu): GhiChuVanBan
    {
        return GhiChuVanBan::create([
            'nguoi_dung_id' => $nguoiDung->id,
            'tieu_de'       => isset($duLieu['tieu_de']) && trim($duLieu['tieu_de']) !== ''
                ? trim($duLieu['tieu_de'])
                : null,
            'noi_dung'      => $duLieu['noi_dung'],
            'mau_sac'       => $duLieu['mau_sac'] ?? 'mac-dinh',
            'ghim'          => (bool) ($duLieu['ghim'] ?? false),
            'nhan'          => isset($duLieu['nhan']) && trim($duLieu['nhan']) !== ''
                ? trim($duLieu['nhan'])
                : null,
        ]);
    }

    public function capNhat(NguoiDung $nguoiDung, int $id, array $duLieu): GhiChuVanBan
    {
        $banGhi = $this->timBanGhiSoHuu($nguoiDung, $id);

        $banGhi->update([
            'tieu_de'  => isset($duLieu['tieu_de']) && trim($duLieu['tieu_de']) !== ''
                ? trim($duLieu['tieu_de'])
                : null,
            'noi_dung' => $duLieu['noi_dung'],
            'mau_sac'  => $duLieu['mau_sac'] ?? $banGhi->mau_sac,
            'ghim'     => array_key_exists('ghim', $duLieu) ? (bool) $duLieu['ghim'] : $banGhi->ghim,
            'nhan'     => array_key_exists('nhan', $duLieu)
                ? (isset($duLieu['nhan']) && trim($duLieu['nhan']) !== '' ? trim($duLieu['nhan']) : null)
                : $banGhi->nhan,
        ]);

        return $banGhi->fresh();
    }

    public function toggleGhim(NguoiDung $nguoiDung, int $id): GhiChuVanBan
    {
        $banGhi = $this->timBanGhiSoHuu($nguoiDung, $id);
        $banGhi->update(['ghim' => !$banGhi->ghim]);

        return $banGhi->fresh();
    }

    public function xoa(NguoiDung $nguoiDung, int $id): void
    {
        $banGhi = $this->timBanGhiSoHuu($nguoiDung, $id);
        $banGhi->delete();
    }

    private function timBanGhiSoHuu(NguoiDung $nguoiDung, int $id): GhiChuVanBan
    {
        $banGhi = GhiChuVanBan::find($id);

        if (!$banGhi) {
            throw new NotFoundHttpException('Không tìm thấy ghi chú văn bản.');
        }

        if ((int) $banGhi->nguoi_dung_id !== (int) $nguoiDung->id) {
            throw new AccessDeniedHttpException('Bạn không có quyền thao tác trên ghi chú văn bản này.');
        }

        return $banGhi;
    }
}
