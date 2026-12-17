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
        Schema::table('gcash_payments', function (Blueprint $table) {
            $table->foreignId('duplicate_of_id')
                ->nullable()
                ->constrained('gcash_payments')
                ->nullOnDelete();
            $table->index('match_status');
        });

        Schema::create('gcash_payment_fingerprints', function (Blueprint $table) {
            $table->string('fingerprint', 64)->primary();
            $table->foreignId('gcash_payment_id')
                ->unique()
                ->constrained('gcash_payments')
                ->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gcash_payment_fingerprints');

        Schema::table('gcash_payments', function (Blueprint $table) {
            $table->dropForeign(['duplicate_of_id']);
            $table->dropIndex(['match_status']);
            $table->dropColumn('duplicate_of_id');
        });
    }
};
