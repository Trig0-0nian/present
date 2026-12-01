/**
 * App shell. Holds the top-level state and switches between screens.
 * All analysis lives in src/engine; all letter logic in src/outreach.
 * This file only wires them to the UI.
 */
import { useCallback, useMemo, useState } from 'react';
import { useSettings } from './state/useSettings.js';
import { useSchoolData } from './state/useSchoolData.js';
import StartPage from './pages/StartPage.jsx';
import LoadingScreen from './pages/LoadingScreen.jsx';
import ColumnMapper from './pages/ColumnMapper.jsx';
import ThisWeekPage from './pages/ThisWeekPage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import LettersPage from './pages/LettersPage.jsx';
import AppHeader from './components/AppHeader.jsx';
import StudentDrawer from './components/StudentDrawer.jsx';
import { loadLog, recordSent, lastContact } from './outreach/outreachLog.js';
import { defaultRecipients } from './outreach/letters.js';

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function App() {
  const [settings, updateSettings] = useSettings();
  const data = useSchoolData(settings);
  const [view, setView] = useState('week');
  const [openId, setOpenId] = useState(null);
  const [letterFocus, setLetterFocus] = useState(null);
  const [log, setLog] = useState(loadLog);
  const today = todayIso();
  const closeDrawer = useCallback(() => setOpenId(null), []);

  const onSettings = useCallback((patch) => {
    updateSettings(patch);
    if ('schoolYearDays' in patch) data.recompute({ ...settings, ...patch });
  }, [updateSettings, data, settings]);

  const studentsById = useMemo(() => new Map((data.analysis?.students ?? []).map((s) => [s.id, s])), [data.analysis]);
  const letterCount = useMemo(
    () => (data.analysis ? defaultRecipients(data.analysis.students, log, today).length : 0),
    [data.analysis, log, today],
  );

  const go = (v) => { setView(v); setOpenId(null); window.scrollTo({ top: 0 }); };

  if (data.phase === 'loading') return <LoadingScreen message={data.progress} />;
  if (data.phase === 'mapping') {
    return <ColumnMapper source={data.sources.attendance} onApply={data.applyMapping} onCancel={data.reset} />;
  }
  if (data.phase !== 'ready' || !data.analysis) {
    return <StartPage onFiles={data.loadFiles} onSample={data.loadSample} error={data.error} />;
  }

  const { analysis } = data;
  const openStudent = openId ? studentsById.get(openId) : null;

  return (
    <div className="min-h-screen">
      <AppHeader
        school={analysis.school}
        settings={settings}
        view={view}
        onView={go}
        onNewUpload={() => { data.reset(); setView('week'); }}
        letterCount={letterCount}
      />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-8">
        {analysis.warnings.length > 0 && view === 'week' && (
          <details className="mb-8 rounded-md border border-rule bg-sheet px-4 py-3 text-sm text-ink-soft">
            <summary className="cursor-pointer font-semibold text-ink">{analysis.warnings.length} note{analysis.warnings.length > 1 ? 's' : ''} about your file</summary>
            <ul className="mt-2 list-disc pl-5">{analysis.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          </details>
        )}
        {view === 'week' && (
          <ThisWeekPage analysis={analysis} onOpen={setOpenId} onGoLetters={() => go('letters')} onGoStudents={() => go('students')} letterCount={letterCount} />
        )}
        {view === 'students' && <StudentsPage analysis={analysis} log={log} onOpen={setOpenId} />}
        {view === 'letters' && (
          <LettersPage
            analysis={analysis}
            settings={settings}
            onSettings={onSettings}
            log={log}
            onMarkSent={(entries) => setLog((l) => recordSent(l, entries, today))}
            focusId={letterFocus}
            today={today}
          />
        )}
        <footer className="mt-20 border-t border-rule pt-5 text-xs text-ink-faint">
          Analyzed {analysis.school.recordCount.toLocaleString()} records for {analysis.school.studentCount} students in {analysis.meta.ms} ms, entirely in this browser.
          {analysis.meta.attendanceFile && ` Files: ${[analysis.meta.attendanceFile, analysis.meta.rosterFile].filter(Boolean).join(', ')}.`}
        </footer>
      </main>
      {openStudent && (
        <StudentDrawer
          student={openStudent}
          school={analysis.school}
          lastContact={lastContact(log, openStudent.id)}
          onClose={closeDrawer}
          onPreviewLetter={(id) => { setLetterFocus(id); go('letters'); }}
        />
      )}
    </div>
  );
}
