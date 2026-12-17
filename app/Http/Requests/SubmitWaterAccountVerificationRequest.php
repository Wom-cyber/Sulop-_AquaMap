<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SubmitWaterAccountVerificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('consumer') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'account_number' => ['required', 'string', 'max:30'],
            'consumer_name' => ['required', 'string', 'max:255'],
            'service_address' => ['required', 'string', 'max:255'],
            'classification_id' => [
                'required',
                'integer',
                Rule::exists('consumer_classifications', 'id')->where('is_active', true),
            ],
        ];
    }
}
