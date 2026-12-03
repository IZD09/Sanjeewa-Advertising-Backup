<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TruckHasFelestState extends Model
{
    /**
     * @var string
     */
    protected $table = 'truck_has_felest_states';

    /**
     * @var string
     */
    protected $primaryKey = 'id';

    /**
     * @var bool
     */
    public $incrementing = true;

    /**
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'truck_id',
        'felest_states_id',
        'change_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'truck_id' => 'integer',
            'felest_states_id' => 'integer',
            'change_at' => 'datetime',
        ];
    }

    /**
     * Get the fleet truck associated with this state record.
     */
    public function truck(): BelongsTo
    {
        return $this->belongsTo(Truck::class, 'truck_id', 'id');
    }

    /**
     * Get the fleet state (`felest_states`) associated with this record.
     */
    public function felestState(): BelongsTo
    {
        return $this->belongsTo(FelestState::class, 'felest_states_id', 'id');
    }
}
