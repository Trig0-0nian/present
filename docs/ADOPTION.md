# Adopting Present at a school

## What it costs

Nothing. The app is a static website: free to host, no licenses, no accounts, no per-student fees. Paper and postage for letters are the only running cost, and schools already budget for attendance mailings.

## Monday morning rollout

1. **Host it (15 minutes, once).** Run `npm run build` and put the `dist/` folder on GitHub Pages, Netlify, or the district intranet. Or use the team's hosted copy.
2. **Export attendance (5 minutes).** In the student information system, run the attendance detail or "attendance by period" report for the school year so far and save it as CSV. Export the student roster with guardian name, home language, and address.
3. **Open Present and drop in both files.** Columns are recognized automatically. If not, match them once.
4. **Act on "This week".** Call the families in "Call home today". Open students in "Heading toward chronic absence" to see the pattern.
5. **Print letters.** On "Letters home", check the sender details, review a few letters, print, and mark them as sent.
6. **Repeat weekly.** A fresh export each week keeps the projections current. The outreach log stops the same family from getting another letter within 3 weeks.

## Who does what

| Role | Uses it to |
|---|---|
| Attendance clerk or coordinator | Run it weekly, print and mail letters |
| Counselor or social worker | Read patterns before calling families, plan support for chronic and severe students |
| Assistant principal | Watch school-wide rates by weekday and grade, report progress |
| Teachers | Get a heads-up when a student "skips one class", which is theirs |

## How it fits existing work

- **Tiered supports (MTSS):** the tiers match the Attendance Works framework many districts already use. Letters are a Tier 1 or early Tier 2 intervention; "Request to meet" letters hand off to Tier 2 and 3 work.
- **State reporting:** chronic absence is counted the way federal and most state reports count it (10% of enrolled days, excused included).
- **Existing messaging tools:** "Export for messaging app" produces a CSV with a short text message per family, in their language, ready to import into ParentSquare, Remind, SchoolMessenger, or a mail merge.

## Maintenance

None required. There is no server to patch and no data to back up. Updating means replacing the static files with a new build.

## Before sending real letters

- Have a native speaker on staff review each non-English template once (`src/outreach/templates/`).
- Put the real school name, contact person, and phone number in the sender details.
