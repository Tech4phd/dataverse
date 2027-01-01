# Dataverse dashboard release candidate

## Operator guide

Open Clinical Registers → Master Tracker Architecture. The catalogue has a form link and a separate Dashboard action for readable clinical registers. T1–T4 and ALL open their authorized reports. T5 and MHPSS keep their restricted reporting workflows. Use the Live or Demo selector before filtering. Demo uses synthetic data. Save filters retains one preset per view and mode until sign-out. Previous period uses the immediately preceding equal number of days. A working target is a local, temporary row-count scenario. Use approved programme definitions for donor reports.

Global filters affect the report and its source table. Search and exact column filters narrow the table and its exports only. Page sorting is local. Select View for all fields and Edit for authorized corrections via the existing register form. Dashboard rows remain in the original clinical workbooks. Full export includes undated rows and ignores the dashboard and table filters. Current and selected exports validate receipt membership on the reloaded page. A multi-part export is a sequence of reads, not a frozen database snapshot. Avoid concurrent sheet edits during extraction. If a source changes or fails, discard earlier parts and restart.

The aggregate centre supports XLSX, CSV, JSON and Python/R/combined packages. Use Print / PDF to print a separate aggregate-only document. The trend supports SVG and PNG. Extract a research ZIP to a restricted directory. Run python analysis.py with pandas, or python analysis.py --parquet with pyarrow. Run Rscript analysis.R from the extracted folder with jsonlite to create dataset.rds. JSON retains original values. CSV prefixes spreadsheet formula triggers with an apostrophe. Preserve text identifiers when importing. A restricted clinical export can contain patient identifiers and notes. It is unsuitable for public sharing.

## Owner rollout

1. Back up the deployed private project and original settings. Use the existing private build process with the changed source files. Never replace private workbook or Drive routing with the blank public bootstrap constants. Run node build.mjs on the complete checkout. The existing Pages workflow rebuilds the browser bundle on main. No generated app bundle or offline packages are committed in this change.
2. Stage the main Apps Script and website together. Keep centralized clinical routing. Existing legacy IYCF deployments retain their original record browser. In private Script Properties DASHBOARD_RAW_EXPORT_USERS is a JSON array of explicitly authorized full-access user IDs. Missing or invalid configuration disables raw downloads. No real accounts are configured here. Per-page activity metadata counts returned source rows, including unselected rows on a selected page. No patient contents enter that log. Ordinary record read access still permits copying displayed values.
3. Optionally set DASHBOARD_CLOSED_THROUGH_CR-001 to an inclusive YYYY-MM-DD, replacing CR-001 with an ordinary form number. The cutoff applies to app submissions and original and corrected dates in edits. Remove that property to reopen. Separate confidential workflows and direct spreadsheet changes are outside this control.
4. Run the tests below and reconcile operational counts with authorized source samples. Test sign-out, denied users, unavailable sources, simultaneous edits, restricted reporting and rollback. Have Programme, MIS and enumerators sign off in staging before production. To roll back restore the previous matching private deployment and Pages revision and review the property settings.

## Plan coverage and remaining work

| Plan | Scope and status |
| --- | --- |
| 1–4 | Existing 48-service architecture and 5 groups reused. Schema-driven category priority and filtered breakdowns added. Dedicated clinical outcome metrics and approved targets still need indicator definitions. |
| 5–6 | Shared multi-select, cross-filtering, session preset, period comparison, trend and chart data. Arbitrary Boolean expressions and the full chart catalogue remain open. |
| 7–8 | Shared cursor grid, details, search, selection, column-title filtering, source editing and numbered downloads. Native direct Parquet/RDS, per-register worksheets, automatic anonymization, background jobs, global multi-sort and persistent column layouts remain open. |
| 9–12 | Existing role checks, revision checks, edit history and protected reporting retained. Added raw export gate, audit and period close. DQA ratios cover ID linkage, flags and receipts. Full DQA scoring, batch edits, deletion/restoration and approved indicator repository remain open. |
| 13–16 | Existing Apps Script and Sheets architecture, bounded scans and session cleanup. No external analytics dependencies in the web application. Separate security review, backup restore drill, accessibility review, Bengali UI and production benchmarks remain open. |
| 17–20 | Source integration, synthetic suites, rollout guide and shared modules. Browser regression, real user acceptance and private deployment remain pending. |

## Engineering checks

Run node tests/dashboard-platform.mjs, node tests/register-dashboard.mjs, node tests/master-dashboard.mjs, node tests/master-records.mjs and node tests/live-audit.mjs after building. With Playwright and Chromium installed, set CHROMIUM to the executable and run node tests/register-dashboard-browser.cjs and node tests/master-dashboard-browser.cjs. The new export and comparison UI also needs browser acceptance testing.

Register analysis scans source rows once, with work proportional to row width, controlled dimensions and emitted category combinations. Exact distinct IDs and receipt tracking need memory proportional to distinct keys and group memberships. Record pages have at most 50 rows. Source reads use at most 150 rows per batch in the grid. Rendered cells scale with page size times visible columns. Export parts use at most 100 requests, 450,000 projected cells or an estimated 12 MB of row text, whichever comes first. Workbook XML, ZIP compression and DOM overhead need additional memory. A failed page is never silently reported as complete. Source row inserts or deletions during pagination can change results.
