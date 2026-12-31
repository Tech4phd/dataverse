# PHD Dataverse · ক্লিনিক্যাল রেজিস্টার

[Dataverse খুলুন](https://tech4phd.github.io/dataverse/) · [সব ১৪টি Excel টেমপ্লেট](https://tech4phd.github.io/dataverse/dataverse/templates/clinical-templates.zip) · [Apps Script কোড](apps-script/Code.gs)

## একটি করে ভিজিট এন্ট্রি

১. **All Clinical Registers** থেকে সেবার রেজিস্টার ও সঠিক শিফট বেছে নিন।
২. পুরোনো রোগীর জন্য **Patient Lookup** থেকে আগের Patient ID, ProGres ID, NID বা জন্মনিবন্ধন নম্বর দিয়ে খুঁজুন। পরিচয় মিলিয়ে রোগী নির্বাচন করুন।
৩. বর্তমান ভিজিটের তারিখ ও তথ্য দিন। সঠিক জন্মতারিখ জানা থাকলে সেটি ব্যবহার করুন। অন্যথায় বয়স ও একক দিন। হিসাব করা জন্মতারিখে অনুমানভিত্তিক হওয়ার তথ্য সংরক্ষিত থাকবে।
৪. নতুন ভিজিট সেভ করতে একমাত্র সাবমিশন বোতাম **Save & Next** চাপুন। সেভ নিশ্চিত হলে নতুন ফর্মে প্রযোজ্য রেজিস্ট্রার ও সেবাকেন্দ্র থাকবে। আগের রোগীর তথ্য মুছে যাবে। আগের রসিদ ওপরে দেখা যাবে।
৫. **Session performance** খুললে এই সেশনে কতগুলো সেভ তিন সেকেন্ডের মধ্যে নিশ্চিত হয়েছে এবং শেষ ব্যাচের সময় দেখা যাবে। সময়ের মধ্যে নেটওয়ার্ক ও সার্ভারের অপেক্ষা অন্তর্ভুক্ত।

## Excel থেকে একসঙ্গে এন্ট্রি

১. **Bulk Entry → Download Excel Template** দিয়ে সংশ্লিষ্ট রেজিস্টারের ফাইল নিন। **Instructions** শিটে ফিল্ডের নিয়ম এবং **Options** শিটে searchable reference lists দেখুন। **Entry**-তে সরাসরি বড় ডেটাসেট লিখুন; **Form Entry**-তে একটি ভিজিট ফর্মের মতো পূরণ করে **Copy Row**-এর row 2 **Paste Special → Values** দিয়ে Entry-এর পরবর্তী খালি রোতে কপি করা যায়। নতুন ভিজিটের আগে Form Entry-এর input cells খালি করুন। কোনো macro বা স্বয়ংক্রিয় append নেই। Emergency Day ও Night-এর আলাদা ফাইল।
২. **Entry** শিটে প্রতি ভিজিট এক রোতে লিখুন। সবুজ * চিহ্নিত ফিল্ড আবশ্যিক। † চিহ্নিত ফিল্ড সংশ্লিষ্ট উত্তরের ওপর নির্ভর করে। জন্মতারিখ দিয়ে বয়স হিসাব করা যায়। তারিখ YYYY-MM-DD এবং সময় HH:MM রাখুন। পরিচয়পত্রের কলাম Text রাখুন, যাতে শুরুর শূন্যগুলো থাকে।
৩. নতুন রোগীর Existing Patient ID খালি রাখুন। RC-এর ক্ষেত্রে ProGres ID এবং HC-এর ক্ষেত্রে পরিচয়পত্রের ধরন ও সঠিক নম্বর দিন। শুধু নাম, FCN বা হোল্ডিং নম্বর দিয়ে দুইজনকে একই রোগী ধরা হয় না।
৪. A1 থেকে শুরু করে শেষ ভিজিটের শেষ কলাম পর্যন্ত হেডার ও খালি ঘরসহ কপি করুন। Dataverse-এর আগের ৫০০-row/৩ MB কৃত্রিম সীমা নেই। Excel, ব্রাউজারের মেমরি ও গন্তব্য Google Sheet-এর প্রকৃত ধারণক্ষমতার মধ্যে বড় selection পেস্ট করতে পারবেন। সার্ভার সর্বোচ্চ ১০০ রো ও নিরাপদ request size করে ব্যাচে যাচাই/সেভ করে।
৫. **Validate & preview** চাপুন। স্ট্যাটাসের ওপর ক্লিক করলে সেই রো-এর subset দেখা যাবে; একবারে ৫০টি preview row ও Previous/Next দিয়ে পৃষ্ঠা বদলানো যায়। বড় ব্যাচ চলাকালীন progress দেখাবে; Pause after current request দিয়ে নিরাপদে বিরতি নিন। **Review row** থেকে সংশোধন করে **Apply & recheck** দিন। একই রোগীর একই দিনে আলাদা ভিজিট হলে আগে মূল রেকর্ড দেখে সময় ও পরিচয় মিলিয়ে নিন। একই ভিজিট দুইবার থাকলে অতিরিক্ত রোটি **Exclude row** করুন।
৬. **Submit ready** চাপলে কেবল প্রস্তুত রো পাঠানো হয়। প্রতিটি সেভ হওয়া রোর জন্য Patient ID, সিরিয়াল ও রসিদ সংগ্রহ করুন। সমস্যা থাকা রো সংশোধন করে আবার যাচাই করুন। আগের ভিজিট অন্য ব্যাচে থাকলে সেটি সেভ হওয়ার পর ফলোআপ আবার যাচাই করুন।
৭. ইন্টারনেট বিচ্ছিন্ন হলে একই ব্যাচে **Continue validation / Revalidate** চাপুন। সার্ভারের রসিদ মিলিয়ে সেভ হওয়া রো শনাক্ত হবে। অনিশ্চিত অবস্থায় নতুন করে পুরো ফাইল পেস্ট করবেন না।
৮. সব রসিদ নিশ্চিত হলে **Clear batch** দিয়ে স্থানীয় কপি সরান। অনুমোদিত ডিভাইসে Excel রাখুন। বড় ব্যাচ ও রসিদ encrypted IndexedDB-তে রাখা হয়; নিরাপদভাবে রসিদ সংরক্ষণ না হলে সাবমিশন বন্ধ থাকবে। ড্রাফট খুলতে একই ডিভাইস/ব্রাউজার ও একই পাসওয়ার্ড দিয়ে আবার সাইন ইন করতে হতে পারে। Browser storage মুছবেন না এবং মূল Excel কপি রাখুন। শেয়ার করা কম্পিউটারে কাজ শেষে সাইন আউট করুন।

**Clinical dashboard** থেকে অনুমতি অনুযায়ী তারিখ, রেজিস্টার ও দিন, সপ্তাহ বা মাস বেছে **Refresh** চাপুন। **Download CSV** থেকে সারসংক্ষেপ নিন। একাধিক রেজিস্টারের ইউনিক রোগীর সংখ্যা যোগ করলে একই রোগী একাধিকবার গণনা হতে পারে। মোট হিসাবের জন্য ওপরে Unique patients ব্যবহার করুন। Pending সর্বশেষ যাচাইয়ের তারিখ অনুযায়ী দেখা যায়। প্রথমবারের ভুলের হার প্রতিটি বাল্ক রো প্রথমবার যাচাই করার সময় ধরা পড়া ভ্যালিডেশন ও পরিচয়ের ভুল দিয়ে হিসাব হয়। এটি ক্লিনিক্যাল সিদ্ধান্তের যথার্থতার পরিমাপ নয়।

বড় batch ও template upgrade-এর জন্য Main Apps Script-এর সর্বশেষ Code.gs deploy করুন; পুরোনো URL/Script Properties অপরিবর্তিত রাখুন। ৫০,০০০ synthetic row parsing, batching ও cross-row DQA পরীক্ষিত; বাস্তব Apps Script execution quotas, Google Sheets grid limit, network speed ও existing data অনুসারে সময়/ধারণক্ষমতা পরিবর্তিত হবে।

## প্রশাসকের জন্য কেন্দ্রীয় Apps Script চালু করা

**লক্ষ্য:** Main PHD Dataverse-ই সব ১৪টি রেজিস্টারের একমাত্র অ্যাপ্লিকেশন সার্ভার হবে। General, Emergency ডেটা নিজ নিজ বর্তমান Google Sheet-এ থাকবে। IYCF-E ডেটা নতুন IYCF Google Sheet-এ পাঁচটি পৃথক tab-এ জমা হবে। অন্য Apps Script (Training, Staff Contact, Photo Archive) পরিবর্তনের প্রয়োজন নেই।

১. Main এবং IYCF-E-এর বিদ্যমান ডেপ্লয়মেন্ট ভার্সন, অ্যাক্সেস সেটিংস ও Script Properties-এর অবস্থা নিরাপদে সংরক্ষণ করুন। ডেটা কপি বা কলাম মোছার প্রয়োজন নেই।
২. শুধু Main প্রজেক্টে নতুন [Code.gs](apps-script/Code.gs) বসান। নতুন IYCF স্প্রেডশিটটির ID (পূর্ণ URL নয়) Main-এর Script Properties-এ `IYCF_SPREADSHEET_ID` হিসেবে যোগ করুন। কেন্দ্রীয় মোড সক্রিয় না হওয়া পর্যন্ত পুরোনো রাউটিং অক্ষুণ্ণ থাকবে; setup check নতুন IYCF সংযোগটি পরীক্ষা করবে। বর্তমান ডেপ্লয়কারী অ্যাকাউন্টের তিনটি ক্লিনিক্যাল ও সংযুক্ত সব শিটে Editor access নিশ্চিত করুন। এডিটর থেকে **checkClinicalSetup_** চালান। এটি রোগীর রো না পড়ে ১৪টি রেজিস্টারের অ্যাক্সেস ও হেডার যাচাই করে। ত্রুটি হলে কাটওভার করবেন না।
৩. GitHub Pages-এ এই সংস্করণ প্রকাশিত হলে পুরোনো সার্ভারের সাথে আগের সংযোগই থাকবে। কেন্দ্রীয় রাউটিং তখনও বন্ধ। আলাদা পরীক্ষার কপিতে নতুন কোড চালিয়ে General, IYCF-E ও Emergency-তে সেভ, পুনরায় সাবমিশন, রেকর্ড দেখা, যথাযথ অনুমতি এবং এডিট ইতিহাস যাচাই করুন।
৪. পরিকল্পিত রক্ষণাবেক্ষণের সময়ে সব ক্লিনিক্যাল এন্ট্রি ও সংশোধন থামান। পুরোনো IYCF-E ডেপ্লয়মেন্টের সক্রিয় টিকিট/সেশন শেষ হতে অন্তত পাঁচ মিনিট অপেক্ষা করুন (পুরোনো সক্রিয় ট্যাব বন্ধ করুন); Main-এর Script Properties-এ **CLINICAL_CENTRALIZED = true** যোগ করুন। একই বিদ্যমান Main ডেপ্লয়মেন্টে **Deploy → Manage deployments → Edit → New version → Deploy** ব্যবহার করে URL অক্ষুণ্ণ রাখুন। কেন্দ্রীয় স্ট্যাটাস true দেখালে পুরোনো IYCF-E টিকিট আর তৈরি হবে না।
৫. অনুমোদিত অ্যাডমিন লগইনে তিন বিভাগের ফর্ম, রিফ্রেশ, রেকর্ড দেখা ও IYCF-E এডিটের প্রবাহ যাচাই করুন। লাইভ রেজিস্টারে কাল্পনিক রোগী সেভ করবেন না। সব পরীক্ষা সফল হওয়ার পরই আলাদা IYCF-E ডেপ্লয়মেন্ট Archive করুন (প্রজেক্ট বা Google Sheet ডিলিট করবেন না)।
৬. সমস্যা হলে এন্ট্রি থামিয়ে Main-এর **CLINICAL_CENTRALIZED** property সরান বা false করুন; প্রয়োজন হলে আগের Main version ও পুরোনো IYCF-E deployment পুনরায় চালু করুন। কোনো রেজিস্টার রো/কলাম মুছবেন না। কাটওভার ও rollback-এর পরে সব খোলা ট্যাব রিলোড করুন।

- বিদ্যমান কলামের শেষে Entry fingerprint যোগ হয়। মূল স্প্রেডশিটের _Dataverse Entry Checks ট্যাবে রসিদ, তারিখ, রেজিস্টার, অপারেটর ও যাচাইয়ের স্ট্যাটাস থাকে। পুরোনো IYCF-E revision ট্যাব সংরক্ষণ করুন; হিডেন ট্যাবেও শিটের অনুমতি প্রযোজ্য।
- রোগী ও ভিজিটের সূচক সার্ভারের স্বল্পমেয়াদি ক্যাশে থাকে। শিট সরাসরি সম্পাদনা এড়িয়ে চলুন। স্থগিত অবস্থায় বাইরের কোনো সংশোধন বা স্থানান্তর হলে এন্ট্রি শুরুর আগে অ্যাডমিন হিসেবে **Clinical dashboard → How to read this report → Rebuild patient index** চালান।
- অন্তত ১০০টি সমতুল্য ভিজিটে আগের ও নতুন ব্যবস্থার মোট সময় তুলনা করুন। ৯৫% সেভ তিন সেকেন্ডে ও মোট সময় অর্ধেক করার লক্ষ্য লাইভ পরিমাপে যাচাই করতে হবে।


## Offline App (all 14 registers)

Choose **Download Offline App** in a register. Double-click the single downloaded HTML
file to open it in a current Chrome or Edge browser (the Apps Script frame supplies a
ZIP containing only that one HTML file; extract it first). No add-ins, Excel macros,
installation or internet are needed. The app uses the same editable register schema,
local clinical rules, dependent location lists, medication catalogue, native date/time
controls, writing suggestions, clinical vocabulary and frequent English words.
Server-managed identifiers, serials, receipts and authoritative validation remain online.

At first launch, set a private passphrase of at least 12 characters. Every successful
**Save locally & Next** writes an AES-GCM encrypted record into the browser's IndexedDB
before clearing the form; an unsuccessful write leaves the answers in the form.
Reopen with the same browser profile and file; unlock with the passphrase. The app has
no recovery service. File-origin storage support varies between browsers; if secure
storage is unavailable the app refuses to save instead of exposing or losing records.
Close or lock the app when not in use and download verified backups regularly.
Browser profile clearing, private browsing, storage eviction and forgotten passphrases
can destroy access. No clinical data is sent by the offline page.

Choose **Download Data in Excel Template** to generate the matching native XLSX, with
all saved rows in Entry, exact headers, native dates, controlled cells and text IDs.
This copy is not encrypted by the app; store it only in an approved secure folder.
Copy Entry from A1 into online Bulk Entry; validation is automatic and only server
receipts prove submission. Open a previously exported original workbook via More
options for recovery. Do not clear the local dataset before verifying the backup.
Excel's worksheet limit remains 1,048,575 data rows plus the header.


### Offline automatic calculations

All offline registers now derive completed age from a reported DOB, or show the
estimated DOB from entered age. The date of service is the reference date when
valid; otherwise the preview uses today's Bangladesh date. Choose years or
months where supported; infant registers retain their fixed month units. A
reported DOB controls the age field; select **Use age instead** to enter age
and display an estimated DOB. Estimated dates are not exported as reported DOBs:
the matching bulk row carries the age, and the server independently regenerates
the estimate and its source. Exact age in months and days is available only when
the actual DOB and service date are known.

Read-only calculated fields are shown in their original register sections, using
the same shared rules as the online form: reporting month, age categories, sex
derived from age where defined by the workbook, emergency age bands, BMI, child
and maternal MUAC categories, and height/length-adjusted WHO WHZ score/status.
WHZ remains manually selectable when the WHO calculation cannot be applied;
review plausibility flags and oedema status. These previews do not alter the
existing export columns or encrypted vault format; the server recalculates
derived fields when accepting the bulk row.


### Pregnancy timing and clinical calculations

For IYCF pregnant women, enter the clinically recorded EDD and service date.
The system calculates completed gestational weeks and remaining days using the
40-week reference. If only completed weeks are entered, it displays the
approximate six-day-wide EDD range rather than inventing a clinical due date;
the precise EDD remains blank until a recorded value is available. A
conflicting bulk row is flagged for review. Reporting month is derived from the
service date without manual input. See the NHS's [due-date guidance](https://www.nhs.uk/best-start-in-life/pregnancy/preparing-for-labour-and-birth/overdue-have-you-gone-past-your-due-date/).

CVD risk percentages require the approved risk model and all model inputs
(e.g. smoking, systolic BP, BMI for WHO non-lab; diabetes and cholesterol for
WHO lab). The programme selected WHO South Asia 2019; the corresponding published numeric
chart lookup is implemented with complete, verified clinical input requirements. Prescribed Hep-C
regimen length and actual follow-up dates are not inferred from elapsed time.


### WHO South Asia 2019 risk chart (OPD, NCD, Hep-C, Emergency day/night)

Source: [WHO South Asia 2019 lab and non-lab risk charts](https://www.who.int/docs/default-source/cardiovascular-diseases/south-asia.pdf), pages 1–2. The 2,100 published cells are read in the original age-band, systolic BP, sex/smoking, diabetes and cholesterol/BMI order. No interpolation or extrapolation. This is estimated 10-year first-event risk, not treatment advice.

Select lab, non-lab, or both in NCD; OPD supports its non-lab field; Hep-C and Emergency use a single selected chart. Use recorded male/female sex, age 40–74, verified BP in mmHg (systolic/diastolic), current smoking (not inferred from smokeless tobacco), and confirm absence of established CVD. Lab additionally needs diagnosed diabetes and measured total cholesterol in mmol/L; non-lab needs measured weight and height, no BMI rounding before chart categorization. Incomplete or ineligible records do not produce a risk score; choose Not assessed if unavailable. A previously clinician-recorded percentage remains source-recorded, never a WHO-computed value.

New CVD inputs append to existing sheet headers after Entry fingerprint, preserving earlier column positions. Previous offline workbook/vault header prefixes remain readable; no historical data is recalculated or overwritten automatically. Deploy the new server before submitting WHO chart inputs. The system rejects conflicting manually pasted chart values and independently recalculates every result server-side. Clinical leads should verify this data-entry support against the programme's protocol before routine use.

## IPD clinical registers

Five active source workbook registers are now available in the IPD branch:
IPD Admission Register (tab `IPD Register`), IPD Referral In, IPD Referral Out,
IPD Observation and ECG. The hidden, special-purpose legacy New Arrival sheet
is not enabled as a new live register. This is a schema-only implementation:
no patient records, source workbook, or confidential personal values are
included in the repository or templates.

All five use the existing patient identity, official location choices, role
permissions, encrypted offline app, native XLSX template, bulk validation,
receipts, reporting and approved-edit workflow. IPD is routed exclusively to the dedicated workbook configured by the private
`IPD_SPREADSHEET_ID` Script Property. It never falls back to the general OPD or
IYCF workbook. The private deployment copy initializes the property only after
opening the authorized IPD workbook. Administrators may manage connections through
the existing access-controlled Google Sheet connections feature.

Admission age bands and binary New/Revisit, refugee/host, and child/disability
indicators are calculated. Exact age requires reported DOB. Hb and MUAC
require the original measurement unit; MUAC is normalized to mm, without
inventing a clinical classification. For admissions, enter actual admission
and discharge dates/times and exit status. LOS means calendar-date difference
(same-day stay = 0 calendar days); an ongoing stay has no final LOS. Record
a referral reason and destination when referred; do not enter inactive outcome
fields. Observation duration is completed elapsed minutes, including overnight
intervals. Exit or observation end must not precede its start.

The saved admission's serial is the episode reference. IPD-origin referral-out
and IPD ECG require it. Observation and referral-in can link an admission where
applicable; a referral-in may precede admission. Patient Lookup offers readable
admission episodes for explicit selection. The server validates the registered
patient identity, chronological episode bounds, and overlapping inpatient
admissions, and prevents changes that conflict with linked events. Same-day
boundaries without times or possible demographic matches require review rather
than guessing. Offline validation checks each row and overlapping local stays;
cross-register links are verified online. Complete discharge in the existing
approved-edit workflow. Tests use only synthetic records.

The five IPD register types preserve the original documented columns and
split combined times/dates and outcome fields to make validation precise.
Clinical interpretations, actual diagnoses, measured test results and clinical
outcomes remain source-recorded; no fabricated clinical values are generated.

## SRH, Maternity and OT registers

The two SRH source workbooks contain sixteen active registers. The two guiding
code sheets supply approved labels, not patient data; the hidden High Risk
December archive is not a duplicate live form. The SRH-OPD, Maternity and OT
branches hold the sixteen clinical registers; all route to the dedicated
`SRH_SPREADSHEET_ID` configured in private Apps Script properties. The private
deployment copy sets the approved workbook ID after access is verified. Never
fall back to another clinical workbook. Existing 19 register schemas, templates
and offline apps retain their previous behaviour.

Dating uses the documented source (LMP or clinician-recorded EDD, or recorded
completed weeks). A known date yields completed weeks/days; LMP gives a
labelled estimated due date; completed weeks alone give a range, not an invented
precise clinical EDD. Delivery date, PNC elapsed days, birth outcome counts,
and operative duration are derived from the verified recorded inputs. Birth
weights use the documented gram/kg units; lab values and MUAC require units.
Parity/gravity, chronology, screening and duplicate method selections are
checked; pregnancy and maternity CVD estimates require a clinician-confirmed
eligible non-pregnant adult. No automatic diagnosis or treatment decision.

ANC, maternity admission, delivery, pre-op and OT links use the saved serial.
The server verifies the same verified patient and chronological order, and
prevents edits that would invalidate linked encounters. Offline apps validate
each row and warn that cross-register links are verified online.

The GBV Confidential register is coded-only: no personal name, address, DOB,
national or refugee ID, and no ordinary Patient Lookup. Assigned pseudonymous
client codes and a separate GBV identity index never enter the ordinary
patient search or general dashboard. Default standard roles do not have
access; administrators must explicitly assign any clinical user role that
requires access. Sensitive edit review requires register permission. The
restricted report can be viewed by authorized readers explicitly selecting
the GBV register. Use encrypted local entry only on approved secure devices.
The database stores source-recorded care, not recommendations; elapsed hours
and reporting category use the recorded incident and consultation timestamps
only. No inferred treatment eligibility, diagnoses or survivor-identifying
details are stored. Direct Google workbook editors can read its tabs: keep
workbook sharing restricted, and use a separately connected protected workbook
if the programme requires stricter separation at the spreadsheet level.

All sixteen blank template workbooks, encrypted offline apps and server
submission workflows are built without copying any historical client data.

### EPI immunization register
One active source register combines children under five and female adolescents/women 15–49; legacy hidden child/women worksheets and the source coding lookup are not new registers. EPI has an independent private workbook configured with `EPI_SPREADSHEET_ID`; no fallback to the general workbook. The public repository contains no destination ID or source data. The source's 1/0/N/A vaccination codes are retained; an explicit quick-entry mode treats blank applicable doses as 0, while individual mode preserves unknown status. Screenings remain separately documented; source column AS has ambiguous wording and is not silently reinterpreted as a particular clinical test. Registration identity/date is checked against stored and pending visits, including follow-up and repeated received-dose warnings. Service month and age are calculated automatically. The source-specific 12–13-month checklist (all listed doses except MR2) is calculated only from a documented cumulative history, not current-service counts or unknown/estimated-year age. It is not a clinical immunization eligibility assessment or a national coverage indicator. Advisory early-dose checks reference WHO Bangladesh EPI fact sheet 2024 (https://iris.who.int/bitstream/handle/10665/378480/Bangladesh-EPI-Fact%20Sheet-2024.pdf); catch-up and campaign exceptions may be valid. Do not infer a dose from age, prior dose, or statistical probability.

### Laboratory blood transfusion issue register
The source has one active issue register plus a blood-group/compatibility coding guide. It is one row per full physical unit identifier, not a transfusion prescription or bedside administration record. The source's 17 fields are retained, augmented with Dataverse patient linkage, reported/estimated DOB, optional IPD admission link, reporting month and a server-allocated monthly sequence. The lab workbook is private, configured by `LAB_SPREADSHEET_ID`; no fallback or patient record migration. The issue date/time and verified hospital registration number are checked, with separate bag and recipient fields. The same complete unit number is blocked across dates, admissions and pasted batches; different bags for the same encounter are valid. Documented return/reissue or cross-month correction requires reconciliation of the original issue log, not a new duplicate row. Monthly serial is allocated only on durable submission under lock and remains stable on same-month edits. Lab compatibility is the **actual documented result**; the system never determines compatible blood or authorizes a release. Disagreement, missing group, negative/undocumented compatibility and missing component/ward raise review or documentation requirements. This follows WHO's traceability and patient identification principles (https://www.who.int/publications/i/item/WHO-EHT-10.05); the clinical/laboratory SOP, authorised testing and bedside checks remain essential.

### Readability and terminology
All built-in clinical registers present verified acronym definitions alongside their short forms. The display dictionary covers clinical, nutrition, immunization and identity terms plus common operational acronyms. It is presentation-only: field identifiers, underlying option values, spreadsheet tab names, persisted database header labels, validation and permissions never change. Bulk entry accepts both the exact previous header and expanded header, preserving position, IDs and register identity; the same applies to encrypted drafts and offline workbook imports. Excel dropdowns continue to use canonical stored codes and the expanded field labels and accompanying definitions are visible in Form Entry and Instructions, rather than changing codes inside formulas. The existing Guide includes an alphabetized glossary. Nonclinical built-in form chrome and verified designation choices use display expansions; user-authored custom form questions, names, free text and uncertain medication catalogue/model identifiers are not reinterpreted.
Terminology reference sources: PHD's hospital name and organization (https://phd-bd.com/); WHO Bangladesh EWARS (https://www.who.int/bangladesh/news/feature-stories/item/rapid-alert-faster-response-who-reviews-ewars-in-refugee-camps); UNHCR Profile Global Registration System (https://www.unhcr.org/blogs/wp-content/uploads/sites/48/2018/03/2018-03-16-PRIMES-Flyer.pdf), family count number (https://www.unhcr.org/my/news/stories/family-count-gives-shape-refugee-population-bangladesh); UNICEF Bangladesh INF (https://www.unicef.org/bangladesh/en/saving-childrens-lives-through-nutrition-services); Save the Children/ENN C-MAMI (https://www.ennonline.net/sites/default/files/FEX_58_MAMI_Rohingya_p54.pdf); source SRH Guiding Code for PP10, PPCS, PP48 and SVD/AVD. No new clinical advice or logic is inferred from full forms.

## Register dashboards, dual theme and donor coverage (2026-12-31)

All online modules, and the single-file encrypted offline apps, support persistent
Dark and Light appearance. The appearance preference stores no clinical data.
Use each register's **Dashboard** to review its own date-based recorded rows,
known unique Patient IDs, data-quality indicators and categorical breakdowns.
Clickable camp polygons reuse the Staff Database's geographic data; host areas
without verified geometry and unknown locations are listed rather than invented.
Filter individual column titles, chart categories, map regions, and table
breakdowns. Confidently distinct counts are not additive across overlapping
categories or periods; no dashboard equates a referral or lab sample with a
completed clinical consultation. Confidential registers suppress granular maps,
individual details and small sensitive counts.

Choose **Demo** to see 15 deterministic synthetic examples per register,
calculated through the same dashboard aggregate logic. These examples never
write to Google Sheets, never become clinical records, and do not enter live
reports or donor actuals. Select **Live** for the signed-in user's permitted
records. Demo data is for visualization; the validation/receipt path is
independently tested with isolated synthetic fixtures.

Patient Lookup continues to reuse common verified identity fields. The selected
exact Patient ID can now show an authorized cross-register encounter journey
and selectable existing references for IPD, maternity/ANC, SCANU and CHW.
Clinical service facts are not copied forward. The server independently checks
identity, chronology and episode linkage. GBV and MHPSS identities are excluded
from the ordinary clinical index. A reference is not proof of service receipt.

The private deployment includes a read-only multi-donor indicator catalogue.
The audit compared five supplied IPTTs/reach workbooks, source units and
disaggregations against every register. The catalogue identifies source
coverage, count numerator, denominator, and unresolved definitions; it is not
a donor actuals report. Site/service eligibility, project period, approved
clinical outcomes and counting definitions must be confirmed by MEAL/clinical
lead before official results. Distinct unique people are never calculated by
summing departmental or monthly uniques. Unknown disability, sex/gender,
unlinked identities and unverified referral completion remain explicit. Separate
MEAL outcome surveys and programme/training activities are not inferred from
clinical records.

Eighteen relevant registers get optional documented service information for
SAM management/status, OTP referral and verified linkage, caregiver counselling
and approved pseudonymous caregiver codes, trauma procedure classification,
obstetric care/high-risk ultrasound and skilled delivery, and otherwise missing
disability status. These are append-only fields; old spreadsheet headers and
bulk exports remain compatible. Do not infer recovery, service delivery,
disability or donor eligibility from clinical diagnoses. The updated backend
must be deployed before saving any of these new fields. No historical data
are migrated, overwritten, or automatically backfilled. Keep existing offline
vault backups; re-download to obtain updated forms.
