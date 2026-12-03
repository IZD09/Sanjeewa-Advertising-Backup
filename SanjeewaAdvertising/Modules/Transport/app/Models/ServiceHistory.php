<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceHistory extends Model
{
    /**
     * @var string
     */
    protected $table = 'service_history';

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
        'truck_id',
        'date',
        'service_at',
        'next_service',
        'services_types_id',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'truck_id' => 'integer',
            'date' => 'date',
            'service_at' => 'integer',
            'next_service' => 'integer',
            'services_types_id' => 'integer',
        ];
    }

    /**
     * Get the fleet truck associated with this service history record.
     */
    public function truck(): BelongsTo
    {
        return $this->belongsTo(Truck::class, 'truck_id', 'id');
    }

    /**
     * Get the service type (`services_types`) for this service record.
     */
    public function servicesType(): BelongsTo
    {
        return $this->belongsTo(ServicesType::class, 'services_types_id', 'id');
    }
}
