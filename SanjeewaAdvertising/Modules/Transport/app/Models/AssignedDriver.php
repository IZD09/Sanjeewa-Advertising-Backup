<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\HR\Models\Staff;

class AssignedDriver extends Model
{
    /**
     * @var string
     */
    protected $table = 'assigned_driver';

    /**
     * @var bool
     */
    public $incrementing = false;

    /**
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'truck_id',
        'staff_id',
        'assigne_date',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'truck_id' => 'integer',
            'staff_id' => 'integer',
            'assigne_date' => 'date',
        ];
    }

    /**
     * Get the truck associated with this driver assignment.
     */
    public function truck(): BelongsTo
    {
        return $this->belongsTo(Truck::class, 'truck_id', 'id');
    }

    /**
     * Get the staff driver associated with this vehicle assignment.
     */
    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'staff_id', 'id');
    }
}
