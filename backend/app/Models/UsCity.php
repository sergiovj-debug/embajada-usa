<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UsCity extends Model
{
    protected $fillable = ['us_state_id', 'us_county_id', 'name'];

    public function state(): BelongsTo
    {
        return $this->belongsTo(UsState::class, 'us_state_id');
    }

    public function county(): BelongsTo
    {
        return $this->belongsTo(UsCounty::class, 'us_county_id');
    }
}
