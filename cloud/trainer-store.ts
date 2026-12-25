import { env } from 'cloudflare:workers';
import { D1Trainers } from './d1.ts';
export { ttl, stepLifetime, newToken, syncOrigin } from './trainer-core.ts';
export function trainerStore() {
  return new D1Trainers(env.DB);
}

export function syncHost() {
  return process.env.POKEDESK_SYNC_ORIGIN;
}
