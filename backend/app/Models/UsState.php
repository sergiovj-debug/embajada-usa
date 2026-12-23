<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UsState extends Model
{
    protected $fillable = ['code', 'name', 'region'];

    public function counties(): HasMany
    {
        return $this->hasMany(UsCounty::class)->orderBy('name');
    }

    public function cities(): HasMany
    {
        return $this->hasMany(UsCity::class)->orderBy('name');
    }
}
