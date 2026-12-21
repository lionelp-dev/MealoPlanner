<?php

namespace App\Data\Requests\Recipe;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class RecipePrefillRequestData extends Data
{
    public function __construct(public string $prompt) {}

    /** @return array<string, string> */
    public static function rules(): array
    {
        return [
            'prompt' => 'required|string|min:5|max:5000',
        ];
    }
}
