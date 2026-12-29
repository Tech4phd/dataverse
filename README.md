# PHD Dataverse

A clinical register application for Partners in Health and Development. It includes OPD, NCD, Referred In, Referred Out, PWD, Circumcision and Hepatitis C forms, plus a reference guide. The uploaded register was used to map fields and coding lists. Repository files contain no historical patient rows.

## Preview and build

Run `node build.mjs` with Node 22, then serve this directory with `python -m http.server 8000` and open `http://localhost:8000`. The Dataverse website hosts the staff login and register workspace. It sends sign-in and register requests over HTTPS to the configured Apps Script web app. Session tokens stay in page memory.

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

## Data quality and model

- The forms map 191 workbook columns. Age includes explicit years/months when the source allows both. Blank fields remain blank and no historical rows are imported.
- Required identification fields, allowable codes, date and time format, percentage bounds, disability consistency, and Hepatitis C milestone order are checked on both client and server. NCD BMI is calculated from weight and height when both are positive.
- The app flags repeated disease codes and missing under-five OPD weight for review. These flags accompany each saved row. Time, authorized submitter and receipt ID are saved with the record. Serial numbers are assigned on the server per register tab. The script lock serializes writes and a stable receipt ID makes retries safe if a response is lost.
- The Guide prose uses RH in one place and RC in its lookup column. The app uses the lookup value RC. Diagnoses and vital measurements are recorded as submitted. Review data validation with PHD register owners before using the workspace for clinical records.
- The main header uses the PHD Dataverse wordmark from the approved artwork. Workspace headers and browser tabs use its square monogram.


## Patient IDs, age, and drafts

- Leave **Patient ID** blank for a new patient. The submission receipt displays the generated ID, with `PHD-` followed by ten uppercase letters and digits. Older IDs remain valid. Reuse the patient ID on later visits, including in other registers. Reviewers see matching visits as they type three or more letters or digits of a Patient ID, across registers they may read. Older API deployments support live lookup once a complete ID is entered. Visits already in Sheets stay intact and are searchable by patient ID once one is assigned to them.
- Enter a reported date of birth to calculate completed years or months as of today in Dhaka. When entering a whole-number age instead, the app estimates the birth date and marks it as estimated in Sheets.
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

### Published forms and the responses dashboard

Deploy the updated main Dataverse and Training Tracker Apps Script code to their existing web app URLs. Both projects use the matching `TRAINING_GATEWAY_SECRET` Script Property. The Dataverse project can set `TRAINING_GATEWAY_URL` to the Training Tracker `/exec` URL if the URL in the build differs. If Dataverse reports an access denial or an unexpected redirect, check the Training Tracker web app's deployed URL, execution identity and access settings. An interrupted form-save response is retried with the same request ID so the server can return the saved result without applying the edit again. Its deployer needs access to each form's response spreadsheet.

In Form Creator, select a published form to edit its definition or open its responses dashboard. Edits keep the same link and response tab. New questions get new columns. Existing columns retain their original sheet headers and responses. The responses dashboard filters by submission date in Bangladesh time, response text and question answer. Charts use all matching responses. The response table shows 20, 50 or 100 entries per page, newest submissions first. All response columns can be filtered and scrolled in the table. Select a chart column to group its submitted values by category. Open a row to see its details or click an answer cell to edit the value in the connected response spreadsheet.

In the published form editor, changing the Google Sheet URL copies the response tab and its existing rows to the new spreadsheet. Future responses use that copy and the old spreadsheet remains available. Changing only the tab name renames the existing tab. Updating the expiry keeps the current shared URL.

**Download Excel** exports all matching form answers across table pages. The workbook name uses the form title. Response IDs, system submission timestamps and other system columns stay in the admin dashboard.
