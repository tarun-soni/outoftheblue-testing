import { FullConfig, request, chromium } from '@playwright/test';
import * as fs from 'fs';

export default async function globalSetup(_config: FullConfig) {
  const cfg = JSON.parse(fs.readFileSync('config/testConfig.json', 'utf-8'));

  // Prepare storage state with cookies if provided
  if (Array.isArray(cfg.cookies) && cfg.cookies.length > 0) {
    const browser = await chromium.launch();
    const context = await browser.newContext({
      extraHTTPHeaders: cfg.headers ?? {},
    });
    // Add cookies for the configured baseURL domain if present
    try {
      const baseURL: string | undefined = cfg.baseURL;
      const domainFromBase = baseURL ? new URL(baseURL).hostname : undefined;
      const cookies = cfg.cookies.map((c: any) => ({
        name: c.name,
        value: c.value,
        domain: c.domain || domainFromBase || undefined,
        path: c.path || '/',
        httpOnly: !!c.httpOnly,
        secure: c.secure !== false,
        sameSite: c.sameSite || 'Lax',
        expires: c.expires || -1,
      }));
      await context.addCookies(cookies);
      await fs.promises.mkdir('.auth', { recursive: true });
      await context.storageState({ path: '.auth/storageState.json' });
    } finally {
      await context.close();
      await browser.close();
    }
  }

  // Optionally warm-up an API client with headers so request fixtures inherit defaults
  if (cfg.headers && Object.keys(cfg.headers).length > 0) {
    const api = await request.newContext({ extraHTTPHeaders: cfg.headers });
    await api.dispose();
  }
}
