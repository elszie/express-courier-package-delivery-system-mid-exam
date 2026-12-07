<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CourierDispatchRequest extends Model
{
    use SoftDeletes;

    protected $fillable = ['parcel_id', 'assigned_hub_id', 'status', 'queued_at', 'processed_at', 'failure_reason', 'rotation_wrapped'];

    protected function casts(): array
    {
        return [
            'status' => 'string',
            'queued_at' => 'datetime',
            'processed_at' => 'datetime',
            'rotation_wrapped' => 'boolean',
        ];
    }

    public function parcel(): BelongsTo
    {
        return $this->belongsTo(Parcel::class)->withTrashed();
    }

    public function assignedHub(): BelongsTo
    {
        return $this->belongsTo(TransitHub::class, 'assigned_hub_id')->withTrashed();
    }
}
