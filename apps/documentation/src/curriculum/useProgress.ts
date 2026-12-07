import { useEffect, useState } from 'react';
import { readyIds } from './catalog';
import { changeProgress, decodeProgress, STORAGE_KEY, type Milestone, type Progress } from './progress';

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    const read = () => {
      try {
        setProgress(decodeProgress(window.localStorage.getItem(STORAGE_KEY), readyIds));
      } catch {
        setStorageAvailable(false);
      } finally {
        setLoaded(true);
      }
    };
    read();
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) read();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function update(id: string, milestone: Milestone | null) {
    if (!loaded || !readyIds.has(id)) return;
    let previous = progress;
    try {
      previous = decodeProgress(window.localStorage.getItem(STORAGE_KEY), readyIds);
    } catch {
      setStorageAvailable(false);
    }
    const next = changeProgress(previous, id, milestone, readyIds);
    setProgress(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
    window.dispatchEvent(new CustomEvent('academy-progress-change'));
  }

  useEffect(() => {
    const sync = () => {
      try { setProgress(decodeProgress(window.localStorage.getItem(STORAGE_KEY), readyIds)); }
      catch { setStorageAvailable(false); }
    };
    window.addEventListener('academy-progress-change', sync);
    return () => window.removeEventListener('academy-progress-change', sync);
  }, []);

  return { progress, loaded, storageAvailable, update };
}
