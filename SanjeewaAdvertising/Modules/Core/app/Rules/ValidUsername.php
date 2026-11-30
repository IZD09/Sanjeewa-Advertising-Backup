<?php

namespace Modules\Core\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class ValidUsername implements ValidationRule
{
    public function __construct(
        public int $minLength = 3,
        public int $maxLength = 30
    ) {
    }

    /**
     * Validate lowercase alphanumeric usernames with optional single dots or underscores.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            $fail('The :attribute must be a valid username.');

            return;
        }

        $username = trim($value);
        $len = strlen($username);

        if ($len < $this->minLength || $len > $this->maxLength) {
            $fail("The :attribute must be between {$this->minLength} and {$this->maxLength} characters.");

            return;
        }

        if (! preg_match('/^[a-z0-9](?:[a-z0-9._]*[a-z0-9])?$/', $username) || str_contains($username, '..') || str_contains($username, '__')) {
            $fail('The :attribute may only contain lowercase letters, numbers, dots, and underscores without spaces.');
        }
    }
}
