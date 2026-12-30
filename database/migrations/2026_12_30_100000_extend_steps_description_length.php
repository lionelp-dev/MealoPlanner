<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('steps', function (Blueprint $table) {
            $table->string('description', 1000)->change();
        });
    }

    public function down(): void
    {
        if (DB::table('steps')->whereRaw('length(description) > 255')->exists()) {
            throw new RuntimeException('Cannot shorten steps.description while values exceed 255 characters.');
        }

        Schema::table('steps', function (Blueprint $table) {
            $table->string('description', 255)->change();
        });
    }
};
