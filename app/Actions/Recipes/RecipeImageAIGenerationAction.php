<?php

namespace App\Actions\Recipes;

use App\Clients\OpenRouter\ImageGenerationClient;
use App\Concerns\DecodesRecipeImages;
use App\Exceptions\Recipe\RecipeImageGenerationException;
use Illuminate\Support\Arr;
use Throwable;

class RecipeImageAIGenerationAction
{
    use DecodesRecipeImages;

    public function __construct(private readonly ImageGenerationClient $imageGenerationClient) {}

    public function instructions(string $prompt): string
    {
        return "A professional food photography of {$prompt}, appetizing presentation, ".
            'high quality, well-lit, centered on a clean white plate, neutral background, '.
            'culinary magazine style, realistic, detailed, '.
            'no text, no typography, no letters, no words, no labels, no logos, no watermark';
    }

    /**
     * Generate a recipe image using OpenRouter and return a base64 data URL.
     */
    public function execute(string $prompt): string
    {
        try {
            $response = $this->imageGenerationClient->generate($this->instructions($prompt));
            $base64Data = Arr::string($response, 'data.0.b64_json');
            $this->decodeRecipeImage($base64Data);

            return 'data:image/jpeg;base64,'.$base64Data;
        } catch (Throwable $e) {
            throw new RecipeImageGenerationException(previous: $e);
        }
    }
}
