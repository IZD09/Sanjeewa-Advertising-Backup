<?php

namespace Modules\Admin\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Core\Rules\SafePersonName;
use Modules\Core\Rules\SriLankanMobile;
use Modules\Core\Rules\ValidUsername;

class UpdateAdminRequest extends FormRequest
{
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
        if ($this->filled('email')) {
            $normalized['email'] = strtolower(trim((string) $this->input('email')));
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
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $adminId = $this->route('admin') ?? $this->route('id') ?? $this->input('id');

        return [
            'first_name' => ['sometimes', 'required', 'string', 'max:45', new SafePersonName()],
            'last_name' => ['sometimes', 'required', 'string', 'max:45', new SafePersonName()],
            'username' => [
                'sometimes',
                'required',
                'string',
                'max:45',
                new ValidUsername(3, 45),
                Rule::unique('admins', 'username')->ignore($adminId),
            ],
            'password' => ['nullable', 'string', 'min:6', 'max:255'],
            'mobile' => [
                'sometimes',
                'required',
                'string',
                'max:15',
                new SriLankanMobile(),
                Rule::unique('admins', 'mobile')->ignore($adminId),
            ],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:100',
                Rule::unique('admins', 'email')->ignore($adminId),
            ],
            'admin_statuses_id' => ['sometimes', 'required', 'integer', 'exists:admin_statuses,id'],
            'admin_types_id' => ['sometimes', 'required', 'integer', 'exists:admin_types,id'],
        ];
    }
}
