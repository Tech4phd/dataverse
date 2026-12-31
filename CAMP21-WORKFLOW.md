> Historical pilot architecture. For current four-facility configuration, use [MULTI-FACILITY.md](MULTI-FACILITY.md). The old workflow scope labels are read-only.

# Camp 21 pilot: operational data management and reporting

## Roles and source responsibilities

- Service-point staff record actual services once, using the existing validated web form, encrypted offline app or Excel bulk entry. A clinical focal person confirms the source period and submits a review package.
- Assistant Officer MIS reviews the package's data quality checks and completeness, and supports corrections through the existing authorized edit workflow. If an MIS staff member entered source rows, an independent MIS reviewer must perform DQA for that package.
- Camp 21 MIS Officer reconciles receipts, service-unit counts and source with the appropriate register, and verifies the period.
- MIS Manager reviews cross-register identity/encounter linkage, reporting definitions, deduplication, audit and report readiness.
- MEAL Coordinator reviews facility/period/indicator eligibility, numerator, denominator and aggregation rules and approves internal release readiness. The review package is not an official donor report; no external transmission is performed.

## Configure the first pilot after deploying Main Code.gs

1. Verify the existing register source connection and confirm the **entire eligible source register contains Camp 21 data only**. If it contains mixed sites or the service facility is uncertain, do not attest or create a Camp 21 package. Recorded patient residence is not a service facility. Fixed MCH data and register-wide data without a facility column are labeled differently. Source attestation is an administrator's declaration, not automatic proof.
2. In the signed-in workspace select **Data Management Workflow · Camp 21**. An administrator confirms or revokes the source attestation. Authorization and attestation are recorded as metadata, not patient data.
3. Use existing role/account management to verify each assigned account has necessary original register permissions. Service entry needs write access; reviewer stages need full register read access. Workflow assignment never grants clinical, admin or reporting rights. Assign five separate active accounts for each eligible scope; backups may be added at the same stage, but one person must never hold two stages of a scope. Do not reuse credentials.
4. Authorized entry staff create a monthly package for a register and submit it after confirming source completeness. Actual service dates determine the reporting month. Daily clinical entry continues through Save & Next.
5. Each assigned reviewer sees the queue and acts only at their own stage. Approve or return using the applicable reason. Source signatures and receipt/date integrity checks are computed server-side. No reviewer can approve their own submitted rows or an earlier stage of the same cycle. Use a backup account if independence is required.
6. New records, a spreadsheet edit, changed source connection or changed source attestation may alter the source. Verify evidence before further approval or release. A changed source or returned package must reopen at entry with fresh review. A prior internal release is historical, **not a physical spreadsheet freeze**; direct Google Sheets changes outside Dataverse are not prevented.
7. Review donor readiness in the separate clinical dashboards and indicator coverage catalogue. Official reporting must follow approved donor scope and counting definitions. Never convert an unconfigured actual into zero.

First admin setup creates a private Google spreadsheet for review metadata if the OPERATIONAL_WORKFLOW_SPREADSHEET_ID script property is not already configured. It contains only assignment/attestation/package events, reasons, timestamps, authorized audit IDs, integrity metadata and aggregate counts, not identifiable patients. Keep Google sharing limited to the deployer/authorized system administrator. The workflow does not change underlying clinical data or the existing edit/audit process.

**Restricted registers:** MHPSS and GBV remain in their existing confidential workflows; the general staff layer may review only approved aggregates using existing authorized reports. They are not included in the ordinary review ledger. Configure a separate restricted aggregate approval policy before linking them to official release. Additional sites are not automatically assigned or attested; validate the Camp 21 pilot first.

Evidence verification time depends on source register size and Apps Script limits. Large source scans are not a production throughput guarantee. Use the queue's Verify action before relying on the last reviewed source. Development verification uses synthetic fixtures.
