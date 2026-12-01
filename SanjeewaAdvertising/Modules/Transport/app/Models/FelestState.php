<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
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
     * Resolve or create the ID for a given fleet state name.
     */
    public static function resolveId(string $stateName): int
    {
        $clean = trim($stateName) !== '' ? trim($stateName) : 'Available';
        $state = static::query()->firstOrCreate(['felest_state' => $clean]);

        return (int) $state->id;
    }
}
