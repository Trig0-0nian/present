/**
 * @module engine/ingest/parseCsv
 * Thin wrapper around PapaParse. In the browser it parses a File inside a
 * Web Worker so a 100,000-row export does not freeze the page. In Node
 * (tests, seed script) it parses a string synchronously.
 */
import Papa from 'papaparse';

/**
 * @param {File|string} input
 * @returns {Promise<{ headers: string[], rows: Record<string,string>[] }>}
 */
export function parseCsv(input) {
  return new Promise((resolve, reject) => {
    const isFile = typeof File !== 'undefined' && input instanceof File;
    Papa.parse(input, {
      header: true,
      skipEmptyLines: 'greedy',
      worker: isFile, // off-main-thread parsing for real uploads
      // Note: no transformHeader here. Functions can't be sent to a Web
      // Worker, so header cleanup happens after parsing instead.
      complete: (result) => {
        const raw = result.meta.fields ?? [];
        const headers = raw.map((h) => h.replace(/^\uFEFF/, '').trim());
        const changed = headers.some((h, i) => h !== raw[i]);
        const rows = changed
          ? result.data.map((row) => Object.fromEntries(raw.map((h, i) => [headers[i], row[h]])))
          : result.data;
        resolve({ headers, rows });
      },
      error: (err) => reject(err),
    });
  });
}
