import slugs from './slugs.json' with { type: 'json' };
export { slugs };
export function speciesId(slug: string) {
  const n = Number(slug);
  if (Number.isInteger(n) && String(n) === slug && n >= 1 && n <= slugs.length) return n;
  return slugs.indexOf(slug) + 1;
}
export function validIds(input: unknown, limit = slugs.length): number[] {
  if (!Array.isArray(input)) return [];
  return [
    ...new Set(input.filter((id) => Number.isInteger(id) && id > 0 && id <= slugs.length)),
  ].slice(0, limit);
}
