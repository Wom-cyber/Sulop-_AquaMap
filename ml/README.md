# Sulop AquaMap Machine Learning Pipeline

Run from the project root:

```powershell
python -m pip install -r ml/requirements.txt
python ml/generate_synthetic.py --output ml/data/history.csv
python ml/features.py --input ml/data/history.csv --output ml/data/features.csv
python ml/train.py --input ml/data/features.csv --output-dir ml/output
python ml/predict.py --input ml/data/features.csv --model ml/output/best_model.joblib
```

`train.py` uses a chronological 80/20 train/test split and compares Logistic Regression,
Decision Tree, and the baseline rule "predict overdue if late last month". Metrics are
written to `ml/output/metrics.json`; the best model is written to
`ml/output/best_model.joblib`.

For real records, run `export_data.py --output ml/data/history.csv` with MySQL environment
variables configured. The Laravel command `php artisan aquamap:predict-risk` runs export,
feature engineering, and prediction, then writes scores to `risk_predictions`.
