<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

abstract class StrictFormRequest extends FormRequest
{
    public function withValidator(Validator $validator): void
    {
        $allowed = array_map(
            static fn (string $field): string => explode('.', $field, 2)[0],
            array_keys($this->rules()),
        );
        $allowed = array_unique($allowed);

        $validator->after(function (Validator $validator) use ($allowed): void {
            if (StrictInput::unexpectedKeys($this, $allowed) !== []) {
                $validator->errors()->add('input', 'Unrecognized input fields cannot be accepted.');
            }
        });
    }
}
