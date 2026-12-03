<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\HR\Models\Staff;

class Truck extends Model
{
    /**
     * @var string
     */
    protected $table = 'truck';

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
        'register',
        'model_id',
        'felest_states_id',
        'default_staff_id',
        'current_km',
        'fuel_efficiency',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'model_id' => 'integer',
            'felest_states_id' => 'integer',
            'default_staff_id' => 'integer',
            'current_km' => 'integer',
            'fuel_efficiency' => 'float',
        ];
    }

    /**
     * Keep `felest_states_id` and `status` automatically synchronized whenever a Truck is saved.
     */
    protected static function booted(): void
    {
        static::saving(function (Truck $truck): void {
            if (! Schema::hasTable('felest_states') || ! Schema::hasColumn('truck', 'felest_states_id')) {
                return;
            }

            if ($truck->isDirty('status') || empty($truck->felest_states_id)) {
                $statusName = trim((string) ($truck->status ?: 'Available'));
                $truck->status = $statusName;
                $truck->felest_states_id = FelestState::resolveId($statusName);
            } elseif ($truck->isDirty('felest_states_id') && Schema::hasColumn('truck', 'status')) {
                $state = FelestState::query()->find((int) $truck->felest_states_id);
                if ($state) {
                    $truck->status = $state->felest_state;
                }
            }
        });

        static::saved(function (Truck $truck): void {
            if (! Schema::hasTable('truck_has_felest_states') || ! Schema::hasTable('felest_states')) {
                return;
            }

            if (
                ! $truck->wasRecentlyCreated
                && ! $truck->wasChanged('status')
                && ! $truck->wasChanged('felest_states_id')
            ) {
                return;
            }

            $stateId = ! empty($truck->felest_states_id)
                ? (int) $truck->felest_states_id
                : FelestState::resolveId((string) ($truck->status ?: 'Available'));

            if (Schema::hasColumn('truck_has_felest_states', 'id')) {
                DB::table('truck_has_felest_states')->insert([
                    'truck_id' => (int) $truck->id,
                    'felest_states_id' => $stateId,
                    'change_at' => now(),
                ]);
            } else {
                DB::table('truck_has_felest_states')->updateOrInsert(
                    [
                        'truck_id' => (int) $truck->id,
                        'felest_states_id' => $stateId,
                    ],
                    [
                        'change_at' => now(),
                    ]
                );
            }
        });
    }

    /**
     * Get the vehicle model for this truck.
     */
    public function vehicleModel(): BelongsTo
    {
        return $this->belongsTo(VehicleModel::class, 'model_id', 'id');
    }

    /**
     * Get the fleet state (`felest_states`) for this truck.
     */
    public function felestState(): BelongsTo
    {
        return $this->belongsTo(FelestState::class, 'felest_states_id', 'id');
    }

    /**
     * Get the fleet state history records (`truck_has_felest_states` table) for this truck.
     */
    public function felestStateRecords(): HasMany
    {
        return $this->hasMany(TruckHasFelestState::class, 'truck_id', 'id');
    }

    /**
     * Get all fleet states linked to this truck via `truck_has_felest_states`.
     */
    public function felestStates(): BelongsToMany
    {
        return $this->belongsToMany(FelestState::class, 'truck_has_felest_states', 'truck_id', 'felest_states_id')
            ->withPivot('change_at');
    }

    /**
     * Get the service & maintenance records (`service_history` table) for this truck.
     */
    public function serviceHistories(): HasMany
    {
        return $this->hasMany(ServiceHistory::class, 'truck_id', 'id');
    }

    /**
     * Get the default driver assigned to this truck.
     */
    public function defaultDriver(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'default_staff_id', 'id');
    }

    /**
     * Get the transport trips recorded for this truck.
     */
    public function transports(): HasMany
    {
        return $this->hasMany(Transport::class, 'truck_id', 'id');
    }

    /**
     * Get the driver assignment pivot records (`assigned_driver` table) for this truck.
     */
    public function assignedDriverRecords(): HasMany
    {
        return $this->hasMany(AssignedDriver::class, 'truck_id', 'id');
    }

    /**
     * Get all drivers assigned to this truck via the `assigned_driver` table.
     */
    public function assignedDrivers(): BelongsToMany
    {
        return $this->belongsToMany(Staff::class, 'assigned_driver', 'truck_id', 'staff_id')
            ->withPivot('assigne_date');
    }
}
