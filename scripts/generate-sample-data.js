/**
 * Generates realistic, fully fictional sample data for the demo:
 *   public/sample/roster.csv      one row per student (guardian, language, address)
 *   public/sample/attendance.csv  one row per student, per school day, per period
 *
 * The headers mimic a typical SIS export (PowerSchool-style names, US dates)
 * so the demo also exercises column detection and date parsing.
 *
 * Output is deterministic (seeded RNG): every run produces the same school.
 * A few "featured" students have hand-built patterns so the live demo always
 * shows the same story. Run with: npm run seed
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sample');

// ---------- deterministic randomness ----------
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2026);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (a, b) => a + rand() * (b - a);

// ---------- school calendar: Aug 31 to Nov 20, 2026 ----------
const HOLIDAYS = new Set(['2026-09-07', '2026-10-12', '2026-11-11']);
const CALENDAR = [];
for (let d = new Date(Date.UTC(2026, 7, 31)); d <= new Date(Date.UTC(2026, 10, 20)); d.setUTCDate(d.getUTCDate() + 1)) {
  const iso = d.toISOString().slice(0, 10);
  const wd = d.getUTCDay();
  if (wd !== 0 && wd !== 6 && !HOLIDAYS.has(iso)) CALENDAR.push({ iso, wd });
}
const PERIODS = ['1', '2', '3', '4', '5', '6'];
const usDate = (iso) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;

// ---------- names by home-language group (all fictional) ----------
const GROUPS = {
  English: {
    share: 0.58, homeShare: 1,
    first: ['Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Ethan', 'Mia', 'Lucas', 'Harper', 'Mason', 'Amelia', 'Logan', 'Ella', 'Caleb', 'Chloe', 'Owen', 'Grace', 'Wyatt', 'Lily', 'Hunter', 'Zoe', 'Isaiah', 'Nora', 'Elijah', 'Aaliyah', 'Jordan', 'Maya', 'Tyler', 'Brooklyn', 'Dylan', 'Riley', 'Marcus', 'Jasmine', 'Andre', 'Kayla', 'Darius', 'Imani', 'Cole', 'Savannah', 'Malik'],
    last: ['Johnson', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Carter', 'Roberts', 'Phillips', 'Evans', 'Turner', 'Parker', 'Collins', 'Edwards', 'Stewart', 'Morris', 'Murphy', 'Cook', 'Bell', 'Reed', 'Bailey', 'Cooper', 'Howard', 'Ward'],
    adults: ['Michelle', 'David', 'Jennifer', 'Robert', 'Angela', 'James', 'Lisa', 'Kevin', 'Tanya', 'Brian', 'Nicole', 'Derrick', 'Heather', 'Marcus', 'Renee'],
  },
  Spanish: {
    share: 0.24, homeShare: 0.6,
    first: ['Valentina', 'Santiago', 'Camila', 'Diego', 'Isabella', 'Alejandro', 'Lucía', 'Gabriel', 'Daniela', 'Emiliano', 'Ximena', 'Adrián', 'Mariana', 'Joaquín', 'Renata', 'Luis', 'Fernanda', 'Carlos', 'Paola', 'Andrés'],
    last: ['Hernández', 'García', 'López', 'Martínez', 'González', 'Rodríguez', 'Pérez', 'Sánchez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes', 'Ortiz', 'Gutiérrez', 'Castillo', 'Mendoza', 'Vargas'],
    adults: ['María', 'José', 'Ana', 'Juan', 'Rosa', 'Miguel', 'Carmen', 'Jorge', 'Guadalupe', 'Ricardo'],
  },
  Arabic: {
    share: 0.05, homeShare: 0.7,
    first: ['Layla', 'Omar', 'Yasmin', 'Karim', 'Noor', 'Hassan', 'Mariam', 'Yusuf', 'Rania', 'Sami'],
    last: ['Khalil', 'Mansour', 'Nasser', 'Saleh', 'Hamdan', 'Aziz', 'Farah', 'Darwish'],
    adults: ['Fatima', 'Ahmad', 'Huda', 'Khaled', 'Samira', 'Tariq'],
  },
  Vietnamese: {
    share: 0.05, homeShare: 0.7,
    first: ['Minh', 'Anh', 'Huy', 'Thao', 'Bao', 'Vy', 'Khoa', 'Ngoc', 'Duc', 'Trang'],
    last: ['Nguyen', 'Le', 'Pham', 'Hoang', 'Vu', 'Dang', 'Bui', 'Do'],
    adults: ['Hoa', 'Thanh', 'Lan', 'Quang', 'Mai', 'Tuan'],
  },
  'Chinese (Mandarin)': {
    share: 0.05, homeShare: 0.65,
    first: ['Mei', 'Jun', 'Xin', 'Hao', 'Yu', 'Lin', 'Jia', 'Rui', 'Ying', 'Kai'],
    last: ['Wang', 'Li', 'Zhang', 'Liu', 'Yang', 'Huang', 'Zhou', 'Wu'],
    adults: ['Li Na', 'Jian', 'Hui', 'Ming', 'Xiu', 'Bo'],
  },
  Bengali: {
    share: 0.03, homeShare: 0.75,
    first: ['Arif', 'Tasnim', 'Rafi', 'Sadia', 'Imran', 'Farhana', 'Tanvir', 'Mahi'],
    last: ['Hossain', 'Ahmed', 'Islam', 'Chowdhury', 'Karim', 'Uddin', 'Sarkar'],
    adults: ['Ruksana', 'Habib', 'Shirin', 'Kamal', 'Nasima', 'Jahid'],
  },
};
const STREETS = ['Alder', 'Birch', 'Cedar', 'Dogwood', 'Elm', 'Fir', 'Hawthorne', 'Juniper', 'Larch', 'Maple', 'Oak', 'Pine', 'Spruce', 'Willow', 'Hemlock', 'Aspen'];
const STREET_TYPES = ['St', 'Ave', 'Ct', 'Dr', 'Ln', 'Way'];

function pickGroup() {
  let r = rand();
  for (const [name, g] of Object.entries(GROUPS)) {
    if ((r -= g.share) <= 0) return name;
  }
  return 'English';
}

function makeFamily(groupName, overrides = {}) {
  const g = GROUPS[groupName];
  const lastName = overrides.lastName ?? pick(g.last);
  const homeLanguage = overrides.homeLanguage ?? (rand() < g.homeShare ? groupName : 'English');
  return {
    firstName: overrides.firstName ?? pick(g.first),
    lastName,
    guardianName: overrides.guardianName ?? `${pick(g.adults)} ${lastName}`,
    homeLanguage,
    street: `${100 + Math.floor(rand() * 9800)} ${pick(STREETS)} ${pick(STREET_TYPES)}`,
    phone: `(503) 555-01${String(Math.floor(rand() * 100)).padStart(2, '0')}`,
  };
}

// ---------- attendance behaviour ----------
// A plan returns, for school day i, either null (present) or an object:
//   { full: true, excused }               absent all day
//   { periods: ['1'], excused }           missed some periods
//   { tardy: true }                       late
const absentDay = (excused = rand() < 0.45) => ({ full: true, excused });

function randomPlan(kind) {
  const base = {
    good: between(0, 0.03), mild: between(0.035, 0.075), chronic: between(0.1, 0.17),
    severe: between(0.22, 0.38), rising: between(0.005, 0.03), monday: 0.02, longWeekend: 0.012,
    firstPeriod: 0.025, lastPeriod: 0.025, singleClass: 0.02,
  }[kind];
  const lateProne = rand() < 0.3;
  const skipPeriod = pick(['3', '4', '5']);
  const riseAt = 36 + Math.floor(rand() * 8);
  const riseRate = between(0.16, 0.26);
  const illness = (kind === 'good' || kind === 'mild') && rand() < 0.12
    ? { start: Math.floor(rand() * 50), len: 3 + Math.floor(rand() * 3) } : null;

  return (i, { wd }) => {
    if (illness && i >= illness.start && i < illness.start + illness.len) return absentDay(true);
    let p = base;
    if (kind === 'rising' && i >= riseAt) p = riseRate;
    if (kind === 'monday' && wd === 1) p = 0.42;
    if (kind === 'longWeekend' && (wd === 1 || wd === 5)) p = 0.2;
    if (rand() < p) return absentDay();
    if (kind === 'firstPeriod' && rand() < 0.2) return { periods: ['1'], excused: false };
    if (kind === 'lastPeriod' && rand() < 0.17) return { periods: ['6'], excused: rand() < 0.3 };
    if (kind === 'singleClass' && rand() < 0.2) return { periods: [skipPeriod], excused: false };
    if (lateProne && rand() < 0.04) return { tardy: true };
    return null;
  };
}

/** Hand-built plan: absent on exactly these dates, partial on others. */
function scriptedPlan({ absent = [], excused = [], partial = {} }) {
  return (i, { iso }) => {
    if (absent.includes(iso)) return { full: true, excused: excused.includes(iso) };
    if (partial[iso]) return { periods: partial[iso], excused: false };
    return null;
  };
}

// ---------- featured students: the demo story ----------
const FEATURED = [
  {
    id: '240117', grade: '9', group: 'English',
    family: { firstName: 'Jayden', lastName: 'Brooks', guardianName: 'Tasha Brooks', homeLanguage: 'English' },
    plan: scriptedPlan({ absent: ['2026-10-19', '2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16'] }),
  },
  {
    id: '240233', grade: '11', group: 'Arabic',
    family: { firstName: 'Amir', lastName: 'Haddad', guardianName: 'Rana Haddad', homeLanguage: 'Arabic' },
    plan: scriptedPlan({ absent: ['2026-09-17', '2026-11-04', '2026-11-05', '2026-11-13', '2026-11-18'] }),
  },
  {
    id: '240308', grade: '9', group: 'Vietnamese',
    family: { firstName: 'Linh', lastName: 'Tran', guardianName: 'Hoa Tran', homeLanguage: 'Vietnamese' },
    plan: scriptedPlan({ absent: ['2026-10-07', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'] }),
  },
  {
    id: '240152', grade: '10', group: 'Spanish',
    family: { firstName: 'Sofía', lastName: 'Ramírez', guardianName: 'Guadalupe Ramírez', homeLanguage: 'Spanish' },
    plan: scriptedPlan({
      absent: ['2026-09-24', '2026-10-21', '2026-11-12'],
      partial: Object.fromEntries(['2026-09-09', '2026-09-16', '2026-09-30', '2026-10-06', '2026-10-14', '2026-10-28', '2026-11-03', '2026-11-10', '2026-11-19'].map((d) => [d, ['1']])),
    }),
  },
  {
    id: '240281', grade: '10', group: 'Bengali',
    family: { firstName: 'Nusrat', lastName: 'Rahman', guardianName: 'Ruksana Rahman', homeLanguage: 'Bengali' },
    plan: scriptedPlan({ absent: ['2026-10-05', '2026-10-16', '2026-11-06', '2026-11-16'] }),
  },
  {
    id: '240199', grade: '12', group: 'Spanish',
    family: { firstName: 'Mateo', lastName: 'Hernández', guardianName: 'José Hernández', homeLanguage: 'Spanish' },
    plan: scriptedPlan({
      absent: ['2026-10-02', '2026-11-13'],
      partial: Object.fromEntries(['2026-09-22', '2026-10-01', '2026-10-08', '2026-10-15', '2026-10-29', '2026-11-05', '2026-11-12'].map((d) => [d, ['4']])),
    }),
  },
  {
    id: '240264', grade: '11', group: 'Chinese (Mandarin)',
    family: { firstName: 'Wei', lastName: 'Chen', guardianName: 'Li Na Chen', homeLanguage: 'Chinese (Mandarin)' },
    plan: scriptedPlan({ absent: ['2026-09-03', '2026-09-15', '2026-09-29', '2026-10-09', '2026-10-22', '2026-10-30', '2026-11-10', '2026-11-19'], excused: ['2026-09-15', '2026-10-09'] }),
  },
];

// ---------- build the school ----------
const KINDS = [
  ['good', 0.52], ['mild', 0.15], ['chronic', 0.095], ['severe', 0.03], ['rising', 0.06],
  ['monday', 0.035], ['longWeekend', 0.025], ['firstPeriod', 0.045], ['lastPeriod', 0.02], ['singleClass', 0.02],
];
function pickKind() {
  let r = rand();
  for (const [k, w] of KINDS) if ((r -= w) <= 0) return k;
  return 'good';
}

const STUDENT_COUNT = 320;
const students = [];
const featuredIds = new Set(FEATURED.map((f) => f.id));
let nextId = 240001;
for (let n = 0; n < STUDENT_COUNT - FEATURED.length; n += 1) {
  while (featuredIds.has(String(nextId))) nextId += 1;
  const group = pickGroup();
  students.push({
    id: String(nextId++),
    grade: String(9 + (n % 4)),
    family: makeFamily(group),
    plan: randomPlan(pickKind()),
  });
}
for (const f of FEATURED) students.push({ id: f.id, grade: f.grade, family: makeFamily(f.group, f.family), plan: f.plan });
students.sort((a, b) => a.id.localeCompare(b.id));

// ---------- write CSVs ----------
const csvCell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const csvRow = (cells) => cells.map(csvCell).join(',');

const rosterLines = [csvRow(['Student Number', 'Last Name', 'First Name', 'Grade Level', 'Parent/Guardian Name', 'Home Language', 'Mailing Address', 'City', 'State', 'Zip', 'Guardian Phone'])];
for (const s of students) {
  const f = s.family;
  rosterLines.push(csvRow([s.id, f.lastName, f.firstName, s.grade, f.guardianName, f.homeLanguage, f.street, 'Maple Ridge', 'OR', '97399', f.phone]));
}

const attLines = [csvRow(['Student Number', 'Att_Date', 'Period', 'Attendance_Code'])];
for (const s of students) {
  CALENDAR.forEach((day, i) => {
    const event = s.plan(i, day);
    for (const period of PERIODS) {
      let code = 'P';
      if (event?.full) code = event.excused ? 'E' : 'A';
      else if (event?.periods?.includes(period)) code = event.excused ? 'E' : 'A';
      else if (event?.tardy && period === '1') code = 'T';
      attLines.push(`${s.id},${usDate(day.iso)},${period},${code}`);
    }
  });
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'roster.csv'), `${rosterLines.join('\n')}\n`);
writeFileSync(join(OUT_DIR, 'attendance.csv'), `${attLines.join('\n')}\n`);
console.log(`Wrote ${students.length} students, ${CALENDAR.length} school days, ${(attLines.length - 1).toLocaleString()} attendance rows to ${OUT_DIR}`);
