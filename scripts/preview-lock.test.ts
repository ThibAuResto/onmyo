import { describe, expect, it } from 'vitest';
import { onRequest } from '../functions/_middleware';

const PASSWORD = 'été:lune';

function basic(text: string): string {
  return `Basic ${Buffer.from(text, 'utf8').toString('base64')}`;
}

async function visit(authorization?: string, password: string | null = PASSWORD) {
  const headers = authorization === undefined ? {} : { Authorization: authorization };
  return onRequest({
    request: new Request('https://intg.example/assets/a.png', { headers }),
    env: password === null ? {} : { PREVIEW_PASSWORD: password },
    next: () => Promise.resolve(new Response('the game')),
  });
}

describe('the test sites’ password (#34)', () => {
  it('lets in with the password, whatever the user name', async () => {
    for (const user of ['', 'onmyo']) {
      const response = await visit(basic(`${user}:${PASSWORD}`));
      expect(response.status).toBe(200);
      expect(await response.text()).toBe('the game');
    }
  });

  it('asks for it otherwise', async () => {
    const wrong = [
      undefined,
      '',
      'Basic',
      'Basic %%%',
      `Bearer ${PASSWORD}`,
      basic(PASSWORD.replace(':', '')),
      basic('onmyo:'),
      basic(`onmyo:${PASSWORD}x`),
      basic(`onmyo:${PASSWORD.slice(0, -1)}`),
    ];
    for (const authorization of wrong) {
      const response = await visit(authorization);
      expect(response.status, authorization).toBe(401);
      expect(response.headers.get('WWW-Authenticate')).toContain('Basic');
      expect(await response.text()).not.toContain('the game');
    }
  });

  it('stays closed when no password is set', async () => {
    for (const password of [null, '']) {
      expect((await visit(basic('onmyo:'), password)).status).toBe(503);
      expect((await visit(undefined, password)).status).toBe(503);
    }
  });
});
