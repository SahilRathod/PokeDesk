import { NextRequest, NextResponse } from 'next/server';
import {
  generateRegistrationOptions,
  generateAuthenticationOptions,
  verifyRegistrationResponse,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import {
  Trainers,
  newToken,
  syncOrigin,
  storeFile,
  stepLifetime,
  ttl,
} from '@/domain/trainer-store';
import { maxFileBytes } from '@/domain/progress';

export const runtime = 'nodejs';
let store: Trainers | undefined;
const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
const fail = (status: number, message: string) => reply({ error: message }, status);

async function read(req: Request) {
  const max = maxFileBytes + 16384;
  if (Number(req.headers.get('content-length')) > max) return;
  const reader = req.body?.getReader();
  if (!reader) return;
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > max) {
      await reader.cancel();
      return;
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

// The sync origin is an explicit runtime choice, independent of the public sitemap.
export async function POST(req: NextRequest) {
  try {
    const origin = syncOrigin(
      process.env.POKEDESK_SYNC_ORIGIN ??
        (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : undefined),
    );
    if (!origin) return reply({ enabled: false });
    if (
      req.headers.get('origin') !== origin ||
      req.headers.get('content-type')?.split(';')[0] !== 'application/json'
    )
      return fail(403, 'Open the configured PokeDesk address to sync.');
    const body = await read(req).catch(() => null);
    if (!body || typeof body.action !== 'string') return fail(400, 'Invalid request.');
    const secure = origin.startsWith('https:');
    const rpID = new URL(origin).hostname;
    const prefix = secure ? '__Host-pokedesk-' : 'pokedesk-local-';
    const cookie = (key: string) => req.cookies.get(prefix + key)?.value ?? '';
    function set(response: NextResponse, key: string, value: string, maxAge: number) {
      response.cookies.set(prefix + key, value, {
        httpOnly: true,
        secure,
        sameSite: 'strict',
        path: '/',
        maxAge,
      });
      return response;
    }
    const session = cookie('session');
    const db = (store ??= new Trainers(storeFile(process.env.POKEDESK_DATA_DIR || 'private/sync')));
    const user = db.account(session);
    const { action } = body;
    if (action === 'state') return reply({ enabled: true, account: user ?? null });
    if (action === 'logout') {
      db.logout(session);
      return set(set(reply({ enabled: true, account: null }), 'session', '', 0), 'step', '', 0);
    }
    if (action === 'save' || action === 'remove' || action === 'check') {
      if (!user || user.handle !== body.handle)
        return fail(401, 'Your account changed. Refresh before syncing.');
      if (user.revision !== body.revision)
        return fail(409, 'Another device saved changes. Review the latest copy.');
      if (action === 'check') return reply({ enabled: true, account: user });
      if (action === 'save') {
        if (typeof body.data !== 'string') return fail(400, 'Invalid progress.');
        let account;
        try {
          account = db.save(user.handle, user.revision, body.data);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code) throw error;
          return fail(400, 'Check the team, IDs and move choices in this backup.');
        }
        return account
          ? reply({ enabled: true, account })
          : fail(409, 'Another device saved changes. Review the latest copy.');
      }
    }
    if (action === 'register' || action === 'login' || action === 'remove') {
      if (action !== 'remove' && user) return fail(409, 'Sign out before switching accounts.');
      const handle = action === 'register' ? newToken() : (user?.handle ?? '');
      const name = 'Trainer ' + handle.slice(0, 8);
      const options =
        action === 'register'
          ? await generateRegistrationOptions({
              rpID,
              rpName: 'PokeDesk',
              userID: new Uint8Array(Buffer.from(handle, 'base64url')),
              userName: name,
              userDisplayName: name,
              attestationType: 'none',
              authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
            })
          : await generateAuthenticationOptions({ rpID, userVerification: 'required' });
      const token = db.start(action, options.challenge, handle);
      if (!token) return fail(429, 'Too many pending sign-ins. Try again in a few minutes.');
      return set(reply({ enabled: true, options }), 'step', token, stepLifetime);
    }
    if (action !== 'verify') return fail(400, 'Unknown request.');
    const step = db.take(cookie('step'));
    const denied = () => fail(401, 'The passkey could not be verified. Try again.');
    if (
      !step ||
      !body.response ||
      typeof body.response.id !== 'string' ||
      body.response.id.length > 2048
    )
      return denied();
    const response = body.response;
    const expected = {
      expectedChallenge: step.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    };
    let handle = step.handle;
    if (step.action === 'register') {
      if (user) return denied();
      const result = await verifyRegistrationResponse({ ...expected, response }).catch(() => null);
      if (
        !result?.verified ||
        result.registrationInfo.credential.id !== response.id ||
        !db.create(handle, result.registrationInfo.credential)
      )
        return denied();
    } else {
      const saved = db.credential(response.id);
      if (!saved || response.response?.userHandle !== saved.handle) return denied();
      if (
        step.action === 'remove' &&
        (user?.handle !== handle || handle !== saved.handle || user.revision !== body.revision)
      )
        return denied();
      if (step.action === 'login' && user) return denied();
      const result = await verifyAuthenticationResponse({
        ...expected,
        response,
        credential: { id: response.id, publicKey: saved.key, counter: saved.counter },
      }).catch(() => null);
      if (
        !result?.verified ||
        !db.advance(response.id, saved.handle, saved.counter, result.authenticationInfo.newCounter)
      )
        return denied();
      handle = saved.handle;
      if (step.action === 'remove') {
        if (db.account(session)?.revision !== body.revision) return denied();
        if (!db.remove(handle, body.revision)) return denied();
        return set(set(reply({ enabled: true, account: null }), 'session', '', 0), 'step', '', 0);
      }
    }
    const token = db.login(handle);
    return set(
      set(reply({ enabled: true, account: db.account(token) }), 'session', token, ttl),
      'step',
      '',
      0,
    );
  } catch {
    return fail(503, 'Sync is unavailable. Your local progress is unchanged.');
  }
}
