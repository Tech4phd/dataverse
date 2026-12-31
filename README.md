# PHD Dataverse

A clinical register application for Partners in Health and Development. It includes OPD, NCD, Referred In, Referred Out, PWD, Circumcision and Hepatitis C forms, plus a reference guide. The uploaded register was used to map fields and coding lists. Repository files contain no historical patient rows.

## Preview and build

Run `node build.mjs` with Node 22, then serve this directory with `python -m http.server 8000` and open `http://localhost:8000`. The Dataverse website hosts the staff login and register workspace. It sends sign-in and register requests over HTTPS to the configured Apps Script web app. Session tokens stay in page memory.

The Pages entry point is the generated root `index.html`. Edit its shell in `src/Index.html`, the shared styles in `src/dataverse.css`, and the separate landing, administration, clinical workspace, edit requests and coding guide templates in `src/views/`. The build publishes the views, stylesheet and browser script under `dataverse/`. The static bootstrap loads the views before starting the browser script, so use an HTTP server for local development. Apps Script continues to receive an embedded page in its generated `Code.gs`. Static views contain UI markup, and Apps Script controls access to data and actions.


Edit `src/schema.json` for fields and options, `src/validation.js` for shared checks, and `src/Index.html` and `src/client.js` for the interface. Run the build after changes. Generated files in `apps-script/` are ready to copy into Apps Script.

## Deploy for PHD staff

1. Create a blank Google spreadsheet in a restricted PHD Drive location. Grant direct access only to data administrators. The app creates register tabs when staff first save records.
2. Create a standalone [Google Apps Script](https://script.google.com/) project under a PHD account that can edit the spreadsheet. Paste the complete `apps-script/Code.gs` into `Code.gs` and paste `apps-script/appsscript.json` into the manifest via Project Settings. The generated script embeds the sign-in page. Restrict script editor access to account administrators.
3. In **Project Settings → Script Properties**, set `SPREADSHEET_ID` to the ID found between `/d/` and `/edit` in the spreadsheet URL. Set `SESSION_SECRET` to the output of `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Keep the secret in Script Properties.
4. Add role and account properties using the examples below. Role names start with a lowercase letter and use lowercase letters, numbers, underscores or hyphens. User IDs are treated case-insensitively and may contain letters, numbers, periods, underscores, @ signs and hyphens.
5. Deploy the script as a web app, executing as the deploying account. For GitHub Pages sign-in, select **Anyone** under **Who has access** so the website can call the endpoint without Google cookies. Dataverse authenticates staff itself and requires a valid session for every clinical operation. Keep the spreadsheet sharing restricted. Test an allowed and denied register with fictional records before onboarding staff.
6. Add the Apps Script `/exec` URL to `deployment.json`, run `node build.mjs`, and commit both the config and rebuilt files to `main`. Branch-based GitHub Pages reads the published deployment.json directly, so future URL-only changes take effect without rebuilding the page. Repositories using the included GitHub Actions workflow can instead set the `PHD_DEPLOYMENT_URL` Actions variable. Redeploy a new Apps Script version after server changes.

### Move an existing deployment to website sign-in

Save the current `apps-script/Code.gs` in Apps Script, then edit the existing web app under **Deploy → Manage deployments**, choose **New version**, and deploy. Keep the existing `/exec` URL in `deployment.json`. Open the GitHub Pages website and verify the sign-in form appears there. During the transition the website offers the existing Google-hosted portal if it cannot reach the new API. Use the Pages address for the integrated experience.

### Initial staff accounts

Create these account properties in Apps Script **Project Settings → Script Properties**. Use the account JSON format below with a fresh password hash for each user. These default roles cover all seven registers. Add the corresponding `ROLE.<name>` property if you need to narrow a role to particular registers.

| User ID | Script Property | Role | Access |
| --- | --- | --- | --- |
| `AO-MIS-PHD` | `USER.ao-mis-phd` | `assistant-officer-mis` | Submit forms |
| `O-MIS-PHD` | `USER.o-mis-phd` | `officer-mis` | View saved records in a read-only dialog |
| `Prog-Cent-PHD` | `USER.prog-cent-phd` | `program-team` | View saved records in a read-only dialog |

### Custom role and account examples

Create a Script Property named `ROLE.opd-clerk` with value:

```json
{"registers":{"OPD":{"read":"own","write":true},"Referred Out":{"read":"none","write":true}}}
```

This role can read OPD records it submitted, add OPD and Referred Out records, and has no access to the remaining registers. A reviewer can use `{"read":"all","write":false}` for an assigned register. These are examples. Configure roles to match PHD's staff assignments.

Generate a password hash locally in Bash. The input prompt hides the password and the command prints only the hash.

```bash
read -rsp 'Staff password: ' phd_password && printf '
' &&
  printf '%s' "$phd_password" | node scripts/hash-password.mjs
unset phd_password
```

Create a Script Property named `USER.operator01` with value:

```json
{"enabled":true,"role":"opd-clerk","hash":"<paste the generated bcrypt hash>"}
```

Manage accounts separately from clinical rows through Apps Script Project Settings. To reset a password, replace its hash. To suspend an account, set `enabled` to `false`. Access checks use current account and role settings, and changing the password or assigned role invalidates existing sessions. Sessions expire after 30 minutes and can end sooner if Google evicts the session cache. Existing rows keep their original submitter ID. Use that same ID for staff who should retain access to their earlier records under `own` scope.

### Fix an existing deployment with a missing Index page

Replace the project's `Code.gs` with the current generated file and save. Go to **Deploy → Manage deployments**, edit the existing web app, choose **New version**, and deploy. The existing `/exec` URL stays the same. Reopen it and verify that the staff sign-in form loads.

## Clinical entry and quality dashboard

See the [clinical entry and rollout guide](CLINICAL-ENTRY.md) for setup, workbook access and validation checks. All 14 Excel templates and the combined ZIP are built with the application. The main deployment coordinates all new visits, including IYCF-E. Update both existing deployments together after running the access and header check.

Run `node build.mjs` then `node tests/clinical-entry.mjs`. Run `node tests/clinical-browser.cjs` with Playwright installed and Chromium available at `/usr/bin/chromium` or the path in `CHROMIUM`. The tests use in-memory spreadsheets and intercepted browser requests.

## Data quality and model

- The forms map 191 workbook columns. Age includes explicit years/months when the source allows both. Blank fields remain blank and no historical rows are imported.
- Required identification fields, allowable codes, date and time format, percentage bounds, disability consistency, and Hepatitis C milestone order are checked on both client and server. NCD BMI is calculated from weight and height when both are positive.
- The app flags repeated disease codes and missing under-five OPD weight for review. These flags accompany each saved row. Time, authorized submitter and receipt ID are saved with the record. Serial numbers are assigned on the server per register tab. The script lock serializes writes and a stable receipt ID makes retries safe if a response is lost.
- The Guide prose uses RH in one place and RC in its lookup column. The app uses the lookup value RC. Diagnoses and vital measurements are recorded as submitted. Review data validation with PHD register owners before using the workspace for clinical records.
- The main header uses the PHD Dataverse wordmark from the approved artwork. Workspace headers and browser tabs use its square monogram.


## Patient IDs, age, and drafts

- Leave **Patient ID** blank for a new patient. The submission receipt displays the generated ID, with `PHD-` followed by ten uppercase letters and digits. Older IDs remain valid. Reuse the patient ID on later visits, including in other registers. Reviewers see matching visits as they type three or more letters or digits of a Patient ID, across registers they may read. Older API deployments support live lookup once a complete ID is entered. Visits already in Sheets stay intact and are searchable by patient ID once one is assigned to them.
- Enter a reported date of birth to calculate completed years or months as of the service date in Dhaka. When entering a whole-number age instead, the app estimates the birth date and marks it as estimated in Sheets.
- Incomplete forms are encrypted using the staff password and saved by user and register in the current browser. Use the same browser and password to resume. Clearing browser storage or changing the password affects access to those drafts. A successful submission removes the draft. Select **Clear Form** to start another record.
- Existing register headers stay in their original order. The server appends new columns when a register next receives a submission. The website supports sign-in, viewing and drafts with API version 2. Submitting the updated fields requires API version 3. Update the existing Apps Script deployment using the generated `apps-script/Code.gs`. The OPD tab places new BP readings in the original BP column and appends a separate MUAC (mm) column. Older combined readings stay in their cells.


## Patient lookup and approved edits

- Find a returning patient using an exact Patient ID, Progress ID / NID / birth registration number, or FCN. If a family shares one FCN, select the patient from the matching names and IDs. The lookup fills identity and address fields available on the destination form. Enter the visit date, clinical findings, and any age that cannot be recalculated from a reported date of birth.
- An existing Progress ID cannot be used to generate a second Patient ID. If a historical row matches and has no Patient ID, an administrator must link it before registration can continue.
- Writers can open **My edit requests** and request a correction by providing the submission receipt and a reason. Add an `EDIT_ADMIN_USERS` Script Property containing the comma-separated PHD Dataverse User IDs for designated reviewers. A reviewer uses **Review edit requests** to approve or reject another user’s request. The writer reopens **My edit requests**, then selects **Edit approved record**. Each approval permits one correction to the original row and keeps its original Patient ID, serial and receipt. Review decisions and timestamps are recorded in the private **_Dataverse Edit Requests** tab.
- Deploy the current generated `apps-script/Code.gs` as a new version of the existing web app to enable both workflows. Its status response includes `patientWorkflow: true`.


### Administrator accounts

Use an enabled `USER.<lowercase-id>` Script Property with role `admin` and a bcrypt password hash. The `admin` role can enter and view records across all registers, review edit requests, and edit individual records directly from **View saved records → Edit record**. Direct edits go through the same validation and preserve the original submitter, receipt, serial and Patient ID. Updates are recorded in the private edit-requests tab. The administrator role has review access automatically. Use `EDIT_ADMIN_USERS` to designate staff who should review requests without granting administrator access to all records.

## MCH staff contact form

The standalone form is served at `/dataverse/mch-staff/`. It uses its own public presentation and a separate private spreadsheet. It does not require a Dataverse clinical account.

1. Create a standalone Apps Script project for MCH contacts. Paste the generated `mch-staff-apps-script/Code.gs` into the editor and use the manifest in the same directory.
2. Set Script Property `MCH_CONTACT_SPREADSHEET_ID` to the private MCH staff directory spreadsheet ID. Keep access to that spreadsheet restricted to authorized MIS staff. The script creates **Staff Contacts** on its first successful submission.
3. Under **Deploy → New deployment**, choose **Web app**, set it to execute as the deploying account, and select **Anyone** so staff from both institutions can submit through the website. Copy the ending `/exec` URL into `mch-staff/deployment.json` as `appsScriptUrl`.
4. Commit the updated configuration to the Pages branch. Use fictional data to verify submission and designation suggestions before sharing the form link. The suggestion endpoint returns job titles only.

### Host community locations

The searchable Host location catalog combines the BBS union and municipality boundaries used in [SCOPE Map Studio](https://scopeweb.github.io/scope.edu/tools/map-studio/data/unions.js) with the [REACH Initiative's January 2019 Teknaf and Ukhia Para and Ward Locations dataset](https://data.humdata.org/dataset/cox-s-bazar-district-teknaf-and-ukhia-upazila-para-and-ward-locations) (CC BY). The catalog preserves source spellings and uses REACH's Bangla names and verified union spelling variants for search. It contains 11 unions, Teknaf Pourasabha, 99 ward records and 413 para records. REACH mapped paras based on Union Parishad lists, with coverage limited to 10 unions. Its survey does not identify all census villages or provide administrative ward coverage for Saint Martin or para coverage for Teknaf Pourasabha. Use the Other option for locations outside the catalog.

### Google Sheet connections for existing forms

Sign in as a Dataverse administrator and open **Google Sheet connections** above the registers. Choose a clinical register, Staff Contact, or Training Attendance, and enter another Google Sheets file. The matching deployment account needs Editor access to the restricted destination. **Copy and connect** copies the current response tab before switching the submission destination. Choose a file without a tab of the same name. Treat the old tab as a historical copy after connecting. Custom forms retain the per-form Sheet configured in Form Creator.

Clinical lookups and edits use the connected register, while edit requests and audit history stay in the original workbook. The Training Dashboard uses the connected Training Register. Training setup, invitations, attachments index and review history stay in the Training Tracker workbook.

Update the existing main Dataverse and IYCF-E deployments with `apps-script/Code.gs`, the Training Tracker deployment with `training-apps-script/Code.gs`, and the Staff Contact deployment with `mch-staff-apps-script/Code.gs`. For the Staff Contact connection, set the same new private random 64-character lowercase hexadecimal value as `MCH_SHEET_GATEWAY_SECRET` in Script Properties on the main Dataverse and Staff Contact projects. Preserve the existing deployment URLs and other Script Properties.

### Dataverse Form Creator

Deploy the updated main Dataverse Apps Script to its existing web app URL. Form administration and public submissions use this deployment. The Forms catalog defaults to the main `SPREADSHEET_ID` and can use a separate admin-controlled workbook via `FORMS_CATALOG_SPREADSHEET_ID`.

For existing forms, open Administration → Form Creator → Import existing forms and enter the original catalog spreadsheet URL. The Dataverse deployment account needs read access to that source for the one-time import and Editor access to each response spreadsheet. The import copies definitions and link digests, keeps response tabs in place, and can be retried after granting missing access. Previously shared links forward to Dataverse Forms. Staff suggestions use the copied Form Staff Directory in the Dataverse catalog or a workbook configured by `FORMS_STAFF_DIRECTORY_SPREADSHEET_ID`.

In the published form editor, changing the Google Sheet URL copies the response tab and its existing rows to the new spreadsheet. Future responses use that copy. Changing only the tab name renames the existing tab. Updating the expiry keeps the current shared URL.

The responses dashboard supports category charts, per-column filters, pagination, and editing answer cells in the connected spreadsheet. Download Excel exports matching form answers using the form title as the filename. System-generated response IDs and submission timestamps stay in the admin dashboard.


### Staff Database

Deploy the main Dataverse Apps Script manifest and code, then open Staff Database as an administrator and connect the Google Sheet containing the `Staff Records` tab with the cleaned directory headers. The deployment account needs Editor access. Signed-in Dataverse users can view and export the directory. Assign the `hr` role in Account Creator for staff enrolment, editing and access to joining dates and contact information. Administrators and project coordinators also have those rights.

For native Google Sheets exports, set `STAFF_EXPORT_EMAIL.<Dataverse user ID>` to that user's verified Google email in Script Properties. Dataverse creates a separate restricted spreadsheet with only the filtered, role-visible rows and grants access to that email. The added `drive.file` scope requires authorization when deploying the updated main Apps Script.

The Staff Database pivot groups matching roster rows by designation, posting location or award. Select a pivot count to add its categories to the table's filters. In **Download data**, choose all available records, filtered records or the filtered pivot summary. The R export is a self-contained `.R` file that creates `staff_data` when sourced. The Python JSON export contains `columns` and `data`, suitable for `pandas.DataFrame(**json.load(file))`. Record exports respect the signed-in user's existing column permissions.

### Administrator changes: email verification
Administrator and Project Coordinator creation, promotion, profile/access edits, password reset and permanent removal require a fresh email OTP. Set `ADMIN_OTP_EMAIL` to a dedicated, verified security mailbox in Main Dataverse's **Script Properties** (never in a public repository). If omitted, a private deployment can provide a bootstrap address; the public build is deliberately unconfigured. Enable **script.send_mail** in the Apps Script manifest and complete authorization as the deploying owner. Codes expire after five minutes; they are single-use, target/action/revision/session-bound, and rate-limited. The server refuses to disable, demote, or remove the last active Administrator. Create and validate a replacement administrator before removing an outgoing account. No native SMS gateway is included. Mail delivery is subject to Apps Script quotas; use a restricted security mailbox and protect it with its own MFA.

### Optional Google Authenticator verification
From **Administration → Account Management Dashboard → Administrator verification**, choose **Set up Google Authenticator**. First verify using the designated security mailbox's email OTP. Scan the locally rendered QR code with the institution's designated security phone (or enter the displayed time-based key manually), then confirm its current six-digit code. Only a correct code activates enrollment; an existing phone remains active until verified replacement. For subsequent administrator account changes, choose **Email OTP** or **Google Authenticator**. The latter is standard RFC 6238 (SHA-1, six digits, 30 seconds), does not require SMS or paid service, and works with the app offline; Dataverse itself still needs its server connection. No QR service receives the key. A successful time step cannot authorize a second operation (even from another admin session); wait for a fresh code. The designated email mailbox remains the recovery/rotation path. Keep the registered phone and mailbox restricted to the authorized security owner, and do not share the QR or setup key. Script editors can access the private configuration and must remain trusted.

### SCANU, Rehabilitation and additional Lab registers
The 2026-12 source layouts add nine active clinical registers (46 total): SCANU Admission and Referral Out; Rehabilitation Consultation; General Laboratory Tests; Hepatitis C pre/post assessment, Cholera RDT positive, AMR sample and Measles sample. Existing blood-transfusion traceability and monthly issue serial behavior is unchanged. The public source contains no patient rows and no private departmental workbook IDs. Set `SCANU_SPREADSHEET_ID` and `REHAB_SPREADSHEET_ID` privately (or use the private deployment package); write only to their exact destination tabs. Lab additions use the existing `LAB_SPREADSHEET_ID`. Registration or family numbers alone never merge patients. For SCANU link the originating saved admission receipt serial; contradictory identity/chronology and overlapping admission episodes require review. Reported DOB and estimated DOB remain distinct, with completed-day age enabled where source forms require it. Rehabilitation consent, FIM full-score arithmetic and household counts are checked without interpreting diagnoses. Lab results are source-recorded, not inferred; distinct test types may share a patient visit, and unique patient counts are computed from verified Patient IDs.

The release build supports `PHD_TEMPLATE_TARGETS` (pipe-separated exact register tabs) to regenerate only changed/new offline kits while keeping previously validated unchanged kits. Default `node build.mjs` rebuilds all kits. The collective blank Excel archive always includes all registers. No source clinical rows are imported automatically.
