# PHD SCI Health Project photo archive

Deploy this as a separate Google Apps Script web app. Use a dedicated private Google Sheet and private Google Drive folder for the archive. Keep both restricted to authorized archive staff. The web app serves records and downloads after server-side role and ownership checks.

1. Create a standalone Apps Script project and copy in `Server.gs`, `Auth.gs`, `Bcrypt.gs`, and `Index.html` from this folder. Enable the manifest in Project Settings and copy `appsscript.json`.
2. In Script Properties, set `PHOTO_SPREADSHEET_ID`, `PHOTO_FOLDER_ID`, and `PHOTO_SESSION_SECRET`. Generate the session secret with `openssl rand -hex 32`.
3. For each user, run `node scripts/hash-password.mjs` with their new password on standard input. Store the resulting bcrypt hash in a Script Property named `PHOTO_USER.<lowercase-user-id>`. Use a JSON value like `{"enabled":true,"role":"chw","hash":"<bcrypt hash>"}`. Use `admin` with an ID starting `photo-admin-` for archive administrators. CHW IDs must start with `chw-`. For the requested CHW login, the property name is `PHOTO_USER.chw-phd-blackbox`.
4. Run `setupArchive_` in the Apps Script editor and authorize Sheets and Drive access. This initializes the Photos, Participants, and Attachments tabs.
5. Deploy as a Web app, execute as the deploying account, and choose the narrowest access setting that reaches the intended staff. The portal always requires its own sign-in. Use the main [Dataverse staff sign-in](https://tech4phd.github.io/dataverse/) and verify both roles using fictional submissions and PDFs before collecting actual participant information.

Each photo has its own submission ID and consent scans. CHWs can view and download their own submissions. Admins can review all records and export selected records. Internal ZIPs from the Pages workspace contain one folder per photo, named with the title and activity. Each includes the original photo, a consent PDF combining any multiple scans, and an Excel workbook with photo and participant details. The ZIP and its root folder use the download date and time in Bangladesh. Donor ZIPs include only eligible approved photos as resized JPEGs, captions and credit. Use captions cleared for the intended audience before exporting. Photos support JPEG, PNG or WebP up to 8 MB. Consent scans support up to eight PDFs, up to 4 MB each and 12 MB combined with the original photo. ZIP downloads allow up to 12 records and 18 MB of attachments per request.

`Bcrypt.gs` is the Dataverse vendored bcrypt.js with the same Apps Script timer adaptation as the clinical portal. `Auth.gs` reuses the Dataverse digest and login throttling helpers.

For an existing deployment, update `Code.gs` (or `Server.gs`) and `Index.html`, then edit the existing web app under **Manage deployments** and select **New version** to keep the same URL. The public archive URL only points users back to Dataverse sign-in.

The current CHW workspace is hosted at `/dataverse/photo-archive/` on GitHub Pages. It signs in via the Dataverse landing page and uses the Apps Script deployment as a JSON service. The same header, background media and form styling are available in the Apps Script template for compatibility. To activate the Pages flow on an existing deployment, update both the server file and the HTML template and publish a new version of the same web app. Until then, Dataverse uses the original sign-in handoff.

## Existing Dataverse administrators

In the **clinical Dataverse Apps Script project** and the **Photo Register Apps Script project**, set `PHOTO_ADMIN_BRIDGE_SECRET` to the same new 64-character hexadecimal value. Generate it separately from either project's session secret. Update the clinical project's generated `apps-script/Code.gs` and the photo project's `Server.gs` (or the `Code.gs` containing it). Deploy a **New version** of each existing web app. The clinical **Administration → Photo Archive** button then uses the existing verified admin login. Its photo session lasts up to 15 minutes and cannot extend past the clinical session's scheduled expiry. Dedicated `photo-admin-` accounts remain supported. CHW access is still restricted by submission ownership.

## Facility and Other locations

Publish the updated `Server.gs` in the existing Photo Register web app as a new version. The website enables **Facility** and **Other** when the server advertises support. The first successful custom-location submission adds `locationName` immediately after the existing Photos headers. Keep that column available. Suggestions match already saved names in the same location category and respect the viewer's record permissions.


## Donor submission tracking

Publish the updated `Server.gs` as a new version of the Photo Register web app. Administrators can mark a photo as submitted from **View details → Donor submission**, enter the donor and submission date, and optionally record the material or program. The first save adds five donor-tracking columns to Photos (and reserves `locationName` if it is absent). The saved record can be updated, appears on the admin gallery card, and can be filtered by donor submission status. Each photo has one current donor submission record.

## Edit and remove photos

In Gallery, open **View details** to edit, or choose **Remove Photo** beside it. After a successful upload, **View upload** opens the same record. Administrators can manage all records. Uploaders can manage their own records.

**Edit Details** updates the photo story, capture location and photographer credit. Edits return the photo to review. The existing sharing permission, uploaded image, consent documents, and donor submission history are retained. **Remove Photo** requires confirmation and hides the record from gallery, ID lookup, file downloads and exports. The original Drive files, consent records and removal audit columns are retained in the restricted archive.

Update the Photo Register Apps Script project with the latest `Server.gs` and `Index.html`. Publish a new version of its existing web app. Management audit columns are appended on first use.
