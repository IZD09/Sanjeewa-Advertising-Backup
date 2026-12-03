<?php

namespace Modules\Transport\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServicesType extends Model
{
    /**
     * @var string
     */
    protected $table = 'services_types';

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
        'services_type',
    ];

    /**
     * Get all service history records for this service type.
     */
    public function serviceHistories(): HasMany
    {
        return $this->hasMany(ServiceHistory::class, 'services_types_id', 'id');
    }

    /**
     * Resolve or create a `services_types.id` by service type name.
     */
    public static function resolveId(string $name): int
    {
        $clean = trim($name) !== '' ? trim($name) : 'Full Service';

        $record = static::firstOrCreate(['services_type' => $clean]);

        return (int) $record->id;
    }
}
