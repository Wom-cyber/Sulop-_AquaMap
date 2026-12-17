<?php

namespace App\Services;

use App\Models\Consumer;
use App\Models\ConsumerAccountVerification;
use App\Models\ConsumerClassification;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class WaterAccountVerificationService
{
    /**
     * Verify the submitted details against an existing official consumer record.
     *
     * A mismatch is recorded for authorized staff review, but never activates the account.
     *
     * @param  array{account_number: string, consumer_name: string, service_address: string, classification_id: int}  $data
     */
    public function submit(User $requester, array $data): ConsumerAccountVerification
    {
        return DB::transaction(function () use ($requester, $data): ConsumerAccountVerification {
            $requester = User::query()->lockForUpdate()->findOrFail($requester->id);
            $accountNumber = Str::upper(trim($data['account_number']));
            $consumer = Consumer::query()
                ->where('account_number', $accountNumber)
                ->lockForUpdate()
                ->first();
            $classification = ConsumerClassification::query()->findOrFail($data['classification_id']);
            $mismatchFields = [];

            if ($consumer === null) {
                $mismatchFields[] = 'account_number';
            } else {
                $consumer->load(['classification', 'households']);
                $requesterConsumer = Consumer::query()
                    ->where('user_id', $requester->id)
                    ->lockForUpdate()
                    ->first();

                if ($consumer->account_status !== 'active') {
                    $mismatchFields[] = 'account_status';
                }

                if ($consumer->user_id !== null && $consumer->user_id !== $requester->id) {
                    $mismatchFields[] = 'account_linked';
                }

                if ($requesterConsumer !== null && $requesterConsumer->id !== $consumer->id) {
                    $mismatchFields[] = 'user_already_linked';
                }

                if ($this->normalize($this->consumerName($consumer)) !== $this->normalize($data['consumer_name'])) {
                    $mismatchFields[] = 'consumer_name';
                }

                $matchedHousehold = $consumer->households->first(
                    fn ($household) => $household->address !== null
                        && $this->normalize($household->address) === $this->normalize($data['service_address']),
                );

                if ($matchedHousehold === null) {
                    $mismatchFields[] = 'service_address';
                }

                if ((int) $consumer->classification_id !== (int) $classification->id) {
                    $mismatchFields[] = 'classification';
                }
            }

            $verified = $mismatchFields === [];

            if ($verified && $consumer !== null) {
                $consumer->forceFill([
                    'user_id' => $requester->id,
                    'account_verified_at' => now(),
                ])->save();
            }

            $verification = ConsumerAccountVerification::create([
                'consumer_id' => $consumer?->id,
                'requested_by' => $requester->id,
                'account_number' => $accountNumber,
                'consumer_name' => trim($data['consumer_name']),
                'service_address' => trim($data['service_address']),
                'classification_name' => $classification->name,
                'status' => $verified ? 'verified' : 'needs_review',
                'mismatch_fields' => $verified ? null : array_values(array_unique($mismatchFields)),
                'decision_reason' => $verified ? 'Details matched the official consumer record.' : null,
                'requested_at' => now(),
                'decided_at' => $verified ? now() : null,
            ]);

            if ($verified) {
                ConsumerAccountVerification::query()
                    ->where('requested_by', $requester->id)
                    ->where('account_number', $accountNumber)
                    ->where('status', 'needs_review')
                    ->whereKeyNot($verification->id)
                    ->update([
                        'status' => 'superseded',
                        'decision_reason' => 'A later verification submission superseded this attempt.',
                        'decided_at' => now(),
                    ]);
            }

            activity()
                ->causedBy($requester)
                ->performedOn($verification)
                ->event($verified ? 'verified' : 'needs_review')
                ->log('Consumer submitted water account verification');

            return $verification;
        });
    }

    public function review(
        ConsumerAccountVerification $verification,
        User $reviewer,
        string $decision,
        string $reason,
    ): void {
        DB::transaction(function () use ($verification, $reviewer, $decision, $reason): void {
            $currentVerification = ConsumerAccountVerification::query()->findOrFail($verification->id);
            $requester = $currentVerification->requested_by === null
                ? null
                : User::query()->lockForUpdate()->find($currentVerification->requested_by);
            $consumer = $decision === 'approved' && $currentVerification->consumer_id !== null
                ? Consumer::query()->lockForUpdate()->find($currentVerification->consumer_id)
                : null;
            $verification = ConsumerAccountVerification::query()
                ->lockForUpdate()
                ->findOrFail($verification->id);

            if ($verification->status !== 'needs_review') {
                throw ValidationException::withMessages([
                    'decision' => 'This verification request has already been resolved.',
                ]);
            }

            if ($decision === 'approved') {
                if (
                    $consumer === null
                    || $requester === null
                    || $verification->consumer_id !== $consumer->id
                    || $verification->requested_by !== $requester->id
                ) {
                    throw ValidationException::withMessages([
                        'decision' => 'The linked account or requesting user no longer exists.',
                    ]);
                }

                $requesterConsumer = Consumer::query()
                    ->where('user_id', $requester->id)
                    ->lockForUpdate()
                    ->first();

                if (
                    $consumer->account_number !== $verification->account_number
                    || $consumer->account_status !== 'active'
                    || ($consumer->user_id !== null && $consumer->user_id !== $requester->id)
                    || ($requesterConsumer !== null && $requesterConsumer->id !== $consumer->id)
                ) {
                    throw ValidationException::withMessages([
                        'decision' => 'The account cannot be linked because its current status or ownership conflicts.',
                    ]);
                }

                $consumer->forceFill([
                    'user_id' => $requester->id,
                    'account_verified_at' => now(),
                ])->save();

                ConsumerAccountVerification::query()
                    ->where('requested_by', $requester->id)
                    ->where('account_number', $verification->account_number)
                    ->where('status', 'needs_review')
                    ->whereKeyNot($verification->id)
                    ->update([
                        'status' => 'superseded',
                        'decision_reason' => 'A later administrative approval superseded this request.',
                        'decided_at' => now(),
                    ]);
            }

            $verification->forceFill([
                'status' => $decision,
                'reviewed_by' => $reviewer->id,
                'decision_reason' => trim($reason),
                'decided_at' => now(),
            ])->save();

            activity()
                ->causedBy($reviewer)
                ->performedOn($verification)
                ->event($decision)
                ->withProperties(['reason' => trim($reason)])
                ->log('Super Admin reviewed water account verification');
        });
    }

    public function unlink(Consumer $consumer, User $reviewer, string $reason): void
    {
        DB::transaction(function () use ($consumer, $reviewer, $reason): void {
            $ownerId = Consumer::query()->whereKey($consumer->id)->value('user_id');
            $previousUser = $ownerId === null
                ? null
                : User::query()->lockForUpdate()->find($ownerId);
            $consumer = Consumer::query()->lockForUpdate()->findOrFail($consumer->id);

            if ($consumer->user_id === null) {
                throw ValidationException::withMessages([
                    'consumer' => 'This water account is not linked to a user.',
                ]);
            }

            if ($consumer->user_id !== $ownerId) {
                throw ValidationException::withMessages([
                    'consumer' => 'The account link changed while this correction was being processed. Please retry.',
                ]);
            }

            $consumer->load(['classification', 'households']);
            $household = $consumer->households->first(fn ($item) => filled($item->address));

            $consumer->forceFill([
                'user_id' => null,
                'account_verified_at' => null,
            ])->save();

            $verification = ConsumerAccountVerification::create([
                'consumer_id' => $consumer->id,
                'requested_by' => $previousUser?->id,
                'reviewed_by' => $reviewer->id,
                'account_number' => $consumer->account_number,
                'consumer_name' => $this->consumerName($consumer),
                'service_address' => $household?->address ?? '',
                'classification_name' => $consumer->classification?->name ?? '',
                'status' => 'unlinked',
                'decision_reason' => trim($reason),
                'requested_at' => now(),
                'decided_at' => now(),
            ]);

            activity()
                ->causedBy($reviewer)
                ->performedOn($verification)
                ->event('unlinked')
                ->withProperties([
                    'account_number' => $consumer->account_number,
                    'reason' => trim($reason),
                ])
                ->log('Super Admin unlinked a water account');
        });
    }

    private function consumerName(Consumer $consumer): string
    {
        return collect([$consumer->first_name, $consumer->middle_name, $consumer->last_name])
            ->filter(fn ($name) => filled($name))
            ->implode(' ');
    }

    private function normalize(string $value): string
    {
        return Str::lower(Str::squish($value));
    }
}
