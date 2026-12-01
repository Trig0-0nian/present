import { describe, it, expect } from 'vitest';
import { detectDayOfWeek } from '../../src/engine/patterns/dayOfWeek.js';
import { detectPeriodSkip } from '../../src/engine/patterns/periodSkip.js';
import { detectRecentDecline } from '../../src/engine/patterns/recentDecline.js';
import { detectStreaks } from '../../src/engine/patterns/streaks.js';
import { detectPatterns } from '../../src/engine/patterns/index.js';
import { weekdayOf } from '../../src/engine/calendar.js';
import { schoolDays, dayList } from '../helpers.js';

const dates = schoolDays(60); // 12 weeks starting on a Monday
const periods = ['1', '2', '3', '4', '5', '6'];

describe('detectDayOfWeek', () => {
  it('finds a Monday pattern and phrases it with the recent window', () => {
    const mondays = dates.filter((d) => weekdayOf(d) === 1);
    const absentMondays = new Set(mondays.slice(-6).slice(1)); // 5 of the last 6
    const days = dayList(dates, (d) => (absentMondays.has(d) ? 'absent' : 'present'));
    const f = detectDayOfWeek(days);
    expect(f.type).toBe('weekday');
    expect(f.title).toBe('Absent 5 of the last 6 Mondays');
    expect(f.evidenceDates).toHaveLength(5);
  });

  it('finds a long-weekend pattern when no single day dominates', () => {
    const mondays = dates.filter((d) => weekdayOf(d) === 1);
    const fridays = dates.filter((d) => weekdayOf(d) === 5);
    const absent = new Set([mondays[2], mondays[7], fridays[4], fridays[9]]);
    const f = detectDayOfWeek(dayList(dates, (d) => (absent.has(d) ? 'absent' : 'present')));
    expect(f.type).toBe('longWeekend');
  });

  it('stays quiet for scattered absences', () => {
    const f = detectDayOfWeek(dayList(dates, (d, i) => ([3, 17, 29, 41].includes(i) ? 'absent' : 'present')));
    expect(f).toBeNull();
  });
});

describe('detectPeriodSkip', () => {
  const partialOn = (period, idx) => dayList(dates, (d, i) => (idx.includes(i) ? { status: 'partial', missedPeriods: [period] } : 'present'));

  it('labels first-period gaps as mornings', () => {
    const f = detectPeriodSkip(partialOn('1', [2, 8, 15, 22, 30]), { periods });
    expect(f.type).toBe('firstPeriod');
    expect(f.title).toBe('Missed 1st period on 5 days');
  });

  it('labels a middle period as a single class', () => {
    const f = detectPeriodSkip(partialOn('4', [2, 8, 15, 22]), { periods });
    expect(f.type).toBe('singleClass');
  });

  it('needs period data', () => {
    expect(detectPeriodSkip(partialOn('1', [1, 2, 3, 4]), { periods: [] })).toBeNull();
  });
});

describe('detectRecentDecline', () => {
  it('flags a sharp recent drop', () => {
    const f = detectRecentDecline(dayList(dates, (d, i) => ([10, 50, 53, 57].includes(i) ? 'absent' : 'present')));
    expect(f.title).toBe('3 absences in the last 3 weeks');
  });
  it('ignores a steady pattern', () => {
    expect(detectRecentDecline(dayList(dates, (d, i) => (i % 12 === 0 ? 'absent' : 'present')))).toBeNull();
  });
});

describe('detectStreaks', () => {
  const last = dates[dates.length - 1];
  it('flags an ongoing streak as urgent', () => {
    const f = detectStreaks(dayList(dates, (d, i) => (i >= 57 ? 'absent' : 'present')), { lastDate: last });
    expect(f.type).toBe('ongoingStreak');
    expect(f.title).toBe('Absent the last 3 school days');
  });
  it('treats an excused past streak as likely illness', () => {
    const f = detectStreaks(dayList(dates, (d, i) => (i >= 20 && i < 24 ? { status: 'absent', excused: true } : 'present')), { lastDate: last });
    expect(f.type).toBe('streak');
    expect(f.detail).toMatch(/all excused/);
  });
});

describe('detectPatterns', () => {
  it('puts the ongoing streak first', () => {
    const mondays = new Set(dates.filter((d) => weekdayOf(d) === 1).slice(-5));
    const days = dayList(dates, (d, i) => (mondays.has(d) || i >= 57 ? 'absent' : 'present'));
    const types = detectPatterns(days, { periods, lastDate: dates[dates.length - 1] }).map((f) => f.type);
    expect(types[0]).toBe('ongoingStreak');
  });
});
