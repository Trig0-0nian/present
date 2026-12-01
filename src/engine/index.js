/**
 * @module engine
 * Public entry point of the analysis engine. The UI calls analyzeSchool()
 * once per upload. Everything here is pure JavaScript with no React and no
 * network access, which is why it runs in the browser, in Node tests, and
 * could run in a server or worker unchanged.
 *
 * Pipeline:
 *   CSV rows -> normalizeAttendance / normalizeRoster  (ingest/)
 *            -> buildDailyStatus                         (dailyStatus.js)
 *            -> per student: computeMetrics -> tierFor -> projectAttendance
 *               -> detectPatterns -> priorityScore
 *            -> school-wide summaries
 */
import { DEFAULT_SETTINGS, MIN_DAYS_FOR_TIER } from './config.js';
import { normalizeAttendance, normalizeRoster } from './ingest/normalizeRows.js';
import { buildCalendar, weekdayOf } from './calendar.js';
import { buildDailyStatus, toDayList } from './dailyStatus.js';
import { computeMetrics } from './metrics.js';
import { tierFor, isChronicTier, TIER_ORDER } from './tiers.js';
import { projectAttendance } from './projection.js';
import { detectPatterns } from './patterns/index.js';
import { priorityScore, thisWeekGroups } from './priority.js';

export { detectColumns } from './ingest/detectColumns.js';
export { parseCsv } from './ingest/parseCsv.js';

function median(values) {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Period labels in natural order: "1" < "2" < "10", then text labels. */
function sortPeriods(labels) {
  return [...labels].sort((a, b) => {
    const [na, nb] = [parseFloat(String(a).replace(/\D+/g, '')), parseFloat(String(b).replace(/\D+/g, ''))];
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
    return String(a).localeCompare(String(b));
  });
}

/**
 * @param {Object} input
 * @param {Record<string,string>[]} input.attendanceRows
 * @param {Record<string,string>} input.attendanceMapping
 * @param {Record<string,string>[]} [input.rosterRows]
 * @param {Record<string,string>} [input.rosterMapping]
 * @param {Partial<typeof DEFAULT_SETTINGS>} [input.settings]
 */
export function analyzeSchool({ attendanceRows, attendanceMapping, rosterRows = [], rosterMapping = null, settings = {} }) {
  const config = { ...DEFAULT_SETTINGS, ...settings };
  const ingest = normalizeAttendance(attendanceRows, attendanceMapping);
  const roster = rosterMapping ? normalizeRoster(rosterRows, rosterMapping) : new Map();

  if (ingest.records.length === 0) {
    throw new Error('No usable attendance rows were found. Check that the file has student IDs, dates, and attendance codes.');
  }

  const calendar = buildCalendar(ingest.records);
  if (calendar.length < MIN_DAYS_FOR_TIER) {
    ingest.warnings.push(`This file covers only ${calendar.length} school days. Tiers and projections start after ${MIN_DAYS_FOR_TIER} days, so most students will show as on track for now.`);
  }
  const lastDate = calendar[calendar.length - 1];
  const periods = ingest.hasPeriods
    ? sortPeriods(new Set(ingest.records.map((r) => r.period).filter(Boolean)))
    : [];
  const daily = buildDailyStatus(ingest.records, { hasPeriods: ingest.hasPeriods });
  const ctx = { periods, lastDate, elapsedSchoolDays: calendar.length, schoolYearDays: config.schoolYearDays };

  // Everyone in the roster or the attendance file.
  const ids = new Set([...daily.keys(), ...roster.keys()]);
  const students = [];
  for (const id of ids) {
    const info = roster.get(id) ?? {};
    const inline = ingest.inlineStudents.get(id) ?? {};
    const days = toDayList(daily.get(id), calendar, ingest.hasPresentRows);
    if (days.length === 0) continue;

    const metrics = computeMetrics(days);
    const tier = tierFor(metrics.rate, metrics.daysEnrolled);
    const projection = projectAttendance(metrics, tier, ctx);
    const findings = detectPatterns(days, ctx);
    const firstName = info.firstName || inline.firstName || '';
    const lastName = info.lastName || inline.lastName || '';

    const student = {
      id,
      firstName: firstName || `Student ${id}`,
      lastName,
      name: [firstName, lastName].filter(Boolean).join(' ') || `Student ${id}`,
      grade: info.grade || inline.grade || '',
      guardianName: info.guardianName || '',
      homeLanguage: info.homeLanguage || '',
      address: { street: info.street || '', city: info.city || '', state: info.state || '', zip: info.zip || '' },
      phone: info.phone || '',
      days,
      metrics,
      tier,
      projection,
      findings,
    };
    student.priority = priorityScore(student);
    students.push(student);
  }

  // Typical absences per grade, used in letters ("most students in grade 9 missed 2 days").
  const byGrade = new Map();
  for (const s of students) {
    const g = s.grade || 'Unknown';
    if (!byGrade.has(g)) byGrade.set(g, []);
    byGrade.get(g).push(s);
  }
  const gradeStats = [...byGrade.entries()]
    .map(([grade, list]) => {
      const tiered = list.filter((s) => s.metrics.daysEnrolled >= MIN_DAYS_FOR_TIER);
      const chronic = tiered.filter((s) => isChronicTier(s.tier)).length;
      return {
        grade,
        students: list.length,
        chronic,
        chronicRate: tiered.length ? chronic / tiered.length : 0,
        typicalAbsences: Math.round(median(list.map((s) => s.metrics.absences))),
      };
    })
    .sort((a, b) => String(a.grade).localeCompare(String(b.grade), undefined, { numeric: true }));
  const typicalByGrade = new Map(gradeStats.map((g) => [g.grade, g.typicalAbsences]));
  for (const s of students) s.typicalAbsences = typicalByGrade.get(s.grade || 'Unknown') ?? 0;

  // School-wide absence rate by weekday (Mon..Fri).
  const weekday = [1, 2, 3, 4, 5].map((wd) => ({ weekday: wd, enrolled: 0, absent: 0 }));
  for (const s of students) {
    for (const d of s.days) {
      const slot = weekday[weekdayOf(d.date) - 1];
      if (!slot) continue;
      slot.enrolled += 1;
      if (d.status === 'absent') slot.absent += 1;
    }
  }
  const weekdayRates = weekday.map((w) => ({ ...w, rate: w.enrolled ? w.absent / w.enrolled : 0 }));

  const tierCounts = Object.fromEntries(TIER_ORDER.map((t) => [t, 0]));
  for (const s of students) tierCounts[s.tier] += 1;
  const chronicCount = tierCounts.chronic + tierCounts.severe;

  students.sort((a, b) => b.priority - a.priority);

  return {
    school: {
      name: config.schoolName,
      calendar,
      firstDate: calendar[0],
      lastDate,
      elapsedSchoolDays: calendar.length,
      schoolYearDays: config.schoolYearDays,
      periods,
      hasPeriods: ingest.hasPeriods,
      studentCount: students.length,
      recordCount: ingest.records.length,
      tierCounts,
      chronicCount,
      chronicRate: students.length ? chronicCount / students.length : 0,
      gradeStats,
      weekdayRates,
    },
    students,
    groups: thisWeekGroups(students),
    warnings: ingest.warnings,
  };
}
