/**
 * Asks for a password before anything on the test sites, intg and qlt (#34, ADR 0003).
 * Cloudflare Pages runs it in front of every file. The CI leaves it out of prod.
 */
interface Context {
  readonly request: Request;
  readonly env: { readonly PREVIEW_PASSWORD?: string };
  readonly next: () => Promise<Response>;
}

export async function onRequest({ request, env, next }: Context): Promise<Response> {
  const expected = env.PREVIEW_PASSWORD;
  // Closed, never open, when the password is not set.
  if (!expected) return new Response('PREVIEW_PASSWORD is not set.', { status: 503 });
  const given = passwordIn(request.headers.get('Authorization'));
  if (given !== null && (await same(given, expected))) return next();
  return new Response('Mot de passe requis. / Password required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="onmyo", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/** The password of a Basic header, whatever the user name; null when there is none. */
function passwordIn(header: string | null): string | null {
  const encoded = /^Basic +(\S+)$/i.exec(header ?? '')?.[1];
  if (encoded === undefined) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    const colon = text.indexOf(':');
    return colon < 0 ? null : text.slice(colon + 1);
  } catch {
    // Not base64.
    return null;
  }
}

/** Compares digests, all of them, so that the time taken tells nothing of the password. */
async function same(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ (y[i] ?? 0)), 0) === 0;
}

async function digest(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}
