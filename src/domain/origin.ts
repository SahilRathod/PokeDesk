// A build is a preview until its owner supplies the production origin.
export function publicOrigin(value: string | undefined) {
  if (!value?.trim()) return undefined;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('POKEDESK_ORIGIN must be an HTTPS origin.');
  }
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1' ||
    url.hostname === '[::1]'
  ) {
    throw new Error(
      'Use an HTTPS origin without credentials, paths, queries or fragments for POKEDESK_ORIGIN.',
    );
  }
  return url.origin;
}
