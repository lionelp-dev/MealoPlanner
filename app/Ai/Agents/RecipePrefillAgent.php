<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;

class RecipePrefillAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function __construct(private readonly string $categories, private readonly string $mealTimes) {}

    public function instructions(): string
    {
        return <<<PROMPT
        Tu aides à créer une recette à partir du texte fourni. Respecte les informations fournies et complète celles qui manquent.
        Réponds en français. Les temps sont exprimés en minutes. Fournis au moins un ingrédient, une étape, un tag et un moment de repas.
        Pour chaque ingrédient, utilise un identifiant issu de ces catégories : {$this->categories}
        Pour les moments de repas, utilise uniquement les slugs de cette liste : {$this->mealTimes}
        PROMPT;
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'name' => $schema->string()->required(),
            'description' => $schema->string()->required(),
            'serving_size' => $schema->integer()->required(),
            'preparation_time' => $schema->integer()->required(),
            'cooking_time' => $schema->integer()->required(),
            'ingredients' => $schema
                ->array()
                ->items(
                    $schema->object([
                        'name' => $schema->string()->required(),
                        'quantity' => $schema->number()->required(),
                        'unit' => $schema->string()->required(),
                        'category_id' => $schema->integer()->required(),
                    ]),
                )
                ->required(),
            'steps' => $schema
                ->array()
                ->items(
                    $schema->object([
                        'order' => $schema->integer()->required(),
                        'description' => $schema->string()->required(),
                    ]),
                )
                ->required(),
            'tags' => $schema
                ->array()
                ->items(
                    $schema->object([
                        'name' => $schema->string()->required(),
                    ]),
                )
                ->required(),
            'meal_times' => $schema->array()->items($schema->string())->required(),
        ];
    }
}
