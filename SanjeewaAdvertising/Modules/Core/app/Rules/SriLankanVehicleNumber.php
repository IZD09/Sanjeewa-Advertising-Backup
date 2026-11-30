<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SriLankanVehicleNumber implements ValidationRule
{
    /**
     * Validate Sri Lankan vehicle registration numbers (e.g. WP CAB-1234, AB-1234, 65-1234, 12 SRI 3456).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            $fail('The :attribute must be a valid Sri Lankan vehicle registration number.');

            return;
        }

        $plate = strtoupper(preg_replace('/\s+/', ' ', trim($value)) ?? '');

        $patterns = [
            // Modern provincial or non-provincial: WP CAB-1234, WP-CAB-1234, CAB-1234, SP AB 1234
            '/^(?:(?:WP|CP|SP|NW|NC|UW|SG|EP|NP)[-\s]+)?[A-Z]{2,3}[-\s]?\d{4}$/',
            // Older numeric series: 65-1234, 300-1234
            '/^\d{2,3}[-\s]\d{4}$/',
            // Vintage SRI series: 12 SRI 3456
            '/^\d{1,3}\s+SRI\s+\d{4}$/',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $plate)) {
                return;
            }
        }

        $fail('The :attribute must be a valid Sri Lankan vehicle number (e.g. WP CAB-1234 or AB-1234).');
    }
}
