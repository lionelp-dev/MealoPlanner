<?php

namespace Tests\Unit\Models;

use App\Models\WorkspaceInvitation;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;

function initializeInvitation(WorkspaceInvitation $invitation): void
{
    event('eloquent.creating: '.WorkspaceInvitation::class, [$invitation]);
}
beforeEach(function () {
    /** @var \Tests\UnitTestCase $this */
    $this->freezeSecond();
});

describe('WorkspaceInvitation', function () {
    test('expired yesterday', function () {
        $invitation = new WorkspaceInvitation(['expires_at' => now()->subDay()]);
        $attributes = $invitation->getAttributes();

        expect($invitation->isExpired())->toBeTrue();
        expect($invitation->isValid())->toBeFalse();
        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('expired one second ago', function () {
        $invitation = new WorkspaceInvitation(['expires_at' => now()->subSecond()]);
        $attributes = $invitation->getAttributes();

        expect($invitation->isExpired())->toBeTrue();
        expect($invitation->isValid())->toBeFalse();
        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('is not expired at the exact expiration time', function () {
        $invitation = new WorkspaceInvitation(['expires_at' => now()->startOfSecond()]);
        $attributes = $invitation->getAttributes();

        expect($invitation->isExpired())->toBeFalse();
        expect($invitation->isValid())->toBeTrue();
        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('remains valid one second before expiration', function () {
        $invitation = new WorkspaceInvitation(['expires_at' => now()->addSecond()]);
        $attributes = $invitation->getAttributes();

        expect($invitation->isExpired())->toBeFalse();
        expect($invitation->isValid())->toBeTrue();
        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('remains valid until tomorrow', function () {
        $invitation = new WorkspaceInvitation(['expires_at' => now()->addDay()]);
        $attributes = $invitation->getAttributes();

        expect($invitation->isExpired())->toBeFalse();
        expect($invitation->isValid())->toBeTrue();
        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('rechecks expiration as time passes and the deadline changes', function () {
        /** @var \Tests\UnitTestCase $this */
        $invitation = new WorkspaceInvitation(['expires_at' => now()->addMinute()]);
        expect($invitation->isExpired())->toBeFalse();

        $this->travel(61)->seconds();
        expect($invitation->isExpired())->toBeTrue();

        $invitation->expires_at = now()->addDay();
        expect($invitation->isExpired())->toBeFalse();
    });

    test('creates distinct UUIDs for missing and empty tokens', function () {
        $first = new WorkspaceInvitation;
        $second = new WorkspaceInvitation(['token' => '']);

        initializeInvitation($first);
        initializeInvitation($second);

        expect(Str::isUuid($first->token))->toBeTrue();
        expect(Str::isUuid($second->token))->toBeTrue();
        expect($first->token)->not->toBe($second->token);
    });

    test('preserves an existing token and a past deadline', function () {
        $token = (string) Str::uuid();
        $deadline = now()->subDay();
        $invitation = new WorkspaceInvitation(['token' => $token, 'expires_at' => $deadline]);

        initializeInvitation($invitation);

        expect($invitation->token)->toBe($token);
        expect($invitation->expires_at->equalTo($deadline))->toBeTrue();
    });

    test('preserves a custom future deadline', function () {
        $deadline = now()->addMonth();
        $invitation = new WorkspaceInvitation(['expires_at' => $deadline]);
        initializeInvitation($invitation);

        expect($invitation->expires_at->equalTo($deadline))->toBeTrue();
    });

    test('sets a seven day deadline across year end only once', function () {
        /** @var \Tests\UnitTestCase $this */
        $this->travelTo(CarbonImmutable::parse('2026-12-29 12:00:00'));
        $invitation = new WorkspaceInvitation;
        initializeInvitation($invitation);
        expect($invitation->expires_at->toDateTimeString())->toBe('2027-01-05 12:00:00');
        $attributes = $invitation->getAttributes();

        $this->travel(1)->day();
        initializeInvitation($invitation);

        expect($invitation->getAttributes())->toBe($attributes);
    });

    test('uses the token for routing but hides it in arrays and JSON', function () {
        $token = (string) Str::uuid();
        $invitation = new WorkspaceInvitation(['token' => $token, 'role' => 'viewer']);

        expect($invitation->toArray())->toBe(['role' => 'viewer']);
        expect(json_decode($invitation->toJson(), true))->toBe(['role' => 'viewer']);
        expect($invitation->getRouteKeyName())->toBe('token');
        expect($invitation->getRouteKey())->toBe($token);
    });
});
