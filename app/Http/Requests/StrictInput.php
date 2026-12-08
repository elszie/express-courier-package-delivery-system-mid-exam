<?php

namespace App\Http\Requests;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

final class StrictInput
{
    public static function unexpectedKeys(Request $request, array $allowed): array
    {
        return array_diff(
            array_keys($request->all()),
            [...$allowed, '_method', '_token'],
        );
    }

    public static function assertOnly(Request $request, array $allowed): void
    {
        if (self::unexpectedKeys($request, $allowed) !== []) {
            throw ValidationException::withMessages([
                'input' => 'Unrecognized input fields cannot be accepted.',
            ]);
        }
    }
}
