<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProcedureRequirement extends Model
{
    protected $fillable = [
        'procedure_id',
        'title_es',
        'title_en',
        'description_es',
        'description_en',
        'is_mandatory',
        'condition_label_es',
        'condition_label_en',
        'accepted_formats',
        'max_size_mb',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
            'is_active' => 'boolean',
            'max_size_mb' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function procedure(): BelongsTo
    {
        return $this->belongsTo(Procedure::class);
    }
}
