<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WaterRateRequest extends FormRequest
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
            'classification_id' => ['required', 'integer', Rule::exists('consumer_classifications', 'id')],
            'effective_date' => ['required', 'date'],
            'minimum_charge' => ['required', 'numeric', 'min:0'],
            'minimum_cubic_meters' => ['required', 'integer', 'min:0'],
            'excess_rate' => ['required', 'numeric', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'totp_code' => ['required', 'digits:6'],
        ];
    }
}
