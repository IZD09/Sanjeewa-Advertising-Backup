<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SafeBankAccount implements ValidationRule
{
    /**
     * Validate bank account numbers (digits with optional spaces or hyphens, 6-24 digits).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) && ! is_numeric($value)) {
            $fail('The :attribute must be a valid bank account number.');

            return;
        }

        $raw = trim((string) $value);

        if (! preg_match('/^[0-9\s\-]+$/', $raw)) {
            $fail('The :attribute may only contain digits, spaces, and hyphens.');

            return;
        }

        $digitsOnly = preg_replace('/\D+/', '', $raw) ?? '';
        $len = strlen($digitsOnly);

        if ($len < 6 || $len > 24) {
            $fail('The :attribute must contain between 6 and 24 digits.');
        }
    }
}
