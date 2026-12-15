---
sessionId: session-261214-130224-1ox4
---

# Requirements

### Overview & Goals

Let a signed-in user pay, via an **annual recurring** Paddle subscription, to set a custom **3 or 4 character** short slug on one of their _existing_ links. The purchase flow — pick slug, pay, get it applied — lives entirely on the **Link Details** page (`LinkDetails.jsx`), not on the Links list page. Each purchased link gets its **own independent annual subscription** (price `pri_01m9tgjnd89g40ej93xr7fn57r`), separate from the user's main plan subscription and from any other premium-slug link they buy.

While that link's annual subscription is active (including its grace period):

- Its short slug can **never be edited again**.
- Its **destination can still be edited at any time**, bypassing the normal plan-based destination-edit quota.
- It can **never be deleted**.

If the annual subscription is canceled or lapses (payment fails and grace period ends), the link **reverts to a normal link**: it keeps its current slug value, but becomes deletable again and subject to the normal plan-based slug/destination edit limits for any future edits.

### Scope

**In scope**

- A "Buy a premium 3-4 character short link" section on `LinkDetails.jsx`: pick a slug, see the live annual price, pay via Paddle's overlay checkout (same `window.Paddle.Checkout.open` pattern as `Pricing.jsx`).
- A dedicated recurring Paddle price (`pri_01m9tgjnd89g40ej93xr7fn57r`), billed annually, independent of the user's existing subscription plan.
- One independent Cashier subscription per purchased link, kept under the `User` as billable (as today) but given its own `type` (`premium_slug:{hyperlink_id}`) so it's fully independent from the user's main plan subscription and from any other premium-slug link — no separate order table needed.
- Server-side fulfillment driven by Paddle's `subscription_created` webhook (not the client); the desired slug and hyperlink id travel only as Paddle checkout `custom_data`, never persisted before activation.
- A daily scheduled check that reverts `is_premium_slug` to false once a link's subscription is no longer valid (canceled past grace period, or otherwise ended).
- Reflecting the "can't delete" rule in the Links list UI (disable the existing delete action for premium links) — no new form added there.

**Out of scope**

- Different prices for 3-char vs 4-char slugs (same price for both; easy to extend later).
- Letting guests (non-authenticated users) buy premium slugs.
- Monthly billing option for this product (annual only, per your input).
- Automatic refunds or slug reassignment if a desired slug becomes unavailable mid-checkout (flagged as a risk).

### User Stories

- As a logged-in user viewing a link's details, I want to type a 3-4 character slug I like and pay for it annually, so that link gets that exact short code for as long as I keep paying.
- As a user with an active premium-slug subscription on a link, I want to still change where that link redirects to, so the purchase doesn't lock me out of normal maintenance.
- As a user, I want to be prevented from accidentally deleting a link I'm paying to keep customized.
- As a user whose premium-slug subscription lapses, I want the link to simply return to normal behavior (still usable, just no longer locked or exempt from quotas) rather than being deleted or broken.

### Functional Requirements

- On `LinkDetails.jsx`, for a link that is **not** currently premium: show an input (3-4 chars, same charset as normal slugs) plus a "Subscribe" button showing the live annual Paddle price.
- Submitting validates the slug (length 3-4, charset, not reserved, not already taken) **before** opening the Paddle checkout overlay.
- After Paddle confirms the subscription was created (webhook), the link's slug is updated to the purchased value and the link becomes locked for slug edits/deletion for as long as that subscription stays valid.
- The existing "Customize short link" editor on `LinkDetails.jsx` is disabled (with a tooltip) while a link's premium-slug subscription is active.
- The existing "Destination" editor keeps working for premium-slug links even if the user's plan-based destination-edit quota is exhausted.
- The Links list page's delete action is disabled for premium-slug links (list payload now exposes `is_premium_slug`).
- When a link's premium-slug subscription is canceled or lapses, a scheduled job detects this and flips the link back to normal (editable subject to normal quotas, deletable), keeping its current slug value.
- All of the above restrictions are also enforced server-side (not just hidden in the UI).

# Technical Design

### Current Implementation

- Billing: `User` uses Cashier Paddle's `Billable` trait for everything (`App\Support\Plans`, `SubscriptionController`, `$user->subscribe($priceId, 'default')`); this feature's subscription stays on `User` too. **Important constraint discovered during implementation**: `customers`/`subscriptions`/`transactions` use `$table->morphs('billable')`, which makes `billable_id` an `unsignedBigInteger` — this matches `User::id` (`$table->id()`), but **not** `Hyperlink::id`, which is a UUID (`$table->uuid('id')->primary()`). So `Hyperlink` cannot become the Cashier billable without altering those shared tables (and adding `doctrine/dbal`); `User` stays the billable, and each link's subscription is distinguished purely by its `type` column.
- `Laravel\Paddle\Http\Controllers\WebhookController::handleSubscriptionCreated()` resolves the billable via `Cashier::findBillable($data['customer_id'])`, creates the `Subscription` row with `type = $data['custom_data']['subscription_type']`, and dispatches `Laravel\Paddle\Events\SubscriptionCreated($billable, $subscription, $payload)` — `$billable` will be the `User`. There is currently **no application listener for any Cashier event** (`app/Providers/AppServiceProvider.php` has no event wiring).
- `Laravel\Paddle\Checkout::customData()` sets the whole custom-data array in one call, so starting a subscription checkout with `subscription_type`, `hyperlink_id`, and `requested_slug` together requires building the checkout directly (`$user->checkout($priceId)->customData([...])`) rather than chaining `->subscribe()->customData()`.
- `Hyperlink` already tracks `is_slug_edited` / `is_destination_edited`; edits are gated in `HyperlinkController@updateSlug` / `@updateDestination` via `User::slugEditsRemaining()` / `destinationEditsRemaining()`.
- `UpdateHyperlinkSlugRequest` validates custom slugs with `min:5`/`max:15` plus an inline reserved-route-segment check — too strict for 3-4 char premium slugs, and that reserved-word logic isn't reusable yet.
- `Pricing.jsx` is the reference client pattern for Paddle overlay checkout; `@paddleJS` is already loaded globally in `resources/views/app.blade.php`.
- `routes/console.php` + `app/Console/Commands/PingHyperlinksCommand.php` show the project's existing pattern for scheduled daily/periodic jobs (`Schedule::command(...)->daily()`), which the new downgrade check will follow.

### Key Decisions

- **`User` stays the Cashier `Billable`; each link's subscription is just a differently-typed subscription on that same user**: `Hyperlink::premiumSlugSubscriptionType()` returns `"premium_slug:{$this->id}"`, used as the `type` passed to `$user->checkout($priceId)->customData(['subscription_type' => $type, ...])`. This sidesteps the `billable_id` type mismatch entirely (no schema changes to Cashier's own tables, no new dependency) while still giving each link a fully independent subscription (`$user->subscription($type)`).
- **Fulfillment via `SubscriptionCreated` webhook, not client callback**: payment confirmation must come from Paddle (`subscription_created` → Cashier's `SubscriptionCreated` event), not from the client closing the checkout overlay.
- **No persisted "pending order" at all**: the user validates/picks the slug on `LinkDetails.jsx` (live availability check, same as the normal slug editor), then checkout is started with the hyperlink id and desired slug placed only in Paddle's `custom_data`; nothing is written to the database until the webhook confirms payment. The small remaining race (slug taken by the time the webhook arrives) is handled by re-validating uniqueness in the listener and simply not applying the slug (logged), rather than corrupting data.
- **Revert-on-lapse via a daily scheduled command, not just webhook events**: a new `premium-slug:sync` command (same pattern as `PingHyperlinksCommand`) runs daily, calls Cashier's existing `Subscription::valid()` (which already accounts for grace periods) on every premium hyperlink's `premium_slug:{id}` subscription (via its owner), and flips `Hyperlink::is_premium_slug` back to `false` once it's no longer valid. This reuses Cashier's own validity logic instead of reimplementing grace-period rules.
- **Live annual price from Paddle, not hardcoded**: the price is fetched from Paddle's Prices API (`Cashier::api('GET', "prices/{id}")`) and cached briefly, consistent with your earlier decision, so the UI always reflects what Paddle will actually charge annually.

### Proposed Changes

1. **Data layer**: migration adds only an `is_premium_slug` boolean column on `hyperlinks` (no new table). `Hyperlink` gains a small helper `premiumSlugSubscriptionType(): string` returning `"premium_slug:{$this->id}"`.
2. **Shared validation**: extract the reserved-slug + charset checks currently inlined in `UpdateHyperlinkSlugRequest` into a reusable `App\Rules\ShotSlugIsAvailable` rule, used by both `UpdateHyperlinkSlugRequest` (min 5) and the new `PurchasePremiumSlugRequest` (min 3, max 4).
3. **Checkout endpoint**: `PremiumSlugController@checkout` validates the request (slug is available right now, same check the normal slug editor uses) and starts `$user->checkout(PremiumSlugProduct::priceId())->customData(['subscription_type' => $hyperlink->premiumSlugSubscriptionType(), 'hyperlink_id' => $hyperlink->id, 'requested_slug' => $slug])->returnTo(...)`, returning `{ checkout: ... }` like `SubscriptionController@checkout` does. Nothing is written to the database at this point.
4. **Status endpoint**: `PremiumSlugController@status($hyperlink)` simply returns the hyperlink's current `is_premium_slug`/`shot_slug`, so the frontend can poll after returning from the Paddle overlay (webhooks land asynchronously) until the slug it requested shows up or a timeout is reached.
5. **Webhook listener**: `App\Listeners\ActivatePremiumSlugSubscription`, registered on `Laravel\Paddle\Events\SubscriptionCreated` in `AppServiceProvider::boot()`. It ignores any event whose `custom_data` has no `hyperlink_id` (the user's main plan subscription), loads that `Hyperlink`, confirms it still belongs to `$event->billable` and that `$event->subscription->type === $hyperlink->premiumSlugSubscriptionType()`, re-checks the `requested_slug` is still free, then sets `shot_slug`, `is_slug_edited = true`, `is_premium_slug = true` on the `Hyperlink` (or logs and leaves the hyperlink untouched if the slug was taken in the meantime).
6. **Downgrade job**: `App\Console\Commands\SyncPremiumSlugSubscriptionsCommand` (`premium-slug:sync`), scheduled daily in `routes/console.php`. For every `Hyperlink` with `is_premium_slug = true`, it loads `$hyperlink->user->subscription($hyperlink->premiumSlugSubscriptionType())` and, if missing or `! $subscription->valid()`, sets `is_premium_slug = false` (keeping the current slug value, per your decision).
7. **Enforcement in `HyperlinkController`**: `updateSlug` and `destroy` reject with `403` when `$hyperlink->is_premium_slug` is true; `updateDestination` skips the `destinationEditsRemaining()` check entirely for premium links. `details()` gains `is_premium_slug` and a `premium_slug` block (live annual price, eligible lengths `[3,4]`) in its Inertia payload.
8. **Links list**: `BuildHyperlinkLinksPayload` adds `is_premium_slug` to each link's payload; `Links.jsx` disables/hides the delete action for those links (server-side `destroy` guard remains the real enforcement).
9. **Frontend**: `LinkDetails.jsx` gets a new "Premium short link" block (input + live annual price + "Subscribe" button) wired to the checkout endpoint and `window.Paddle.Checkout.open`, with polling against the status endpoint until the webhook activates the subscription; the "Customize short link" editor is disabled with a tooltip, and the destination-quota banner is skipped while `is_premium_slug` is true.

### Data Models / Contracts

```
// migration addition (no new tables)
hyperlinks.is_premium_slug: boolean, default false

// reused as-is, no schema changes, billable stays User:
subscriptions.billable_type = App\Models\User, billable_id = <user id>, type = "premium_slug:{hyperlink_id}"
```

```php
// App\Support\PremiumSlugProduct
PremiumSlugProduct::priceId(): string; // config('cashier.plans.premium_slug') ?: self::PRICE_ID
PremiumSlugProduct::details(): array;  // ['price_id','amount','currency','formatted','interval'=>'year'] via Cashier::api('GET', "prices/{id}"), cached
```

```php
// PremiumSlugController
POST /links/{hyperlink}/premium-slug/checkout -> { checkout: {...} }   // PurchasePremiumSlugRequest
GET  /links/{hyperlink}/premium-slug/status   -> { is_premium_slug, shot_slug }
```

```php
// App\Listeners\ActivatePremiumSlugSubscription::handle(SubscriptionCreated $event)
// reads $event->payload['data']['custom_data']['hyperlink_id'] and ['requested_slug']

// App\Console\Commands\SyncPremiumSlugSubscriptionsCommand
// premium-slug:sync -> downgrades hyperlinks whose premium_slug:{id} subscription is no longer valid()
```

### Architecture Diagram

```mermaid
graph LR
  U[User on LinkDetails] -->|type slug, live availability check| V[Validate slug is free]
  V --> CK[PremiumSlugController checkout]
  CK -->|customData: subscription_type, hyperlink_id, requested_slug| PC[Paddle Checkout overlay]
  PC --> PW[Paddle subscription_created webhook]
  PW --> SC[Cashier SubscriptionCreated event, billable = User]
  SC --> AL[ActivatePremiumSlugSubscription listener]
  AL -->|slug still free| HL[Update Hyperlink: shot_slug, is_premium_slug=true]
  AL -->|slug taken| FO[Log failure, leave Hyperlink unchanged]
  U -->|poll| ST[PremiumSlugController status]
  ST --> HL
  SJ[Daily premium-slug:sync command] -->|hyperlink subscription no longer valid| DG[is_premium_slug=false]
```

### File Structure

- `database/migrations/..._add_is_premium_slug_to_hyperlinks_table.php` (new)
- `app/Support/PremiumSlugProduct.php` (new)
- `app/Rules/ShotSlugIsAvailable.php` (new, extracted shared rule)
- `app/Http/Requests/PurchasePremiumSlugRequest.php` (new)
- `app/Http/Controllers/PremiumSlugController.php` (new)
- `app/Listeners/ActivatePremiumSlugSubscription.php` (new)
- `app/Console/Commands/SyncPremiumSlugSubscriptionsCommand.php` (new)
- `app/Models/Hyperlink.php` (modified — adds `is_premium_slug` and `premiumSlugSubscriptionType()`)
- `app/Providers/AppServiceProvider.php` (modified — register the listener)
- `routes/console.php` (modified — schedule the new command)
- `app/Http/Controllers/HyperlinkController.php` (modified — guards + payload additions)
- `app/Http/Requests/UpdateHyperlinkSlugRequest.php` (modified — reuse shared rule)
- `app/Actions/BuildHyperlinkLinksPayload.php` (modified — expose `is_premium_slug`)
- `routes/service.php` (modified — new routes)
- `resources/js/Pages/LinkDetails.jsx` (modified — new purchase section)
- `resources/js/Pages/Links.jsx` (modified — disable delete for premium links)

### Risks

- **Race on slug availability**: the desired slug could be taken between checkout start and webhook activation. Mitigated by re-validating uniqueness in the listener and simply not applying the slug (logged) rather than overwriting another link; a manual refund/support step is needed for that rare case since there's no persisted order to retry from.
- **Delay between cancellation and downgrade**: since the downgrade relies on a daily scheduled command rather than an instant webhook reaction, a link may remain locked/exempt for up to ~24h after its subscription truly becomes invalid; acceptable for this feature but worth noting.
- **Re-editing a reverted link's slug**: once `is_premium_slug` is false again, the link's _current_ slug may still be 3-4 characters even though normal edits require `min:5`; this only affects a _new_ edit attempt (the existing value is left untouched), and should be called out in the UI copy.
- **Unrelated webhook events**: `SubscriptionCreated` fires for the user's main plan subscription too (`type = 'default'`, no `hyperlink_id` in `custom_data`), so the listener must bail out whenever `custom_data.hyperlink_id` is missing.

# Testing

### Validation Approach

Use Pest/PHPUnit feature tests under `tests/Feature` for the new endpoints, webhook listener, and scheduled command; unit tests under `tests/Unit` for `PremiumSlugProduct` and the extracted `ShotSlugIsAvailable` rule. Mock Paddle API calls (`Cashier::api`) and fake the `SubscriptionCreated` event payload rather than hitting Paddle's sandbox.

### Key Scenarios

- Requesting checkout for a valid, available, non-reserved 3-4 char slug returns checkout options with `hyperlink_id`/`requested_slug`/`subscription_type` in `customData`, without writing anything to the database.
- Simulating a `subscription_created` webhook whose `custom_data.hyperlink_id` matches an owned, non-premium hyperlink and whose `requested_slug` is still free applies it: the hyperlink's `shot_slug`, `is_slug_edited`, `is_premium_slug` are updated.
- After activation, `PATCH /links/{hyperlink}/slug` and `DELETE /links/{hyperlink}` both return `403` for that link.
- `PATCH /links/{hyperlink}/destination` succeeds for a premium link even when `destinationEditsRemaining()` is `0`.
- Running `premium-slug:sync` for a premium hyperlink whose `premium_slug:{id}` Cashier subscription is no longer `valid()` sets `is_premium_slug` to `false`, while leaving the slug value untouched.
- The Links list payload includes `is_premium_slug`, and the delete action is not rendered/is disabled for such links in `Links.jsx`.

### Edge Cases

- Checkout request for a slug shorter than 3 or longer than 4 characters, with disallowed characters, matching a reserved route segment, or already taken is rejected with a validation error.
- Webhook arrives for a subscription whose requested slug became unavailable in the meantime: the hyperlink is left unchanged and the failure is logged (no DB state to clean up).
- `SubscriptionCreated` fires without `custom_data.hyperlink_id` (the user's main `'default'` plan subscription): listener exits without side effects.
- A user attempts to buy a premium slug for a link that already has `is_premium_slug = true`: request is rejected before checkout is created.
- `premium-slug:sync` runs when there are no premium hyperlinks, or when a subscription is on a valid grace period: no changes are made.

# Delivery Steps

### ✓ Step 1: Add the premium slug data layer and Paddle price lookup

`Hyperlink` can identify its own dedicated Paddle subscription type, `is_premium_slug` is tracked on the link, and a live annual price can be fetched from Paddle.

- Add migration adding `is_premium_slug` boolean (default false) to `hyperlinks` (no new tables).
- Update `App\Models\Hyperlink`: add `is_premium_slug` to fillable/casts/docblock, and add `premiumSlugSubscriptionType(): string` returning `"premium_slug:{$this->id}"`.
- Create `App\Support\PremiumSlugProduct` wrapping price ID `pri_01m9tgjnd89g40ej93xr7fn57r`, with a `details()` method fetching and caching the live annual price via `Cashier::api('GET', "prices/{id}")`.
- Extract the reserved-slug/charset validation from `UpdateHyperlinkSlugRequest` into a shared `App\Rules\ShotSlugIsAvailable` rule class and update `UpdateHyperlinkSlugRequest` to use it (DRY).

### ✓ Step 2: Implement checkout request and Paddle subscription webhook fulfillment

A user can start a per-link annual subscription checkout for a specific 3-4 character slug, and a confirmed subscription automatically applies it to the link — with nothing persisted before that confirmation.

- Create `PurchasePremiumSlugRequest` validating `shot_slug` (length 3-4, shared charset/reserved rule, uniqueness) and authorizing only the link's owner on a non-premium link.
- Create `PremiumSlugController` with `checkout()` (validates availability, starts `$user->checkout(PremiumSlugProduct::priceId())->customData(['subscription_type' => $hyperlink->premiumSlugSubscriptionType(), 'hyperlink_id' => $hyperlink->id, 'requested_slug' => $slug])->returnTo(...)`, returns checkout options — no database writes) and `status()` (returns the hyperlink's current `shot_slug`/`is_premium_slug` for polling).
- Add routes in `routes/service.php`: `POST /links/{hyperlink}/premium-slug/checkout` and `GET /links/{hyperlink}/premium-slug/status`, under the existing `auth`/`verified` group.
- Create `App\Listeners\ActivatePremiumSlugSubscription` handling `Laravel\Paddle\Events\SubscriptionCreated`: bails out unless `custom_data.hyperlink_id` is present, loads that `Hyperlink`, confirms it belongs to `$event->billable` and the subscription type matches `premiumSlugSubscriptionType()`, re-validates the `requested_slug` from `custom_data` is still free, then applies the slug and `is_premium_slug = true` to the `Hyperlink` (or logs and leaves it unchanged if the slug was taken).
- Register the listener in `AppServiceProvider::boot()`.

### ✓ Step 3: Add scheduled downgrade for lapsed premium-slug subscriptions

Links whose annual premium-slug subscription is canceled or lapses automatically revert to normal behavior.

- Create `App\Console\Commands\SyncPremiumSlugSubscriptionsCommand` (`premium-slug:sync`) that iterates `Hyperlink::where('is_premium_slug', true)` and checks `$hyperlink->user->subscription($hyperlink->premiumSlugSubscriptionType())?->valid()`.
- For any hyperlink whose subscription is missing or no longer valid, set `Hyperlink::is_premium_slug = false` (keeping its current slug value).
- Schedule the command daily in `routes/console.php`, following the existing `Schedule::command(...)->daily()` pattern used by `PingHyperlinksCommand`/`SendVerificationRemindersCommand`.

### ✓ Step 4: Enforce slug-lock, destination-always-editable, and no-delete rules

Existing link endpoints respect the premium-slug restrictions while a link's subscription is active, and expose the right state to the frontend.

- Update `HyperlinkController@updateSlug` to reject with `403` when `$hyperlink->is_premium_slug` is true.
- Update `HyperlinkController@destroy` to reject with `403` when `$hyperlink->is_premium_slug` is true (both JSON and redirect-back responses).
- Update `HyperlinkController@updateDestination` to skip the `destinationEditsRemaining()` quota check entirely when `$hyperlink->is_premium_slug` is true.
- Update `HyperlinkController@details()` to include `is_premium_slug` and a `premium_slug` block (live annual price from `PremiumSlugProduct::details()`, eligible lengths `[3,4]`) in its Inertia payload.
- Update `BuildHyperlinkLinksPayload` to include `is_premium_slug` per link for the Links list.

### ✓ Step 5: Build the premium slug subscription UI on the Link Details page (updated: availability check + benefits card happen only on Save click, Subscribe is a separate second click)

Users can subscribe to and track a premium 3-4 character slug directly from `LinkDetails.jsx`, and locked/reverted links are clearly reflected in the UI.

- Add a "Premium short link" section to `LinkDetails.jsx`: input for the desired slug, live annual price display, and a "Subscribe" button that posts to the checkout endpoint and opens `window.Paddle.Checkout.open` (same overlay pattern as `Pricing.jsx`).
- After the checkout overlay closes, poll the status endpoint until the order resolves, then update the link's `shot_slug` and `is_premium_slug` in local state and show a success/failure toast.
- Disable the existing "Customize short link" edit button (with a tooltip) while `link.is_premium_slug` is true, and skip the destination-quota banner for premium links.
- Update `Links.jsx` to disable/hide the delete action for links where `is_premium_slug` is true, using the field now exposed by `BuildHyperlinkLinksPayload`.
