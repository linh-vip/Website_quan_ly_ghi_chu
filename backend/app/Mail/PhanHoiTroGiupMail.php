<?php

namespace App\Mail;

use App\Models\YeuCauTroGiup;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PhanHoiTroGiupMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public YeuCauTroGiup $yeuCau,
        public bool $daMoKhoaTaiKhoan = false
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->yeuCau->ma_yeu_cau}] Phản hồi yêu cầu trợ giúp đăng nhập",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.phan-hoi-tro-giup',
        );
    }
}
