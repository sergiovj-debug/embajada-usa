<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProcedureCategory extends Model
{
    protected $fillable = [
        'slug',
        'name_es',
        'name_en',
        'description_es',
        'description_en',
        'icon',
        'accent_color',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function procedures(): HasMany
    {
        return $this->hasMany(Procedure::class, 'category_id');
    }

    public function activeProcedures(): HasMany
    {
        return $this->hasMany(Procedure::class, 'category_id')
            ->where('is_active', true)
            ->orderBy('sort_order');
    }
}
