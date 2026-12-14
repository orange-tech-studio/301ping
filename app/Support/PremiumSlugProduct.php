<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Laravel\Paddle\Cashier;
use Throwable;

class PremiumSlugProduct
{
    public const string PRICE_ID = 'pri_01m9tgjnd89g40ej93xr7fn57r';

    /**
     * Eligible slug lengths for the premium slug product.
     *
     * @var array<int, int>
     */
    public const array ELIGIBLE_LENGTHS = [3, 4];

    /**
     * Get the Paddle price ID for the premium slug product.
     */
    public static function priceId(): string
    {
        return config('cashier.plans.premium_slug')
            ?: config('services.paddle.plans.premium_slug')
            ?: self::PRICE_ID;
    }

    /**
     * Get the live annual price details for the premium slug product from Paddle.
     *
     * @return array{price_id: string, amount: string|null, currency: string|null, formatted: string|null, interval: string}
     */
    public static function details(): array
    {
        $priceId = self::priceId();

        return Cache::remember("premium_slug_product:{$priceId}", now()->addHour(), function () use ($priceId) {
            $fallback = [
                'price_id' => $priceId,
                'amount' => null,
                'currency' => null,
                'formatted' => null,
                'interval' => 'year',
            ];

            try {
                $price = Cashier::api('GET', "prices/{$priceId}")['data'] ?? null;

                if (! $price) {
                    return $fallback;
                }

                $amount = $price['unit_price']['amount'] ?? null;
                $currency = $price['unit_price']['currency_code'] ?? null;

                return [
                    'price_id' => $priceId,
                    'amount' => $amount,
                    'currency' => $currency,
                    'formatted' => $amount && $currency ? self::format($amount, $currency) : null,
                    'interval' => $price['billing_cycle']['interval'] ?? 'year',
                ];
            } catch (Throwable) {
                return $fallback;
            }
        });
    }

    /**
     * Format a minor-unit Paddle amount into a human-readable string.
     */
    protected static function format(string $amount, string $currency): string
    {
        $major = number_format(((int) $amount) / 100, 2);

        return match (strtoupper($currency)) {
            'USD' => "\${$major}",
            'EUR' => "€{$major}",
            'GBP' => "£{$major}",
            default => "{$major} {$currency}",
        };
    }
}
