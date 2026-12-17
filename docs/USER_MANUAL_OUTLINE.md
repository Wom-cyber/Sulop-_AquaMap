# Sulop AquaMap User Manual Outline

The final manual should include screenshots for every listed task and state the
current application URL.

## 1. Introduction

- System purpose and scope
- Municipality of Sulop water utility context
- Roles: Consumer, Water Staff/Admin, Super Admin
- Required browser/device
- Important note: electronic confirmations are not official receipts

## 2. General login and account

- Sign in with issued email/password
- First-login password change
- Staff TOTP setup and one-time initial verification; later logins use password only
- Forgot-password process
- Logout and session timeout
- Account suspension or inactivity handling

## 3. Consumer manual

1. Consumer dashboard
2. My Bills
3. Bill detail and GCash payment instructions
4. Household reference number and QR
5. Uploading a JPG/PNG receipt (5 MB limit)
6. Understanding `unpaid`, `pending_verification`, `partially_paid`, and `paid`
7. Paying part of a bill and checking the remaining balance
8. Understanding household credit from an overpayment and how it applies to future bills
9. Consumption history
10. Electronic Payment Confirmations
11. Service request submission and status monitoring
12. Announcements and notifications
13. Change password

## 4. Water Staff/Admin manual

1. Dashboard
2. Consumer CRUD and filters
3. Bulk consumer/household import
4. Household CRUD and map location picker
5. Reference number and QR printing
6. Batch meter readings
7. Billing-period bill generation
8. Payment proof review
9. GCash `.eml` email import
10. Matched, partial-payment, overpayment, mismatch, and unknown-reference review
11. Confirm GCash allocations using fresh TOTP
12. Payment map and status legend
13. Overdue notices and disconnection review
14. Households at Risk and reminder action
15. Service-request processing
16. Announcement publishing
17. Consumer password reset
18. Reports and PDF/Excel exports

## 5. Super Admin manual

1. User accounts, roles, activation, and deactivation
2. Consumer credentials and temporary passwords
3. Classifications
4. Water rates and tiers
5. Billing periods and due dates
6. Barangays and puroks
7. Status thresholds
8. Login attempt and session timeout settings
9. Audit log review
10. TOTP setup and one-time initial verification

## 6. Troubleshooting

- Forgot password or locked account
- Initial TOTP verification
- Upload rejected
- GCash payment not matched
- Report export fails
- Map location missing
- Queue or notification delay
- Backup failure

## 7. Quick-reference cards

- Consumer bill/proof flow
- Staff GCash verification flow
- Staff meter-reading/billing flow
- Super Admin configuration flow

## 8. Appendix

- Status definitions
- Map color legend
- Report field definitions
- Glossary
- Support contact and escalation
