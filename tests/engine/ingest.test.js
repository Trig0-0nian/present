import { describe, it, expect } from 'vitest';
import { detectColumns, normalizeHeader } from '../../src/engine/ingest/detectColumns.js';
import { normalizeStatus } from '../../src/engine/ingest/normalizeStatus.js';
import { parseDate, detectDateOrder } from '../../src/engine/ingest/parseDate.js';
import { splitFullName, normalizeAttendance } from '../../src/engine/ingest/normalizeRows.js';

describe('detectColumns', () => {
  it('maps a PowerSchool-style attendance export', () => {
    const r = detectColumns(['Student Number', 'Att_Date', 'Period', 'Attendance_Code']);
    expect(r.kind).toBe('attendance');
    expect(r.mapping).toMatchObject({ studentId: 'Student Number', date: 'Att_Date', period: 'Period', status: 'Attendance_Code' });
    expect(r.missing).toEqual([]);
  });

  it('maps a roster and gives "Parent/Guardian Name" to guardian, not student name', () => {
    const r = detectColumns(['Student Number', 'Last Name', 'First Name', 'Grade Level', 'Parent/Guardian Name', 'Home Language', 'Zip']);
    expect(r.kind).toBe('roster');
    expect(r.mapping.guardianName).toBe('Parent/Guardian Name');
    expect(r.mapping.fullName).toBeUndefined();
    expect(r.mapping.zip).toBe('Zip');
  });

  it('reports what is missing from an unrecognized file', () => {
    const r = detectColumns(['Foo', 'Bar']);
    expect(r.kind).toBe('unknown');
    expect(r.missing).toEqual(['studentId', 'date', 'status']);
  });

  it('normalizes header punctuation', () => {
    expect(normalizeHeader('  Att_Date ')).toBe('att date');
    expect(normalizeHeader('Student #')).toBe('student');
  });
});

describe('normalizeStatus', () => {
  it('counts excused and unexcused absences as absent', () => {
    expect(normalizeStatus('A')).toMatchObject({ kind: 'absent', excused: false, known: true });
    expect(normalizeStatus('excused')).toMatchObject({ kind: 'absent', excused: true });
    expect(normalizeStatus('OSS')).toMatchObject({ kind: 'absent' });
  });
  it('counts tardies and in-school suspension as present-ish', () => {
    expect(normalizeStatus('T').kind).toBe('tardy');
    expect(normalizeStatus('ISS').kind).toBe('present');
  });
  it('flags unknown codes', () => {
    expect(normalizeStatus('ZZ')).toMatchObject({ kind: 'present', known: false });
  });
});

describe('parseDate', () => {
  it('reads ISO and US dates', () => {
    expect(parseDate('2026-09-14')).toBe('2026-09-14');
    expect(parseDate('09/14/2026')).toBe('2026-09-14');
    expect(parseDate('9/4/26')).toBe('2026-09-04');
    expect(parseDate('2026-09-14 00:00:00')).toBe('2026-09-14');
  });
  it('switches to day-first when the data proves it', () => {
    expect(detectDateOrder(['03/04/2026', '25/09/2026'])).toBe('DMY');
    expect(parseDate('25/09/2026', 'DMY')).toBe('2026-09-25');
  });
  it('rejects impossible dates', () => {
    expect(parseDate('02/30/2026')).toBeNull();
    expect(parseDate('not a date')).toBeNull();
  });
});

describe('normalizeAttendance', () => {
  it('skips bad rows and explains why', () => {
    const rows = [
      { id: '1', d: '2026-09-14', c: 'P' },
      { id: '', d: '2026-09-14', c: 'A' },
      { id: '2', d: 'garbage', c: 'A' },
      { id: '3', d: '2026-09-14', c: 'Q' },
    ];
    const r = normalizeAttendance(rows, { studentId: 'id', date: 'd', status: 'c' });
    expect(r.records).toHaveLength(2);
    expect(r.warnings.join(' ')).toMatch(/no student ID/);
    expect(r.warnings.join(' ')).toMatch(/couldn't read/);
    expect(r.warnings.join(' ')).toMatch(/"Q"/);
  });

  it('splits full names either way round', () => {
    expect(splitFullName('Rivera, Ana')).toEqual({ firstName: 'Ana', lastName: 'Rivera' });
    expect(splitFullName('Ana Maria Rivera')).toEqual({ firstName: 'Ana', lastName: 'Maria Rivera' });
  });
});

describe('parseCsv', async () => {
  const { parseCsv } = await import('../../src/engine/ingest/parseCsv.js');
  it('trims headers and strips a byte-order mark', async () => {
    const r = await parseCsv('﻿ Student ID , Date ,Code\n1,2026-09-14,A\n');
    expect(r.headers).toEqual(['Student ID', 'Date', 'Code']);
    expect(r.rows[0]).toEqual({ 'Student ID': '1', Date: '2026-09-14', Code: 'A' });
  });
});
