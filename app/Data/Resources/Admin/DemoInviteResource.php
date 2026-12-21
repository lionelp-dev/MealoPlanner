<?php

namespace App\Data\Resources\Admin;

use App\Models\DemoAccount;
use App\Models\DemoInvite;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\LiteralTypeScriptType;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class DemoInviteResource extends Data
{
    public function __construct(
        public int $id,
        public string $token,
        public ?string $label,
        public int $max_uses,
        public int $used_count,
        public ?CarbonImmutable $expires_at,
        public bool $is_active,
        public bool $is_usable,
        public string $url,

        /** @var Collection<int, DemoAccountResource> */
        #[LiteralTypeScriptType('Array<DemoAccountResource>')] public Collection $demo_accounts,
    ) {}

    public static function fromModel(DemoInvite $demoInvite): self
    {
        return new self(
            id: $demoInvite->id,
            token: $demoInvite->token,
            label: $demoInvite->label,
            max_uses: $demoInvite->max_uses,
            used_count: $demoInvite->used_count,
            expires_at: $demoInvite->expires_at,
            is_active: $demoInvite->is_active,
            is_usable: $demoInvite->isUsable(),
            url: route('demo.enter', $demoInvite->token),
            demo_accounts: $demoInvite->demoAccounts->map(
                fn (DemoAccount $demoAccount) => DemoAccountResource::fromModel($demoAccount),
            ),
        );
    }
}
