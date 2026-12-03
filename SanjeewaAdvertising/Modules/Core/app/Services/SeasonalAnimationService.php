<?php

namespace Modules\Core\Services;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;
use Modules\Core\Models\SeasonalAnimation;

class SeasonalAnimationService
{
    /**
     * Check whether the seasonal_animations table is available.
     */
    protected function hasTable(): bool
    {
        try {
            return Schema::hasTable('seasonal_animations');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Return all seasonal animation presets ordered by priority.
     *
     * @return Collection<int, SeasonalAnimation>
     */
    public function allPresets(): Collection
    {
        if (! $this->hasTable()) {
            return new Collection;
        }

        return SeasonalAnimation::query()
            ->orderBy('priority')
            ->orderBy('id')
            ->get();
    }

    /**
     * Resolve the highest-priority active seasonal animation payload for the given UI context.
     *
     * @return array<string, mixed>|null
     */
    public function getActiveForContext(string $context = 'app', ?Carbon $date = null): ?array
    {
        if (! $this->hasTable()) {
            return null;
        }

        $date = $date ?? now();
        $presets = $this->allPresets();

        /** @var SeasonalAnimation|null $active */
        $active = $presets->first(function (SeasonalAnimation $animation) use ($context, $date): bool {
            if ($context === 'login' && ! $animation->show_on_login) {
                return false;
            }
            if ($context === 'app' && ! $animation->show_on_app) {
                return false;
            }

            return $animation->isActiveForDate($date);
        });

        if (! $active) {
            return null;
        }

        return [
            'id' => $active->id,
            'code' => $active->code,
            'name' => $active->name,
            'intensity' => $active->intensity,
            'config' => is_array($active->config) ? $active->config : [],
        ];
    }

    /**
     * Update a seasonal animation preset configuration.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function updatePreset(SeasonalAnimation $animation, array $attributes): SeasonalAnimation
    {
        $animation->fill([
            'is_enabled' => (bool) ($attributes['is_enabled'] ?? $animation->is_enabled),
            'auto_schedule' => (bool) ($attributes['auto_schedule'] ?? $animation->auto_schedule),
            'start_month_day' => $attributes['start_month_day'] ?? $animation->start_month_day,
            'end_month_day' => $attributes['end_month_day'] ?? $animation->end_month_day,
            'intensity' => $attributes['intensity'] ?? $animation->intensity,
            'show_on_login' => (bool) ($attributes['show_on_login'] ?? $animation->show_on_login),
            'show_on_app' => (bool) ($attributes['show_on_app'] ?? $animation->show_on_app),
        ]);
        $animation->save();

        return $animation->fresh();
    }
}
