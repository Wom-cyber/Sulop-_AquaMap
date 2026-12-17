# Sulop AquaMap Black-Box Test Cases

This table maps black-box test cases to the approved specific objectives.
It tests observable behavior from the user interface or HTTP boundary without
requiring the tester to inspect implementation code.

## Objective-to-test-case mapping

| Objective | Approved objective | Test case | Preconditions and steps | Expected result | Automated evidence |
|---|---|---|---|---|---|
| 1.1.1 | Sign in with utility-issued email/password and update own password | BB-01 | Sign in with valid issued credentials; open password settings; submit a valid new password | Login succeeds and the password is changed; invalid credentials are rejected | `AuthenticationTest`, `SecurityTest`, `PhaseThreeSecurityTest` |
| 1.1.2 | View bills, payment status, consumption history, and electronic confirmations | BB-02 | Sign in as a consumer with bills and readings; open My Bills, Consumption, and Confirmations | Only the signed-in consumer's records appear with correct status and amounts | `ConsumerPortalTest` |
| 1.1.3 | Pay through GCash using the household reference/QR, upload provisional proof, or submit manual proof | BB-03 | Open a bill; enter the household reference; upload a JPG/PNG receipt under 5 MB | Instructions are shown; upload moves the bill to pending verification and does not mark it paid | `ConsumerPortalTest` |
| 1.1.4 | Submit service requests and monitor status | BB-04 | Sign in as a consumer; submit a leak/billing/meter request; reopen the request page | Request appears with submitted status; staff response/status update is visible | `ServiceRequestAndAnnouncementTest` |
| 1.1.5 | Receive announcements, notifications, warning, and disconnection notice | BB-05 | Create an announcement and generate warning/disconnection statuses | Consumer receives in-app notification and the correct notice type | `ServiceRequestAndAnnouncementTest`, `HouseholdStatusServiceTest` |
| 2.1.1 | Manage consumer/account records, classifications, households, and map locations | BB-06 | Sign in as staff; create a consumer and household; click a map location | Consumer and household are saved with classification, address, latitude, and longitude | `HouseholdManagementTest`, `SuperAdminTest` |
| 2.1.2 | Filter/search consumers by classification, area, and account status | BB-07 | Open Consumers; apply classification, barangay/purok, and status filters | Only matching records appear | `HouseholdManagementTest` |
| 2.1.3 | Generate unique household reference and print unique QR | BB-08 | Create two households in the same barangay; open QR/print pages | References are unique and QR URLs use random tokens, not database IDs | `HouseholdManagementTest` |
| 2.1.4 | Record meter readings and generate monthly bills | BB-09 | Enter batch readings for a billing period; generate bills | Consumption is current minus previous; negative readings are rejected; bill amount follows configured rate | `BillingTest`, `RateCalculatorTest` |
| 2.1.5 | Import GCash email, match payments, handle partial/overpayment balances, and issue confirmations | BB-10 | Upload a SAMPLE `.eml` GCash email; review matched, partial, excess, mismatch, and unknown-reference groups; confirm with fresh TOTP | Confirmed payments allocate oldest outstanding balances first; partial bills retain a balance; overpayments create account credit after fee exclusion | `GcashPaymentTest`, `GcashEmailParserTest`, `BillingTest` |
| 2.1.6 | Monitor and filter the color-coded household map | BB-11 | Open Payment Map; filter by barangay, classification, status, and billing month | Map shows fixed colors/icons/labels and accurate counts | `HouseholdStatusServiceTest` |
| 2.1.7 | Process service requests, review overdue accounts/notices, and publish announcements | BB-12 | Open staff request, overdue, and announcement pages; update/publish records | Staff changes persist and consumers receive the notification | `ServiceRequestAndAnnouncementTest`, `HouseholdStatusServiceTest` |
| 2.1.8 | View ML-predicted households at risk and send reminders | BB-13 | Run prediction command or seed a prediction; open Households at Risk | Scores are sorted descending and reminder creates an in-app notification | `RiskPredictionTest` |
| 2.1.9 | Generate consumer, consumption, billing, and payment reports | BB-14 | Open Reports; select each report type; export PDF and Excel | Report rows match filters and both downloads are valid | `ReportTest` |
| 3.1.1 | Create/manage/activate/deactivate accounts, issue credentials, and assign roles | BB-15 | Sign in as Super Admin; create staff/consumer accounts; change role/status | Account, role, status, and temporary credential behavior are applied | `SuperAdminTest`, `PhaseThreeSecurityTest` |
| 3.1.2 | Configure classifications, rates, periods, dates, barangays, and puroks | BB-16 | Open Super Admin pages; create/update each reference item | Configuration persists and is available to dependent modules | `SuperAdminTest` |
| 3.1.3 | Review audit trails | BB-17 | Perform create/update actions; open Audit Logs | Relevant event, user, subject, and timestamp appear | `SuperAdminTest` |
| 3.1.4 | Protect information with role authorization and initial staff TOTP verification | BB-18 | Attempt consumer/staff access as an unprivileged role; inspect staff TOTP setup and sign in twice | Unauthorized access is denied; TOTP is confirmed once during setup/initial challenge and subsequent logins use password only | `PhaseThreeSecurityTest`, `AuthenticationTest`, `ConsumerPortalTest` |
| 3.1.5 | Configure login attempt and session timeout settings | BB-19 | Set max login attempts and session timeout in Super Admin settings | New values are saved and enforcement uses the configured values | `SuperAdminTest`, `AuthenticationTest` |

## Test execution rules

1. Use a fresh test database or a known demo dataset.
2. Record the tester, date, browser/device, and test result.
3. Attach screenshots or exported files as evidence.
4. For failed cases, record the actual result and defect reference.
5. Do not use direct database edits to create the user-visible test state.

## Definition of pass

A test passes when the observed behavior matches the expected result, no unrelated
data is exposed, and all required security/authorization boundaries remain enforced.
