<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UsCounty extends Model
{
    protected $fillable = ['us_state_id', 'name'];

    public function state(): BelongsTo
    {
        return $this->belongsTo(UsState::class, 'us_state_id');
    }

    public function cities(): HasMany
    {
        return $this->hasMany(UsCity::class)->orderBy('name');
    }
}
