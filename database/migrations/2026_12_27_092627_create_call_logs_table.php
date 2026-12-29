<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('call_logs', function (Blueprint $table) {
            $table->id();

            $table->string('call_id')->unique();

            $table->string('customer_intent')->nullable();
            $table->string('order_id')->nullable();

            $table->boolean('customer_verified')->default(false);

            $table->string('resolution_status')->default('PENDING');

            $table->json('tools_used')->nullable();

            $table->boolean('handed_off_to_human')->default(false);

            $table->string('language')->nullable();
            $table->string('customer_sentiment')->nullable();

            $table->json('voice_settings')->nullable();

            $table->longText('transcript')->nullable();
            $table->text('call_summary')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('call_logs');
    }
};
