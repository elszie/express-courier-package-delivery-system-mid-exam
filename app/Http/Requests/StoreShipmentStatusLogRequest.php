<?php

namespace App\Http\Requests;

use App\Services\ShipmentStatusLogService;
use App\Services\TransitHubService;
use Illuminate\Validation\Rule;

class StoreShipmentStatusLogRequest extends StrictFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(app(ShipmentStatusLogService::class)->sanitizeInput($this->all()));
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'parcel_id' => ['required', 'integer', 'exists:parcels,id'],
            'status' => ['required', Rule::in(ShipmentStatusLogService::STATUSES)],
            'current_hub_name' => ['nullable', 'string', 'max:120', function ($attribute, $value, $fail) {
                if (! TransitHubService::isPlausibleName($value)) {
                    $fail('Enter a valid transit hub name.');
                }
            }],
            'occurred_at' => ['nullable', 'date', 'after_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'parcel_id.exists' => 'Select an existing parcel.',
            'status.in' => 'Choose a valid shipment status.',
            'occurred_at.after_or_equal' => 'The status date and time cannot be before today.',
        ];
    }
}
