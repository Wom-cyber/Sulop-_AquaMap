<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreHouseholdRequest extends FormRequest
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
            'consumer_id' => [
                'required',
                'integer',
                Rule::exists('consumers', 'id')->whereNull('deleted_at'),
                Rule::unique('households', 'consumer_id')->whereNull('deleted_at'),
            ],
            'barangay_id' => ['required', 'integer', Rule::exists('barangays', 'id')],
            'purok_id' => ['required', 'integer', Rule::exists('puroks', 'id')],
            'address' => ['nullable', 'string', 'max:255'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ];
    }
}
