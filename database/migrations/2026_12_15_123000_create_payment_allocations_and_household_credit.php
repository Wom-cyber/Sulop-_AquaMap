<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('household_credit_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('gcash_payment_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->foreignId('bill_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 24);
            $table->decimal('amount', 12, 2);
            $table->text('description')->nullable();
            $table->timestamps();
            $table->index(['household_id', 'type']);
        });

        Schema::create('bill_payment_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bill_id')->constrained()->cascadeOnDelete();
            $table->foreignId('gcash_payment_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('electronic_confirmation_id')
                ->nullable()
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('household_credit_transaction_id')
                ->nullable()
                ->constrained()
                ->restrictOnDelete();
            $table->string('source_type', 32);
            $table->decimal('amount', 12, 2);
            $table->timestamps();
            $table->unique(['gcash_payment_id', 'bill_id']);
            $table->unique('electronic_confirmation_id');
            $table->unique(
                ['household_credit_transaction_id', 'bill_id'],
                'bp_household_credit_bill_unique',
            );
            $table->index('bill_id');
        });

        Schema::table('electronic_confirmations', function (Blueprint $table) {
            $table->decimal('imported_amount', 12, 2)->default(0)->after('amount');
            $table->decimal('applied_amount', 12, 2)->default(0)->after('imported_amount');
            $table->decimal('credit_amount', 12, 2)->default(0)->after('applied_amount');
            $table->decimal('service_fee_amount', 12, 2)->default(0)->after('credit_amount');
            $table->decimal('remaining_balance', 12, 2)->default(0)->after('service_fee_amount');
        });

        DB::table('electronic_confirmations')->update([
            'imported_amount' => DB::raw('amount'),
            'applied_amount' => DB::raw('amount'),
        ]);

        $now = now();
        $legacyAllocations = DB::table('electronic_confirmations')
            ->select(['id', 'bill_id', 'gcash_payment_id', 'amount', 'created_at', 'updated_at'])
            ->get()
            ->map(static fn (object $confirmation): array => [
                'bill_id' => $confirmation->bill_id,
                'gcash_payment_id' => $confirmation->gcash_payment_id,
                'electronic_confirmation_id' => $confirmation->id,
                'source_type' => $confirmation->gcash_payment_id ? 'legacy_gcash' : 'legacy_confirmation',
                'amount' => $confirmation->amount,
                'created_at' => $confirmation->created_at ?? $now,
                'updated_at' => $confirmation->updated_at ?? $now,
            ])
            ->all();

        if ($legacyAllocations !== []) {
            DB::table('bill_payment_allocations')->insert($legacyAllocations);
        }

        $unconfirmedPaidBills = DB::table('bills')
            ->where('status', 'paid')
            ->whereNotExists(function ($query): void {
                $query->selectRaw('1')
                    ->from('bill_payment_allocations')
                    ->whereColumn('bill_payment_allocations.bill_id', 'bills.id');
            })
            ->get(['id', 'amount', 'created_at', 'updated_at'])
            ->map(static fn (object $bill): array => [
                'bill_id' => $bill->id,
                'source_type' => 'legacy_paid_status',
                'amount' => $bill->amount,
                'created_at' => $bill->created_at ?? $now,
                'updated_at' => $bill->updated_at ?? $now,
            ])
            ->all();

        if ($unconfirmedPaidBills !== []) {
            DB::table('bill_payment_allocations')->insert($unconfirmedPaidBills);
        }
    }

    public function down(): void
    {
        Schema::table('electronic_confirmations', function (Blueprint $table) {
            $table->dropColumn([
                'applied_amount',
                'imported_amount',
                'credit_amount',
                'service_fee_amount',
                'remaining_balance',
            ]);
        });

        Schema::dropIfExists('bill_payment_allocations');
        Schema::dropIfExists('household_credit_transactions');
    }
};
