import species from './species.json' with { type: 'json' };

export type Progress = {
  caught: number[];
  favorites: number[];
  team: number[];
  attacks: Record<number, string[]>;
};
export const blank: Progress = { caught: [], favorites: [], team: [], attacks: {} };
export const progressKey = 'pokedesk.progress.v1';
export const maxFileBytes = 512 * 1024;
type Choices = (id: number) => { name: string; category: string }[];

export function encode(value: Progress) {
  const { caught, favorites, team, attacks } = value;
  return JSON.stringify({ format: 'pokedesk', version: 1, caught, favorites, team, attacks });
}

function ensure(value: unknown): asserts value {
  if (!value) throw Error('Invalid PokeDesk progress file');
}

function checkIds(value: unknown, max = species.length): number[] {
  ensure(Array.isArray(value) && value.length <= max && new Set(value).size === value.length);
  ensure(value.every((n) => Number.isInteger(n) && n >= 1 && n <= species.length));
  return value;
}

// Local records only need structure checks. Imported files also require game-specific move validation.
export function decode(input: string, choices?: Choices): Progress {
  ensure(input.length <= maxFileBytes);
  const v = JSON.parse(input);
  ensure(v?.format === 'pokedesk' && v.version === 1);
  ensure(v.attacks && typeof v.attacks === 'object' && !Array.isArray(v.attacks));
  const result: Progress = {
    caught: checkIds(v.caught),
    favorites: checkIds(v.favorites),
    team: checkIds(v.team, 6),
    attacks: {},
  };
  for (const [key, list] of Object.entries(v.attacks)) {
    const id = Number(key);
    ensure(String(id) === key && Number.isInteger(id) && id > 0 && id <= species.length);
    ensure(Array.isArray(list) && list.length <= 4 && new Set(list).size === list.length);
    const allowed =
      choices &&
      new Set(
        choices(id)
          .filter((m) => m.category !== 'Status')
          .map((m) => m.name),
      );
    ensure(
      list.every(
        (m) =>
          typeof m === 'string' && m.length > 0 && m.length <= 80 && (!allowed || allowed.has(m)),
      ),
    );
    if (list.length) result.attacks[id] = list;
  }
  return result;
}

export function mergeProgress(local: Progress, incoming: Progress): Progress {
  // Never silently evict a team member or truncate a member's existing plan.
  const combine = (a: number[], b: number[]) => [...new Set([...a, ...b])];
  return {
    caught: combine(local.caught, incoming.caught),
    favorites: combine(local.favorites, incoming.favorites),
    team: combine(local.team, incoming.team).slice(0, 6),
    attacks: { ...incoming.attacks, ...local.attacks },
  };
}

// Only the file the visitor selected can be updated. Read again under an exclusive
// writer so an external edit isn't silently replaced by an older browser session.
export async function updateFile(file: FileSystemFileHandle, expected: string, next: string) {
  const output = await file.createWritable({
    mode: 'exclusive',
  } as FileSystemCreateWritableOptions);
  try {
    const current = await file.getFile();
    if (current.size > maxFileBytes || (await current.text()) !== expected)
      throw Error('File changed');
    await output.write(next);
    await output.close();
  } catch (error) {
    await output.abort().catch(() => {});
    throw error;
  }
}
