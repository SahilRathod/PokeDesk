import { randomBytes, createHash } from 'node:crypto';
import { publicOrigin } from './origin.ts';

export const ttl = 7 * 86400;
export const stepLifetime = 180;

export function syncOrigin(value?: string) {
  if (!value) return;
  const url = new URL(value);
  if (url.hostname === 'localhost' && url.protocol === 'http:' && url.href === url.origin + '/')
    return url.origin;
  return publicOrigin(value);
}

export const newToken = () => randomBytes(32).toString('base64url');
export const digest = (token: string) => createHash('sha256').update(token).digest('hex');

export type Registration = { id: string; publicKey: Uint8Array; counter: number };
export type Account = { handle: string; revision: number; data: string; updated: number };
export type Ceremony = 'register' | 'login' | 'remove';
