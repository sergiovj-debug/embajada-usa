<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class LegalBasis extends Model
{
    protected $table = 'legal_bases';

    protected $fillable = [
        'code',
        'jurisdiction',
        'title_es',
        'title_en',
        'citation_es',
        'citation_en',
        'summary_es',
        'summary_en',
        'official_url',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function procedures(): BelongsToMany
    {
        return $this->belongsToMany(Procedure::class, 'procedure_legal_basis')
            ->withPivot(['relevance_note_es', 'relevance_note_en']);
    }
}
