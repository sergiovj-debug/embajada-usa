<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Procedure extends Model
{
    protected $fillable = [
        'category_id',
        'slug',
        'title_es',
        'title_en',
        'short_description_es',
        'short_description_en',
        'full_content_es',
        'full_content_en',
        'important_notes_es',
        'important_notes_en',
        'status',
        'is_active',
        'requires_appointment',
        'requires_consular_registration',
        'is_free',
        'fee_usd',
        'fee_notes_es',
        'fee_notes_en',
        'processing_time_es',
        'processing_time_en',
        'delivery_method',
        'external_url',
        'external_label_es',
        'external_label_en',
        'internal_route',
        'icon',
        'sort_order',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'requires_appointment' => 'boolean',
            'requires_consular_registration' => 'boolean',
            'is_free' => 'boolean',
            'fee_usd' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProcedureCategory::class, 'category_id');
    }

    public function requirements(): HasMany
    {
        return $this->hasMany(ProcedureRequirement::class)->orderBy('sort_order');
    }

    public function activeRequirements(): HasMany
    {
        return $this->hasMany(ProcedureRequirement::class)
            ->where('is_active', true)
            ->orderBy('sort_order');
    }

    public function legalBases(): BelongsToMany
    {
        return $this->belongsToMany(LegalBasis::class, 'procedure_legal_basis')
            ->withPivot(['relevance_note_es', 'relevance_note_en'])
            ->orderBy('sort_order');
    }

    public function faqs(): HasMany
    {
        return $this->hasMany(Faq::class)->orderBy('sort_order');
    }

    public function activeFaqs(): HasMany
    {
        return $this->hasMany(Faq::class)
            ->where('is_active', true)
            ->orderBy('sort_order');
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }
}
