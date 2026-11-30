<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SafePersonName implements ValidationRule
{
    /**
     * Validate human names (Unicode letters, spaces, dots, hyphens, and apostrophes).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            $fail('The :attribute must be a valid name.');

            return;
        }

        $name = trim($value);

        if ($name === '' || ! preg_match('/^[\p{L}\p{M}][\p{L}\p{M}\s.\'\-]*$/u', $name)) {
            $fail('The :attribute may only contain letters, spaces, dots, hyphens, or apostrophes.');
        }
    }
}
