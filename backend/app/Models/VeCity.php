<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VeCity extends Model
{
    protected $fillable = ['ve_state_id', 'name'];

    public function state(): BelongsTo
    {
        return $this->belongsTo(VeState::class, 've_state_id');
    }
}
