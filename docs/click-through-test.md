# Sulop AquaMap Click-Through Test Checklist

Use this checklist for manual browser testing. Run one row at a time and record
the observed result in the `Result/Error` column.

## Test setup

- Use a fresh database or a known demo dataset.
- Use one account for each role: Super Admin, Water Staff/Admin, and Consumer.
- Use the demo credentials in `database/seeders/DemoDataSeeder.php` or create
  test accounts through the Super Admin module.
- Use a desktop browser and a mobile-size browser.
- Confirm staff and Super Admin have TOTP configured. Use an account that has
  not completed initial TOTP verification to test the one-time challenge.
- Use a valid JPG/PNG receipt under 5 MB for upload tests.
- Use the placeholder GCash format:
  `GCASH_PAYMENT|SUL-POB-000001|375.00|2026-12-11 10:30:00`

## Legend

- `[ ]` = not tested
- `[x]` = passed
- `Result/Error` = write the actual result, browser, date, or defect reference

---

# All Roles — Authentication, Navigation, and Account Settings

## Public and authentication pages

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/` | Open the welcome page. | Welcome page loads without a JavaScript error. | |
| [ ] | `/` | If signed out, click **Log in**. | Browser opens `/login`. | |
| [ ] | `/` | If signed in, click **Dashboard**. | Browser opens `/dashboard`. | |
| [ ] | `/` | Click the Laravel documentation link. | Opens the external Laravel documentation in a new tab. | |
| [ ] | `/` | Click the Laracasts link. | Opens the external Laracasts page in a new tab. | |
| [ ] | `/` | Click **Deploy now**. | Opens the external Laravel Cloud page in a new tab. | |
| [ ] | `/login` or `/forgot-password` | Click the Sulop AquaMap/home link in the auth header. | Browser opens `/`. | |
| [ ] | `/login` | Enter a valid email/password and click **Log in**. | User signs in and is redirected to the appropriate first page. | |
| [ ] | `/login` | Enter an invalid email/password and click **Log in**. | Login is rejected and an error is shown; no session is created. | |
| [ ] | `/login` | Toggle **Remember me**, then log in. | Login succeeds and the remember cookie/session behavior works. | |
| [ ] | `/login` | Click **Sign in with a passkey** where supported. | Browser passkey prompt appears and valid passkey login succeeds. | |
| [ ] | `/login` | Click **Forgot your password?**. | Opens `/forgot-password`. | |
| [ ] | `/forgot-password` | Enter a valid email and click **Email password reset link**. | Reset-link status appears and email is queued/sent. | |
| [ ] | `/forgot-password` | Enter an invalid or empty email. | Validation error appears; no reset email is sent. | |
| [ ] | `/forgot-password` | Click **log in**. | Returns to `/login`. | |
| [ ] | `/reset-password/{token}?email=...` | Open a valid reset link; enter and confirm a valid password; click **Reset password**. | Password is changed and user is redirected to login/dashboard. | |
| [ ] | `/reset-password/{token}?email=...` | Submit mismatched or weak passwords. | Validation errors appear and password is unchanged. | |
| [ ] | `/two-factor-challenge` | On the first login, enter a valid 6-digit TOTP and click **Continue**. | Login completes and the account records initial TOTP verification. | |
| [ ] | `/login` | Log out after initial TOTP verification and sign in again with the same account. | Password login succeeds without another TOTP challenge. | |
| [ ] | `/two-factor-challenge` | Before initial verification, enter an invalid code. | Challenge is rejected and an error appears. | |
| [ ] | `/two-factor-challenge` | Before initial verification, use a valid recovery code. | Login succeeds, recovery code is consumed, and future logins do not ask for TOTP. | |
| [ ] | `/two-factor-challenge` | Click **login using an authentication code**. | Recovery input closes and TOTP input appears. | |
| [ ] | `/verify-email` | Click **Resend verification email**. | Verification email is sent and success status appears. | |
| [ ] | `/verify-email` | Click **Log out**. | Session ends and browser returns to login/welcome. | |
| [ ] | `/confirm-password` | Click **Confirm with passkey** where supported. | Passkey confirmation prompt appears and valid confirmation succeeds. | |
| [ ] | `/confirm-password` | Enter the current password and click **Confirm password**. | Password confirmation succeeds and secure page continues. | |
| [ ] | `/password/change-required` | Enter and confirm a valid new password; click **Save new password**. | Temporary-password flag is cleared and user continues to dashboard. | |
| [ ] | `/password/change-required` | Submit mismatched/weak passwords. | Validation errors appear and forced-change state remains. | |

## Common dashboard and sidebar

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/dashboard` | Open dashboard as any authenticated role. | Role-appropriate layout loads with no blank page or console error. | |
| [ ] | `/dashboard` | Click the sidebar collapse/expand trigger. | Sidebar collapses/expands and remains usable. | |
| [ ] | `/dashboard` | Click the app logo/sidebar Dashboard link. | Opens `/dashboard`. | |
| [ ] | `/dashboard` | Open the user menu and click **Settings**. | Opens `/settings/profile`. | |
| [ ] | `/dashboard` | Open the user menu and click **Log out**. | Session ends and login/welcome page appears. | |

## Profile, security, and appearance settings

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/settings` | Open `/settings`. | Redirects to `/settings/profile`. | |
| [ ] | `/settings/profile` | Change name/email and click **Save**. | Profile updates and success state appears. | |
| [ ] | `/settings/profile` | Submit an invalid/duplicate email. | Validation error appears and profile is unchanged. | |
| [ ] | `/settings/profile` | If email is unverified, click **Click here to re-send the verification email**. | Verification email is sent and status appears. | |
| [ ] | `/settings/profile` | Click **Delete account**, enter the password, and click **Delete account**. | Account is deleted after confirmation. | |
| [ ] | `/settings/profile` | Open delete dialog and click **Cancel**. | Dialog closes and account remains. | |
| [ ] | `/settings/profile` | Enter wrong password in delete dialog. | Password error appears and account remains. | |
| [ ] | `/settings/security` | Open security settings. | Page loads without a blank screen or `AppLayout` ReferenceError. | |
| [ ] | `/settings/security` | Enter current password, new password, confirmation, and click **Save**. | Password is updated. | |
| [ ] | `/settings/security` | Enter wrong current password or mismatched new passwords. | Validation error appears and password is unchanged. | |
| [ ] | `/settings/security` | Click **Enable 2FA**. | Setup modal opens and QR/setup key is fetched. | |
| [ ] | `/settings/security` | In setup modal, click **Continue**, enter the 6-digit authenticator code, and click **Confirm**. | 2FA is enabled, initial verification is recorded, and setup modal closes. | |
| [ ] | `/settings/security` | In setup modal, click **Back**. | Verification step closes and setup/QR step returns. | |
| [ ] | `/settings/security` | Open setup modal and close it with the dialog close control. | Modal closes and setup state is reset safely. | |
| [ ] | `/settings/security` | Click the copy icon beside the manual setup key. | Setup key is copied to the clipboard. | |
| [ ] | `/settings/security` | With 2FA enabled, click **Disable 2FA**. | 2FA is disabled. | |
| [ ] | `/settings/security` | Click **View recovery codes**. | Recovery codes are shown. | |
| [ ] | `/settings/security` | Click **Hide recovery codes**. | Recovery codes are hidden. | |
| [ ] | `/settings/security` | Click **Regenerate codes**. | New recovery codes are generated and old codes become invalid. | |
| [ ] | `/settings/security` | Click **Add passkey**. | Passkey registration form appears. | |
| [ ] | `/settings/security` | Enter a passkey name, click **Register passkey**, and complete browser prompt. | Passkey is registered and appears in the list. | |
| [ ] | `/settings/security` | In passkey registration form, click **Cancel**. | Form closes and no passkey is created. | |
| [ ] | `/settings/security` | Click remove icon for a passkey, then **Cancel**. | Dialog closes and passkey remains. | |
| [ ] | `/settings/security` | Click remove icon, then **Remove passkey**. | Passkey is deleted. | |
| [ ] | `/settings/appearance` | Click **Light**, **Dark**, and **System**. | Appearance changes immediately and persists after reload. | |
| [ ] | `/settings/profile` | Click the **Profile**, **Security**, and **Appearance** settings links. | Each link opens the correct settings page. | |

---

# Super Admin

## Super Admin navigation and dashboard

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/dashboard` | Sign in as Super Admin and open dashboard. | Super Admin layout loads with Dashboard, Water Staff/Admin, and Super Admin menu items. | |
| [ ] | `/dashboard` | Click each Super Admin sidebar item. | Each item opens the correct page. | |

## Users and roles

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/users` | Open Users and Roles. | User table and create-user form load. | |
| [ ] | `/admin/users` | Fill Name, Email, Password, and Role; review and confirm. | User is created, role is assigned, and success appears. | |
| [ ] | `/admin/users` | Submit missing/invalid fields or an existing email. | Validation errors appear and no duplicate user is created. | |
| [ ] | `/admin/users` | Change a user's role and confirm the action. | Role update succeeds and is audited without requesting TOTP. | |
| [ ] | `/admin/users` | Try to update/status/deactivate/delete a user through the route-only action. | Authorized Super Admin action succeeds; self-delete is blocked. | |

## Consumer classifications

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/classifications` | Open Consumer Classifications. | Existing classifications and create form load. | |
| [ ] | `/admin/classifications` | Enter Name, Slug, Active status and click **Save**. | Classification is created and appears in the table. | |
| [ ] | `/admin/classifications` | Submit duplicate slug or invalid slug. | Validation error appears and no duplicate is created. | |
| [ ] | `/admin/classifications` | Use route-only update/delete action for an existing classification. | Authorized update/delete succeeds and audit log records the action. | |

## Water rates

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/water-rates` | Open Water Rates. | Existing rates and create form load. | |
| [ ] | `/admin/water-rates` | Select classification, effective date, minimum charge, minimum cubic meters, excess rate, and active status; click **Save rate**. | Water rate is created and audit log records it. | |
| [ ] | `/admin/water-rates` | Submit invalid negative values. | Validation error appears and no rate is changed. | |
| [ ] | `/admin/water-rates` | Use route-only update/delete action. | Authorized change succeeds and dependent billing can use the configured rate. | |

## Billing periods

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/billing-periods` | Open Billing Periods and Due Dates. | Existing periods and create form load. | |
| [ ] | `/admin/billing-periods` | Enter Name, period start/end, due date, status and click **Save period**. | Period is created and appears in the table. | |
| [ ] | `/admin/billing-periods` | Submit an end date before start or due date before end. | Validation error appears and period is not saved. | |
| [ ] | `/admin/billing-periods` | Use route-only update/delete action. | Authorized change succeeds and audit log records it. | |

## Barangays and puroks

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/reference-data` | Open Barangays and Puroks. | Existing barangays/puroks and both forms load. | |
| [ ] | `/admin/reference-data` | Enter barangay Name/Code and click **Save barangay**. | Barangay is created and appears with its code. | |
| [ ] | `/admin/reference-data` | Enter purok Barangay/Name and click **Save purok**. | Purok is created under the selected barangay. | |
| [ ] | `/admin/reference-data` | Submit duplicate barangay/purok or missing required fields. | Validation error appears and no duplicate is created. | |
| [ ] | `/admin/reference-data` | Use route-only update/delete action. | Authorized change succeeds and dependent records remain protected. | |

## Status and security settings

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/settings` | Open Status and Security Settings. | All settings fields load with current values. | |
| [ ] | `/admin/settings` | Change warning/disconnection thresholds, GCash tolerance, login attempts, session timeout, high consumption, and email toggle; click **Save settings**. | Settings persist and dependent modules use the new values. | |
| [ ] | `/admin/settings` | Submit invalid values (for example, warning threshold greater than disconnection threshold). | Validation error appears and settings are unchanged. | |

## Audit logs

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/audit-logs` | Open Audit Logs. | Log table loads with date, event, causer, and description. | |
| [ ] | `/admin/audit-logs` | Enter an event name and click **Filter**. | Only matching event rows remain. | |
| [ ] | `/admin/audit-logs` | Perform a create/update/delete action, then filter by its event. | Relevant action, causer, subject, and timestamp appear. | |

## Super Admin route-only actions

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/admin/users/{user}` PATCH | Submit a valid role/status update without TOTP. | User role/status updates and audit entry appears. | |
| [ ] | `/admin/users/{user}` DELETE | Delete a non-current user. | User is deleted and audit entry appears. | |
| [ ] | `/admin/users/{user}` DELETE | Try to delete the currently signed-in Super Admin. | Action is blocked with a clear error. | |
| [ ] | `/admin/classifications/{classification}` PATCH/DELETE | Update or delete a classification. | Authorized change succeeds; dependent records remain protected. | |
| [ ] | `/admin/water-rates/{waterRate}` PATCH/DELETE | Update or delete a water rate. | Authorized change succeeds and audit entry appears without a fresh TOTP prompt. | |
| [ ] | `/admin/billing-periods/{billingPeriod}` PATCH/DELETE | Update or delete a billing period. | Authorized change succeeds; dependent bills are protected. | |
| [ ] | `/admin/reference-data` PATCH | Update a barangay/purok with `id` and `type`. | Selected reference item updates. | |
| [ ] | `/admin/reference-data/{type}/{id}` DELETE | Delete a barangay/purok. | Authorized deletion succeeds; dependent households are protected. | |

---

# Water Staff/Admin

## Staff dashboard and navigation

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/dashboard` | Sign in as Water Staff/Admin. | Staff layout loads with all Water Staff/Admin menu items. | |
| [ ] | `/dashboard` | Click each staff sidebar item. | Correct staff page opens. | |

## Consumers

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumers` | Open Consumers. | Consumer table, create form, and filters load. | |
| [ ] | `/consumers` | Fill display name, email, phone, first/middle/last name, classification, status; click **Create consumer**. | Consumer/account is created and a temporary credential is issued to staff. | |
| [ ] | `/consumers` | Submit missing/duplicate email or invalid classification. | Validation error appears and no consumer is created. | |
| [ ] | `/consumers` | Enter account/name search text and click **Filter**. | Only matching consumers appear. | |
| [ ] | `/consumers` | Select classification and account status and click **Filter**. | Only matching consumers appear. | |
| [ ] | `/consumers` | Try a barangay/purok filter. | Barangay/purok filter should be available and return matching records. | |
| [ ] | `/consumers/{consumer}` PATCH | Update consumer details/status through route-only action. | Authorized update succeeds and audit log records it. | |
| [ ] | `/consumers/{consumer}` DELETE | Delete a consumer through route-only action. | Only Super Admin can delete; household dependencies remain protected. | |

## Households and QR

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/households` | Open Households. | Household table, create form, and map load. | |
| [ ] | `/households` | Select consumer, barangay, purok, address; click the Leaflet map; click **Save household**. | Household is created with selected latitude/longitude and unique reference number. | |
| [ ] | `/households` | Create another household in the same barangay. | Reference number is unique and never reused. | |
| [ ] | `/households` | Submit an invalid coordinate or mismatched barangay/purok. | Validation error appears and household is not saved. | |
| [ ] | `/households` | Click a barangay under **Bulk QR print**. | Bulk QR print page opens in a new tab for that barangay. | |
| [ ] | `/households` | Click **Print/QR** for a household. | QR SVG opens and can be printed/saved. | |
| [ ] | `/households/{household}/qr` | Open the household QR route directly. | Authorized staff receives an SVG QR response. | |
| [ ] | `/households/print/{barangay}` | Open bulk QR print route directly. | Printable red/gold sheet shows references and QR codes. | |
| [ ] | `/households/{household}` PATCH | Update household details/location through route-only action. | Authorized update succeeds and audit log records it. | |
| [ ] | `/households/{household}` DELETE | Delete household through route-only action. | Only Super Admin can delete; reference number remains reserved. | |

## Bulk import

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/imports/households` | Open Bulk Consumer and Household Import. | Template, preview, and import controls load. | |
| [ ] | `/imports/households/template` | Click **Download CSV template**. | CSV template downloads with required headers and example row. | |
| [ ] | `/imports/households/preview` | Upload a valid CSV/XLS/XLSX and click **Preview import**. | Valid-row count appears and preview is ready for import. | |
| [ ] | `/imports/households/preview` | Upload rows with duplicate email, missing barangay, invalid classification, or invalid coordinates. | Rows are listed in error report with row number and reason. | |
| [ ] | `/imports/households` | After errors exist, click **Download error report**. | CSV error report downloads. | |
| [ ] | `/imports/households/import` | After preview, click **Import valid rows**. | Only valid rows import and success count appears. | |
| [ ] | `/imports/households/import` | Click import with zero valid rows. | Import button is disabled or clear error appears. | |

## Meter readings

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/meter-readings` | Open Meter Readings. | Billing period, barangay, and purok selectors load. | |
| [ ] | `/meter-readings` | Select period/barangay/purok and click **Load households**. | Households for that purok load with previous readings. | |
| [ ] | `/meter-readings` | Enter current readings and click **Save all readings**. | Readings are saved and consumption is calculated. | |
| [ ] | `/meter-readings` | Enter a current reading below the previous reading. | Negative consumption is rejected with a clear error. | |
| [ ] | `/meter-readings` | Enter unusually high consumption above configured threshold. | Reading is saved and high-consumption flag is set. | |
| [ ] | `/meter-readings` | Save the same household/period twice. | Existing reading is updated rather than duplicated. | |

## Billing

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/billing` | Open Billing. | Billing-period selector and bill table load. | |
| [ ] | `/billing` | Select a period and click **View bills**. | Bills for that period appear. | |
| [ ] | `/billing/generate` | Select a period with readings and click **Generate bills**. | Bills are generated once from configured rates and due date. | |
| [ ] | `/billing/generate` | Click generate again for the same period. | No duplicate bill is created. | |
| [ ] | `/billing/generate` | Select a period with no readings. | Generate button is disabled or clear message appears. | |

## GCash import and confirmation

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/gcash-import` | Open GCash Import. | Import form and Matched/Mismatch/Unknown tables load. | |
| [ ] | `/gcash-import` | Choose a GCash `.eml` email file and click **Import and review**. | Email payment lines are parsed and grouped. | |
| [ ] | `/gcash-import` | Import an exact reference/amount match. | Payment appears in **Matched**. | |
| [ ] | `/gcash-import` | Import reference/amount with configured GCash fee tolerance. | Payment appears in **Matched** and fee is not added to bill. | |
| [ ] | `/gcash-import` | Import a total that includes the configured service fee and is below the outstanding bill. | The fee is deducted first; only the water-payment amount is applied, the remaining balance stays due, and confirmation requires fresh TOTP. | |
| [ ] | `/gcash-import` | Import a total that includes the configured service fee and exceeds the oldest outstanding bill. | The fee is deducted first; the water-payment amount is allocated to later bills or retained as credit. | |
| [ ] | `/gcash-import` | Import an invalid zero amount. | Payment appears in **Amount Mismatch** and cannot be confirmed. | |
| [ ] | `/gcash-import` | Import an unknown reference. | Payment appears in **Unknown Reference**. | |
| [ ] | `/gcash-import` | In a Matched, Partial Payment, or Overpayment row, click **Confirm**. | Oldest outstanding bills are allocated first, balances update, and an electronic confirmation is created. | |
| [ ] | `/gcash-import` | Try to confirm Amount Mismatch/Unknown Reference. | No confirm action is available; bill remains pending. | |

## Payment map

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/payment-map` | Open Payment Map. | Leaflet map, fixed legend/counts, and household markers load. | |
| [ ] | `/payment-map` | Select barangay/classification/status and click **Filter**. | Only matching household markers remain and counts update. | |
| [ ] | `/payment-map` | Try to select a billing month. | Billing-month filter should be available and filter markers. | |
| [ ] | `/payment-map` | Click each marker. | Popup shows reference, labeled status, and barangay. | |
| [ ] | `/payment-map` | Inspect Paid/Pending/Unpaid/Warning/Disconnection markers. | Fixed colors, icons, labels, and legend are consistent. | |

## Overdue notices

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/overdue-notices` | Open Overdue Notices. | Household table and generated notice list load. | |
| [ ] | `/overdue-notices` | Select Warning Notice and click **Filter**. | Only warning households/notices appear. | |
| [ ] | `/overdue-notices` | Select Disconnection Notice and click **Filter**. | Only disconnection households/notices appear. | |
| [ ] | `/overdue-notices` | Run the daily status command or wait for schedule. | Statuses and notices are recomputed once without overlap. | |

## Service requests

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/service-requests` | Open staff Service Requests. | Requests load with category, status, description, and response form. | |
| [ ] | `/service-requests/{serviceRequest}` | Select status and enter staff response; click **Update request**. | Request status/response is saved and consumer receives notification. | |
| [ ] | `/service-requests/{serviceRequest}` | Select resolved/closed. | `resolved_at` is set and status is visible to consumer. | |

## Announcements

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/announcements/manage` | Open staff Announcements. | Publish form and existing announcements load. | |
| [ ] | `/announcements/manage` | Enter title, publish date/time, message and click **Publish announcement**. | Announcement is saved and in-app notifications are created. | |
| [ ] | `/announcements/manage` | Submit missing title/body. | Validation error appears and announcement is not created. | |
| [ ] | `/announcements/manage` | Enable email notifications and publish an announcement. | Announcement email is sent to users. | |

## Households at risk

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/households-at-risk` | Open Households at Risk. | Predictions are sorted by risk score and limitation note appears. | |
| [ ] | `/households-at-risk` | Click **Send Reminder** for a prediction. | Consumer receives an in-app reminder and audit entry appears. | |
| [ ] | `/households-at-risk` | Open with no predictions. | Empty-state message instructs staff to run `php artisan aquamap:predict-risk`. | |

## Reports

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/reports?type=consumers` | Open Reports with Consumers selected. | Consumer report rows and headings load. | |
| [ ] | `/reports` | Select Consumption, Billing, Payments, or Verification Time and click **View report**. | Correct report headings and rows load. | |
| [ ] | `/reports` | Set date-from/date-to and click **View report**. | Only records within date range appear. | |
| [ ] | `/reports?type=consumers&barangay_id=...&classification_id=...` | Open report URL with barangay/classification query filters. | Only matching consumers appear. | |
| [ ] | `/reports/pdf?type=...` | Click **Download PDF**. | PDF downloads with Sulop red/gold header and selected rows. | |
| [ ] | `/reports/excel?type=...` | Click **Download Excel**. | XLSX downloads with headings and selected rows. | |
| [ ] | `/reports` | Run Verification Time report. | Monthly confirmed count, average hours, and average days are correct. | |

## Staff route-only actions

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumers/{consumer}/reset-password` POST | Staff resets a consumer password. | Temporary password is generated, consumer is forced to change it, and audit entry appears. | |
| [ ] | `/payment-proofs/{paymentProof}/file` GET | Staff opens a private payment proof. | Authorized staff receives the private image with no direct public URL. | |
| [ ] | `/payment-confirmations/{confirmation}/download` GET | Staff opens an electronic confirmation. | PDF downloads with “This is not an Official Receipt.” | |
| [ ] | `/households/{household}/qr` GET | Staff opens household QR route. | SVG QR is returned and public page URL uses the random token. | |
| [ ] | `/households/print/{barangay}` GET | Staff opens bulk QR route. | Printable sheet shows all household references/QR codes. | |

---

# Consumer

## Consumer dashboard and bills

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumer/dashboard` | Sign in as Consumer and open dashboard. | Consumer dashboard loads with unpaid balance, pending count, paid count, and recent bills. | |
| [ ] | `/consumer/dashboard` | Click a recent bill link. | Opens that bill's detail page. | |
| [ ] | `/consumer/bills` | Open My Bills. | Only the signed-in consumer's bills appear. | |
| [ ] | `/consumer/bills/{bill}` | Click **View** on a bill. | Correct bill detail opens. | |
| [ ] | `/consumer/bills/{bill}` | Try to open another consumer's bill URL. | Access is denied and no other consumer's data is exposed. | |
| [ ] | `/consumer/bills/{bill}` | Check reference, consumption, bill total, amount paid, remaining balance, due date, and status. | Values match the bill and household. | |
| [ ] | `/consumer/bills/{bill}` | Click **Open household QR page**. | Public QR page opens with reference, bill amount, and due date only. | |
| [ ] | `/consumer/bills/{bill}` | Upload valid JPG/PNG under 5 MB and click **Upload proof**. | Screenshot is stored privately; bill becomes `pending_verification`. | |
| [ ] | `/consumer/bills/{bill}` | View a bill after a partial payment is confirmed. | The remaining balance is shown and can be paid later. | |
| [ ] | `/consumer/bills` | View the account after an overpayment creates credit. | Credit is visible and automatically applied when the next bill is generated. | |
| [ ] | `/consumer/bills/{bill}` | Upload a PDF, GIF, oversized image, or invalid file. | Upload is rejected and bill status is unchanged. | |
| [ ] | `/consumer/bills/{bill}` | Upload proof for a paid bill. | Upload is rejected; bill remains paid. | |
| [ ] | `/consumer/bills/{bill}` | Upload proof twice for pending bill. | A new proof may be stored; bill remains pending and never becomes paid. | |

## Consumption and confirmations

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumer/consumption` | Open Consumption History. | Only the consumer's readings appear in the chart. | |
| [ ] | `/consumer/consumption` | Hover/tap chart points. | Tooltip shows period and consumption value. | |
| [ ] | `/consumer/confirmations` | Open Payment Confirmations. | Only the consumer's confirmations appear. | |
| [ ] | `/consumer/confirmations` | Inspect confirmation number, reference, amount, date, status. | Values match the paid bill; status says CONFIRMED. | |
| [ ] | `/consumer/confirmations` | Use route-only confirmation download URL. | PDF downloads and states “This is not an Official Receipt.” | |

## Service requests

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumer/service-requests` | Open Service Requests. | Submit form and consumer's request table load. | |
| [ ] | `/consumer/service-requests` | Select category, enter subject/description, click **Submit request**. | Request is created with `submitted` status. | |
| [ ] | `/consumer/service-requests` | Submit missing subject/description or invalid category. | Validation error appears and request is not created. | |
| [ ] | `/consumer/service-requests` | Staff updates the request; reload consumer page. | Updated status and staff response appear. | |

## Announcements and notifications

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumer/announcements` | Open Announcements. | Published, non-expired announcements appear. | |
| [ ] | `/consumer/announcements` | Publish an announcement as staff; reload consumer page. | New announcement appears. | |
| [ ] | `/consumer/notifications` | Open Notifications. | In-app notifications appear with title/body and read state. | |
| [ ] | `/consumer/notifications/{notification}/read` | Click **Mark read** on an unread notification. | Notification is marked read and styling changes. | |
| [ ] | `/consumer/notifications` | Trigger warning/disconnection notice. | Consumer receives the correct notice notification. | |

## Public QR page

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/qr/{token}` | Open a valid household QR token URL. | Page shows only reference number, current bill amount, and due date. | |
| [ ] | `/qr/{token}` | Inspect page source/UI for name, address, phone, and household ID. | No personal/other household data is exposed. | |
| [ ] | `/qr/{token}` | Open an invalid/guessed token. | 404/error appears and no household data is exposed. | |

## Consumer route-only actions

| Check | URL | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumer/bills/{bill}/proof` POST | Submit proof to another consumer's bill. | Access is denied and no proof is stored. | |
| [ ] | `/payment-proofs/{paymentProof}/file` GET | Consumer opens own proof. | Own private proof is served. | |
| [ ] | `/payment-proofs/{paymentProof}/file` GET | Consumer opens another consumer's proof. | Access is denied and no file is exposed. | |
| [ ] | `/payment-confirmations/{confirmation}/download` GET | Consumer downloads own confirmation. | PDF downloads and states “This is not an Official Receipt.” | |
| [ ] | `/payment-confirmations/{confirmation}/download` GET | Consumer downloads another consumer's confirmation. | Access is denied. | |

---

# Route-Only and Hidden Actions

Use these rows for actions that exist in routes/controllers but have no visible
button in the current UI.

| Check | URL / action | What to do | Expected result | Result/Error |
|---|---|---|---|---|
| [ ] | `/consumers/{consumer}/reset-password` POST | Staff/Super Admin resets a consumer password. | Temporary password is generated, force-change is set, and audit entry appears. | |
| [ ] | `/payment-proofs/{paymentProof}/file` GET | Authorized staff/owner opens private proof. | File is served with `nosniff`; direct public storage URL is not used. | |
| [ ] | `/payment-confirmations/{confirmation}/download` GET | Authorized staff/consumer downloads confirmation. | PDF includes confirmation number, reference, amount, date, status, and disclaimer. | |
| [ ] | `/households/{household}/qr` GET | Authorized staff requests QR SVG. | QR SVG is returned; URL uses random `qr_token`. | |
| [ ] | `/households/print/{barangay}` GET | Authorized staff requests bulk print. | Printable sheet opens for that barangay. | |
| [ ] | `php artisan aquamap:predict-risk` | Run the ML prediction command in a Python-enabled environment. | Prediction JSON is written to `risk_predictions` and command reports saved count. | |
| [ ] | `/admin/users/{user}` PATCH/DELETE | Super Admin updates/deletes user. | Role/status changes and delete actions are authorized and audited. | |
| [ ] | `/admin/classifications/{classification}` PATCH/DELETE | Super Admin updates/deletes classification. | Authorized action succeeds and dependencies are protected. | |
| [ ] | `/admin/water-rates/{waterRate}` PATCH/DELETE | Super Admin updates/deletes rate. | Change succeeds with authorization and audit logging; no fresh TOTP is requested. | |
| [ ] | `/admin/billing-periods/{billingPeriod}` PATCH/DELETE | Super Admin updates/deletes period. | Authorized action succeeds and dependent records are protected. | |
| [ ] | `/admin/reference-data` PATCH | Super Admin updates reference item. | Correct barangay/purok updates. | |
| [ ] | `/admin/reference-data/{type}/{id}` DELETE | Super Admin deletes reference item. | Authorized action succeeds and dependencies are protected. | |
| [ ] | `/settings/profile` DELETE | Authenticated user deletes account. | Account and resources are deleted after password confirmation. | |
| [ ] | `/settings/password` PUT | Authenticated user updates password. | Password is updated and old password is invalid. | |
| [ ] | `.well-known/passkey-endpoints` GET | Open passkey endpoint discovery URL. | JSON returns enrollment/manage URLs. | |
| [ ] | Fortify login/logout/password reset routes | Exercise route-only auth actions. | CSRF/authentication behavior remains correct. | |

---

# Final sign-off

| Area | Tester | Date | Pass/Fail | Notes |
|---|---|---|---|---|
| All roles/authentication | | | | |
| Super Admin | | | | |
| Water Staff/Admin | | | | |
| Consumer | | | | |
| Route-only actions | | | | |

**Critical defects:** ________________________________________________

**Major defects:** __________________________________________________

**Minor defects:** __________________________________________________

**Overall release decision:** Accepted / Accepted with fixes / Rejected

**Approver name/signature/date:** ___________________________________
