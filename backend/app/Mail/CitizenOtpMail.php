<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CitizenOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $code,
        public string $purpose = 'email_verification',
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Código de verificación OTP: {$this->code} · Embajada de Venezuela en EE. UU.",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.citizen-otp',
        );
    }
}
