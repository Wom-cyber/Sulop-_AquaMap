"""Train Logistic Regression and Decision Tree using a time-based split."""

import argparse
import json
import os

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier


def metrics(y_true, y_pred) -> dict:
    return {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, zero_division=0)),
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()

    frame = pd.read_csv(args.input).sort_values("prediction_month")
    feature_columns = [
        "late_6_months", "late_12_months", "average_days_late",
        "current_unpaid_months", "average_bill_amount", "consumption_trend",
        "classification", "barangay", "months_as_consumer", "late_last_month",
    ]
    X = frame[feature_columns]
    y = frame["label"].astype(int)

    unique_months = sorted(frame["prediction_month"].unique())
    cutoff = unique_months[max(1, int(len(unique_months) * 0.8) - 1)]
    train_mask = frame["prediction_month"] <= cutoff
    test_mask = ~train_mask
    X_train, X_test = X[train_mask], X[test_mask]
    y_train, y_test = y[train_mask], y[test_mask]

    categorical = ["classification", "barangay"]
    numeric = [column for column in feature_columns if column not in categorical]
    preprocessor = ColumnTransformer([
        ("numeric", Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
        ]), numeric),
        ("categorical", Pipeline([
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encode", OneHotEncoder(handle_unknown="ignore")),
        ]), categorical),
    ])

    models = {
        "logistic_regression": LogisticRegression(max_iter=1000, class_weight="balanced"),
        "decision_tree": DecisionTreeClassifier(max_depth=6, random_state=42, class_weight="balanced"),
    }
    model_results = {}
    fitted = {}
    for name, estimator in models.items():
        pipeline = Pipeline([("preprocessor", preprocessor), ("model", estimator)])
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)
        model_results[name] = metrics(y_test, predictions)
        fitted[name] = pipeline

    baseline_predictions = X_test["late_last_month"].astype(int)
    baseline_metrics = metrics(y_test, baseline_predictions)
    best_name = max(model_results, key=lambda name: model_results[name]["f1"])

    os.makedirs(args.output_dir, exist_ok=True)
    joblib.dump(
        {"model": fitted[best_name], "feature_columns": feature_columns, "model_name": best_name},
        os.path.join(args.output_dir, "best_model.joblib"),
    )
    with open(os.path.join(args.output_dir, "metrics.json"), "w", encoding="utf-8") as output:
        json.dump({
            "time_split": {"cutoff_month": cutoff, "train_rows": int(train_mask.sum()), "test_rows": int(test_mask.sum())},
            "models": model_results,
            "baseline_late_last_month": baseline_metrics,
            "best_model": best_name,
        }, output, indent=2)


if __name__ == "__main__":
    main()
