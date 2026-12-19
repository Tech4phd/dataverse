# Staff Training Participants Database

GitHub Pages hosts the Training Tracker interface. Apps Script supplies the API and Google account handoff, using the designated workbook in `Code.gs`. To see fictional sample data, open the GitHub Pages route with `?demo=1`.

1. In a new Apps Script project, paste the generated `Code.gs` and copy `appsscript.json` into the manifest. The frontend lives in `training-tracker/index.html` on GitHub Pages.
2. Run `setup_` from the editor and authorize it. It creates Trainings, Directory, Invitations, Training Register and Review History tabs. It validates headers before using a populated tab.
3. In Script Properties set comma-separated `ORGANIZER_EMAILS` and `PROGRAM_EMAILS`. The deployer needs workbook edit access. Test with the intended users and verify that Apps Script exposes their active email. If Google returns a blank identity under the chosen account or deployment policy, organizer and program privileges remain unavailable. Use a deployment/account configuration that exposes those identities before rolling out staff access.
4. Seed Directory privately from the approved staff and volunteer lists. Assign a unique stable ID for each person across both categories. Directory columns are id, type (Staff or Volunteer), name, role and posting.
5. Deploy as a web app. Open Staff sign-in from the GitHub Pages Training Tracker using an account on the organizer list and create a training. Add a distinct, securely generated invitation code per trainee to the private Invitations tab using the training ID and directory participant ID. Share only the individual's code and the GitHub Pages training URL with `?training=TRAINING_ID` appended.
6. Verify with a synthetic participant that submitting twice returns the same Form Number and the sheet contains one row. Verify program users have read-only access and unauthenticated calls cannot read the directory or records. Dataverse uses the /exec URL configured as `trainingAppsScriptUrl` in `deployment.json`. Update that setting only if the deployment URL changes.

Attendance is recorded by an organizer after verification. Older workbooks are input for a reviewed import, and opening the site does not import old records.
