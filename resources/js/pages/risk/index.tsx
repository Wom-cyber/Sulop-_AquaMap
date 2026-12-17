import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/empty-state';
import { ShieldAlert } from 'lucide-react';
import householdsAtRisk from '@/routes/households-at-risk';

type FeatureSnapshot = {
    late_6_months?: number | string | null;
    late_12_months?: number | string | null;
    average_days_late?: number | string | null;
    current_unpaid_months?: number | string | null;
    average_bill_amount?: number | string | null;
    consumption_trend?: number | string | null;
    classification?: string | null;
    barangay?: string | null;
    months_as_consumer?: number | string | null;
    late_last_month?: number | string | null;
};

type Prediction = {
    id: number;
    risk_score: string;
    model_name: string;
    feature_snapshot?: FeatureSnapshot | null;
    household?: {
        reference_number: string;
        barangay?: { name: string };
        purok?: { name: string };
        consumer?: { user?: { name: string } };
    };
};

function numberValue(value: number | string | null | undefined): number | null {
    if (value === null || value === undefined || value === '') return null;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function getFeatureSignals(snapshot?: FeatureSnapshot | null) {
    if (!snapshot) return [];

    const signals: { label: string; value: string }[] = [];
    const lateSixMonths = numberValue(snapshot.late_6_months);
    const lateTwelveMonths = numberValue(snapshot.late_12_months);
    const averageDaysLate = numberValue(snapshot.average_days_late);
    const unpaidMonths = numberValue(snapshot.current_unpaid_months);
    const averageBill = numberValue(snapshot.average_bill_amount);
    const consumptionTrend = numberValue(snapshot.consumption_trend);
    const consumerMonths = numberValue(snapshot.months_as_consumer);
    const lateLastMonth = numberValue(snapshot.late_last_month);

    if (lateSixMonths !== null) {
        signals.push({
            label: 'Late payments · 6 months',
            value: `${lateSixMonths} ${lateSixMonths === 1 ? 'payment' : 'payments'}`,
        });
    }
    if (lateTwelveMonths !== null) {
        signals.push({
            label: 'Late payments · 12 months',
            value: `${lateTwelveMonths} ${lateTwelveMonths === 1 ? 'payment' : 'payments'}`,
        });
    }
    if (unpaidMonths !== null) {
        signals.push({
            label: 'Unpaid bills · last 12 periods',
            value: `${unpaidMonths} ${unpaidMonths === 1 ? 'bill' : 'bills'}`,
        });
    }
    if (averageDaysLate !== null) {
        signals.push({
            label: 'Average days late · historical',
            value: `${averageDaysLate.toFixed(1)} days`,
        });
    }
    if (lateLastMonth !== null) {
        signals.push({
            label: 'Late payment · last billing period',
            value: lateLastMonth > 0 ? 'Recorded' : 'Not recorded',
        });
    }
    if (averageBill !== null) {
        signals.push({
            label: 'Average bill',
            value: `PHP ${averageBill.toFixed(2)}`,
        });
    }
    if (consumptionTrend !== null) {
        signals.push({
            label: 'Consumption trend input',
            value: `${consumptionTrend > 0 ? '+' : ''}${consumptionTrend.toFixed(2)} m³`,
        });
    }
    if (consumerMonths !== null) {
        signals.push({
            label: 'Consumer tenure',
            value: `${consumerMonths} ${consumerMonths === 1 ? 'month' : 'months'}`,
        });
    }
    if (snapshot.classification) {
        signals.push({ label: 'Classification', value: snapshot.classification });
    }
    if (snapshot.barangay) {
        signals.push({ label: 'Barangay', value: snapshot.barangay });
    }

    return signals;
}

export default function HouseholdsAtRisk({ predictions, predictionMonth }: { predictions: Prediction[]; predictionMonth: string | null }) {
    return (
        <div className="space-y-6 p-4">
            <Head title="Households at Risk" />
            <PageHeader title="Households at Risk" description="Prioritize friendly reminders. Risk scores do not decide disconnection or penalties." />
            <p className="rounded-lg border border-sulop-gold-500/30 border-l-4 border-l-sulop-gold-500 bg-sulop-gold-50 p-4 text-sm text-sulop-ink dark:bg-sulop-gold-500/10 dark:text-sulop-gold-100">
                For prioritizing reminders only. Not used to decide disconnection or penalties.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
                Expand “History signals” to inspect the billing-history inputs
                used for each score. These signals provide context; they are
                not proof that a household will become overdue.
            </p>
            {predictionMonth && <p className="text-sm text-muted-foreground">Prediction month: {predictionMonth}</p>}
            {predictions.length ? <section className="overflow-x-auto rounded-xl border border-border bg-card text-card-foreground shadow-sm dark:border-white/10">
                <table className="w-full text-sm">
                    <thead className="bg-sulop-gold-50 text-sulop-ink dark:bg-[#193328] dark:text-sulop-gold-200"><tr><th className="p-3 text-left">Household</th><th>Consumer</th><th>Barangay/Purok</th><th>Risk score</th><th>Model</th><th>History signals</th><th>Reminder</th></tr></thead>
                    <tbody>
                        {predictions.map((prediction) => {
                            const signals = getFeatureSignals(
                                prediction.feature_snapshot,
                            );

                            return (
                                <tr
                                    key={prediction.id}
                                    className="border-t border-border odd:bg-muted/30 dark:border-white/5"
                                >
                                    <td className="p-3 font-semibold">
                                        {prediction.household?.reference_number}
                                    </td>
                                    <td>{prediction.household?.consumer?.user?.name}</td>
                                    <td>
                                        {prediction.household?.barangay?.name} /{' '}
                                        {prediction.household?.purok?.name}
                                    </td>
                                    <td className="font-bold text-sulop-red-700 dark:text-sulop-red-300">
                                        {(Number(prediction.risk_score) * 100).toFixed(1)}%
                                    </td>
                                    <td>{prediction.model_name}</td>
                                    <td className="min-w-52 p-3">
                                        <details className="group">
                                            <summary className="cursor-pointer font-medium text-sulop-gold-800 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sulop-gold-500 dark:text-sulop-gold-200">
                                                View model inputs
                                            </summary>
                                            <div className="mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-4 text-card-foreground shadow-md dark:border-white/10">
                                                <p className="mb-3 text-xs leading-5 text-muted-foreground">
                                                    Recorded values supplied to
                                                    this prediction model.
                                                </p>
                                                {signals.length ? (
                                                    <dl className="space-y-2">
                                                        {signals.map((signal) => (
                                                            <div
                                                                key={signal.label}
                                                                className="flex items-start justify-between gap-3 border-t border-border pt-2 first:border-0 first:pt-0 dark:border-white/10"
                                                            >
                                                                <dt className="text-xs leading-5 text-muted-foreground">
                                                                    {signal.label}
                                                                </dt>
                                                                <dd className="text-right text-xs leading-5 font-semibold">
                                                                    {signal.value}
                                                                </dd>
                                                            </div>
                                                        ))}
                                                    </dl>
                                                ) : (
                                                    <p className="text-xs text-muted-foreground">
                                                        No feature snapshot is
                                                        available for this
                                                        prediction.
                                                    </p>
                                                )}
                                            </div>
                                        </details>
                                    </td>
                                    <td>
                                        <Form
                                            {...householdsAtRisk.remind.form(
                                                prediction.id,
                                            )}
                                        >
                                            {({ processing }) => (
                                                <Button
                                                    size="sm"
                                                    disabled={processing}
                                                    className="bg-sulop-green-500 text-white"
                                                >
                                                    Send Reminder
                                                </Button>
                                            )}
                                        </Form>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </section> : <EmptyState icon={ShieldAlert} title="No risk predictions yet" description="Run php artisan aquamap:predict-risk to generate the latest household risk scores." />}
        </div>
    );
}
