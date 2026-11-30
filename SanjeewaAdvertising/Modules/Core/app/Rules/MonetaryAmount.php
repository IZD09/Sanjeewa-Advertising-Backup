<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class MonetaryAmount implements ValidationRule
{
    public function __construct(
        public bool $allowZero = false,
        public float $max = 999999999.99
    ) {
    }

    /**
     * Validate a finite monetary amount with at most 2 decimal places.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_numeric($value)) {
            $fail('The :attribute must be a valid monetary amount.');

            return;
        }

        $numeric = (float) $value;

        if (! is_finite($numeric)) {
            $fail('The :attribute must be a valid finite amount.');

            return;
        }

        if ($this->allowZero ? $numeric < 0 : $numeric <= 0) {
            $fail($this->allowZero
                ? 'The :attribute cannot be negative.'
                : 'The :attribute must be greater than zero.');

            return;
        }

        if ($numeric > $this->max) {
            $fail('The :attribute exceeds the maximum allowed amount.');

            return;
        }

        $str = trim((string) $value);
        if (str_contains($str, '.')) {
            $decimals = rtrim(explode('.', $str, 2)[1], '0');
            if (strlen($decimals) > 2) {
                $fail('The :attribute may have at most 2 decimal places.');
            }
        }
    }
}
