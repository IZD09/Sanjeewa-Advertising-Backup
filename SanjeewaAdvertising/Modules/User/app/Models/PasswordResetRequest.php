<?php

namespace Modules\User\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PasswordResetRequest extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_EXPIRED = 'expired';

    public const CODE_TTL_MINUTES = 15;

    public const MAX_ATTEMPTS = 5;

    /**
     * @var string
     */
    protected $table = 'password_reset_requests';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'username',
        'mobile',
        'status',
        'code_hash',
        'attempts',
        'approved_by_admin_id',
        'approved_by_name',
        'rejection_reason',
        'request_ip',
        'approved_at',
        'expires_at',
        'completed_at',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'code_hash',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'attempts' => 'integer',
            'approved_by_admin_id' => 'integer',
            'approved_at' => 'datetime',
            'expires_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }
}
