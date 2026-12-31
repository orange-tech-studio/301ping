<?php

use App\Http\Controllers\BillingController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HyperlinkController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\UseCaseController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('/dashboard', 'Dashboard')->name('dashboard');
    Route::inertia('/profile', 'Profile/Edit')->name('profile.edit');
    Route::inertia('/branding', 'Branding')->name('branding');
    Route::inertia('/billing', 'Billing')->name('billing');
    Route::inertia('/notifications', 'Notifications')->name('notifications.index');
    Route::get('/billing/invoices/{transaction}/download', [BillingController::class, 'downloadInvoice'])
        ->name('billing.invoices.download');
    Route::inertia('/links/claim', 'ClaimLinks')->name('links.claim');

    Route::inertia('/links', 'Links')->name('links');
    Route::get('/links/{shot_slug}', [HyperlinkController::class, 'details'])->name('links.show');
    Route::inertia('/tags', 'Tags')->name('tags');
});

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::inertia('/', 'Admin/Dashboard')->name('dashboard');
    Route::inertia('/users', 'Admin/Users')->name('users');
    Route::inertia('/links', 'Admin/Links')->name('links');
    Route::inertia('/redirects', 'Admin/Redirects')->name('redirects');
});

require __DIR__ . '/auth.php';

Route::inertia('/documentation/api', 'ApiDocumentation')->name('documentation.api');
Route::inertia('/founder', 'Founder')->name('founder');
Route::inertia('/safety', 'Safety')->name('safety');
Route::inertia('/pricing', 'Pricing')->name('pricing');
Route::get('/use-cases', [UseCaseController::class, 'index'])->name('use-cases.index');
Route::get('/use-cases/{slug}', [UseCaseController::class, 'show'])->name('use-cases.show');
Route::inertia('/vs/bitly', 'Comparisons/Show', ['competitor' => 'Bitly'])->name('comparison.bitly');
Route::inertia('/vs/tinyurl', 'Comparisons/Show', ['competitor' => 'TinyURL'])->name('comparison.tinyurl');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');
Route::inertia('/services/qr-code-logo', 'Services/QrCodeLogo')->name('services.qr-code-logo');
Route::inertia('/services/link-tags', 'Services/LinkTags')->name('services.link-tags');
Route::inertia('/services/link-analytics', 'Services/LinkAnalytics')->name('services.link-analytics');
Route::inertia('/services/custom-links', 'Services/CustomLinks')->name('services.custom-links');
Route::inertia('/services/broken-destinations', 'Services/BrokenDestinations')->name('services.broken-destinations');
Route::inertia('/services/edit-destination', 'Services/EditDestination')->name('services.edit-destination');
Route::inertia('/services/password-protected-links', 'Services/PasswordProtectedLinks')->name('services.password-protected-links');
Route::inertia('/services/link-expiration', 'Services/LinkExpiration')->name('services.link-expiration');
Route::inertia('/services/premium-short-links', 'Services/PremiumShortLinks')->name('services.premium-short-links');
Route::inertia('/privacy', 'Privacy')->name('privacy');
Route::inertia('/terms', 'Terms')->name('terms');
Route::inertia('/refund-policy', 'RefundPolicy')->name('refund-policy');
Route::inertia('/whats-new', 'WhatsNew')->name('whats-new.public');
Route::inertia('/whats-new/{slug}', 'WhatsNew/Show')->name('whats-new.show');
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');
Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

Route::post('/s/{shot_slug}/unlock', [HyperlinkController::class, 'unlock'])
    ->middleware('throttle:10,1')->name('links.unlock');

// this is the route that redirects the user to the original URL; this has to be the last route
Route::get('/{shot_slug}', [HyperlinkController::class, 'show'])->name('show');
