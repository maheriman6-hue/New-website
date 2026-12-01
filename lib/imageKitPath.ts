export function getImageKitPath(value: string) {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
  if (!endpoint) return null;

  try {
    const base = new URL(endpoint);
    const url = new URL(value);
    const prefix = `${base.pathname.replace(/\/+$/, '')}/`;
    if (url.origin !== base.origin || !url.pathname.startsWith(prefix)) return null;

    const segments = url.pathname.slice(prefix.length).split('/').map(decodeURIComponent);
    if (segments[0]?.startsWith('tr:')) segments.shift();
    if (!segments.length || segments.some((segment) => (
      !segment || segment === '.' || segment === '..' || /[/\\\u0000]/.test(segment)
    ))) return null;
    return `/${segments.join('/')}`;
  } catch {
    return null;
  }
}
