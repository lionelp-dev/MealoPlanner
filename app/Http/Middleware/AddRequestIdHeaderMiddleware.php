<?php

namespace App\Http\Middleware;

use Illuminate\Support\Facades\Context;
use Psr\Http\Message\RequestInterface;

class AddRequestIdHeaderMiddleware
{
    public function __invoke(RequestInterface $request): RequestInterface
    {
        $requestId = Context::get('request_id');

        return is_string($requestId) && $requestId !== '' ? $request->withHeader('X-Request-ID', $requestId) : $request;
    }
}
