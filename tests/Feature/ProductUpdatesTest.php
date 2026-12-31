<?php

test('the public product journal includes the first notification system update', function () {
    $this->get(route('whats-new.public'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('WhatsNew'));

    $this->getJson(route('service.product-updates.index'))
        ->assertOk()
        ->assertJsonPath('updates.0.slug', 'notification-system')
        ->assertJsonPath('updates.0.service', 'Notifications');
});
