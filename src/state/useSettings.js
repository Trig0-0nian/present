/**
 * @module state/useSettings
 * School settings (name, who signs letters, year length). These are the only
 * things saved between visits, in this browser's localStorage. No student
 * data is ever saved.
 */
import { useCallback, useState } from 'react';
import { DEFAULT_SETTINGS } from '../engine/config.js';

const KEY = 'present.settings.v1';

function load() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(load);
  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
      return next;
    });
  }, []);
  return [settings, update];
}
