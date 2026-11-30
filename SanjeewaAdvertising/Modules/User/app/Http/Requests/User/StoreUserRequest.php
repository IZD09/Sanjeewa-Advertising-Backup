<?php

namespace Modules\User\Http\Requests\User;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Modules\Core\Rules\SafePersonName;
use Modules\Core\Rules\SriLankanMobile;
use Modules\Core\Rules\ValidUsername;
use Modules\User\Models\User;

class StoreUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * Only authenticated administrators can create new users.
     */
    public function authorize(): bool
    {
        // 1. Authenticated administrator via 'admin' guard
        if (Auth::guard('admin')->check()) {
            return (int) Auth::guard('admin')->user()->admin_statuses_id === 1;
        }

        // 2. Authenticated user via 'web' guard with admin privileges or User Control permission
        if (Auth::guard('web')->check()) {
            /** @var User $user */
            $user = Auth::guard('web')->user();

            return $user->username === 'admin' || $user->canAccessModule('User Control');
        }

        return false;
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
        return [
            'first_name' => ['required', 'string', 'max:50', new SafePersonName()],
            'last_name' => ['required', 'string', 'max:50', new SafePersonName()],
            'mobile' => ['required', 'string', 'max:15', new SriLankanMobile(), 'unique:users,mobile'],
            'username' => ['required', 'string', 'max:30', new ValidUsername(), 'unique:users,username'],
            'password' => ['required', 'string', 'min:6', 'max:255'],
            'user_statuses_id' => ['required', 'integer', 'exists:user_statuses,id'],
        ];
    }
}
