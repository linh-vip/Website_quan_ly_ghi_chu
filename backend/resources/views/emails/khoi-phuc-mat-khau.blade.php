<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Khôi phục mật khẩu</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: Arial, Helvetica, sans-serif; color: #0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);">
                    <tr>
                        <td style="background-color: #043947; padding: 24px 28px; text-align: center;">
                            <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">
                                {{ config('mail.from.name', 'Quản Lý Chi Tiêu') }}
                            </h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 28px;">
                            <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6;">
                                Xin chào <strong>{{ $nguoiDung->ho_ten }}</strong>,
                            </p>
                            <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #475569;">
                                Bạn vừa yêu cầu khôi phục mật khẩu cho tài khoản của mình. Vui lòng sử dụng mã xác nhận 6 chữ số bên dưới để đặt lại mật khẩu:
                            </p>

                            <div style="margin: 0 0 20px; padding: 16px; background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; text-align: center;">
                                <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #043947;">
                                    {{ $otp }}
                                </span>
                            </div>

                            <p style="margin: 0 0 10px; font-size: 13px; line-height: 1.6; color: #64748b;">
                                Mã xác nhận có hiệu lực trong vòng <strong>15 phút</strong>.
                            </p>
                            <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748b;">
                                Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.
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
