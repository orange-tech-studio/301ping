<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\LinkController as AdminLinkController;
use App\Http\Controllers\Admin\RedirectController as AdminRedirectController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\HyperlinkClaimController;
use App\Http\Controllers\HyperlinkController;
use App\Http\Controllers\LogoController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProductUpdateController;
use App\Http\Controllers\PremiumSlugController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\TagController;
use Illuminate\Support\Facades\Route;

Route::post('/shorten', [HyperlinkController::class, 'store'])->name('service.shorten');
Route::get('/plans', [SubscriptionController::class, 'plans'])->name('service.plans');
Route::get('/home/active-link-count', [HomeController::class, 'activeLinkCount'])->name('service.home.active-link-count');
Route::get('/product-updates', [ProductUpdateController::class, 'index'])->name('service.product-updates.index');
Route::get('/product-updates/{slug}', [ProductUpdateController::class, 'show'])->name('service.product-updates.show');
Route::post('/product-updates/{slug}/track', [ProductUpdateController::class, 'track'])
    ->middleware('throttle:60,1')->name('service.product-updates.track');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('service.dashboard');
    Route::get('/api-token', [DashboardController::class, 'token'])->name('service.api-token');
    Route::get('/billing/invoices', [BillingController::class, 'invoices'])->name('service.billing.invoices');
    Route::controller(NotificationController::class)->prefix('notifications')->name('service.notifications.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::patch('/{notification}/read', 'markAsRead')->name('read');
        Route::patch('/{notification}/unread', 'markAsUnread')->name('unread');
        Route::post('/read-all', 'markAllAsRead')->name('read-all');
    });

    Route::get('/links/claimable', [HyperlinkClaimController::class, 'claimableLinks'])->name('service.links.claimable');
    Route::post('/links/claim-all', [HyperlinkClaimController::class, 'claimAll'])->name('service.links.claim-all');
    Route::post('/links/{hyperlink}/claim', [HyperlinkClaimController::class, 'claim'])->name('service.links.claim');

    Route::controller(HyperlinkController::class)->group(function () {
        Route::get('/links/export', 'export')->name('service.links.export');
        Route::get('/links', 'links')->name('service.links');
        Route::post('/regenerate-token', 'regenerateToken')->name('service.regenerate-token');
        Route::delete('/links/{hyperlink}', 'destroy')->name('links.destroy');
        Route::patch('/links/{hyperlink}/slug', 'updateSlug')->name('links.slug.update');
        Route::patch('/links/{hyperlink}/destination', 'updateDestination')->name('links.destination.update');
        Route::patch('/links/{hyperlink}/password', 'updatePassword')->name('links.password.update');
        Route::patch('/links/{hyperlink}/expiration', 'updateExpiration')->name('links.expiration.update');
        Route::patch('/links/{hyperlink}/logo', 'updateLogo')->name('links.logo.update');
        Route::post('/links/{hyperlink}/tags', 'attachTag')->name('links.tags.attach');
        Route::delete('/links/{hyperlink}/tags/{tag:slug}', 'detachTag')->name('links.tags.detach');
    });

    Route::controller(ProfileController::class)->group(function () {
        Route::get('/profile/settings', 'settings')->name('service.profile.settings');
        Route::patch('/profile', 'update')->name('profile.update');
        Route::delete('/profile', 'destroy')->name('profile.destroy');
    });

    Route::controller(LogoController::class)->group(function () {
        Route::get('/branding/settings', 'settings')->name('service.branding.settings');
        Route::post('/profile/logos', 'store')->name('logos.store');
        Route::delete('/profile/logos/{logo}', 'destroy')->name('logos.destroy');
    });

    Route::controller(SubscriptionController::class)->group(function () {
        Route::get('/subscription/status', 'status')->name('subscription.status');
        Route::post('/subscription/checkout', 'checkout')->name('subscription.checkout');
        Route::post('/subscription/swap', 'swap')->name('subscription.swap');
        Route::post('/subscription/cancel', 'cancel')->name('subscription.cancel');
        Route::post('/subscription/resume', 'resume')->name('subscription.resume');
        Route::get('/subscription/payment-method', 'paymentMethod')->name('subscription.payment-method');
    });

    Route::controller(PremiumSlugController::class)->group(function () {
        Route::get('/premium-slug/details', 'details')->name('premium-slug.details');
        Route::get('/links/{hyperlink}/premium-slug/availability', 'availability')->name('links.premium-slug.availability');
        Route::post('/links/{hyperlink}/premium-slug/checkout', 'checkout')->name('links.premium-slug.checkout');
        Route::get('/links/{hyperlink}/premium-slug/status', 'status')->name('links.premium-slug.status');
        Route::post('/links/{hyperlink}/premium-slug/cancel', 'cancel')->name('links.premium-slug.cancel');
        Route::post('/links/{hyperlink}/premium-slug/resume', 'resume')->name('links.premium-slug.resume');
    });

    Route::controller(TagController::class)->group(function () {
        Route::get('/tags', 'tags')->name('service.tags');
        Route::post('/tags', 'store')->name('service.tags.store');
        Route::get('/tags/{tag}', 'show')->name('service.tags.show');
        Route::patch('/tags/{tag}', 'update')->name('service.tags.update');
        Route::delete('/tags/{tag}', 'destroy')->name('service.tags.destroy');
    });

    Route::middleware('admin')->prefix('admin')->name('service.admin.')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('/users', [AdminUserController::class, 'index'])->name('users');
        Route::get('/links', [AdminLinkController::class, 'index'])->name('links');
        Route::get('/redirects', [AdminRedirectController::class, 'index'])->name('redirects');
    });
});
