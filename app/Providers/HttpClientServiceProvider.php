<?php

namespace App\Providers;

use App\Http\Middleware\AddRequestIdHeaderMiddleware;
use App\Http\Middleware\TraceExternalCallMiddleware;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\ServiceProvider;
use InvalidArgumentException;

final class HttpClientServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->registerMiddleware();
        $this->registerAiServiceClient();
        $this->registerOpenRouterClient();
    }

    private function registerMiddleware(): void
    {
        Http::globalRequestMiddleware(new AddRequestIdHeaderMiddleware);
        Http::globalMiddleware(app(TraceExternalCallMiddleware::class));
    }

    private function registerAiServiceClient(): void
    {
        Http::macro('aiService', function (): PendingRequest {
            $url = Config::string('services.ai.url');
            $token = Config::string('services.ai.token');

            if ($url === '' || $token === '') {
                throw new InvalidArgumentException('AI service URL and token must be configured.');
            }

            return Http::baseUrl($url)
                ->withToken($token)
                ->acceptJson()
                ->asJson()
                ->timeout(10)
                ->throw();
        });
    }

    private function registerOpenRouterClient(): void
    {
        Http::macro('openRouter', function (): PendingRequest {
            $url = Config::string('ai.providers.openrouter.url');
            $key = Config::string('ai.providers.openrouter.key');

            if ($url === '' || $key === '') {
                throw new InvalidArgumentException('OpenRouter URL and API key must be configured.');
            }

            return Http::baseUrl($url)
                ->withToken($key)
                ->withHeaders(array_filter([
                    'HTTP-Referer' => config('ai.providers.openrouter.http_referer'),
                    'X-OpenRouter-Title' => config('ai.providers.openrouter.x_title'),
                ]))
                ->acceptJson()
                ->asJson()
                ->throw();
        });
    }
}
