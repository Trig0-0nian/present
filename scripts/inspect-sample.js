/**
 * Runs the real engine on the sample CSVs and prints a summary. Used to
 * check that the generated school looks realistic (about 1 in 5 students
 * chronically absent, matching current national data) and that the featured
 * students tell the intended demo story. Run with: node scripts/inspect-sample.js
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseCsv, detectColumns, analyzeSchool } from '../src/engine/index.js';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sample');
const att = await parseCsv(readFileSync(join(dir, 'attendance.csv'), 'utf8'));
const ros = await parseCsv(readFileSync(join(dir, 'roster.csv'), 'utf8'));
const a = detectColumns(att.headers);
const r = detectColumns(ros.headers);

const t0 = performance.now();
const result = analyzeSchool({ attendanceRows: att.rows, attendanceMapping: a.mapping, rosterRows: ros.rows, rosterMapping: r.mapping });
const ms = Math.round(performance.now() - t0);

const { school, groups } = result;
console.log({ attendanceKind: a.kind, rosterKind: r.kind, analyzeMs: ms });
console.log({ students: school.studentCount, days: school.elapsedSchoolDays, tiers: school.tierCounts, chronicRate: school.chronicRate.toFixed(3) });
console.log('Weekday rates', school.weekdayRates.map((w) => w.rate.toFixed(3)).join(' '));
console.log('Grades', school.gradeStats.map((g) => `${g.grade}: ${(g.chronicRate * 100).toFixed(0)}% chronic, typical ${g.typicalAbsences}`).join(' | '));
console.log(`\nCall today (${groups.callToday.length}):`, groups.callToday.map((s) => s.name).join(', '));
console.log(`\nHeading to chronic (${groups.heading.length}):`);
for (const s of groups.heading.slice(0, 25)) {
  console.log(`  ${s.name.padEnd(22)} gr${s.grade} abs ${s.metrics.absences} rate ${(s.metrics.rate * 100).toFixed(1)}% fwd ${(s.projection.forwardRate * 100).toFixed(1)}% days ${s.projection.schoolDaysUntilChronic} on ${s.projection.crossesChronicOn} proj ${s.projection.projectedAbsences} | ${s.findings.map((f) => f.title).join('; ')}`);
}
const counts = {};
for (const s of result.students) for (const f of s.findings) counts[f.type] = (counts[f.type] ?? 0) + 1;
console.log('\nFinding counts', counts);
for (const name of ['Jayden Brooks', 'Amir Haddad', 'Linh Tran', 'Sofía Ramírez', 'Nusrat Rahman', 'Mateo Hernández', 'Wei Chen']) {
  const s = result.students.find((x) => x.name === name);
  console.log(`\n${name}: tier ${s.tier}, abs ${s.metrics.absences}/${s.metrics.daysEnrolled}, heading ${s.projection.headingToChronic}, crosses ${s.projection.crossesChronicOn}, typical ${s.typicalAbsences}`);
  for (const f of s.findings) console.log(`   - ${f.title} :: ${f.detail}`);
}
console.log('\nWarnings', result.warnings);
