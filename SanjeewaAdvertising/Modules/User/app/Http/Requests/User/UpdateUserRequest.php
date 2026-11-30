<?php

namespace Modules\User\Http\Requests\User;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Core\Rules\SafePersonName;
use Modules\Core\Rules\SriLankanMobile;
use Modules\Core\Rules\ValidUsername;

class UpdateUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $normalized = [];

        if ($this->filled('username')) {
            $normalized['username'] = strtolower(trim((string) $this->input('username')));
        }
        if ($this->filled('first_name')) {
            $normalized['first_name'] = trim((string) $this->input('first_name'));
        }
        if ($this->filled('last_name')) {
            $normalized['last_name'] = trim((string) $this->input('last_name'));
        }
        if ($this->filled('mobile')) {
            $normalized['mobile'] = trim((string) $this->input('mobile'));
        }

        if ($normalized !== []) {
            $this->merge($normalized);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $userId = $this->route('user') ?? $this->route('id') ?? $this->input('id');

        return [
            'first_name' => ['sometimes', 'required', 'string', 'max:50', new SafePersonName()],
            'last_name' => ['sometimes', 'required', 'string', 'max:50', new SafePersonName()],
            'mobile' => [
                'sometimes',
                'required',
                'string',
                'max:15',
                new SriLankanMobile(),
                Rule::unique('users', 'mobile')->ignore($userId),
            ],
            'username' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                new ValidUsername(),
                Rule::unique('users', 'username')->ignore($userId),
            ],
            'password' => ['nullable', 'string', 'min:6', 'max:255'],
            'user_statuses_id' => ['sometimes', 'required', 'integer', 'exists:user_statuses,id'],
        ];
    }
}
