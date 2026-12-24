'use client';
import { useEffect, useRef, useState } from 'react';
import { decode, encode, mergeProgress, maxFileBytes, type Progress } from '@/domain/progress';
import { dex } from '@/domain/dex';
import { useDesk } from './desk';
import { Icon } from './icons';

type OpenFiles = { showOpenFilePicker?: (options: object) => Promise<FileSystemFileHandle[]> };
type Preview = { data: Progress; text: string; name: string; file?: FileSystemFileHandle };
function totals(data: Progress) {
  return [
    data.caught.length,
    data.favorites.length,
    data.team.length,
    Object.values(data.attacks).flat().length,
  ];
}
export function Backup() {
  const { progress, ready, restore, say, sync, persistent } = useDesk();
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<Preview>();
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(typeof (window as OpenFiles).showOpenFilePicker === 'function'), []);
  const result = preview
    ? mode === 'merge'
      ? mergeProgress(progress, preview.data)
      : preview.data
    : undefined;
  function reset() {
    setPreview(undefined);
    setMode('merge');
    setError('');
  }
  function download() {
    const url = URL.createObjectURL(new Blob([encode(progress)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pokedesk-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function read(source?: File) {
    setReading(true);
    reset();
    try {
      let file: FileSystemFileHandle | undefined;
      if (!source) {
        [file] = await (window as OpenFiles).showOpenFilePicker!({
          multiple: false,
          types: [{ description: 'PokeDesk backup', accept: { 'application/json': ['.json'] } }],
        });
        source = await file.getFile();
      }
      if (source.size > maxFileBytes) throw Error();
      const text = await source.text();
      const { learnset } = await import('@/domain/learnset');
      const data = decode(text, learnset);
      if (dialog.current?.open) setPreview({ data, text, file, name: source.name });
    } catch (e) {
      if ((e as Error).name !== 'AbortError')
        setError(
          'Choose a full PokeDesk backup under 512 KB. Favorites-only files belong on the Favorites page.',
        );
    } finally {
      setReading(false);
    }
  }
  async function apply() {
    if (!preview || !result) return;
    if (preview.file) {
      setReading(true);
      try {
        const writable = preview.file as FileSystemFileHandle & {
          requestPermission: (opt: object) => Promise<string>;
        };
        if ((await writable.requestPermission({ mode: 'readwrite' })) !== 'granted') throw Error();
        const current = await writable.getFile();
        if (current.size > maxFileBytes || (await current.text()) !== preview.text) throw Error();
        if (!dialog.current?.open) return;
        sync.connect({ file: preview.file, text: preview.text });
      } catch {
        setError('The file changed or writing was denied. Open it again to continue.');
        return;
      } finally {
        setReading(false);
      }
    }
    restore(result);
    say(
      preview.file
        ? 'Progress file connected'
        : mode === 'merge'
          ? 'Progress merged'
          : 'Progress restored',
    );
    dialog.current?.close();
  }
  return (
    <>
      <button
        className="button outline backups"
        disabled={!ready}
        onClick={() => {
          reset();
          dialog.current?.showModal();
        }}
      >
        <Icon name="download" size={17} />
        {sync.name
          ? sync.issue
            ? 'Sync paused'
            : sync.saving
              ? 'Saving…'
              : 'File connected'
          : 'Backup & restore'}
      </button>
      <dialog
        ref={dialog}
        className="picker transfer"
        aria-labelledby="transfer-title"
        onCancel={(e) => {
          if (reading) e.preventDefault();
        }}
      >
        <div>
          <div className="row">
            <h2 id="transfer-title">{preview ? 'Review progress' : 'Backup & restore'}</h2>
            <button
              className="round"
              disabled={reading}
              aria-label="Close backup"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="cross" />
            </button>
          </div>
          {!persistent && (
            <p role="alert">Browser storage is unavailable. Download a copy before leaving.</p>
          )}
          <p className="hint">
            {preview
              ? preview.name
              : 'Save catches, favorites, team members and their moves in one file. Browsing history stays on this device.'}
          </p>
          <table className="totals">
            <thead>
              <tr>
                <th>Progress</th>
                <th>Here</th>
                {preview && (
                  <>
                    <th>File</th>
                    <th>Result</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {['Caught', 'Favorites', 'Team', 'Moves'].map((label, i) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{totals(progress)[i]}</td>
                  {preview && result && (
                    <>
                      <td>{totals(preview.data)[i]}</td>
                      <td>{totals(result)[i]}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {preview && result ? (
            <>
              <p className="teamPreview">
                <strong>Resulting team</strong>{' '}
                {result.team.map((id) => dex[id - 1].name).join(', ') || 'Empty'}
              </p>
              <label className="transferOption">
                <input
                  type="radio"
                  name="restore"
                  checked={mode === 'merge'}
                  onChange={() => setMode('merge')}
                />
                <span>
                  <strong>Merge</strong>Keep existing moves and fill open team slots in file order.
                  Combine catches and favorites.
                </span>
              </label>
              <label className="transferOption">
                <input
                  type="radio"
                  name="restore"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                />
                <span>
                  <strong>Replace</strong>Overwrite all four lists on this device with the file’s
                  contents.
                </span>
              </label>
              {preview.file && (
                <p className="hint">
                  Connecting writes the result and future changes to this file until you reload or
                  disconnect. External edits pause sync for review.
                </p>
              )}
              <div className="actions">
                <button className="button" disabled={reading} onClick={apply}>
                  {preview.file ? 'Connect & ' : ''}
                  {mode === 'merge' ? 'Merge progress' : 'Replace progress'}
                </button>
                <button className="button outline" disabled={reading} onClick={reset}>
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="actions">
                <button className="button" onClick={download}>
                  <Icon name="download" size={16} />
                  Download backup
                </button>
                <input
                  ref={input}
                  hidden
                  type="file"
                  aria-label="Open progress file"
                  accept="application/json,.json"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = '';
                    if (file) read(file);
                  }}
                />
                {!sync.name && (
                  <button
                    className="button outline"
                    disabled={reading}
                    onClick={() => input.current?.click()}
                  >
                    <Icon name="upload" size={16} />
                    Restore file
                  </button>
                )}
              </div>
              {supported && (
                <section className="syncBox">
                  <h3>{sync.name || 'Optional file sync'}</h3>
                  <p className="hint">
                    {sync.issue ||
                      (sync.name
                        ? 'Writes changes to your selected file while this tab stays open.'
                        : 'Download a backup to a synced folder, then connect that file. Changes save automatically in this tab. On another device, open the latest file to review it.')}
                  </p>
                  {sync.name ? (
                    <button
                      className="textlink"
                      disabled={sync.saving}
                      onClick={() => sync.connect(null)}
                    >
                      Disconnect file
                    </button>
                  ) : (
                    <button className="textlink" disabled={reading} onClick={() => read()}>
                      Connect file <Icon name="right" />
                    </button>
                  )}
                </section>
              )}
            </>
          )}
          {reading && <p role="status">Checking file…</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      </dialog>
    </>
  );
}
