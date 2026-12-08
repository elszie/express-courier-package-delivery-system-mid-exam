<?php

namespace App\Services;

use App\Models\TransitHub;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class TransitHubService
{
    private const COMMON_CONSONANT_PAIRS = [
        'bb', 'bl', 'br', 'ch', 'ck', 'cl', 'cr', 'ct', 'dd', 'dr', 'dw', 'ff', 'fl', 'fr', 'ft',
        'gg', 'gh', 'gl', 'gn', 'gr', 'kl', 'kr', 'ld', 'lf', 'lk', 'll', 'lm', 'lp', 'lt', 'mb',
        'mm', 'mn', 'mp', 'nd', 'ng', 'nk', 'nn', 'nt', 'ph', 'pl', 'pp', 'pr', 'ps', 'pt', 'rb',
        'rc', 'rd', 'rf', 'rg', 'rk', 'rl', 'rm', 'rn', 'rp', 'rr', 'rs', 'rt', 'rv', 'sc', 'sh',
        'sk', 'sl', 'sm', 'sn', 'sp', 'ss', 'st', 'sw', 'th', 'tr', 'ts', 'tt', 'tw', 'wh', 'wr',
        'xt', 'zz',
    ];

    public static function isPlausibleName(mixed $value): bool
    {
        return is_string($value)
            && preg_match('/^[\p{L}\p{M}\d]+(?:[ .\'’-][\p{L}\p{M}\d]+)*$/u', $value) === 1
            && preg_match('/[bcdfghjklmnpqrstvwxz]{5,}/i', $value) !== 1
            && self::hasPlausibleConsonantPairs($value);
    }

    private static function hasPlausibleConsonantPairs(string $value): bool
    {
        preg_match_all('/(?=([bcdfghjklmnpqrstvwxz]{2}))/i', $value, $matches);

        $uncommonPairs = array_filter(
            $matches[1],
            static fn (string $pair): bool => ! in_array(strtolower($pair), self::COMMON_CONSONANT_PAIRS, true),
        );

        return count($uncommonPairs) < 2;
    }

    public function sanitizeInput(array $data): array
    {
        if (array_key_exists('name', $data)) {
            $data['name'] = $this->cleanText($data['name']);
        }

        return $data;
    }

    public function normalizeSearch(mixed $search): ?string
    {
        if (! is_string($search)) {
            return null;
        }

        $search = $this->cleanText($search);

        return $search === '' ? null : $search;
    }

    public function paginate(?string $search = null, bool $archived = false): LengthAwarePaginator
    {
        return TransitHub::query()
            ->when($archived, fn ($query) => $query->onlyTrashed())
            ->when($search, fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->withCount(['parcels', 'statusLogs'])
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();
    }

    public function find(int $id): TransitHub
    {
        return TransitHub::query()
            ->with([
                'parcels:id,tracking_number,sender_customer_id,recipient_customer_id,current_hub_id,parcel_weight_kg,delivery_type,shipping_cost',
                'parcels.sender:id,name,address',
                'parcels.recipient:id,name,address',
                'statusLogs:id,parcel_id,transit_hub_id,sequence,status,occurred_at',
                'statusLogs.parcel:id,tracking_number',
            ])
            ->findOrFail($id);
    }

    public function create(array $data): TransitHub
    {
        return DB::transaction(function () use ($data): TransitHub {
            return TransitHub::query()->create($this->sanitizeInput($data));
        });
    }

    public function update(TransitHub $hub, array $data): TransitHub
    {
        return DB::transaction(function () use ($hub, $data): TransitHub {
            $hub = TransitHub::query()->lockForUpdate()->findOrFail($hub->id);
            $hub->update($this->sanitizeInput($data));

            return $hub->refresh();
        });
    }

    public function archive(TransitHub $hub): void
    {
        $hub->delete();
    }

    public function restore(int $id): void
    {
        DB::transaction(function () use ($id): void {
            $hub = TransitHub::query()->withTrashed()->lockForUpdate()->findOrFail($id);
            $hub->restore();
        });
    }

    public function findOrCreate(?string $name): ?TransitHub
    {
        $name = $name === null ? '' : $this->cleanText($name);

        if ($name === '') {
            return null;
        }

        $hub = TransitHub::withTrashed()->firstOrNew(['name' => $name]);
        if ($hub->exists && $hub->trashed()) {
            $hub->restore();
        } elseif (! $hub->exists) {
            $hub->save();
        }

        return $hub;
    }

    private function cleanText(mixed $value): string
    {
        if (! is_string($value) && ! is_numeric($value)) {
            return '';
        }

        return trim((string) preg_replace('/\s+/', ' ', strip_tags((string) $value)));
    }
}
