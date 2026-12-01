/**
 * Renders every selected letter into #print-root, which is hidden on screen
 * and is the only thing visible when printing (see index.css). The browser's
 * print dialog then produces paper or a PDF with correct shaping for every
 * script.
 */
import { createPortal } from 'react-dom';
import LetterView from './LetterView.jsx';

export default function PrintLetters({ letters, settings }) {
  const target = typeof document !== 'undefined' ? document.getElementById('print-root') : null;
  if (!target || letters.length === 0) return null;
  return createPortal(
    letters.map((letter) => <LetterView key={letter.studentId} letter={letter} settings={settings} onScreen={false} />),
    target,
  );
}
