/**
 * @module state/useSchoolData
 * The app's data pipeline as a React hook:
 *   files (or the sample) -> parseCsv -> detectColumns -> analyzeSchool
 * It also owns the screen phase: start, loading, mapping (when we could not
 * recognize the columns), and ready.
 */
import { useCallback, useState } from 'react';
import { parseCsv, detectColumns, analyzeSchool } from '../engine/index.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function useSchoolData(settings) {
  const [phase, setPhase] = useState('start');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState(null);
  const [sources, setSources] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const analyze = useCallback((src, s) => {
    const t0 = performance.now();
    const result = analyzeSchool({
      attendanceRows: src.attendance.rows,
      attendanceMapping: src.attendance.mapping,
      rosterRows: src.roster?.rows ?? [],
      rosterMapping: src.roster?.mapping ?? null,
      settings: s,
    });
    result.meta = {
      ms: Math.round(performance.now() - t0),
      attendanceFile: src.attendance.fileName,
      rosterFile: src.roster?.fileName ?? null,
    };
    return result;
  }, []);

  const run = useCallback(async (src) => {
    setPhase('loading');
    setProgress(`Checking ${src.attendance.rows.length.toLocaleString()} attendance records for patterns`);
    await wait(60); // let the message paint before the CPU work
    try {
      const started = performance.now();
      const result = analyze(src, settings);
      // Keep the loading step on screen long enough to read.
      const spent = performance.now() - started;
      if (spent < 650) await wait(650 - spent);
      setAnalysis(result);
      setPhase('ready');
    } catch (e) {
      setError(e.message);
      setPhase('start');
    }
  }, [analyze, settings]);

  /** Sorts parsed files into attendance and roster, then analyzes. */
  const ingest = useCallback(async (parsed) => {
    let attendance = null;
    let roster = null;
    const unknown = [];
    for (const p of parsed) {
      const d = detectColumns(p.headers);
      const entry = { ...p, mapping: d.mapping, missing: d.missing, kind: d.kind };
      if (d.kind === 'attendance' && !attendance) attendance = entry;
      else if (d.kind === 'roster' && !roster) roster = entry;
      else unknown.push(entry);
    }
    if (!attendance && unknown.length) {
      setSources({ attendance: unknown[0], roster });
      setPhase('mapping');
      return;
    }
    if (!attendance) {
      setError('That looks like a roster without attendance. Add the attendance export too (it has a date and an attendance code on each row).');
      setPhase('start');
      return;
    }
    const src = { attendance, roster };
    setSources(src);
    await run(src);
  }, [run]);

  const loadFiles = useCallback(async (fileList) => {
    setError(null);
    const files = [...fileList].filter((f) => /\.(csv|txt)$/i.test(f.name));
    if (!files.length) {
      setError('Choose a CSV file. Most student information systems can export attendance as CSV from the reports menu.');
      return;
    }
    setPhase('loading');
    setProgress(`Reading ${files.map((f) => f.name).join(' and ')}`);
    try {
      const parsed = await Promise.all(files.map(async (f) => ({ fileName: f.name, ...(await parseCsv(f)) })));
      await ingest(parsed);
    } catch (e) {
      setError(`We couldn't read that file: ${e.message ?? e}`);
      setPhase('start');
    }
  }, [ingest]);

  const loadSample = useCallback(async () => {
    setError(null);
    setPhase('loading');
    setProgress('Opening the sample school');
    try {
      const texts = await Promise.all(['attendance', 'roster'].map(async (name) => {
        const res = await fetch(`./sample/${name}.csv`);
        if (!res.ok) throw new Error('the sample files are missing from this build');
        return res.text();
      }));
      setProgress('Reading the sample attendance export');
      await wait(30);
      const parsed = [
        { fileName: 'attendance.csv', ...(await parseCsv(texts[0])) },
        { fileName: 'roster.csv', ...(await parseCsv(texts[1])) },
      ];
      await ingest(parsed);
    } catch (e) {
      setError(`We couldn't open the sample: ${e.message ?? e}`);
      setPhase('start');
    }
  }, [ingest]);

  const applyMapping = useCallback((mapping) => {
    const src = { ...sources, attendance: { ...sources.attendance, mapping } };
    setSources(src);
    run(src);
  }, [sources, run]);

  /** Re-runs analysis instantly after a settings change (e.g. year length). */
  const recompute = useCallback((s) => {
    if (sources) setAnalysis(analyze(sources, s));
  }, [sources, analyze]);

  const reset = useCallback(() => {
    setPhase('start');
    setAnalysis(null);
    setSources(null);
    setError(null);
  }, []);

  return { phase, progress, error, analysis, sources, loadFiles, loadSample, applyMapping, recompute, reset, setError };
}
