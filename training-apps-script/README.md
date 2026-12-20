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
