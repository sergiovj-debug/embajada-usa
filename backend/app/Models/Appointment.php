<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Appointment extends Model
{
    protected $fillable = [
        'user_id',
        'confirmation_code',
        'verification_token',
        'procedure_id',
        'consular_registration_id',
        'rcu_code',
        'appointment_date',
        'start_time',
        'end_time',
        'timezone',
        'user_timezone',
        'applicant_first_names',
        'applicant_last_names',
        'applicant_email',
        'applicant_phone',
        'applicant_cedula',
        'applicant_passport',
        'checklist_confirmed',
        'notes',
        'status',
        'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'appointment_date' => 'date',
            'checklist_confirmed' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function procedure(): BelongsTo
    {
        return $this->belongsTo(Procedure::class);
    }

    public function consularRegistration(): BelongsTo
    {
        return $this->belongsTo(ConsularRegistration::class);
    }
}
