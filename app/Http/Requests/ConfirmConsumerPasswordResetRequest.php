<?php

namespace App\Http\Requests;

use App\Models\Consumer;
use Illuminate\Foundation\Http\FormRequest;

class ConfirmConsumerPasswordResetRequest extends FormRequest
{
    public function authorize(): bool
    {
        $consumer = $this->route('consumer');

        return $consumer instanceof Consumer
            && ($this->user()?->can('update', $consumer) ?? false);
    }

    public function rules(): array
    {
        return [];
    }
}
