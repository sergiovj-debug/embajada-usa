<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RegistrationDocument extends Model
{
    protected $fillable = [
        'consular_registration_id',
        'requirement_type',
        'original_filename',
        'file_path',
        'mime_type',
        'size_bytes',
    ];

    public function registration(): BelongsTo
    {
        return $this->belongsTo(ConsularRegistration::class, 'consular_registration_id');
    }
}
