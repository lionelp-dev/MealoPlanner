<?php

namespace Tests\Feature\Console;

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;

beforeEach(function () {
    Artisan::all();
    $this->originalBasePath = base_path();
    $this->temporaryBasePath = sys_get_temp_dir().'/mealo-ai-token-'.Str::uuid();
    File::ensureDirectoryExists($this->temporaryBasePath.'/api/ai-services-adonis');
    app()->setBasePath($this->temporaryBasePath);
});

afterEach(function () {
    app()->setBasePath($this->originalBasePath);
    File::deleteDirectory($this->temporaryBasePath);
});

test('writes a shared token while preserving other environment settings', function () {
    File::put(base_path('.env'), "APP_ENV=testing\nAI_SERVICE_TOKEN=change-me\n");
    File::put(base_path('api/ai-services-adonis/.env'), 'NODE_ENV=test');

    expect(Artisan::call('ai-services-key:generate'))->toBe(0);

    $laravel = File::get(base_path('.env'));
    $adonis = File::get(base_path('api/ai-services-adonis/.env'));
    expect($laravel)->toMatch('/^APP_ENV=testing\nAI_SERVICE_TOKEN=[a-f0-9]{64}\n$/');
    expect($adonis)->toBe(str_replace('APP_ENV=testing', 'NODE_ENV=test', $laravel));
});

test('retains existing tokens when the operator declines replacement', function () {
    $existing = "AI_SERVICE_TOKEN=existing-token\n";
    File::put(base_path('.env'), $existing);
    File::put(base_path('api/ai-services-adonis/.env'), $existing);
    $input = new ArrayInput(['command' => 'ai-services-key:generate']);
    $output = new BufferedOutput;
    $answers = fopen('php://memory', 'r+');

    try {
        fwrite($answers, "no\n");
        rewind($answers);
        $input->setStream($answers);

        expect(app(Kernel::class)->handle($input, $output))->toBe(0);
        expect($output->fetch())->toContain('No changes made.');
        expect(File::get(base_path('.env')))->toBe($existing);
        expect(File::get(base_path('api/ai-services-adonis/.env')))->toBe($existing);
    } finally {
        fclose($answers);
    }
});

test('replaces both existing tokens when forced', function () {
    File::put(base_path('.env'), "AI_SERVICE_TOKEN=laravel-token\n");
    File::put(base_path('api/ai-services-adonis/.env'), "AI_SERVICE_TOKEN=adonis-token\n");

    expect(Artisan::call('ai-services-key:generate', ['--force' => true]))->toBe(0);

    $contents = File::get(base_path('.env'));
    expect($contents)->toMatch('/^AI_SERVICE_TOKEN=[a-f0-9]{64}\n$/');
    expect(File::get(base_path('api/ai-services-adonis/.env')))->toBe($contents);
});

test('keeps the existing environment file when the other file is missing', function () {
    $existing = "AI_SERVICE_TOKEN=existing-token\n";
    File::put(base_path('.env'), $existing);

    expect(Artisan::call('ai-services-key:generate', ['--force' => true]))->toBe(1);
    expect(Artisan::output())->toContain('Missing or unreadable environment file');
    expect(File::get(base_path('.env')))->toBe($existing);
});
