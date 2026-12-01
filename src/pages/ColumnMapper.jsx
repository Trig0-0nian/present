/**
 * Shown only when automatic column detection could not find the student ID,
 * date, and attendance code. Staff pick each column from a dropdown with a
 * preview of the first rows, then continue.
 */
import { useState } from 'react';
import { FIELD_LABELS } from '../engine/ingest/columnAliases.js';
import { BrandMark } from '../components/AppHeader.jsx';

const FIELDS = ['studentId', 'date', 'status', 'period', 'firstName', 'lastName', 'grade'];
const REQUIRED = new Set(['studentId', 'date', 'status']);

export default function ColumnMapper({ source, onApply, onCancel }) {
  const [mapping, setMapping] = useState(source.mapping ?? {});
  const ready = [...REQUIRED].every((f) => mapping[f]);
  const preview = source.rows.slice(0, 5);

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <BrandMark />
      <h1 className="mt-8 text-3xl font-bold tracking-tight text-ink">Match your columns</h1>
      <p className="muted mt-2 max-w-2xl">
        We couldn't tell which columns in <strong className="text-ink">{source.fileName}</strong> hold the student ID, date, and attendance code. Pick them below. You only need to do this once per export format.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f} className="block">
            <span className="text-sm font-semibold text-ink">{FIELD_LABELS[f]}{REQUIRED.has(f) && <span className="text-mark-absent"> *</span>}</span>
            <select
              className="field mt-1"
              value={mapping[f] ?? ''}
              onChange={(e) => setMapping((m) => ({ ...m, [f]: e.target.value || undefined }))}
            >
              <option value="">{REQUIRED.has(f) ? 'Choose a column' : 'Not in this file'}</option>
              {source.headers.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </label>
        ))}
      </div>

      <h2 className="section-title mt-10">First rows of your file</h2>
      <div className="mt-3 overflow-x-auto rounded-md border border-rule bg-sheet">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-rule bg-paper text-ink-soft">
            <tr>{source.headers.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="ledger">
            {preview.map((row, i) => (
              <tr key={i}>{source.headers.map((h) => <td key={h} className="whitespace-nowrap px-3 py-2 text-ink">{row[h]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex gap-3">
        <button type="button" className="btn-primary" disabled={!ready} onClick={() => onApply(mapping)}>Analyze attendance</button>
        <button type="button" className="btn-quiet" onClick={onCancel}>Choose a different file</button>
      </div>
    </div>
  );
}
