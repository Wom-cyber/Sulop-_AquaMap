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
        Schema::table('households', function (Blueprint $table) {
            $table->unsignedBigInteger('active_consumer_id')
                ->nullable()
                ->virtualAs('CASE WHEN deleted_at IS NULL THEN consumer_id ELSE NULL END');
            $table->unique('active_consumer_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('households', function (Blueprint $table) {
            $table->dropUnique('households_active_consumer_id_unique');
            $table->dropColumn('active_consumer_id');
        });
    }
};
