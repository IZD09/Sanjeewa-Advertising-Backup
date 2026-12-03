<?php

namespace Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;

class SystemLicenseControl extends Model
{
    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'system_license_controls';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'is_manually_locked',
        'due_date',
        'grace_days',
        'monthly_fee',
        'lock_title',
        'lock_message',
        'last_paid_at',
        'last_paid_by',
        'last_payment_reference',
        'used_codes',
        'tamper_signature',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_manually_locked' => 'boolean',
            'due_date' => 'date',
            'grace_days' => 'integer',
            'monthly_fee' => 'decimal:2',
            'last_paid_at' => 'datetime',
            'used_codes' => 'array',
        ];
    }

    /**
     * Retrieve the singleton license control configuration row.
     */
    public static function current(): ?self
    {
        return self::query()->orderBy('id')->first();
    }
}
