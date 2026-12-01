# Privacy and student data

Present was designed so that a school can use it without sending student records to anyone, including us.

## What happens to the files

- Files are read by the browser from the user's own computer. They are not uploaded.
- Parsing and analysis run inside the browser tab. There is no backend, no database, and no analytics.
- The app makes no network requests with student data. Fonts are bundled with the app, so a deployed copy makes no third-party requests at all. (You can confirm this in the browser's developer tools, Network tab.)
- Closing or reloading the tab clears all student data from memory.

## What is saved in the browser

In `localStorage`, on that computer only:

- School settings: school name, who signs letters, their phone number, school-year length.
- The outreach log: student ID numbers and the dates a letter was marked as sent. No names, no attendance data.

Both can be cleared through the browser's site data settings.

## What leaves the computer, and only if staff choose

- **Printed letters**, which go to the family they are addressed to.
- **The messaging CSV export**, if staff download it to import into the school's existing messaging tool. Treat that file like any other student record export.

## FERPA notes

FERPA restricts disclosure of education records to third parties. Because Present does not transmit records anywhere, using it does not disclose records to a vendor. The school's normal rules for its own staff accessing attendance data still apply, so use Present on school-managed devices by staff who already have access to attendance records.

This is a description of how the software works, not legal advice. Districts should run it past their own privacy officer as they would any tool.

## Hosting

Wherever the static files are hosted (GitHub Pages, Netlify, an intranet), the host only serves the app's code. It never sees student files, because those never leave the browser.
