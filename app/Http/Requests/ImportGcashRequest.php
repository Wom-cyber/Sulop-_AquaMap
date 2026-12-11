<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportGcashRequest extends FormRequest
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
            'email_text' => ['nullable', 'string', 'max:100000'],
            'email_file' => ['nullable', 'file', 'mimes:eml,txt', 'max:10240'],
            'payment_file' => ['nullable', 'file', 'mimes:csv,xls,xlsx', 'max:10240'],
            'source' => ['required', Rule::in(['paste', 'eml', 'spreadsheet'])],
        ];
    }
}
