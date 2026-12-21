<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ConfigureAiServiceToken extends Command
{
    protected $signature = 'ai-services-key:generate {--force : Replace an existing token without confirmation}';

    protected $description = 'Generate the token Laravel uses to authenticate with the AI service';

    public function handle(): int
    {
        $files = [base_path('.env'), base_path('api/ai-services-adonis/.env')];
        $contents = [];
        $hasToken = false;

        foreach ($files as $path) {
            $content = @file_get_contents($path);
            if ($content === false) {
                $this->error("Missing or unreadable environment file: {$path}.");

                return self::FAILURE;
            }
            $contents[$path] = $content;
            if (preg_match('/^AI_SERVICE_TOKEN=(.*)$/m', $content, $match)) {
                $hasToken = $hasToken || ! in_array(trim($match[1], " \t\r\"'"), ['', 'change-me'], true);
            }
        }

        if (
            $hasToken &&
            ! $this->option('force') &&
            ! $this->confirm('Replace the existing AI service token in both environment files?')
        ) {
            $this->info('No changes made.');

            return self::SUCCESS;
        }

        $token = bin2hex(random_bytes(32));
        foreach ($files as $path) {
            $updated = preg_replace(
                '/^AI_SERVICE_TOKEN=[^\r\n]*/m',
                "AI_SERVICE_TOKEN={$token}",
                $contents[$path],
                -1,
                $replacements,
            );

            if ($updated !== null && $replacements === 0) {
                $updated =
                    rtrim($updated, "\r\n").($updated === '' ? '' : PHP_EOL)."AI_SERVICE_TOKEN={$token}".PHP_EOL;
            }

            if ($updated === null || @file_put_contents($path, $updated, LOCK_EX) !== strlen($updated)) {
                $this->error("Could not update {$path}; check both token values manually.");

                return self::FAILURE;
            }
        }

        $this->info('AI service token generated in both environment files.');

        return self::SUCCESS;
    }
}
