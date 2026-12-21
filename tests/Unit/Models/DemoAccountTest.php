<?php

namespace Tests\Unit\Models;

use App\Models\DemoAccount;

beforeEach(function () {
    /** @var \Tests\UnitTestCase $this */
    $this->freezeSecond();
});

describe('DemoAccount', function () {
    test('expired yesterday', function () {
        $account = new DemoAccount(['expires_at' => now()->subDay()]);
        $attributes = $account->getAttributes();

        expect($account->isExpired())->toBeTrue();
        expect($account->getAttributes())->toBe($attributes);
    });

    test('expired one second ago', function () {
        $account = new DemoAccount(['expires_at' => now()->subSecond()]);
        $attributes = $account->getAttributes();

        expect($account->isExpired())->toBeTrue();
        expect($account->getAttributes())->toBe($attributes);
    });

    test('is not expired at the exact expiration time', function () {
        $account = new DemoAccount(['expires_at' => now()->startOfSecond()]);
        $attributes = $account->getAttributes();

        expect($account->isExpired())->toBeFalse();
        expect($account->getAttributes())->toBe($attributes);
    });

    test('remains valid one second before expiration', function () {
        $account = new DemoAccount(['expires_at' => now()->addSecond()]);
        $attributes = $account->getAttributes();

        expect($account->isExpired())->toBeFalse();
        expect($account->getAttributes())->toBe($attributes);
    });

    test('remains valid until tomorrow', function () {
        $account = new DemoAccount(['expires_at' => now()->addDay()]);
        $attributes = $account->getAttributes();

        expect($account->isExpired())->toBeFalse();
        expect($account->getAttributes())->toBe($attributes);
    });

    test('rechecks expiration as time passes and the deadline changes', function () {
        /** @var \Tests\UnitTestCase $this */
        $account = new DemoAccount(['expires_at' => now()->addMinute()]);
        expect($account->isExpired())->toBeFalse();

        $this->travel(61)->seconds();
        expect($account->isExpired())->toBeTrue();

        $account->expires_at = now()->addDay();
        expect($account->isExpired())->toBeFalse();
    });
});
