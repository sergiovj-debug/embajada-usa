<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HolidayClosure extends Model
{
    protected $fillable = [
        'date',
        'name_es',
        'name_en',
        'country',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'is_active' => 'boolean',
        ];
    }
}
