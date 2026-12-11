"""Export household billing history from MySQL for ML feature engineering."""

import argparse
import os

import mysql.connector
import pandas as pd


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USERNAME", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_DATABASE", "sulop_aquamap"),
    )

    query = """
        SELECT
            h.id AS household_id,
            h.consumer_id,
            cc.slug AS classification,
            b.name AS barangay,
            c.activated_at AS consumer_activated_at,
            bp.period_start AS billing_month,
            bi.due_date,
            bi.amount,
            bi.consumption,
            bi.status,
            bi.paid_at
        FROM bills bi
        JOIN households h ON h.id = bi.household_id
        JOIN consumers c ON c.id = h.consumer_id
        JOIN consumer_classifications cc ON cc.id = c.classification_id
        JOIN barangays b ON b.id = h.barangay_id
        JOIN billing_periods bp ON bp.id = bi.billing_period_id
        ORDER BY h.id, bp.period_start
    """

    frame = pd.read_sql(query, connection)
    connection.close()
    os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
    frame.to_csv(args.output, index=False)


if __name__ == "__main__":
    main()
