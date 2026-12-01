# Data format

Present reads CSV files. Most student information systems can export attendance as CSV from a report or "export" menu. You can upload one or two files at once; Present tells them apart by their columns.

## 1. Attendance export (required)

One row per attendance record. Either one row per student per day, or one row per student per day per period.

| Field | Required | Header names we recognize (any capitalization, `_` or spaces) |
|---|---|---|
| Student ID | yes | Student ID, Student Number, StudentID, SIS ID, Local ID, State ID, ID |
| Date | yes | Date, Att Date, Attendance Date, Absence Date, School Date |
| Attendance code | yes | Attendance Code, Att Code, Status, Code, Attendance, Mark |
| Period | no | Period, Per, Class Period, Period Number, Block |
| Name, grade | no | First Name, Last Name, Student Name, Grade, Grade Level |

If the headers aren't recognized, Present shows a one-step screen to pick the columns.

Example (period-level, as in the sample):

```csv
Student Number,Att_Date,Period,Attendance_Code
240117,10/19/2026,1,A
240117,10/19/2026,2,A
240152,10/14/2026,1,A
240152,10/14/2026,2,P
```

### Dates

`2026-10-19`, `10/19/2026`, `10/19/26`, and timestamps like `2026-10-19 00:00:00` all work. US month-first order is assumed unless the file contains a date like `25/09/2026`, which switches the whole file to day-first.

### Attendance codes

| Meaning | Codes |
|---|---|
| Absent, unexcused | A, U, UA, ABS, Absent, Unexcused, TRU, CUT, OSS (suspension) |
| Absent, excused | E, EA, EX, Excused, ILL, Sick, MED, V (vacation) |
| Late (counts as present) | T, TA, Tardy, L, Late |
| Present | P, Present, `.`, `/`, blank, FT (field trip), ISS (in-school suspension) |

Any other code is counted as present and listed in "notes about your file", so staff can see exactly what happened. Chronic absence counts excused and unexcused absences alike.

### Periods

With period data, a student who misses more than half of a day's periods is absent for the day. Missing fewer makes it a partial day, and the missed periods feed the "misses 1st period", "leaves early", and "skips one class" patterns.

### Absences-only exports

Some systems export only the exceptions (absences and tardies). That works too: when a file has no present rows, every school day is counted as enrolled and a missing day means present. The school calendar is taken from the dates that appear in the file, so holidays drop out automatically.

## 2. Roster (optional, for letters)

| Field | Header names we recognize |
|---|---|
| Student ID | as above |
| First and last name | First Name, Last Name, or Student Name ("Last, First" or "First Last") |
| Grade | Grade, Grade Level |
| Guardian name | Guardian Name, Parent Name, Parent/Guardian Name, Contact Name |
| Home language | Home Language, Language, Primary Language, Preferred Language |
| Address | Street / Address / Mailing Address, City, State, Zip |
| Phone | Guardian Phone, Parent Phone, Phone, Home Phone, Mobile |

Home language values like "Spanish", "es", or "Español" are matched to a letter template. Languages without a template get an English letter, and the app says so next to the student.
