<?php

namespace Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class SeasonalAnimation extends Model
{
    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'seasonal_animations';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'code',
        'name',
        'description',
        'is_enabled',
        'auto_schedule',
        'start_month_day',
        'end_month_day',
        'intensity',
        'show_on_login',
        'show_on_app',
        'config',
        'priority',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'auto_schedule' => 'boolean',
            'show_on_login' => 'boolean',
            'show_on_app' => 'boolean',
            'config' => 'array',
            'priority' => 'integer',
        ];
    }

    /**
     * Determine whether this animation is active for a given date (manual toggle or auto-schedule).
     */
    public function isActiveForDate(?Carbon $date = null): bool
    {
        if ($this->is_enabled) {
            return true;
        }

        if (! $this->auto_schedule || ! $this->start_month_day || ! $this->end_month_day) {
            return false;
        }

        $today = ($date ?? now())->format('m-d');
        $start = $this->start_month_day;
        $end = $this->end_month_day;

        // Handle year-wrapping ranges such as 12-01 to 01-05
        if ($start > $end) {
            return $today >= $start || $today <= $end;
        }

        return $today >= $start && $today <= $end;
    }
}
