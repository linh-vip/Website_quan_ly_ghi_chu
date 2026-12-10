<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Phản hồi yêu cầu trợ giúp</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: Arial, Helvetica, sans-serif; color: #0f172a;">
    @php
        $nhanTrangThai = match ($yeuCau->trang_thai) {
            'da_giai_quyet' => 'Đã giải quyết',
            'tu_choi'       => 'Từ chối',
            default         => 'Chờ xử lý',
        };
        $mauTrangThai = match ($yeuCau->trang_thai) {
            'da_giai_quyet' => '#059669',
            'tu_choi'       => '#e11d48',
            default         => '#d97706',
        };
        $nhanLoaiVanDe = match ($yeuCau->loai_van_de) {
            'tai_khoan_bi_khoa'   => 'Tài khoản bị khóa',
            'khong_nhan_duoc_otp' => 'Không nhận được mã OTP khôi phục mật khẩu',
            'loi_dang_nhap'       => 'Lỗi đăng nhập',
            default               => 'Vấn đề đăng nhập khác',
        };
    @endphp

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);">
                    <tr>
                        <td style="background-color: #043947; padding: 24px 28px; text-align: center;">
                            <h1 style="margin: 0; font-size: 19px; font-weight: 700; color: #ffffff;">
                                {{ config('mail.from.name', 'Quản Lý Chi Tiêu') }}
                            </h1>
                            <p style="margin: 6px 0 0; font-size: 13px; color: #cbd5e1;">
                                Phản hồi yêu cầu trợ giúp đăng nhập
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 28px;">
                            <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6;">
                                Xin chào <strong>{{ $yeuCau->ho_ten }}</strong>,
                            </p>
                            <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #475569;">
                                Quản trị viên đã xem xét và phản hồi yêu cầu trợ giúp của bạn với thông tin chi tiết như sau:
                            </p>

                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 18px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px;">
                                <tr>
                                    <td style="padding: 4px 0; font-size: 13px; color: #64748b; width: 130px;">Mã yêu cầu:</td>
                                    <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #043947;">{{ $yeuCau->ma_yeu_cau }}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 4px 0; font-size: 13px; color: #64748b;">Loại vấn đề:</td>
                                    <td style="padding: 4px 0; font-size: 13px; color: #0f172a;">{{ $nhanLoaiVanDe }}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 4px 0; font-size: 13px; color: #64748b;">Tiêu đề:</td>
                                    <td style="padding: 4px 0; font-size: 13px; font-weight: 600; color: #0f172a;">{{ $yeuCau->tieu_de }}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 4px 0; font-size: 13px; color: #64748b;">Trạng thái:</td>
                                    <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: {{ $mauTrangThai }};">{{ $nhanTrangThai }}</td>
                                </tr>
                            </table>

                            <div style="margin-bottom: 18px; padding: 14px 16px; background-color: #f0f9ff; border-left: 4px solid #043947; border-radius: 8px;">
                                <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #043947;">
                                    Phản hồi từ Quản trị viên
                                </p>
                                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #0f172a; white-space: pre-line;">{{ $yeuCau->phan_hoi_admin }}</p>
                            </div>

                            @if($daMoKhoaTaiKhoan)
                                <div style="margin-bottom: 16px; padding: 12px 14px; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; font-size: 13px; color: #065f46;">
                                    <strong>Thông báo:</strong> Tài khoản của bạn đã được mở khóa. Bạn có thể đăng nhập lại hệ thống ngay bây giờ.
                                </div>
                            @endif

                            <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748b;">
                                Nếu vẫn gặp sự cố, bạn có thể gửi lại yêu cầu mới tại trang Trợ giúp đăng nhập.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 16px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
                            Email tự động từ hệ thống {{ config('mail.from.name', 'Quản Lý Chi Tiêu') }}. Vui lòng không trả lời email này.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
