<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CivilRegistryApplication extends Model
{
    protected $fillable = [
        'user_id',
        'type',
        'application_code',
        'verification_token',
        'status',
        'form_data',
        'signature_data',
        'admin_notes',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'form_data' => 'array',
            'submitted_at' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
