"""Create time-safe household features and next-month overdue labels."""

import argparse
import os

import numpy as np
import pandas as pd


def build_features(frame: pd.DataFrame) -> pd.DataFrame:
    frame = frame.copy()
    frame["billing_month"] = pd.to_datetime(frame["billing_month"])
    frame["due_date"] = pd.to_datetime(frame["due_date"])
    frame["paid_at"] = pd.to_datetime(frame["paid_at"], errors="coerce")
    frame["consumer_activated_at"] = pd.to_datetime(frame["consumer_activated_at"])
    frame["late_days"] = (frame["paid_at"] - frame["due_date"]).dt.days.clip(lower=0)
    frame["late_days"] = frame["late_days"].fillna(0)
    frame["is_unpaid"] = frame["status"].eq("unpaid").astype(int)
    frame["is_late"] = frame["late_days"].gt(0).astype(int)
    frame = frame.sort_values(["household_id", "billing_month"])

    rows = []
    for household_id, household in frame.groupby("household_id", sort=False):
        household = household.sort_values("billing_month")
        for index in range(len(household) - 1):
            current = household.iloc[index]
            next_row = household.iloc[index + 1]
            history = household.iloc[: index + 1]
            last_month = history.iloc[-1]
            trailing_6 = history[history["billing_month"] >= current["billing_month"] - pd.DateOffset(months=6)]
            trailing_12 = history[history["billing_month"] >= current["billing_month"] - pd.DateOffset(months=12)]
            trailing_3 = history.tail(3)
            previous_consumption = trailing_3["consumption"].astype(float)

            rows.append({
                "household_id": household_id,
                "prediction_month": current["billing_month"].strftime("%Y-%m-%d"),
                "late_6_months": int(trailing_6["is_late"].sum()),
                "late_12_months": int(trailing_12["is_late"].sum()),
                "average_days_late": float(history["late_days"].mean()),
                "current_unpaid_months": int(history["is_unpaid"].tail(12).sum()),
                "average_bill_amount": float(history["amount"].mean()),
                "consumption_trend": float(current["consumption"] - previous_consumption.mean()),
                "classification": current["classification"],
                "barangay": current["barangay"],
                "months_as_consumer": max(0, (current["billing_month"].year - current["consumer_activated_at"].year) * 12 + current["billing_month"].month - current["consumer_activated_at"].month),
                "late_last_month": int(last_month["is_late"]),
                "label": int(next_row["is_unpaid"] == 1 or next_row["late_days"] > 0),
            })

    return pd.DataFrame(rows)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    frame = pd.read_csv(args.input)
    features = build_features(frame)
    os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
    features.to_csv(args.output, index=False)


if __name__ == "__main__":
    main()
