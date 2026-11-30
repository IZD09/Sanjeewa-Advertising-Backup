<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SafeReferenceCode implements ValidationRule
{
    public function __construct(
        public int $minLength = 2,
        public int $maxLength = 50
    ) {
    }

    /**
     * Validate document/transaction reference codes (alphanumeric plus -, _, /, #).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            $fail('The :attribute must be a valid reference code.');

            return;
        }

        $ref = trim($value);
        $len = strlen($ref);

        if ($len < $this->minLength || $len > $this->maxLength) {
            $fail("The :attribute must be between {$this->minLength} and {$this->maxLength} characters.");

            return;
        }

        if (! preg_match('/^[A-Za-z0-9#][A-Za-z0-9\-_\/#.\s]*$/', $ref)) {
            $fail('The :attribute contains invalid characters for a reference code.');
        }
    }
}
