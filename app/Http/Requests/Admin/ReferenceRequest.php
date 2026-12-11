<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReferenceRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasRole('super_admin') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['barangay', 'purok'])],
            'id' => ['sometimes', 'required', 'integer'],
            'barangay_id' => ['required_if:type,purok', 'nullable', 'integer', Rule::exists('barangays', 'id')],
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required_if:type,barangay', 'nullable', 'string', 'max:10', 'alpha_dash'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
