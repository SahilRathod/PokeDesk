'use client';
import { useEffect, useRef, useState } from 'react';
import { encode, maxFileBytes, updateFile, type Progress } from '@/domain/progress';

export type Connection = { file: FileSystemFileHandle; text: string };
export function useFileSync(data: Progress) {
  const [link, connect] = useState<Connection | null>(null);
  const [issue, setIssue] = useState('');
  const [saving, setSaving] = useState(false);
  const latest = useRef(data);
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    latest.current = data;
    wake.current();
  }, [data]);
  useEffect(() => {
    setIssue('');
    setSaving(false);
    if (!link) return;
    let active = true,
      busy = false,
      paused = false;
    let expected = link.text;
    async function sync() {
      if (!link || !active || busy || paused) return;
      busy = true;
      try {
        const current = await link.file.getFile();
        if (current.size > maxFileBytes || (await current.text()) !== expected)
          throw Error('File changed');
        while (active && expected !== encode(latest.current)) {
          setSaving(true);
          const next = encode(latest.current);
          await updateFile(link.file, expected, next);
          expected = next;
        }
      } catch {
        paused = true;
        if (active)
          setIssue(
            'Sync paused. The file changed or access was lost. Reconnect to review it. Your changes stay on this device.',
          );
      } finally {
        busy = false;
        if (active) setSaving(false);
      }
    }
    wake.current = sync;
    sync();
    window.addEventListener('focus', sync);
    const timer = window.setInterval(() => {
      if (!document.hidden) sync();
    }, 30000);
    return () => {
      active = false;
      wake.current = () => {};
      window.removeEventListener('focus', sync);
      clearInterval(timer);
    };
  }, [link]);
  return { name: link?.file.name, connect, issue, saving };
}
