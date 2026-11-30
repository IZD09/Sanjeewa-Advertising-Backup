<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SriLankanNic implements ValidationRule
{
    /**
     * Validate old (9 digits + V/X) and new (12 digits) Sri Lankan NIC numbers.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) && ! is_numeric($value)) {
            $fail('The :attribute must be a valid Sri Lankan NIC number.');

            return;
        }

        $normalized = strtoupper(trim((string) $value));

        $isOldNic = (bool) preg_match('/^\d{9}[VX]$/', $normalized);
        $isNewNic = (bool) preg_match('/^(?:19|20)\d{10}$/', $normalized);

        if (! $isOldNic && ! $isNewNic) {
            $fail('The :attribute must be a valid Sri Lankan NIC (e.g. 951234567V or 199512345678).');
        }
    }
}
