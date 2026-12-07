<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\LinkController as AdminLinkController;
use App\Http\Controllers\Admin\RedirectController as AdminRedirectController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\HyperlinkClaimController;
use App\Http\Controllers\HyperlinkController;
use App\Http\Controllers\LogoController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SubscriptionController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('/dashboard', 'Dashboard')->name('dashboard');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::get('/branding', [LogoController::class, 'index'])->name('branding');
    Route::get('/billing', [BillingController::class, 'index'])->name('billing');
    Route::get('/billing/invoices/{transaction}/download', [BillingController::class, 'downloadInvoice'])
        ->name('billing.invoices.download');
    Route::get('/links/claim', [HyperlinkClaimController::class, 'index'])->name('links.claim');

    Route::inertia('/links', 'Links')->name('links');
    Route::get('/links/{shot_slug}', [HyperlinkController::class, 'details'])->name('links.show');
    Route::inertia('/tags', 'Tags')->name('tags');

});

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::get('/users', [AdminUserController::class, 'index'])->name('users');
    Route::get('/links', [AdminLinkController::class, 'index'])->name('links');
    Route::get('/redirects', [AdminRedirectController::class, 'index'])->name('redirects');
});

require __DIR__ . '/auth.php';

Route::inertia('/documentation/api', 'ApiDocumentation')->name('documentation.api');
Route::inertia('/founder', 'Founder')->name('founder');
Route::inertia('/safety', 'Safety')->name('safety');
Route::get('/pricing', [SubscriptionController::class, 'pricing'])->name('pricing');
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
Route::inertia('/privacy', 'Privacy')->name('privacy');
Route::inertia('/terms', 'Terms')->name('terms');
Route::inertia('/refund-policy', 'RefundPolicy')->name('refund-policy');
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');
Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

Route::post('/s/{shot_slug}/unlock', [HyperlinkController::class, 'unlock'])
    ->middleware('throttle:10,1')->name('links.unlock');

// this is the route that redirects the user to the original URL; this has to be the last route
Route::get('/{shot_slug}', [HyperlinkController::class, 'show'])->name('show');
