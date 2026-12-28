<?php

namespace App\Models;

use App\Enums\Health;
use App\Enums\Source;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @method static create(array $array)
 *
 * @property string $id
 * @property string $url
 * @property string $shot_slug
 * @property int $visits
 * @property bool $is_active
 * @property bool $is_slug_edited
 * @property bool $is_destination_edited
 * @property bool $is_premium_slug
 * @property Health|string $health
 * @property Source|string $source
 * @property string $last_visit
 * @property string $user_id
 * @property string $guest_session_id
 * @property string $logo_id
 * @property string|null $password_hash
 * @property Carbon|null $expires_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
class Hyperlink extends Model
{
    use HasFactory, HasUuids;

    /**
     * @var mixed|null
     */
    protected $fillable = [
        'user_id',
        'guest_session_id',
        'url',
        'shot_slug',
        'visits',
        'is_active',
        'is_slug_edited',
        'is_destination_edited',
        'is_premium_slug',
        'health',
        'source',
        'last_visit',
        'logo_id',
        'expires_at',
    ];

    protected $attributes = [
        'source' => Source::Web,
    ];

    protected $hidden = [
        'password_hash',
    ];

    protected $casts = [
        'is_slug_edited' => 'boolean',
        'is_destination_edited' => 'boolean',
        'is_premium_slug' => 'boolean',
        'health' => Health::class,
        'source' => Source::class,
        'expires_at' => 'datetime',
    ];

    protected $keyType = 'string';

    /**
     * @return BelongsTo<Logo, Hyperlink>
     */
    public function logo(): BelongsTo
    {
        return $this->belongsTo(Logo::class);
    }

    /**
     * Get the user that owns the hyperlink.
     *
     * @return BelongsTo<User, Hyperlink>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsToMany<Tag, Hyperlink>
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'hyperlink_tag')->withTimestamps();
    }

    /**
     * @return HasMany<Analytic, Hyperlink>
     */
    public function analytics(): HasMany
    {
        return $this->hasMany(Analytic::class);
    }

    /**
     * The Cashier subscription type for this hyperlink's premium slug subscription.
     */
    public function premiumSlugSubscriptionType(): string
    {
        return "premium_slug:{$this->id}";
    }
}
