# Dataverse dashboard release candidate

## Operator guide

Open Clinical Registers → Master Tracker Architecture. The catalogue has a form link and a separate Dashboard action for readable clinical registers. T1–T4 and ALL open their authorized reports. T5 and MHPSS keep their restricted reporting workflows. Use the Live or Demo selector before filtering. Demo uses synthetic data. Save filters retains one preset per view and mode until sign-out. Previous period uses the immediately preceding equal number of days. A working target is a local, temporary row-count scenario. Use approved programme definitions for donor reports.

Global filters affect the report and its source table. Search and exact column filters narrow the table and its exports only. Choose primary and secondary keys for page sorting. Sort all matches opens a read-only result limited to one export-sized batch. Narrow results when it cannot fit. Move or hide the primary column for this session. Show all fields resets the layout. Exports use source row order. Select View for all fields and Edit for authorized corrections via the existing register form. Dashboard rows remain in the original clinical workbooks. Full export omits reporting exclusions, includes undated rows and ignores the dashboard and table filters. Current and selected exports validate receipt membership on the reloaded page. A multi-part export is a sequence of reads, not a frozen database snapshot. Avoid concurrent sheet edits during extraction. If a source changes or fails, discard earlier parts and restart.

The aggregate centre supports XLSX, CSV, JSON, direct text-column Parquet and RDS and Python/R/combined packages. Use Print / PDF to print a separate aggregate-only document. The trend supports SVG and PNG. Extract a research ZIP to a restricted directory. Run python analysis.py with pandas, or python analysis.py --parquet with pyarrow. Run Rscript analysis.R from the extracted folder with jsonlite to create dataset.rds. JSON retains original values. CSV prefixes spreadsheet formula triggers with an apostrophe. Preserve text identifiers when importing. A restricted clinical export can contain patient identifiers and notes. It is unsuitable for public sharing.

## New controls

Use বাংলা or English in the dashboard header for common controls. Clinical values, register terminology, some instructions and server messages stay in the original language. Review packages opens the existing operational workflow. Its access checks, scope and ledger remain separate. The button does not attest or transmit a report.

Select fields before opening Advanced filters. Use each displayed number at least once. For example, (1 OR 2) AND NOT 3 includes either of the first two selections and excludes the third. NOT binds before AND, then OR. Service selection, date range, service period, access scope, search and column filters remain mandatory. Changing the set of eligible fields resets the expression. Counts in expression mode reflect matching records. Restricted dashboards do not accept expressions. The parser limits nesting to ten levels, length to 256 characters and token count to 80.

Choose a line, area or bar trend when two or more periods exist. In the export centre the browser encodes one part in a cancellable Web Worker. Stay on the same view until the file is ready. Quick export shortcuts remain synchronous. Without Worker support encoding falls back to the page. No server queue, automatic upload, browser database or post-logout delivery is used. Browser memory includes the worker's copy. Keep the existing part limits. Each raw page requires a matching permission stamp. After encoding the app rechecks the server allowlist and read scope before triggering download. This cannot prevent copying already displayed records.

## Owner rollout

1. Back up the deployed private project and original settings. Use the existing private build process with the changed source files. Never replace private workbook or Drive routing with the blank public bootstrap constants. Run node build.mjs on the complete checkout. The existing Pages workflow rebuilds the browser bundle on main. No generated app bundle or offline packages are committed in this change.
2. Stage the main Apps Script and website together. Keep centralized clinical routing. Existing legacy IYCF deployments retain their original record browser. In private Script Properties DASHBOARD_RAW_EXPORT_USERS is a JSON array of explicitly authorized full-access user IDs. Missing or invalid configuration disables raw downloads. No real accounts are configured here. Per-page activity metadata counts returned source rows, including unselected rows on a selected page. No patient contents enter that log. Ordinary record read access still permits copying displayed values.
3. Optionally set DASHBOARD_CLOSED_THROUGH_CR-001 to an inclusive YYYY-MM-DD, replacing CR-001 with an ordinary form number. The cutoff applies to app submissions and original and corrected dates in edits. Remove that property to reopen. Separate confidential workflows and direct spreadsheet changes are outside this control.
4. Run the tests below and reconcile operational counts with authorized source samples. Test sign-out, denied users, unavailable sources, simultaneous edits, restricted reporting and rollback. Have Programme, MIS and enumerators sign off in staging before production. To roll back restore the previous matching private deployment and Pages revision and review the property settings.

## Reporting administration

Under an ordinary live register, load records and select distinct receipts. An administrator with full read access can preview corrections to a controlled option. Supply a non-identifying reason. Each save uses existing validation, revision and history. Stop on the first error and reconcile earlier saves. This is not an atomic multi-row transaction. Review changes involving derived fields in the original form.

Exclude and restore write a hidden _Report_CR-001 journal in the relevant register workbook. Backup the journal with the workbook. Hiding is not access control. Restrict direct workbook access. Exclusion affects dashboard analytics, grids and their downloads only. Source data, care workflows, mirror tables and other reporting pipelines retain the original. Reconcile these differences before reporting. For rollback, previous code ignores exclusions. Suspend reporting until reviewed.

An owner may set DASHBOARD_INDICATORS_CR-001 to a JSON array like the synthetic example below. Use reviewed totals or specific metric keys only. Targets display for exact date ranges without category filters and with full read permission.

    [{"code":"EXAMPLE","definition":"Saved rows","version":"1","from":"2026-12-01","to":"2026-12-31","metric":"rows","target":100}]

## Plan coverage

| Step | Implementation and limits |
| --- | --- |
| 1 | Existing 48-service catalogue and five master groups |
| 2 | Shared schema-driven register and master rendering |
| 3 | Controlled dimensions prioritized by service |
| 4 | Existing clinical KPIs and versioned target configuration. Programme definitions require approval |
| 5 | Multi-select OR within fields and AND across fields, drill-down and session preset. Bounded nested AND, OR and NOT expressions |
| 6 | Period comparison, maps, trend SVG and PNG, chart data. Line, area and bar trend switch |
| 7 | Full-field grid, column layout for session, multi-key sort within memory budget |
| 8 | Full, filtered, page and selection downloads. Master XLSX splits rows by form when Form ID is included. Coarse period export omits counts under ten and buckets others by ten. This does not guarantee anonymity. No unattended server jobs |
| 9 | Access checks, restricted reporting and raw export allowlist |
| 10 | Five equally weighted operational quality ratios in ordinary registers. Excludes missing denominators. Two-day timeliness is a provisional convention |
| 11 | Administrator correction preview, independent revision-checked saves, history and reversible reporting exclusions |
| 12 | Inclusive date cutoff with owner-controlled reopening |
| 13 | Shared source projections, bounded reads and session cleanup |
| 14 | Backup and rollback instructions. Private restore drill and independent security review remain pending |
| 15 | Bengali field guide and dashboard control toggle, keyboard controls and responsive tests. Full translation and accessibility audit remain pending |
| 16 | Synthetic load checks. Benchmark private Sheets latency before rollout |
| 17 | Browser and Apps Script build integration |
| 18 | Synthetic model, policy, export and browser tests |
| 19 | Staging acceptance by Programme, MIS and field staff pending |
| 20 | Owner rollout and monitoring pending |

## Engineering checks

Run node tests/dashboard-binary.mjs, node tests/dashboard-platform.mjs, node tests/register-dashboard.mjs, node tests/master-dashboard.mjs, node tests/master-records.mjs and node tests/live-audit.mjs after building. With Playwright and Chromium installed, set CHROMIUM to the executable and run node tests/register-dashboard-browser.cjs and node tests/master-dashboard-browser.cjs. The register browser test covers language switching, NOT and all eight aggregate file downloads. Verify live raw export revocation and comparison against staging sources.

Run node tests/dashboard-load.mjs for a repeatable synthetic benchmark. One local Node sample took 595 ms for 10,000 rows, 1,319 ms for 50,000 and 4,768 ms for 100,000. The largest run selected 50,000 rows and process peak RSS reached 168,788 KiB. These measurements exclude network and Sheets reads. Do not treat them as production capacity.

### Staging acceptance

- Save a version of the current Apps Script, preserve private properties, permissions and routing, and take a restricted workbook backup including review journals. Verify restore on separate synthetic copies before changing production.
- Test a permitted and denied account per scope, sign out during encoding, revoke raw access between page reads, and check metadata-only audit logs. Reconcile filtered totals, exports, duplicate receipts, monthly closure, restore and separate protected reports.
- Record end-to-end cold and warm response times and failures for representative authorized sites at normal and peak volume. Confirm with Programme, MIS and field staff before changing the production version. Roll back both client and server together on failed reconciliation.


The reporting journal adds a linear scan per source per request with memory proportional to outstanding exclusions. Multi-key sorting costs O(n log n) comparisons within one bounded batch. Register analysis scans source rows once, with work proportional to row width, controlled dimensions and emitted category combinations. Exact distinct IDs and receipt tracking need memory proportional to distinct keys and group memberships. Record pages have at most 50 rows. Source reads use at most 150 rows per batch in the grid. Rendered cells scale with page size times visible columns. Export parts use at most 100 requests, 450,000 projected cells or an estimated 12 MB of row text, whichever comes first. Workbook XML, ZIP compression and DOM overhead need additional memory. A failed page is never silently reported as complete. Source row inserts or deletions during pagination can change results.

## Release 6

Use the private main Code.gs supplied separately. The app page is embedded in that file. Do not append it to the old code. Keep the existing deployment URL, manifest and Script Properties. No changes to the photo, training, staff contact or legacy IYCF projects are included. On the existing private project the editor-only dashboardPreflight() function logs synthetic counts and readiness flags. Expect release 8, 47 register demos, 690 ordinary master rows, 780 columns, registerChecks and embeddedUI true. Review masterReady and centralRouting against the existing site configuration. This check does not test actual workbook access or complete a routing cutover.

In live mode a full-scope administrator can open Dashboard settings to set a shared default trend and one dated service-row target per ordinary dashboard. Each DV_VIEW_ property retains one previous configuration, revision and editing account. This is separate from the reviewed indicator catalogue. A partial or filtered report does not display the shared target. No settings apply to restricted reporting.

Presentation view is for reviewed briefings. It constructs a separate modal from period bands, omits small periods and excludes raw tables. Use care with screen sharing because closing it returns to the internal dashboard. Do not infer authorization to publish from suppression alone.

## Release 7 review checklist for PR #1

The deployment owner will publish separately. Review the same feature branch. Record findings on this pull request with the tested commit, role, viewport, steps, expected and observed results. Use synthetic data only. No independent approval is recorded by this checklist.

| Requirement | Reproducible local check | Result |
| --- | --- | --- |
| Authorized register catalogue and diagram | tests/master-dashboard-browser.cjs searches CR-001, restores 48 catalogue rows, checks the mobile scroll area and opens Grand Master | Pass |
| Field visibility and selection | Same suite switches 780 fields to 12 and back, checks selection across columns and blocks the previous result during a pending search | Pass |
| Authorized source edit | Same suite follows Edit to the original form and verifies limited-role access | Pass |
| Mobile register review | tests/register-dashboard-browser.cjs previews two synthetic rows, changes selection and reason separately, checks zero correction calls and opens all 26 fixture fields | Pass |
| Export behavior | Same suite downloads eight aggregate formats. Visible-only record export uses the current field window. All fields retains the full schema | Verify live export permission on staging |
| Access boundaries | tests/dashboard-platform.mjs, tests/master-records.mjs and tests/live-audit.mjs check revocation, stale revisions, scope and logging | Pass on fixtures |
| Production readiness | Reconcile field counts with authorized samples, confirm private routing, verify rollback and get independent security, accessibility and programme acceptance | Pending owner review |

The v7 preflight reported release 7. On narrow screens the table initially renders 12 fields. Desktop keeps all fields. The field window bounds rendered cells only. Authorized row fetches still contain all fields. The 50-row, 780-column case renders 600 data cells in the 12-field view versus 39,000 in full view, excluding action cells and headers. Selection is scoped to a record page. Duplicate receipt keys disable ambiguous page selection. The settings, private configuration and protected service rules from release 6 are retained.

## Release 8 · independent review pending

Keep production running unchanged. Never publish the private bundle. For an approved isolated copy use separate test routing, properties, access lists and accounts. Never point the test project at production IDs. Keep raw export allowlists empty except for approved tests. Do not install triggers in the test copy.

1. Run dashboardPreflight() as the approved owner in the editor. Synthetic totals and flags cannot establish workbook access. Confirm status.dashboardRelease is 8 on the isolated deployment and test the denied case separately.
2. Run dashboardHistoryAudit() before any write. This read-only aggregate check compares mapped source values with registered T1–T4 and Grand partitions, including excluded records. It skips T5. Missing access, partial results, gaps, dirty flags and differences block acceptance. Optional DV_AUDIT_YEAR limits the comparison to YYYY or Unallocated. Include every year and Unallocated, then remove the property. Each run is bounded by time and key count. Repeat after concurrent edits. No atomic snapshot is implied.
3. Only on isolated test data after backup, run reconcileMasterTrackers() until done. It writes replicas, skips blank receipts and may relocate stale copies. Compare verifyMasterTrackerCoverage() and dashboardHistoryAudit() before and after repeating the sweep. Never infer IDs, dates or facilities. Resolve gaps through authorized source owners. Compare protected monthly aggregates separately. Exclusions only affect dashboard reports and corresponding record downloads. Confirm donor rules independently.
4. Run tests/dashboard-history.mjs with Node and the existing regression suites. Set AXE_PATH to axe-core/axe.min.js for the optional automated dashboard checks. Record signed role, scope, routing, recovery, privacy, accessibility, latency and reporting evidence before considering production.

## Release 9 · targeted backend correction

The optional hourly maintenance wake alternates ordinary and T5 lanes whenever both are pending. The next lane is reserved before work starts, even if the selected operation fails. Independent existing sweep cursors and dirty epochs are retained.

The owner-only dashboardHistoryAudit() now resumes a bounded scan and sorted exact-key comparison. Call it repeatedly with the same DV_AUDIT_YEAR until complete=true. Neither a partial result nor a failed invocation is acceptance. Each ordinary target uses a temporary five-column Google Sheet in the existing restricted master folder. It contains salted key and row digests, source/mirror flag, reporting year and a year-mismatch flag, not raw identifiers or clinical fields. Digests remain sensitive internal metadata. The folder/file sharing is checked before opening or removing it. No production register or Master Tracker is edited by the audit. The checkpoint in Script Properties contains progress, aggregate counters and the current digest group. Completed targets are revalidated before returning a final result. An interrupted append overwrites the checkpoint range on retry. The ledger is trashed at completion, or on explicit owner-only dashboardHistoryAuditReset(). Reset also discards all partial results. Do not remove DV_HISTORY_JOB manually. If a reset fails, an approved owner must inspect the restricted temporary file.

The audit has an execution time/step budget and saves after every batch. Spreadsheet sort and external calls may outlast the soft budget. The finite Google Sheets grid and property quotas still apply. No live latency, Drive permissions, sort scale or quota claim is made. Source version checks use Drive modified time, row/column counts, registry and dirty epoch. They are not transactional snapshots and may not detect a delayed external edit. Run acceptance in a quiescent isolated copy. The script lock prevents overlapping audit jobs but can temporarily contend with writes, so use an approved maintenance window if ever authorized for real data. Do not deploy or run against live clinical data during review.
