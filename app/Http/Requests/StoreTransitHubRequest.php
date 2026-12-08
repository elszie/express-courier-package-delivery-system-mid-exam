<?php

namespace App\Http\Requests;

use App\Services\TransitHubService;
class StoreTransitHubRequest extends StrictFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(app(TransitHubService::class)->sanitizeInput($this->all()));
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['name' => ['required', 'string', 'max:120', 'unique:transit_hubs,name', function ($attribute, $value, $fail) {
            if (! TransitHubService::isPlausibleName($value)) {
                $fail('Enter a valid transit hub name.');
            }
        }]];
    }
}
