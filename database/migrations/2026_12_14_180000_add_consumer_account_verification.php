<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('consumers', function (Blueprint $table) {
            $table->timestamp('account_verified_at')->nullable()->after('activated_at');
        });

        Schema::create('consumer_account_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consumer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('requested_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('account_number', 30);
            $table->string('consumer_name', 255);
            $table->string('service_address', 255);
            $table->string('classification_name', 100);
            $table->string('status', 24);
            $table->json('mismatch_fields')->nullable();
            $table->text('decision_reason')->nullable();
            $table->timestamp('requested_at');
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'requested_at']);
            $table->index(['requested_by', 'account_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consumer_account_verifications');

        Schema::table('consumers', function (Blueprint $table) {
            $table->dropColumn('account_verified_at');
        });
    }
};
