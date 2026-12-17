# Sulop AquaMap Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| CONSUMERS : owns
    CONSUMERS ||--o{ HOUSEHOLDS : has
    BARANGAYS ||--o{ PUROKS : contains
    BARANGAYS ||--o{ HOUSEHOLDS : locates
    PUROKS ||--o{ HOUSEHOLDS : locates
    CONSUMER_CLASSIFICATIONS ||--o{ CONSUMERS : groups
    CONSUMER_CLASSIFICATIONS ||--o{ WATER_RATES : prices
    WATER_RATES ||--o{ WATER_RATE_TIERS : has
    HOUSEHOLDS ||--o{ METER_READINGS : records
    BILLING_PERIODS ||--o{ METER_READINGS : scopes
    HOUSEHOLDS ||--o{ BILLS : owes
    BILLING_PERIODS ||--o{ BILLS : scopes
    METER_READINGS ||--o| BILLS : generates
    BILLS ||--o{ PAYMENT_PROOFS : receives
    USERS ||--o{ PAYMENT_PROOFS : uploads
    BILLS ||--o{ GCASH_PAYMENTS : matches
    BILLS ||--o{ ELECTRONIC_CONFIRMATIONS : confirms
    GCASH_PAYMENTS ||--o{ ELECTRONIC_CONFIRMATIONS : supports
    BILLS ||--o{ BILL_PAYMENT_ALLOCATIONS : receives
    GCASH_PAYMENTS ||--o{ BILL_PAYMENT_ALLOCATIONS : allocates
    HOUSEHOLD_CREDIT_TRANSACTIONS ||--o{ BILL_PAYMENT_ALLOCATIONS : applies
    ELECTRONIC_CONFIRMATIONS ||--o| BILL_PAYMENT_ALLOCATIONS : documents_legacy
    HOUSEHOLDS ||--o{ HOUSEHOLD_CREDIT_TRANSACTIONS : owns
    GCASH_PAYMENTS ||--o| HOUSEHOLD_CREDIT_TRANSACTIONS : may_create_credit
    USERS ||--o{ ELECTRONIC_CONFIRMATIONS : confirms
    HOUSEHOLDS ||--o{ OVERDUE_NOTICES : receives
    HOUSEHOLDS ||--o{ RISK_PREDICTIONS : predicts

    USERS {
        bigint id PK
        string role
        string account_status
        boolean force_password_change
        timestamp deleted_at
    }
    BARANGAYS {
        bigint id PK
        string name
        string code
    }
    PUROKS {
        bigint id PK
        bigint barangay_id FK
        string name
    }
    CONSUMER_CLASSIFICATIONS {
        bigint id PK
        string name
        string slug
    }
    CONSUMERS {
        bigint id PK
        bigint user_id FK
        bigint classification_id FK
        string account_number
    }
    HOUSEHOLDS {
        bigint id PK
        bigint consumer_id FK
        bigint barangay_id FK
        bigint purok_id FK
        string reference_number
        uuid qr_token
        decimal latitude
        decimal longitude
        string status
    }
    BILLING_PERIODS {
        bigint id PK
        date period_start
        date period_end
        date due_date
    }
    WATER_RATES {
        bigint id PK
        bigint classification_id FK
        decimal minimum_charge
        integer minimum_cubic_meters
        decimal excess_rate
    }
    WATER_RATE_TIERS {
        bigint id PK
        bigint water_rate_id FK
        integer from_cubic_meters
        integer to_cubic_meters
        decimal rate_per_cubic_meter
    }
    METER_READINGS {
        bigint id PK
        bigint household_id FK
        bigint billing_period_id FK
        decimal current_reading
        decimal consumption
    }
    BILLS {
        bigint id PK
        bigint household_id FK
        bigint billing_period_id FK
        decimal amount
        date due_date
        string status
    }
    BILL_PAYMENT_ALLOCATIONS {
        bigint id PK
        bigint bill_id FK
        bigint gcash_payment_id FK
        bigint electronic_confirmation_id FK
        bigint household_credit_transaction_id FK
        string source_type
        decimal amount
    }
    PAYMENT_PROOFS {
        bigint id PK
        bigint bill_id FK
        bigint uploaded_by FK
        string file_path
    }
    GCASH_PAYMENTS {
        bigint id PK
        bigint bill_id FK
        string reference_number
        decimal amount
        string match_status
    }
    ELECTRONIC_CONFIRMATIONS {
        bigint id PK
        bigint bill_id FK
        string confirmation_number
        decimal amount
        decimal applied_amount
        decimal credit_amount
        decimal service_fee_amount
    }
    HOUSEHOLD_CREDIT_TRANSACTIONS {
        bigint id PK
        bigint household_id FK
        bigint gcash_payment_id FK
        bigint bill_id FK
        string type
        decimal amount
    }
    OVERDUE_NOTICES {
        bigint id PK
        bigint household_id FK
        string type
        integer overdue_months
    }
    RISK_PREDictions {
        bigint id PK
        bigint household_id FK
        decimal risk_score
        date prediction_month
    }
```
