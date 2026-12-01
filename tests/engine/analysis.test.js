import { describe, it, expect } from 'vitest';
import { buildDailyStatus, toDayList } from '../../src/engine/dailyStatus.js';
import { computeMetrics } from '../../src/engine/metrics.js';
import { tierFor } from '../../src/engine/tiers.js';
import { projectAttendance } from '../../src/engine/projection.js';
import { addSchoolDays, weekStart } from '../../src/engine/calendar.js';
import { analyzeSchool } from '../../src/engine/index.js';
import { schoolDays, dayList, rows } from '../helpers.js';

describe('buildDailyStatus', () => {
  const rec = (period, kind, excused = false) => ({ studentId: 's1', date: '2026-09-14', period, kind, excused });

  it('counts a student absent when they miss more than half the periods', () => {
    const r = buildDailyStatus(['1', '2', '3', '4', '5', '6'].map((p, i) => rec(p, i < 4 ? 'absent' : 'present')), { hasPeriods: true });
    expect(r.get('s1').get('2026-09-14').status).toBe('absent');
  });

  it('marks a partial day and remembers which period was missed', () => {
    const r = buildDailyStatus(['1', '2', '3', '4', '5', '6'].map((p) => rec(p, p === '1' ? 'absent' : 'present')), { hasPeriods: true });
    const day = r.get('s1').get('2026-09-14');
    expect(day.status).toBe('partial');
    expect(day.missedPeriods).toEqual(['1']);
  });

  it('treats a missing date as present when the export lists absences only', () => {
    const list = toDayList(new Map(), ['2026-09-14', '2026-09-15'], false);
    expect(list.map((d) => d.status)).toEqual(['present', 'present']);
    expect(toDayList(new Map(), ['2026-09-14'], true)).toEqual([]);
  });
});

describe('metrics and tiers', () => {
  it('computes rate, recent window, and tier', () => {
    const days = dayList(schoolDays(40), (d, i) => (i % 10 === 0 ? 'absent' : 'present')); // 4 of 40
    const m = computeMetrics(days);
    expect(m.absences).toBe(4);
    expect(m.rate).toBeCloseTo(0.1);
    expect(tierFor(m.rate, m.daysEnrolled)).toBe('chronic');
    expect(tierFor(0.06, 40)).toBe('risk');
    expect(tierFor(0.25, 40)).toBe('severe');
    expect(tierFor(0.5, 5)).toBe('ok'); // too early to judge
  });
});

describe('projectAttendance', () => {
  it('flags a student who is not chronic yet but will be, and says when', () => {
    // 5 absences in 57 days (8.8%), but 3 of them in the last 15 days.
    const dates = schoolDays(57);
    const absentIdx = new Set([30, 40, 45, 50, 55]);
    const days = dayList(dates, (d, i) => (absentIdx.has(i) ? 'absent' : 'present'));
    const m = computeMetrics(days);
    const tier = tierFor(m.rate, m.daysEnrolled);
    expect(tier).toBe('risk');
    const p = projectAttendance(m, tier, { elapsedSchoolDays: 57, schoolYearDays: 180, lastDate: dates[56] });
    expect(p.headingToChronic).toBe(true);
    // forward rate = 0.5 * 3/15 + 0.5 * 5/57 = 0.1439; d = (5.7 - 5) / 0.0439 = 15.9 -> 16
    expect(p.forwardRate).toBeCloseTo(0.1439, 3);
    expect(p.schoolDaysUntilChronic).toBe(16);
    expect(p.crossesChronicOn).toBe(addSchoolDays(dates[56], 16));
    expect(p.chronicThresholdDays).toBe(18);
  });

  it('does not flag a steady student', () => {
    const days = dayList(schoolDays(57), (d, i) => (i === 20 ? 'absent' : 'present'));
    const m = computeMetrics(days);
    const p = projectAttendance(m, 'ok', { elapsedSchoolDays: 57, schoolYearDays: 180, lastDate: '2026-12-01' });
    expect(p.headingToChronic).toBe(false);
    expect(p.crossesChronicOn).toBeNull();
  });
});

describe('calendar helpers', () => {
  it('skips weekends when adding school days', () => {
    expect(addSchoolDays('2026-11-20', 1)).toBe('2026-11-23'); // Fri -> Mon
    expect(weekStart('2026-11-19')).toBe('2026-11-16');
  });
});

describe('analyzeSchool (integration)', () => {
  const dates = schoolDays(40);

  it('runs end to end on a tiny school and ranks the right student first', () => {
    const attendanceRows = rows(['A1', 'B2', 'C3'], dates, (id, date, i) => {
      if (id === 'B2' && i >= 36) return 'A'; // out right now, 4 days running
      if (id === 'C3' && i % 5 === 0) return 'E'; // every Monday, excused
      return 'P';
    });
    const result = analyzeSchool({ attendanceRows, attendanceMapping: { studentId: 'ID', date: 'Date', status: 'Code' } });
    expect(result.school.studentCount).toBe(3);
    expect(result.school.elapsedSchoolDays).toBe(40);
    expect(result.groups.callToday.map((s) => s.id)).toEqual(['B2']);
    const c3 = result.students.find((s) => s.id === 'C3');
    expect(c3.tier).toBe('severe'); // 8 of 40 = 20%
    expect(c3.findings[0].type).toBe('weekday');
    expect(c3.findings[0].title).toMatch(/Mondays/);
    expect(result.school.weekdayRates[0].rate).toBeGreaterThan(result.school.weekdayRates[2].rate);
  });

  it('handles an absences-only export by counting missing days as present', () => {
    const attendanceRows = [
      ...dates.slice(0, 3).map((d) => ({ ID: 'X', Date: d, Code: 'A' })),
      ...dates.slice(3).map((d) => ({ ID: 'Y', Date: d, Code: 'A' })).filter((_, i) => i % 9 === 0),
    ];
    const result = analyzeSchool({ attendanceRows, attendanceMapping: { studentId: 'ID', date: 'Date', status: 'Code' } });
    const x = result.students.find((s) => s.id === 'X');
    expect(x.metrics.daysEnrolled).toBe(result.school.elapsedSchoolDays);
    expect(x.metrics.absences).toBe(3);
  });

  it('throws a helpful error when nothing is usable', () => {
    expect(() => analyzeSchool({ attendanceRows: [{ ID: '', Date: '', Code: '' }], attendanceMapping: { studentId: 'ID', date: 'Date', status: 'Code' } }))
      .toThrow(/No usable attendance rows/);
  });
});

describe('short exports', () => {
  it('does not project anyone from a few days of data, and says why', () => {
    const dates = schoolDays(3);
    const attendanceRows = rows(['A'], dates, (id, d, i) => (i === 0 ? 'A' : 'P'));
    const result = analyzeSchool({ attendanceRows, attendanceMapping: { studentId: 'ID', date: 'Date', status: 'Code' } });
    expect(result.groups.heading).toHaveLength(0);
    expect(result.warnings.join(' ')).toMatch(/only 3 school days/);
  });
});
