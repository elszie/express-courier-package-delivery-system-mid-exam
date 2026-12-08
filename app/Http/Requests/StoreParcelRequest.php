<?php

namespace App\Http\Requests;

use App\Services\ParcelService;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreParcelRequest extends StrictFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(app(ParcelService::class)->sanitizeInput($this->all()));
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tracking_number' => ['required', 'string', 'max:50', 'unique:parcels,tracking_number'],
            'sender_name' => ['required', 'string', 'max:255', function ($attribute, $value, $fail) {
                if (! ParcelService::isPlausibleName($value)) {
                    $fail('Enter a valid name using letters and standard name punctuation.');
                }
            }],
            'sender_address' => ['required', 'string', 'max:255', function ($attribute, $value, $fail) {
                if (! ParcelService::isPlausibleAddress($value)) {
                    $fail('Enter a valid address with a location name or street.');
                }
            }],
            'recipient_name' => ['required', 'string', 'max:255', function ($attribute, $value, $fail) {
                if (! ParcelService::isPlausibleName($value)) {
                    $fail('Enter a valid name using letters and standard name punctuation.');
                }
            }],
            'recipient_address' => ['required', 'string', 'max:255', function ($attribute, $value, $fail) {
                if (! ParcelService::isPlausibleAddress($value)) {
                    $fail('Enter a valid address with a location name or street.');
                }
            }],
            'parcel_weight_kg' => ['required', 'numeric', 'gt:0', 'max:99999.999'],
            'delivery_type' => ['required', Rule::in(ParcelService::DELIVERY_TYPES)],
            'current_hub_name' => ['nullable', 'string', 'max:120', function ($attribute, $value, $fail) {
                if (! ParcelService::isPlausibleHubName($value)) {
                    $fail('Enter a valid transit hub name.');
                }
            }],
            'initial_status' => ['required', Rule::in(ParcelService::SHIPMENT_STATUSES)],
            'status_occurred_at' => ['nullable', 'date', 'after_or_equal:today'],
            'photos' => ['nullable', 'array', 'max:5'],
            'photos.*' => [
                'required',
                'mimetypes:image/jpeg,image/png,image/webp,image/avif',
                'extensions:jpg,jpeg,png,webp,avif',
                'max:2048',
                'dimensions:max_width=4096,max_height=4096',
            ],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        parent::withValidator($validator);

        $validator->after(function (Validator $validator): void {
            foreach (ParcelService::findDuplicateContactFields($this->all()) as $field => $duplicateOf) {
                $validator->errors()->add($field, 'This value must be different from the '.$this->attributeName($duplicateOf).'.');
            }
        });
    }

    private function attributeName(string $field): string
    {
        return str_replace('_', ' ', $field);
    }

    public function messages(): array
    {
        return [
            'tracking_number.unique' => 'This tracking number is already in use.',
            'parcel_weight_kg.gt' => 'Parcel weight must be greater than zero.',
            'delivery_type.in' => 'Choose standard, express, or overnight delivery.',
            'initial_status.in' => 'Choose a valid initial shipment status.',
            'status_occurred_at.after_or_equal' => 'The status date and time cannot be before today.',
            'photos.max' => 'You can upload up to 5 photos for each parcel.',
            'photos.*.max' => 'Each photo must be 2 MB or smaller.',
        ];
    }
}
