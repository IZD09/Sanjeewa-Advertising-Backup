<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SriLankanMobile implements ValidationRule
{
    public function __construct(
        public bool $allowLandline = false
    ) {
    }

    /**
     * Validate that the attribute is a valid Sri Lankan mobile (or optionally landline) number.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) && ! is_numeric($value)) {
            $fail('The :attribute must be a valid Sri Lankan phone number.');

            return;
        }

        $digits = preg_replace('/[\s\-()]+/', '', trim((string) $value)) ?? '';

        if (str_starts_with($digits, '+94')) {
            $digits = '0' . substr($digits, 3);
        } elseif (str_starts_with($digits, '94') && strlen($digits) === 11) {
            $digits = '0' . substr($digits, 2);
        }

        $isMobile = (bool) preg_match('/^07[01245678]\d{7}$/', $digits);
        if ($isMobile) {
            return;
        }

        if ($this->allowLandline && preg_match('/^0(?:11|2[134567]|3[12345678]|4[157]|5[12457]|6[3567]|81|91)\d{7}$/', $digits)) {
            return;
        }

        $message = $this->allowLandline
            ? 'The :attribute must be a valid Sri Lankan mobile or landline number (e.g. 0771234567 or 0112345678).'
            : 'The :attribute must be a valid Sri Lankan mobile number (e.g. 0771234567 or +94771234567).';

        $fail($message);
    }
}
