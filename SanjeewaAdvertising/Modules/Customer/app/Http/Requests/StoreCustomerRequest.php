<?php

namespace Modules\Customer\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Modules\Core\Rules\SriLankanMobile;

class StoreCustomerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'mobile' => ['required', 'string', 'max:15', new SriLankanMobile(allowLandline: true), 'unique:customer,mobile'],
            'email' => ['nullable', 'email', 'max:100', 'unique:customer,email'],
            'register_at' => ['nullable', 'date'],
        ];
    }
}
