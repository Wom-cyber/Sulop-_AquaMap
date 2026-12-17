# Analysis of Existing Water Billing Systems

## 1. Introduction

This analysis reviews the 39 JPG photographs stored in `ExistingSystems`. They document three separate water-billing studies: an Android-based system for HARUWASA in Hagonoy, an enhanced online system for Barangay New Visayas, and E-TUBIG. Duplicate cover photographs were treated as copies, not as additional systems.

The photographs show thesis pages, objectives, scope statements, and conceptual diagrams rather than a complete set of working-system screens. Accordingly, a feature described as an objective or in a system design is reported as documented by the study; it is not an independent test of the deployed application. Where the images do not establish a feature or limitation, this analysis says so rather than assuming it is absent.

For the comparison table:

- **Available** means the feature is described in the photographed documentation or implemented in the current Sulop AquaMap code.
- **Not Evident in Documentation** means the reviewed images do not establish the feature. This does not prove that the system lacks it.
- **Not Applicable** means the feature does not reasonably apply to that system.

## 2. Existing System 1

### System information

The first study is titled **Android-based Online Consumer Account Water Billing System for Hagonoy I BWP–Rural Waterworks and Sanitation Association, Inc. (HARUWASA)**. Its stated purpose is to let registered consumers use a secure account to access water-billing information and make GCash payments, reducing the need to visit the waterworks office. The scope page identifies HARUWASA and describes consumers as the primary beneficiaries. ([290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg](../ExistingSystems/290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg), [8508c026-d80b-467e-baa0-094c7f35ca48.jpg](../ExistingSystems/8508c026-d80b-467e-baa0-094c7f35ca48.jpg))

### Existing features and modules

The photographed scope and objectives describe:

- **Consumer account and billing access:** registered consumers can view and monitor monthly water bills.
- **Consumption information:** consumers can view water-consumption amounts.
- **Online payment:** the study describes payment through GCash.
- **Notifications:** due-date and consumption notifications, plus SMS billing updates and announcements, are described.
- **Authentication/account security:** the system is described as providing a secure consumer account.

These are capabilities stated in the paper, not independently verified transactions. ([290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg](../ExistingSystems/290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg), [bb605417-ef16-4067-afc6-11e30c18de2c.jpg](../ExistingSystems/bb605417-ef16-4067-afc6-11e30c18de2c.jpg))

### Strengths

- Offers consumers remote access to bills and consumption information.
- Describes a GCash payment option intended to reduce trips to the office.
- Uses mobile notifications to communicate billing updates and announcements.
- Defines its intended users and supported device platform in the scope statement. ([290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg](../ExistingSystems/290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg))

### Documented limitations

The scope statement explicitly identifies dependence on a network signal, access restricted to registered consumers, and support for Android devices rather than iOS. These are stated constraints of the described study/system, not inferred omissions. ([290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg](../ExistingSystems/290fa94f-35a9-4cd9-92cd-1e89a2eee638.jpg), [8508c026-d80b-467e-baa0-094c7f35ca48.jpg](../ExistingSystems/8508c026-d80b-467e-baa0-094c7f35ca48.jpg))

The available images do not establish whether the system includes staff-side meter-reading tools, reporting dashboards, formal payment reconciliation, or geospatial mapping. Those features therefore cannot be identified as limitations from this documentation alone.

### Relevance to Sulop AquaMap

Both systems provide consumer access to bills and consumption information and support GCash-related payment. HARUWASA’s Android-first, consumer-account focus differs from Sulop AquaMap’s browser-based, role-separated utility platform, which also includes staff workflows for recording readings, managing bills, importing payment evidence, and mapping household payment status.

## 3. Existing System 2

### System information

The second study is titled **Enhanced Online Water Billing System for Barangay New Visayas with Visualization Reports**. It focuses on managing water-billing operations in Barangay New Visayas, with administrator, meter-reader, and consumer users described in its scope. The scope also names New Visayas, Matanao, Davao del Sur, and gives a study period of July 2023 to May 2024. ([8d55f455-40e1-4a8f-a0d3-0b6c9e67217c.jpg](../ExistingSystems/8d55f455-40e1-4a8f-a0d3-0b6c9e67217c.jpg), [e3861a8a-abdb-4a59-b159-a285e8869148.jpg](../ExistingSystems/e3861a8a-abdb-4a59-b159-a285e8869148.jpg))

### Existing features and modules

The scope and objectives describe:

- **Administration and consumer records:** an administrator handles customer details and billing-related records.
- **Meter reading:** meter readers record consumers’ actual water usage.
- **Billing and invoices:** the study describes bill calculation, invoice requests, due dates, and bill surcharges.
- **Supply status:** disconnected and reconnected water supply is included in the documented scope.
- **Online payment:** the objectives specify an online payment system through GCash.
- **Visualization reports:** the system is described as producing visual reports to make invoice-related data easier for providers and consumers to understand.
- **User roles:** administrator, meter reader, and consumer. ([e3861a8a-abdb-4a59-b159-a285e8869148.jpg](../ExistingSystems/e3861a8a-abdb-4a59-b159-a285e8869148.jpg), [e5a1b496-fbe6-4d55-8e89-e52569da89e6.jpg](../ExistingSystems/e5a1b496-fbe6-4d55-8e89-e52569da89e6.jpg))

The objectives and scope document intended functionality; the photographs do not show enough of the live application to validate every workflow end to end.

### Strengths

- Separates operational responsibilities among an administrator, meter readers, and consumers.
- Covers the operational sequence from usage recording to billing and online payment.
- Includes visualization reports, which can make invoice information more accessible to staff and consumers.
- Explicitly accounts for service disconnection and reconnection in its documented scope. ([e3861a8a-abdb-4a59-b159-a285e8869148.jpg](../ExistingSystems/e3861a8a-abdb-4a59-b159-a285e8869148.jpg), [e5a1b496-fbe6-4d55-8e89-e52569da89e6.jpg](../ExistingSystems/e5a1b496-fbe6-4d55-8e89-e52569da89e6.jpg))

### Documented limitations

The study's recommendation section identifies payment auditing as future work to help track payments and improve transparency. This indicates that payment auditing was not established as part of the described system at the time of the study. The same recommendations suggest further improvement to the interface and discuss added OTP and payment-API options; these are recommendations, not confirmed existing features. ([136453fe-b7bf-4f2c-a598-c86c7e2ae919.jpg](../ExistingSystems/136453fe-b7bf-4f2c-a598-c86c7e2ae919.jpg))

The available images do not establish whether the system includes geospatial mapping, household QR codes, overdue-risk prediction, or verification against official account records.

### Relevance to Sulop AquaMap

This study is closely related to AquaMap's meter-reading, billing, GCash-payment, and reporting functions. AquaMap extends beyond these shared areas in the current codebase with consumer account verification, GCash payment-line import and matching, confirmation records, a household status map, overdue notices, and a staff risk list. Those implementation distinctions are based on AquaMap's routes and controllers, not on assumptions about the New Visayas system.

## 4. Existing System 3

### System information

The third study is titled **E-TUBIG: Secured Online Water Billing System Integrating OTP Security Using Squares RNG Generator**. The title identifies online water billing and OTP security as its focus. A photographed objective page and system diagram also describe security/authentication and GCash-related payment as proposed system concerns. ([43dd9cc8-995e-47a7-91e4-9e2fae8131da.jpg](../ExistingSystems/43dd9cc8-995e-47a7-91e4-9e2fae8131da.jpg), [9c39c9ae-0a28-45e5-8ede-47e5d4ef6301.jpg](../ExistingSystems/9c39c9ae-0a28-45e5-8ede-47e5d4ef6301.jpg), [9ca7d03a-2b01-4bcf-888f-687b06c60120.jpg](../ExistingSystems/9ca7d03a-2b01-4bcf-888f-687b06c60120.jpg))

### Existing features and modules

The photographs support identifying these documented themes:

- **Online water billing:** established by the study title.
- **OTP-based authentication/security:** explicitly identified in the title and discussed in the objective/framework pages.
- **Payment:** GCash appears in the objective/framework documentation as a planned or described payment capability.
- **System roles and process:** the conceptual diagram presents actors and a high-level flow through the proposed system.

The available photographs do not provide enough readable detail to confidently enumerate additional screens, roles, meter-reading workflows, or reporting modules. No technology list is attributed to E-TUBIG here because the available photographed software page cannot be confidently tied to this study.

### Strengths

- Makes authentication security a central design concern through OTP.
- Combines the security topic with online water billing rather than treating billing as a stand-alone recordkeeping task.
- Its system diagram communicates the intended high-level flow between actors and system functions. ([43dd9cc8-995e-47a7-91e4-9e2fae8131da.jpg](../ExistingSystems/43dd9cc8-995e-47a7-91e4-9e2fae8131da.jpg), [9ca7d03a-2b01-4bcf-888f-687b06c60120.jpg](../ExistingSystems/9ca7d03a-2b01-4bcf-888f-687b06c60120.jpg))

### Limitations

The available images do not include a sufficiently readable E-TUBIG scope-and-limitations statement or complete feature description. Therefore, specific operational limitations cannot be determined from the reviewed documentation. The system's title establishes OTP as a stated focus, but the photographs do not independently verify its implementation or effectiveness.

### Relevance to Sulop AquaMap

E-TUBIG is relevant because it connects online water billing with stronger authentication. AquaMap requires staff TOTP setup and one-time initial verification, alongside a separate, staff-reviewed payment verification process. AquaMap's GCash flow is an import-and-match process; it does not establish a direct connection to GCash.

## 5. Comparative Analysis

In this table, the three existing-system entries are based on their photographed documentation. The Sulop AquaMap column is based on the current repository implementation.

| Criteria | HARUWASA Android Billing System | New Visayas Online Billing System | E-TUBIG | Sulop AquaMap |
|---|---|---|---|---|
| Main Purpose | Consumer billing access and GCash payment | Water operations, billing, and visualization reports | Secure online water billing with OTP focus | Water billing and account services with payment verification and status mapping |
| Target Users | Registered consumers are explicit; other roles not established | Administrator, meter reader, and consumer | Not fully established in available images | Super Admin, staff, and consumers |
| Consumer Management | Available: secure consumer accounts are described | Available: administrator handles consumer/customer details | Not Evident in Documentation | Available: staff consumer and household management; consumer records and linked verified accounts |
| Water Account Management | Available: consumer accounts and billing access | Available: customer details and water-supply status are in scope | Available: online water billing is explicit; details not evident | Available: account verification, household records, reference numbers, QR lookup |
| Billing Management | Available: monthly bills | Available: billing, invoices, due dates, and surcharge | Available: online water billing is explicit | Available: configurable rates, billing periods, meter readings, and bill generation |
| Meter Reading | Not Evident in Documentation | Available: meter-reader role records actual usage | Not Evident in Documentation | Available: staff batch meter readings and consumption records |
| Payment Management | Available: GCash payment is described | Available: online payment is an objective | Available: payment appears in objectives/framework; workflow details not evident | Available: proof uploads, imported payment matching, staff confirmation, and electronic confirmations |
| GCash Integration | Available: GCash is described as the payment method; API details not evident | Available: GCash payment is specified in objectives; integration details not established | Available: GCash appears in objectives/framework; implementation details not evident | Available: manual GCash payment import/reconciliation. Direct GCash API integration is not implemented |
| Reports and Analytics | Not Evident in Documentation | Available: visualization reports are part of the study | Not Evident in Documentation | Available: PDF/Excel operational reports; risk scores and payment-map counts |
| Other Features | Android-only support; SMS notifications; network dependence | Disconnection/reconnection and surcharge functions in scope | OTP security is the stated focus | Verified-account restriction, status map, overdue notices, risk prediction, audit logs, QR references |

## 6. Similarities and Differences

### Similarities

- All three studies concern water billing or consumer water accounts.
- HARUWASA and New Visayas both describe GCash-related payment; E-TUBIG also references GCash in its objective/framework material.
- Consumer billing information is central to HARUWASA and New Visayas, and online water billing is explicit in the E-TUBIG title.
- The studies recognize that digital systems can improve access to billing information and water-utility operations.

### Differences

- **Platform and audience:** HARUWASA explicitly focuses on an Android consumer application; New Visayas describes administrative and meter-reader roles alongside consumers; E-TUBIG foregrounds OTP security.
- **Operational scope:** New Visayas documents meter reading, supply disconnection/reconnection, surcharges, and visualization reports.
- **Security emphasis:** E-TUBIG's title centers OTP, while HARUWASA describes secure consumer accounts and AquaMap's repository implements different security controls for staff and consumers.
- **Payment workflow:** the existing studies describe online GCash payment. AquaMap's implemented workflow is deliberately a manual reconciliation process: staff import payment details, review matches, and confirm them; the system does not directly process funds or connect to a GCash API.
- **Mapping and risk support:** the current AquaMap implementation includes location-based household statuses and a risk-prediction page. These capabilities are not established by the images for the three studies.

## 7. Research Gap

The three studies show that online consumer billing, GCash-related payment, meter-reading operations, visualization, and authentication security have been explored in different combinations. The reviewed documentation does not establish that any one of the three combines all those areas with a staff-controlled GCash reconciliation process, verified household-account linkage, geospatial payment-status mapping, and overdue-risk prioritization.

The New Visayas paper's recommendation to add payment auditing points to an operational transparency concern. AquaMap addresses payment verification through imported GCash lines, matching groups for staff review, a confirmation step, and electronic payment confirmations. Its account-verification and privacy-limited QR lookup further connect a consumer login to an official water account without exposing personal information on the public QR page.

This is a gap identified within the limits of the photographed material, not a claim that AquaMap is the first or only system with these capabilities. Features not visible in the studies' documentation remain **not evident**, rather than proven absent.

## 8. Relevance to Sulop AquaMap

The existing studies provide useful precedents for:

1. Making bills and consumption data accessible to consumers.
2. Organizing staff, meter-reader, and consumer responsibilities.
3. Using GCash as an off-site payment channel.
4. Presenting billing data in reports or visual summaries.
5. Treating account security as part of a billing system.

Sulop AquaMap adapts those ideas to the Municipality of Sulop's stated operational process. In the current code, consumers must complete water-account verification before accessing protected consumer routes. Staff can manage consumers and households, encode meter readings, generate bills, import GCash payment details, review matches, and confirm payments. Other implemented modules include the household payment map and filters, overdue notices, risk-ranked households, and PDF/Excel reports. These claims are grounded in the routes and controllers in `routes/web.php`, `ConsumerPortalController`, `GcashImportController`, `PaymentMapController`, and `RiskPredictionController`.

The distinction in GCash handling is important: AquaMap does not initiate a GCash transaction or move money. Consumers pay using the municipality's existing GCash channel; staff later import payment information and verify it against bills. A consumer-uploaded receipt is not itself treated as payment confirmation.

## 9. Overall Summary

The photographs document three relevant but differently focused studies:

1. HARUWASA's Android consumer billing system emphasizes monthly bills, consumption, GCash payment, and SMS notifications, with Android and network constraints stated in its scope.
2. The New Visayas system describes administrator, meter-reader, and consumer workflows, GCash payment, and visualization reports. Its recommendations identify payment auditing as future work.
3. E-TUBIG focuses on secure online water billing and OTP, while the available photographs do not support a complete account of its operational features or limitations.

Together, the studies show established approaches to online billing, consumer access, payments, operational reading, reporting, and authentication. Sulop AquaMap's distinguishing contribution in the current implementation is its combination of official-account verification, staff-reviewed GCash reconciliation, household-level status mapping, overdue handling, and risk prioritization for the Sulop utility context.
