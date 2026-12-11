"""Generate realistic synthetic billing history for development."""

import argparse
import os

import numpy as np
import pandas as pd


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True)
    parser.add_argument("--households", type=int, default=200)
    parser.add_argument("--months", type=int, default=24)
    args = parser.parse_args()

    rng = np.random.default_rng(20261211)
    classifications = ["residential", "commercial", "industrial", "institutional"]
    barangays = ["Poblacion", "Talas", "Palili", "Waterfall", "Kiblagon"]
    rows = []
    end = pd.Timestamp("2026-12-01")

    for household_id in range(1, args.households + 1):
        classification = rng.choice(classifications)
        barangay = rng.choice(barangays)
        activated = end - pd.DateOffset(months=int(rng.integers(12, 48)))
        late_tendency = float(rng.uniform(0.05, 0.45))
        consumption = float(rng.normal(18, 5))

        for month_offset in range(args.months):
            billing_month = end - pd.DateOffset(months=args.months - month_offset - 1)
            due_date = billing_month + pd.DateOffset(days=15)
            consumption = max(2, consumption + float(rng.normal(0, 2)))
            amount = 180 + max(0, consumption - 10) * 18
            is_late = rng.random() < late_tendency
            is_unpaid = month_offset == args.months - 1 and rng.random() < 0.25
            paid_at = pd.NaT if is_unpaid else due_date + pd.Timedelta(days=int(rng.integers(0, 14 if is_late else 5)))
            status = "unpaid" if is_unpaid else "paid"

            rows.append({
                "household_id": household_id,
                "consumer_id": household_id,
                "classification": classification,
                "barangay": barangay,
                "consumer_activated_at": activated,
                "billing_month": billing_month,
                "due_date": due_date,
                "amount": round(amount, 2),
                "consumption": round(consumption, 2),
                "status": status,
                "paid_at": paid_at,
            })

    frame = pd.DataFrame(rows)
    os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
    frame.to_csv(args.output, index=False)


if __name__ == "__main__":
    main()
