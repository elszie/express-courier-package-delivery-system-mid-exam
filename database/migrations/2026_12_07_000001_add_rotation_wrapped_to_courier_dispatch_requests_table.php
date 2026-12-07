<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courier_dispatch_requests', function (Blueprint $table): void {
            $table->boolean('rotation_wrapped')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('courier_dispatch_requests', function (Blueprint $table): void {
            $table->dropColumn('rotation_wrapped');
        });
    }
};
