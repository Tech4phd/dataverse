# Multi-facility rollout

Camp 21, Camp 4, Camp 5 and Camp 12 share the same validated forms. Service facility is a separate controlled field, never inferred from the patient's camp of residence, referral origin/destination, staff station, or the old fixed MCH marker.

- Deploy the updated central Apps Script before accepting new records; the frontend blocks unconfirmed old backend support.
- Every new ordinary clinical entry (including coded GBV), Excel row and offline record needs the actual service facility. The database field is appended; pre-existing column order, receipts and identities remain intact. Existing historical data is not assigned a facility automatically. Owners must verify and correct historic records through the authorized edit workflow.
- The aggregate register dashboard supports the service-facility facet alongside residence. The map continues to represent residence, not a facility address. Restricted GBV remains monthly aggregate with suppression. MHPSS's separate clinical facility assignments, permissions and confidential data store remain in force.
- General clinical register permissions remain the existing register-level rights; a filter is **not** a facility-specific record access grant or restriction. Before multi-site live rollout, determine which personnel may read records across facilities, and use approved access configuration; do not treat review assignments as a clinical access boundary.
- Excel templates contain the four controlled service facility choices. Legacy draft/paste headers are accepted but missing facility values must be verified before saving. In Bulk Entry the fill action only fills missing editable rows after confirmation; never use it on mixed-facility batches or unverified histories.
- Workflow admin: select a register, one of the four facilities, validate facility/source coding, assign five independent permitted accounts and have the entry focal create the monthly package. Only that facility's actual coded rows count; records with unknown facility or date are unresolved, block approval and must be corrected before release. No package acts as a physical lock. The old register-wide/MCH pilot ledger remains historical (read-only); do not equate those labels with a facility.
- The common pipeline excludes MHPSS and GBV confidential data; their approved aggregate workflow must be handled separately. No live staff assignments, patient data changes or donor actuals are created by this software release.

## Recommended master-tracker architecture (design only)

Keep the specialized forms and source tables intact while introducing a normalized reporting projection. Avoid a single wide spreadsheet with hundreds of unrelated, mostly blank fields. The 47 shared-schema registers include one confidential GBV register; the separate MHPSS workspace is also confidential.

| Master table | Grain / key | Purpose |
| --- | --- | --- |
| Person registry (restricted) | One verified PHD Patient ID | Authorized identity deduplication; do not merge by name or household. |
| Encounter / service ledger | One source register + submission receipt | Shared facility, date, patient pseudonym/ID, source form, encounter category, demographics at service, DQA and reporting period. |
| Episode tracker | One verified admission/pregnancy/care episode | Connect IPD, SCANU, maternity, ANC/PNC, OT and follow-up; not a second entry form. |
| Referral tracker | One issued referral receipt; linked follow-ups | Direction, origin, destination, date, actual verified completion; do not count referrals as delivered treatment. |
| Service-detail facts | One encounter + approved service/measurement/test/dose/event code | Source-specific value, unit, result, documented status and references; controlled typed fields where applicable. |
| Indicator rules and aggregate tracker | One approved donor/indicator/facility/period/disaggregation | Numerator/denominator, count type, unique-person vs contact/service, lineage, quality and release status. |

MHPSS and GBV never contribute identifiable data to the common master trackers. Use approved confidential aggregate outputs, with suppression and explicit donor indicator eligibility. Person registry and any row-level ledger must not be shared with donors. Do not count incident, admission, service or test rows as unique people; deduplicate by approved identity and period at the requested scope instead of summing subtotals. Historical unallocated facility is a distinct quality category, not a default camp.

Start with a shadow reporting projection of existing validated source records, reconcile counts/receipts per form and facility, measure performance, verify permissions and compare donor outputs. Only consider moving authoritative writes after clinical and MEAL approval, tested rollback, and data migration validation. This release does not merge, copy, delete or move real records.
