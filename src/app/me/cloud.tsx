'use client';
import { useEffect, useRef, useState } from 'react';
import {
  startRegistration,
  startAuthentication,
  browserSupportsWebAuthn,
} from '@simplewebauthn/browser';
import type {
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
} from '@simplewebauthn/browser';
import { encode, decode, mergeProgress, type Progress } from '@/domain/progress';
import { useDesk } from '../desk';
import { dex } from '@/domain/dex';
import { Icon } from '../icons';

type Account = { handle: string; revision: number; data: string; updated: number };
type State = { enabled: boolean; account?: Account | null };
type Mode = 'merge' | 'upload' | 'download' | 'delete';
const labels = {
  merge: 'Merge both',
  upload: 'Use this device',
  download: 'Use cloud copy',
  delete: 'Delete account',
};
class ServiceError extends Error {
  status = 0;
}
async function post(action: string, values: Record<string, unknown> = {}) {
  const res = await fetch('/api/trainer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...values }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const result = (await res.json()) as State & {
    error?: string;
    options?: PublicKeyCredentialCreationOptionsJSON | PublicKeyCredentialRequestOptionsJSON;
  };
  if (!res.ok) {
    const e = new ServiceError(result.error || 'The cloud service could not process this request.');
    e.status = res.status;
    throw e;
  }
  if (!result.enabled && action !== 'state')
    throw new ServiceError('Cloud sync is off. Keep using your local copy.');
  return result;
}
function TeamPreview({ value }: { value: Progress }) {
  return (
    <p className="hint">
      {value.team.length
        ? 'Team · ' + value.team.map((id) => dex[id - 1].name).join(', ')
        : 'No team members'}
    </p>
  );
}
function Summary({ value }: { value: Progress }) {
  return (
    <div className="syncNumbers">
      <span>{value.caught.length} caught</span>
      <span>{value.favorites.length} favorites</span>
      <span>Team {value.team.length}/6</span>
      <span>Moves {Object.values(value.attacks).flat().length}</span>
    </div>
  );
}
export function Cloud() {
  const { progress, ready, restore, sync } = useDesk();
  const [state, setState] = useState<State>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState<Mode>();
  const [supported, setSupported] = useState(false);
  const [snapshot, setSnapshot] = useState('');
  const latest = useRef(progress);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    latest.current = progress;
  }, [progress]);
  useEffect(() => {
    let alive = true;
    setSupported(browserSupportsWebAuthn());
    post('state')
      .then((result) => {
        if (alive) setState(result);
      })
      .catch((e) => {
        if (alive)
          setError(
            e instanceof ServiceError
              ? e.message
              : 'Sync is unavailable. Your progress stays here.',
          );
      });
    return () => {
      alive = false;
    };
  }, []);
  const account = state?.account;
  const cloud = account && decode(account.data);
  const current = encode(progress);
  const same = account?.data === current && account.revision > 0;
  const result =
    mode === 'merge' && cloud
      ? mergeProgress(progress, cloud)
      : mode === 'download' && cloud
        ? cloud
        : progress;
  const ref = { handle: account?.handle, revision: account?.revision };
  const changed = snapshot !== current;
  function review(choice: Mode) {
    setError('');
    setNotice('');
    setSnapshot(current);
    setMode(choice);
    dialog.current?.showModal();
  }
  async function run(task: 'register' | 'login' | 'logout' | 'refresh' | 'apply') {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (task === 'refresh' || task === 'logout') {
        setState(await post(task === 'refresh' ? 'state' : task));
        if (task === 'logout') setNotice('Signed out. Local progress stays on this device.');
      } else if (task === 'login' || task === 'register' || mode === 'delete') {
        const op = task === 'apply' ? 'remove' : task;
        const { options } = await post(op, ref);
        const response =
          op === 'register'
            ? await startRegistration({
                optionsJSON: options as PublicKeyCredentialCreationOptionsJSON,
              })
            : await startAuthentication({
                optionsJSON: options as PublicKeyCredentialRequestOptionsJSON,
              });
        setState(await post('verify', { response, ...ref }));
        setNotice(
          op === 'remove'
            ? 'Account deleted. This device keeps its progress.'
            : op === 'register'
              ? 'Account ready. Choose a copy to sync.'
              : 'Signed in. Review your progress before syncing.',
        );
      } else {
        if (!account || !mode || changed || sync.name)
          throw new ServiceError('Reopen the preview to review your latest changes.');
        const checked: State = await post(mode === 'download' ? 'check' : 'save', {
          ...ref,
          data: mode === 'download' ? undefined : encode(result),
        });
        setState(checked);
        if (encode(latest.current) !== snapshot)
          throw new ServiceError('This device changed during sync. Compare both copies again.');
        if (mode !== 'upload') restore(result);
        setNotice('Progress synced. Sync again after your next changes.');
      }
    } catch (e) {
      if (e instanceof ServiceError && [401, 409].includes(e.status)) {
        setState(undefined);
        try {
          setState(await post('state'));
        } catch {}
      }
      setError(
        e instanceof ServiceError
          ? e.message
          : e instanceof Error &&
              ['NotAllowedError', 'AbortError', 'InvalidStateError', 'SecurityError'].includes(
                e.name,
              )
            ? 'Passkey canceled or unavailable. Try again on a supported device.'
            : 'Could not finish. Check your connection and refresh before retrying.',
      );
    } finally {
      setBusy(false);
      dialog.current?.close();
      setMode(undefined);
    }
  }
  const locked = busy || !ready;
  return (
    <section className="cloudPanel" aria-labelledby="cloudTitle">
      <div className="cloudHead">
        <svg
          width="26"
          height="26"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="M7 18H6a5 5 0 010-10 6.5 6.5 0 0112.7 1.5A4.25 4.25 0 0119 18h-2M8 14l4-4 4 4m-4-4v11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h2 id="cloudTitle">Cloud sync</h2>
      </div>
      <div aria-live="polite">
        {error ? <p role="alert">{error}</p> : notice ? <p>{notice}</p> : null}
      </div>
      {!state ? (
        error ? (
          <button className="button outline" disabled={locked} onClick={() => run('refresh')}>
            Retry
          </button>
        ) : (
          <p>Checking sync…</p>
        )
      ) : !state.enabled ? (
        <>
          <p>
            Cloud sync is off on this server. Use Backup &amp; restore to move your progress between
            devices.
          </p>
          <span className="label">Local mode</span>
        </>
      ) : !account ? (
        <>
          <p>
            Keep your catches, favorites, team and moves together across devices. You choose when to
            sync.
          </p>
          {supported ? (
            <div className="actions">
              <button className="button" disabled={locked} onClick={() => run('login')}>
                Sign in
              </button>
              <button className="button outline" disabled={locked} onClick={() => run('register')}>
                Create passkey
              </button>
            </div>
          ) : (
            <p>Use a passkey-compatible browser on a secure connection to sign in.</p>
          )}
          <p className="hint">
            Your passkey is your only sign-in method. Keep it available on your other devices and
            export a backup for recovery.
          </p>
        </>
      ) : (
        <>
          <div className="cloudIdentity">
            <span className="label">Trainer {account.handle.slice(0, 8)}</span>
            <button className="textlink" disabled={locked} onClick={() => run('logout')}>
              Sign out
            </button>
          </div>
          <div>
            <b>{same ? 'Up to date' : account.revision ? 'Copies differ' : 'No cloud save yet'}</b>
            {!!account.revision && (
              <>
                <p className="hint">Cloud · {new Date(account.updated).toLocaleString()}</p>
                <Summary value={cloud!} />
              </>
            )}
          </div>
          {sync.name ? (
            <p>Disconnect file sync in Backup &amp; restore before using cloud sync.</p>
          ) : (
            !same && (
              <div className="actions">
                {(['merge', 'upload', 'download'] as const)
                  .filter((choice) => account.revision > 0 || choice === 'upload')
                  .map((choice) => (
                    <button
                      key={choice}
                      className={
                        'button ' + (choice === 'merge' || !account.revision ? '' : 'outline')
                      }
                      disabled={locked}
                      onClick={() => review(choice)}
                    >
                      {!account.revision ? 'Save to cloud' : labels[choice]}
                    </button>
                  ))}
              </div>
            )
          )}
          <div className="cloudIdentity">
            <button className="textlink" disabled={locked} onClick={() => run('refresh')}>
              Refresh
            </button>
            <button className="textlink" disabled={locked} onClick={() => review('delete')}>
              Delete account
            </button>
          </div>
          <p className="hint">
            Sync is manual. Signing out keeps the local copy. Your partner choice stays on this
            device.
          </p>
        </>
      )}
      <dialog
        className="syncReview"
        ref={dialog}
        aria-labelledby="syncTitle"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setMode(undefined)}
      >
        {mode && account && cloud && (
          <>
            <div className="row">
              <h2 id="syncTitle">{labels[mode]}</h2>
              <button
                className="round"
                aria-label="Cancel sync"
                disabled={busy}
                onClick={() => dialog.current?.close()}
              >
                <Icon name="cross" />
              </button>
            </div>
            {mode === 'delete' ? (
              <p>
                This permanently deletes this trainer account and its cloud progress. Other sessions
                end. Your browser keeps its local progress. Confirm with this account’s passkey.
              </p>
            ) : (
              <>
                <b>This device</b>
                <Summary value={progress} />
                <TeamPreview value={progress} />
                <b>Cloud</b>
                <Summary value={cloud} />
                <TeamPreview value={cloud} />
                <p>
                  {mode === 'upload'
                    ? 'Replace the cloud save with this device’s progress.'
                    : mode === 'download'
                      ? 'Replace this device’s progress with the cloud save.'
                      : 'Update both copies. Keep local move choices and team order, then fill open slots with cloud members. Combine favorites and catches.'}
                </p>
                <b>After sync</b>
                <Summary value={result} />
                <TeamPreview value={result} />
                {changed && <p role="alert">Your device changed. Close and review again.</p>}
              </>
            )}
            <button
              disabled={busy || (mode !== 'delete' && changed)}
              className="button"
              onClick={() => run('apply')}
            >
              {busy ? 'Working…' : mode === 'delete' ? 'Delete with passkey' : 'Confirm sync'}
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
