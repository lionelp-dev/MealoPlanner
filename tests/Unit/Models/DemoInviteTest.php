<?php

namespace Tests\Unit\Models;

use App\Models\DemoInvite;

function makeDemoInvite(array $attributes = []): DemoInvite
{
    return new DemoInvite(array_merge(['is_active' => true, 'used_count' => 0, 'max_uses' => 5], $attributes));
}
beforeEach(function () {
    /** @var \Tests\UnitTestCase $this */
    $this->freezeSecond();
});

describe('DemoInvite', function () {
    test('allows an active invitation with one use left without expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 4, 'expires_at' => null]);

        expect($invite->isUsable())->toBeTrue();
    });

    test('allows an active invitation with one use left one second before expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 4, 'expires_at' => now()->addSecond()]);

        expect($invite->isUsable())->toBeTrue();
    });

    test('rejects an active invitation with one use left at expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 4, 'expires_at' => now()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an active invitation with one use left after expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 4, 'expires_at' => now()->subSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an active invitation at its limit without expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 5, 'expires_at' => null]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an active invitation at its limit one second before expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 5, 'expires_at' => now()->addSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an active invitation at its limit at expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 5, 'expires_at' => now()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an active invitation at its limit after expiration', function () {
        $invite = makeDemoInvite(['is_active' => true, 'used_count' => 5, 'expires_at' => now()->subSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation with one use left without expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 4, 'expires_at' => null]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation with one use left one second before expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 4, 'expires_at' => now()->addSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation with one use left at expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 4, 'expires_at' => now()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation with one use left after expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 4, 'expires_at' => now()->subSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation at its limit without expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 5, 'expires_at' => null]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation at its limit one second before expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 5, 'expires_at' => now()->addSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation at its limit at expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 5, 'expires_at' => now()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects an inactive invitation at its limit after expiration', function () {
        $invite = makeDemoInvite(['is_active' => false, 'used_count' => 5, 'expires_at' => now()->subSecond()]);

        expect($invite->isUsable())->toBeFalse();
    });

    test('rejects a zero quota even before the first use', function () {
        expect(makeDemoInvite(['max_uses' => 0])->isUsable())->toBeFalse();
    });

    test('rejects usage above the limit', function () {
        expect(makeDemoInvite(['used_count' => 6])->isUsable())->toBeFalse();
    });

    test('checks a single use without consuming it and honors an increased limit', function () {
        $invite = makeDemoInvite(['max_uses' => 1]);
        $attributes = $invite->getAttributes();
        expect($invite->isUsable())->toBeTrue();
        expect($invite->getAttributes())->toBe($attributes);

        $invite->used_count = 1;
        expect($invite->isUsable())->toBeFalse();

        $invite->max_uses = 2;
        expect($invite->isUsable())->toBeTrue();
    });

    test('rechecks availability after deactivation and reactivation', function () {
        $invite = makeDemoInvite();
        $invite->is_active = false;
        expect($invite->isUsable())->toBeFalse();

        $invite->is_active = true;
        expect($invite->isUsable())->toBeTrue();
    });

    test('stops working at expiration and allows an extension', function () {
        /** @var \Tests\UnitTestCase $this */
        $invite = makeDemoInvite(['expires_at' => now()->addMinute()]);
        expect($invite->isUsable())->toBeTrue();

        $this->travel(60)->seconds();
        expect($invite->isUsable())->toBeFalse();

        $invite->expires_at = now()->addDay();
        expect($invite->isUsable())->toBeTrue();
    });
});
