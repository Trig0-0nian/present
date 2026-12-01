/**
 * @module engine/ingest/columnAliases
 * Header names that different student information systems (PowerSchool,
 * Infinite Campus, Skyward, Aeries, Google Sheets) use for the same field.
 * detectColumns() matches normalized CSV headers against these lists, so a
 * school can upload its export as-is without renaming anything.
 */

export const FIELD_ALIASES = Object.freeze({
  studentId: ['student id', 'student number', 'studentid', 'student no', 'student num', 'stu id', 'sis id', 'local id', 'state id', 'id number', 'id'],
  date: ['date', 'att date', 'attendance date', 'absence date', 'school date', 'calendar date', 'day'],
  period: ['period', 'per', 'class period', 'period number', 'period name', 'block'],
  status: ['attendance code', 'att code', 'status', 'code', 'attendance', 'attendance status', 'mark', 'att status'],
  firstName: ['first name', 'first', 'firstname', 'given name', 'student first name'],
  lastName: ['last name', 'last', 'lastname', 'surname', 'family name', 'student last name'],
  fullName: ['student name', 'name', 'full name'],
  grade: ['grade level', 'grade', 'gr', 'grade lvl'],
  guardianName: ['guardian name', 'guardian', 'parent name', 'parent', 'parent guardian', 'contact name', 'primary contact'],
  homeLanguage: ['home language', 'language', 'primary language', 'preferred language', 'parent language', 'family language'],
  street: ['street', 'address', 'street address', 'mailing address', 'address 1', 'address line 1'],
  city: ['city', 'town'],
  state: ['state', 'province'],
  zip: ['zip', 'zip code', 'postal code', 'postcode'],
  phone: ['guardian phone', 'parent phone', 'phone', 'home phone', 'contact phone', 'mobile', 'cell'],
});

/** Fields an attendance file must have. Period is optional. */
export const ATTENDANCE_REQUIRED = ['studentId', 'date', 'status'];

/** Fields a roster file must have to be useful for letters. */
export const ROSTER_REQUIRED = ['studentId'];

/** Human-readable labels for the column-mapping screen. */
export const FIELD_LABELS = Object.freeze({
  studentId: 'Student ID',
  date: 'Date',
  period: 'Period (optional)',
  status: 'Attendance code',
  firstName: 'First name',
  lastName: 'Last name',
  fullName: 'Full name',
  grade: 'Grade',
  guardianName: 'Guardian name',
  homeLanguage: 'Home language',
  street: 'Street address',
  city: 'City',
  state: 'State',
  zip: 'ZIP code',
  phone: 'Guardian phone',
});
