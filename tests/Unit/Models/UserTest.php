<?php

namespace Tests\Unit\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

describe('User', function () {
    test('prefers the current user locale over the application locale', function () {
        config(['app.locale' => 'en']);
        $user = new User(['locale' => 'fr']);
        expect($user->preferredLocale())->toBe('fr');

        $user->locale = 'fr_CA';
        expect($user->preferredLocale())->toBe('fr_CA');

        $user->locale = '';
        expect($user->preferredLocale())->toBe('');
    });

    test('uses the application locale without changing the user', function () {
        config(['app.locale' => 'en']);
        $user = new User(['locale' => null]);
        expect($user->preferredLocale())->toBe('en');
        expect($user->locale)->toBeNull();
    });

    test('defaults to french when no application locale exists', function () {
        $settings = config('app');
        unset($settings['locale']);
        config(['app' => $settings]);

        expect((new User)->preferredLocale())->toBe('fr');
    });

    test('hides authentication secrets and loaded permissions without discarding relations', function () {
        $public = ['name' => 'Jane', 'email' => 'jane@example.com', 'locale' => 'fr'];
        $user = new User;
        $user->setRawAttributes(
            $public + [
                'password' => 'secret',
                'remember_token' => 'token',
                'two_factor_secret' => 'key',
                'two_factor_recovery_codes' => 'codes',
            ],
        );
        $roles = new Collection([new Role(['name' => 'editor'])]);
        $permissions = new Collection([new Permission(['name' => 'planning.edit'])]);
        $user->setRelation('roles', $roles);
        $user->setRelation('permissions', $permissions);

        expect($user->toArray())->toBe($public);
        expect(json_decode($user->toJson(), true))->toBe($public);
        expect($user->roles)->toBe($roles);
        expect($user->permissions)->toBe($permissions);
    });

    test('protects identity and authorization fields from mass assignment', function () {
        $user = new User;
        foreach (
            [
                'id',
                'email_verified_at',
                'remember_token',
                'two_factor_secret',
                'two_factor_recovery_codes',
                'two_factor_confirmed_at',
                'roles',
                'permissions',
            ] as $field
        ) {
            expect($user->isFillable($field))->toBeFalse();
        }
    });

    test('hashes both initial and replacement passwords', function () {
        $user = new User(['password' => 'initial']);
        expect($user->password)->not->toBe('initial');
        expect(Hash::check('initial', $user->password))->toBeTrue();

        $user->password = 'replacement';
        expect(Hash::check('replacement', $user->password))->toBeTrue();
        expect(Hash::check('initial', $user->password))->toBeFalse();
    });

    test('preserves an existing password hash', function () {
        $hash = Hash::make('initial');
        expect((new User(['password' => $hash]))->password)->toBe($hash);
    });
});
