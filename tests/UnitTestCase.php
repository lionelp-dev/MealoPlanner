<?php

namespace Tests;

use Illuminate\Database\Connection;
use Illuminate\Database\Events\ConnectionEstablished;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use LogicException;

abstract class UnitTestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $blockQueries = static function (Connection $connection): void {
            $connection->beforeExecuting(static function (): never {
                throw new LogicException('SQL is forbidden in unit tests.');
            });
        };

        Event::listen(
            ConnectionEstablished::class,
            static fn (ConnectionEstablished $event) => $blockQueries($event->connection),
        );
        foreach (DB::getConnections() as $connection) {
            $blockQueries($connection);
        }

        $previousTeam = getPermissionsTeamId();
        $this->beforeApplicationDestroyed(function () use ($previousTeam) {
            setPermissionsTeamId($previousTeam);
            $this->travelBack();
        });
    }
}
