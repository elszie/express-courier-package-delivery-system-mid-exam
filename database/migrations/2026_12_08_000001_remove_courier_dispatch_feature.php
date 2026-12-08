<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('jobs')) {
            DB::table('jobs')->where('payload', 'like', '%ProcessCourierDispatch%')->delete();
        }

        Schema::dropIfExists('dispatch_rotation_cursors');
        Schema::dropIfExists('courier_dispatch_requests');
    }

    public function down(): void
    {
        Schema::create('courier_dispatch_requests', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('parcel_id')->constrained()->cascadeOnDelete();
            $table->foreignId('assigned_hub_id')->nullable()->constrained('transit_hubs')->nullOnDelete();
            $table->enum('status', ['pending', 'processing', 'assigned', 'failed'])->default('pending');
            $table->timestamp('queued_at');
            $table->timestamp('processed_at')->nullable();
            $table->text('failure_reason')->nullable();
            $table->boolean('rotation_wrapped')->default(false);
            $table->timestamps();
            $table->softDeletes();
            $table->index(['status', 'queued_at']);
        });

        Schema::create('dispatch_rotation_cursors', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->foreignId('last_hub_id')->nullable()->constrained('transit_hubs')->nullOnDelete();
        });

        DB::table('dispatch_rotation_cursors')->insert(['id' => 1]);
    }
};
