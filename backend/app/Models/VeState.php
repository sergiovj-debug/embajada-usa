<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VeState extends Model
{
    protected $fillable = ['code', 'name'];

    public function cities(): HasMany
    {
        return $this->hasMany(VeCity::class)->orderBy('name');
    }
}
