# PHD Dataverse

A clinical register application for Partners in Health and Development. It includes OPD, NCD, Referred In, Referred Out, PWD, Circumcision and Hepatitis C forms, plus a reference guide. The uploaded register was used to map fields and coding lists. Repository files contain no historical patient rows.

## Preview and build

Run `node build.mjs` with Node 22, then serve this directory with `python -m http.server 8000` and open `http://localhost:8000`. The public site can validate fictional examples in memory. Preview entries are never sent to Google Sheets or saved in the browser.

Edit `src/schema.json` for fields and options, `src/validation.js` for shared checks, and `src/Index.html` and `src/client.js` for the interface. Run the build after changes. Generated deliverables are checked in for manual Apps Script deployment.

## Deploy for PHD staff

1. In the PHD Workspace, create a new blank Google spreadsheet in a restricted Drive location. Give spreadsheet access only to staff who administer the data. The application will create register tabs on first submission. Use a blank spreadsheet because existing tabs with different headers are rejected.
2. Create a standalone project at [Google Apps Script](https://script.google.com/) under a PHD Workspace account that can edit the spreadsheet. Replace the contents of `Code.gs` with `apps-script/Code.gs`; add the HTML file named `Index` from `apps-script/Index.html`. In Project Settings, show the manifest and copy `apps-script/appsscript.json`.
3. Add script properties `SPREADSHEET_ID` (the ID between `/d/` and `/edit`) and `ALLOWED_EMAILS` (comma-separated lowercase Workspace staff email addresses).
4. Deploy as a web app, executing as the deploying account with access restricted to the PHD Workspace organization. Apps Script must return the active staff email through `Session.getActiveUser()`. If Workspace settings hide it, the application denies access. Verify receipt and one stored row using fictional data and an allowlisted test account, then verify access is denied from a non-allowlisted account. Redeploy a new version after code changes.
5. A repository administrator enables **Settings → Pages → Build and deployment → GitHub Actions**. In **Settings → Secrets and variables → Actions → Variables**, set `PHD_DEPLOYMENT_URL` to the deployed `https://script.google.com/.../exec` URL, then run **Deploy public landing page**. The URL is a public sign-in entry point. Google Workspace and the Apps Script allowlist control staff access.

## Data quality and model

- The forms map 191 workbook columns. Age includes explicit years/months when the source allows both. Blank fields remain blank and no historical rows are imported.
- Required identification fields, allowable codes, date and time format, percentage bounds, disability consistency, and Hepatitis C milestone order are checked on both client and server. NCD BMI is calculated from weight and height when both are positive.
- The app flags repeated disease codes and missing under-five OPD weight for review. These flags accompany each saved row. Time, authorized submitter and receipt ID are saved with the record. Serial numbers must be unique within each register tab. The script lock serializes writes and a stable receipt ID makes retries safe if a response is lost.
- The Guide prose uses RH in one place and RC in its lookup column. The app uses the lookup value RC. Diagnoses and vital measurements are recorded as submitted. Review data validation with PHD register owners before using the workspace for clinical records.
- The repository landing page uses a typeset rendition of the PHD mark supplied in the conversation. It can be replaced with the approved image asset in `src/Index.html`.
