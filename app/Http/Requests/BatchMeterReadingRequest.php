<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BatchMeterReadingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['super_admin', 'staff']) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'billing_period_id' => ['required', 'integer', Rule::exists('billing_periods', 'id')],
            'barangay_id' => ['required', 'integer', Rule::exists('barangays', 'id')],
            'purok_id' => ['required', 'integer', Rule::exists('puroks', 'id')],
            'readings' => ['required', 'array', 'min:1'],
            'readings.*.household_id' => ['required', 'integer', Rule::exists('households', 'id')],
            'readings.*.current_reading' => ['required', 'numeric', 'min:0'],
        ];
    }
}
