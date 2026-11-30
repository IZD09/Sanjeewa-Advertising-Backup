<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Carbon;

class NotFutureDate implements ValidationRule
{
    /**
     * Validate that a historical transaction/payment date is not in the future (allows up to end of today).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) && ! $value instanceof \DateTimeInterface) {
            $fail('The :attribute must be a valid date.');

            return;
        }

        try {
            $parsed = Carbon::parse($value);
        } catch (\Throwable) {
            $fail('The :attribute must be a valid date.');

            return;
        }

        if ($parsed->isAfter(now()->endOfDay())) {
            $fail('The :attribute cannot be a future date.');
        }
    }
}
