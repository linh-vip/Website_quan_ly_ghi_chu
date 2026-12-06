<?php

namespace App\Mail;

use App\Models\NguoiDung;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MaKhoiPhucMatKhauMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public NguoiDung $nguoiDung,
        public string $otp
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Mã xác nhận khôi phục mật khẩu',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.khoi-phuc-mat-khau',
        );
    }
}
