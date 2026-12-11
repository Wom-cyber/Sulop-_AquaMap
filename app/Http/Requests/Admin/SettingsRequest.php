<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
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
            'warning_overdue_months' => ['required', 'integer', 'min:1', 'lte:disconnection_overdue_months'],
            'disconnection_overdue_months' => ['required', 'integer', 'min:1'],
            'gcash_service_fee' => ['required', 'numeric', 'min:0'],
            'tolerance_gcash_amount' => ['required', 'numeric', 'min:0'],
            'max_login_attempts' => ['required', 'integer', 'min:1', 'max:30'],
            'session_timeout_minutes' => ['required', 'integer', 'min:5', 'max:1440'],
            'high_consumption_cubic_meters' => ['required', 'numeric', 'min:1'],
            'email_notifications_enabled' => ['sometimes', 'in:0,1'],
        ];
    }
}
