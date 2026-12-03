<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FelestState extends Model
{
    /**
     * @var string
     */
    protected $table = 'felest_states';

    /**
     * @var string
     */
    protected $primaryKey = 'id';

    /**
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'felest_state',
    ];

    /**
     * Get the fleet trucks currently in this state.
     */
    public function trucks(): HasMany
    {
        return $this->hasMany(Truck::class, 'felest_states_id', 'id');
    }

    /**
     * Get the `truck_has_felest_states` pivot/history records for this state.
     */
    public function truckStateRecords(): HasMany
    {
        return $this->hasMany(TruckHasFelestState::class, 'felest_states_id', 'id');
    }

    /**
     * Get all fleet trucks associated with this state via `truck_has_felest_states`.
     */
    public function fleetTrucks(): BelongsToMany
    {
        return $this->belongsToMany(Truck::class, 'truck_has_felest_states', 'felest_states_id', 'truck_id')
            ->withPivot('change_at');
    }

    /**
     * Resolve or create the ID for a given fleet state name.
     */
    public static function resolveId(string $stateName): int
    {
        $clean = trim($stateName) !== '' ? trim($stateName) : 'Available';
        $state = static::query()->firstOrCreate(['felest_state' => $clean]);

        return (int) $state->id;
    }
}
