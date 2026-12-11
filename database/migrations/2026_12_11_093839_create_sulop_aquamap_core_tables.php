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
        Schema::create('barangays', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('code', 10)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('puroks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('barangay_id')->constrained()->cascadeOnDelete();
            $table->string('name', 100);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['barangay_id', 'name']);
        });

        Schema::create('consumer_classifications', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('slug', 50)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('consumers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('account_number', 30)->unique();
            $table->string('first_name', 100);
            $table->string('middle_name', 100)->nullable();
            $table->string('last_name', 100);
            $table->string('phone', 30)->nullable();
            $table->foreignId('classification_id')->constrained('consumer_classifications')->restrictOnDelete();
            $table->string('account_status', 20)->default('active');
            $table->timestamp('activated_at')->nullable();
            $table->timestamps();
            $table->index(['classification_id', 'account_status']);
        });

        Schema::create('households', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('barangay_id')->constrained()->restrictOnDelete();
            $table->foreignId('purok_id')->constrained()->restrictOnDelete();
            $table->string('reference_number', 20)->unique();
            $table->uuid('qr_token')->unique();
            $table->string('address')->nullable();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->string('status', 32)->default('unpaid');
            $table->timestamp('status_computed_at')->nullable();
            $table->timestamps();
            $table->index(['barangay_id', 'status']);
            $table->index(['latitude', 'longitude']);
        });

        Schema::create('billing_periods', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->date('period_start');
            $table->date('period_end');
            $table->date('due_date');
            $table->string('status', 20)->default('draft');
            $table->timestamps();
            $table->unique(['period_start', 'period_end']);
            $table->index(['due_date', 'status']);
        });

        Schema::create('water_rates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('classification_id')->constrained('consumer_classifications')->cascadeOnDelete();
            $table->date('effective_date');
            $table->decimal('minimum_charge', 12, 2);
            $table->unsignedInteger('minimum_cubic_meters');
            $table->decimal('excess_rate', 12, 2);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['classification_id', 'effective_date']);
        });

        Schema::create('water_rate_tiers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('water_rate_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('from_cubic_meters');
            $table->unsignedInteger('to_cubic_meters')->nullable();
            $table->decimal('rate_per_cubic_meter', 12, 2);
            $table->timestamps();
            $table->index(['water_rate_id', 'from_cubic_meters']);
        });

        Schema::create('system_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100)->unique();
            $table->text('value');
            $table->string('group', 50)->default('general');
            $table->timestamps();
            $table->index(['group', 'key']);
        });

        Schema::create('meter_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('billing_period_id')->constrained()->restrictOnDelete();
            $table->decimal('previous_reading', 12, 2);
            $table->decimal('current_reading', 12, 2);
            $table->decimal('consumption', 12, 2);
            $table->boolean('high_consumption_flag')->default(false);
            $table->foreignId('encoded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['household_id', 'billing_period_id']);
        });

        Schema::create('bills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('billing_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('meter_reading_id')->nullable()->constrained()->nullOnDelete();
            $table->decimal('consumption', 12, 2);
            $table->decimal('amount', 12, 2);
            $table->date('due_date');
            $table->string('status', 24)->default('unpaid');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->unique(['household_id', 'billing_period_id']);
            $table->index(['status', 'due_date']);
        });

        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bill_id')->constrained()->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->cascadeOnDelete();
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100);
            $table->unsignedInteger('file_size');
            $table->timestamp('screenshot_uploaded_at');
            $table->timestamps();
        });

        Schema::create('gcash_payments', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 20)->nullable();
            $table->decimal('amount', 12, 2);
            $table->timestamp('payment_date');
            $table->string('match_status', 24)->default('unknown_reference');
            $table->foreignId('bill_id')->nullable()->constrained()->nullOnDelete();
            $table->json('source_data')->nullable();
            $table->timestamp('gcash_imported_at')->nullable();
            $table->timestamps();
            $table->index(['reference_number', 'match_status']);
        });

        Schema::create('electronic_confirmations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bill_id')->constrained()->cascadeOnDelete();
            $table->foreignId('gcash_payment_id')->nullable()->constrained()->nullOnDelete();
            $table->string('confirmation_number', 40)->unique();
            $table->decimal('amount', 12, 2);
            $table->timestamp('confirmed_at');
            $table->foreignId('confirmed_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('overdue_notices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->string('type', 32);
            $table->unsignedInteger('overdue_months');
            $table->text('message');
            $table->timestamp('generated_at');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['household_id', 'type', 'generated_at']);
        });

        Schema::create('risk_predictions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->decimal('risk_score', 8, 6);
            $table->string('model_name', 100);
            $table->date('prediction_month');
            $table->json('feature_snapshot')->nullable();
            $table->timestamps();
            $table->unique(['household_id', 'prediction_month']);
            $table->index(['risk_score', 'prediction_month']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('risk_predictions');
        Schema::dropIfExists('overdue_notices');
        Schema::dropIfExists('electronic_confirmations');
        Schema::dropIfExists('gcash_payments');
        Schema::dropIfExists('payment_proofs');
        Schema::dropIfExists('bills');
        Schema::dropIfExists('meter_readings');
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('water_rate_tiers');
        Schema::dropIfExists('water_rates');
        Schema::dropIfExists('billing_periods');
        Schema::dropIfExists('households');
        Schema::dropIfExists('consumers');
        Schema::dropIfExists('consumer_classifications');
        Schema::dropIfExists('puroks');
        Schema::dropIfExists('barangays');
    }
};
