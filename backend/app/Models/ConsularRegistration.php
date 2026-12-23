<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ConsularRegistration extends Model
{
    protected $fillable = [
        'user_id',
        'registration_code',
        'verification_token',
        'status',
        'photo_path',
        'first_names',
        'last_names',
        'birth_place',
        'birth_date',
        'age',
        'marital_status',
        'phones',
        'email',
        'cedula_number',
        'passport_number',
        'passport_issuing_country',
        'passport_issue_date',
        'passport_expiry_date',
        'is_ivss_pensioner',
        'venezuelan_status',
        'naturalization_date',
        'gaceta_number',
        'migratory_status',
        'other_nationality',
        'academic_level',
        'profession',
        'current_occupation',
        'has_children',
        'daughters_count',
        'sons_count',
        'workplace',
        'face_shape',
        'hair_color',
        'eye_color',
        'distinguishing_marks',
        'us_entry_date',
        'us_state',
        'us_state_id',
        'us_region',
        'us_county_id',
        'us_county',
        'us_city',
        'us_city_id',
        'us_address',
        'us_zip_code',
        'us_landline',
        'us_mobile',
        'us_emergency_name',
        'us_emergency_relationship',
        'us_emergency_id',
        'us_emergency_landline',
        'us_emergency_mobile',
        've_state',
        've_state_id',
        've_city',
        've_city_id',
        've_address',
        've_zip_code',
        've_landline',
        've_mobile',
        've_emergency_name',
        've_emergency_relationship',
        've_emergency_id',
        've_emergency_landline',
        've_emergency_mobile',
        'is_minor',
        'born_abroad_without_cedula',
        'has_us_residence_doc',
        'signature_data',
        'registered_at',
        'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'passport_issue_date' => 'date',
            'passport_expiry_date' => 'date',
            'naturalization_date' => 'date',
            'us_entry_date' => 'date',
            'registered_at' => 'date',
            'age' => 'integer',
            'daughters_count' => 'integer',
            'sons_count' => 'integer',
            'is_ivss_pensioner' => 'boolean',
            'has_children' => 'boolean',
            'is_minor' => 'boolean',
            'born_abroad_without_cedula' => 'boolean',
            'has_us_residence_doc' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(RegistrationDocument::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }
}
