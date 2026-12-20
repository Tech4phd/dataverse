# PHD Training Database

GitHub Pages hosts the interface. Dataverse checks the existing admin session on each administrative action, then calls Training Tracker server to server. The Training Tracker stores data in the Google Sheet configured in `Code.gs`. Participants open their two-hour invitation URL or QR code and submit without signing in.

## Deploy the gateway

1. Put the same private, randomly generated 64-character lowercase hexadecimal value in **Project Settings → Script Properties → TRAINING_GATEWAY_SECRET** on both Apps Script projects. Keep the value in Script Properties.
2. In **Training_Tracker**, replace `Code.gs` with `training-apps-script/Code.gs`. For an initial installation, run `setup_` once from the editor. It creates missing tabs and checks existing headers. Deploy a new version of the existing web app. Its deployer must have edit access to the training workbook.
3. In **main Dataverse**, replace `Code.gs` with `apps-script/Code.gs`. Update its manifest with the added `https://www.googleapis.com/auth/script.external_request` scope. Preserve any additional scopes your project requires. Authorize the new scope as the deployer and deploy a new version of the existing web app.
4. Sign in to main Dataverse as an admin. Open **Staff Database → PHD Training Database**. Check that the dashboard loads and generate a test invitation. Both existing /exec addresses can stay the same.

## Training operations

- Maintain the private Directory with columns id, type, name, role and posting. Each staff member or volunteer needs a stable ID.
- Select a training batch from the attendance-link generator. The URL and PNG QR share the same two-hour invitation. Generating another invitation for the batch replaces the old one.
- Verify a synthetic participant can submit without signing in and gets the same Form Number if submitting twice. Check that a signed-out visitor cannot open the dashboard or generate invitations. Only a Dataverse admin can review attendance.
- To explore sample data without writing to Google Sheets, use `?demo=1` on the GitHub Pages training route.

## Participant fields, materials and staff import

- Deploy the updated Training Tracker `Code.gs` and add `https://www.googleapis.com/auth/drive` to the **Training_Tracker** manifest alongside the existing Sheets scope. The deployer must grant Drive access before testing uploads. No main Dataverse redeploy is needed for these form and dashboard changes.
- Import the supplied staff workbook into the **private** training spreadsheet as a new sheet, then name that tab `Staff List`. It must retain the original Name, Designation and Posting Location headers. Run `importTrainingStaff_` from the **Training_Tracker** editor using the deployer account. If the editor does not list private functions, add an editor-only temporary function such as `function importTrainingStaff() { importTrainingStaff_(); }`, run it once, and remove it without deploying the wrapper. The importer assigns internal IDs and imports only name, designation and posting. It skips exact matches on those three fields. Staff and volunteers can use Other if a record is missing.
- The form requires one contact method. Participant lookup uses a valid invitation and returns no contact fields. For manually entered names, the register matches repeat submissions using name and a matching email or normalized phone number. Keep contacts consistent to maintain the training history.
- Materials can be omitted. Up to four common document or image files, totaling 8 MB, are supported. Uploaded files are stored in the configured Training-materials-archive Drive folder and inherit applicable folder access. New uploads follow Training-materials-archive → YYYY-MM (submission date in Bangladesh time) → Form Number. The Attachments tab lists each file with its Form Number and a clickable Open File link. The register retains its file references for the dashboard. Existing files retain their current paths and links. The deployer needs permission to add files to that folder. Opening material links requires Google Drive access.
- Training Register columns are appended after the existing headers. Existing submissions remain available. Historical rows without new information will have blank values for the corresponding filters. The dashboard counts Present and Partial as attendance, and uses the training start date for month reporting.
