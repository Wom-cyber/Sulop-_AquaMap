"""Load the best model and print risk predictions as JSON."""

import argparse
import json

import joblib
import pandas as pd


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--model", required=True)
    args = parser.parse_args()

    bundle = joblib.load(args.model)
    frame = pd.read_csv(args.input)
    latest_month = frame["prediction_month"].max()
    latest = frame[frame["prediction_month"] == latest_month].copy()
    X = latest[bundle["feature_columns"]]
    probabilities = bundle["model"].predict_proba(X)[:, 1]

    predictions = []
    for (_, row), score in zip(latest.iterrows(), probabilities):
        feature_snapshot = {
            column: row[column].item() if hasattr(row[column], "item") else row[column]
            for column in bundle["feature_columns"]
        }
        predictions.append({
            "household_id": int(row["household_id"]),
            "risk_score": float(score),
            "model_name": bundle["model_name"],
            "prediction_month": latest_month,
            "feature_snapshot": feature_snapshot,
        })

    print(json.dumps(predictions))


if __name__ == "__main__":
    main()
