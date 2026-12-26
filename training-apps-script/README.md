# PHD Training Database

GitHub Pages hosts the interface. Dataverse checks the existing admin session on each administrative action, then calls Training Tracker server to server. The Training Tracker stores data in the Google Sheet configured in `Code.gs`. Participants open their invitation URL or QR code and submit without signing in.

## Deploy the gateway

1. Put the same private, randomly generated 64-character lowercase hexadecimal value in **Project Settings → Script Properties → TRAINING_GATEWAY_SECRET** on both Apps Script projects. Keep the value in Script Properties.
2. In **Training_Tracker**, replace `Code.gs` with `training-apps-script/Code.gs`. For an initial installation, run `setup_` once from the editor. It creates missing tabs and checks existing headers. Deploy a new version of the existing web app. Its deployer must have edit access to the training workbook.
3. In **main Dataverse**, replace `Code.gs` with `apps-script/Code.gs`. Update its manifest with the added `https://www.googleapis.com/auth/script.external_request` scope. Preserve any additional scopes your project requires. Authorize the new scope as the deployer and deploy a new version of the existing web app.
4. Sign in to main Dataverse as an admin. Open **Staff Database → PHD Training Database**. Check that the dashboard loads and generate a test invitation. Both existing /exec addresses can stay the same.

## Training operations

- Maintain the private Directory with columns id, type, name, role and posting. Each staff member or volunteer needs a stable ID.
- Select a training batch from the attendance-link generator. Training setup saves the default invitation duration for each batch. Choose Hours, Days or calendar Months. The generator can override the batch default for one invitation. The URL and PNG QR share one expiration, calculated when you generate them. Existing batches default to two hours. Generating another invitation for a batch replaces the old one.
- Verify a synthetic participant can submit without signing in and gets the same Form Number if submitting twice. Check that a signed-out visitor cannot open the dashboard or generate invitations. Only a Dataverse admin can review attendance.
- To explore sample data without writing to Google Sheets, use `?demo=1` on the GitHub Pages training route.

## Participant fields, materials and staff import

- Deploy the updated Training Tracker `Code.gs` and add `https://www.googleapis.com/auth/drive` to the **Training_Tracker** manifest alongside the existing Sheets scope. The deployer must grant Drive access before testing uploads. No main Dataverse redeploy is needed for these form and dashboard changes.
- Import the supplied staff workbook into the **private** training spreadsheet as a new sheet, then name that tab `Staff List`. It must retain the original Name, Designation and Posting Location headers. Run `importTrainingStaff_` from the **Training_Tracker** editor using the deployer account. If the editor does not list private functions, add an editor-only temporary function such as `function importTrainingStaff() { importTrainingStaff_(); }`, run it once, and remove it without deploying the wrapper. The importer assigns internal IDs and imports only name, designation and posting. It skips exact matches on those three fields. Staff and volunteers can use Other if a record is missing.
- The form requires one contact method. Participant lookup uses a valid invitation and returns no contact fields. For manually entered names, the register matches repeat submissions using name and a matching email or normalized phone number. Keep contacts consistent to maintain the training history.
- Materials can be omitted. Up to four common document or image files, totaling 8 MB, are supported. Uploaded files are stored in the configured Training-materials-archive Drive folder and inherit applicable folder access. New uploads follow Training-materials-archive → YYYY-MM (submission date in Bangladesh time) → Form Number. The Attachments tab lists each file with its Form Number and a clickable Open File link. The register retains its file references for the dashboard. Existing files retain their current paths and links. The deployer needs permission to add files to that folder. Opening material links requires Google Drive access.
- Training Register columns are appended after the existing headers. Existing submissions remain available. Historical rows without new information will have blank values for the corresponding filters. The dashboard counts Present and Partial as attendance, and uses the training start date for month reporting.

## Private GitHub staff catalog

Use the existing private **Tech4phd/training-staff-directory** repository. Its main branch must contain `staff-names.json` with name, designation and posting, and `designations.json` with a list of designation strings.

1. Create a GitHub fine-grained access token for resource owner **Tech4phd**, select only **training-staff-directory**, and grant **Contents: Read-only**. If organization approval is required, wait for approval before testing.
2. In **Training_Tracker → Project Settings → Script Properties**, set `TRAINING_DIRECTORY_GITHUB_TOKEN` to the token. Keep it out of source, pages, and screenshots.
3. Replace **Training_Tracker** Code.gs with the generated file, add the manifest's `script.external_request` scope alongside the existing scopes, authorize as the deployer, and deploy a new version of the existing web app. Main Dataverse does not need a redeploy.
4. Open a valid invitation. Staff names are searched on the server and responses contain at most eight matches. Designations are sent with the invitation form data for local searching. The server caches the GitHub catalogs for five minutes. Directory remains available for volunteers, additional staff matches, and GitHub lookup failures.
5. To check the connection, run `checkTrainingGitHubCatalog_` in the Apps Script editor. If the editor hides private functions, add a temporary wrapper that calls it, run the wrapper from the editor, and remove the wrapper before deployment. Only the record counts and safe status messages are logged.

## Custom forms

Open **Staff Database → PHD Training Database → Form Creator** as an admin. Add questions and section headings, configure required answers, choices or numeric bounds, and preview the form. A question can be shown when an earlier choice matches or does not match the selected answer. Dictionary assistance can be enabled for short and long text.

Publish into a **separate Google spreadsheet** shared with the Training Tracker deployment account as an editor. Enter its URL or ID and an unused tab name. Dataverse creates the tab and records one row per submitted response. Published field definitions are fixed to keep the tab's columns stable. Hidden answers are ignored on the server. Use the published-form selector to replace the URL and QR without changing existing responses.

Deploy new versions of both existing Apps Script web apps using their respective generated files, `apps-script/Code.gs` and `training-apps-script/Code.gs`. The existing project properties, spreadsheet authorization and deployment URLs are used. No manual creation of the Custom Forms catalog tab is required.

For staff directory suggestions, select **Staff name (directory search)** or **Staff designation (directory search)** as the question type. These fields use the Training Tracker directory on a valid custom form link and show up to eight suggestions. Preview uses sample staff. With exactly one question of each type, choosing a staff name fills the designation when no manual designation has been selected. Both fields support **Other** for manual entry.
