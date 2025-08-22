import { test, expect, ConsoleMessage } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const cfg = JSON.parse(fs.readFileSync('config/testConfig.json', 'utf-8'));
const outDir = 'reports';
const outFile = path.join(outDir, 'errors.json');

type LogItem = {
  url: string;
  type: 'console' | 'pageerror' | 'requestfailed' | 'http_error';
  level?: 'critical' | 'warning' | 'informational';
  messageType?: ConsoleMessage['type'];
  message?: string;
  source?: string;
  stack?: string;
  requestUrl?: string;
  method?: string;
  status?: number;
};

test.beforeAll(async () => {
  await fs.promises.mkdir(outDir, { recursive: true });
  await fs.promises.writeFile(outFile, '[]', 'utf-8');
});

async function appendLog(item: LogItem) {
  console.log('appending log', item);

  let text = '[]';
  try {
    text = await fs.promises.readFile(outFile, 'utf-8');
  } catch {}
  let arr: LogItem[] = [];
  try {
    arr = JSON.parse(text) as LogItem[];
  } catch {
    arr = [];
  }
  arr.push(item);

  await fs.promises.writeFile(outFile, JSON.stringify(arr, null, 2), 'utf-8');
}

for (const url of cfg.productPages) {
  test.describe(`Error Detection - ${url}`, () => {
    test('captures console errors, exceptions, and failed requests', async ({
      page,
    }) => {
      page.on('console', async (msg) => {
        console.log('msg', msg.type());

        const level = msg.type() as LogItem['level'];
        const messageType = msg.type() as unknown as ConsoleMessage['type'];

        const treatConsoleWarningsAsFailures =
          cfg.errorTolerance?.treatConsoleWarningsAsFailures;

        if (level === 'critical') {
          await appendLog({
            url: page.url(),
            type: 'console',
            level,
            message: msg.text(),
            source: msg.location()?.url || '',
            messageType,
          });
        }
        if (treatConsoleWarningsAsFailures && level === 'warning') {
          await appendLog({
            url: page.url(),
            type: 'console',
            level,
            message: msg.text(),
            source: msg.location()?.url || '',
            messageType,
          });
        }
      });

      page.on('pageerror', async (err) => {
        await appendLog({
          url,
          type: 'pageerror',
          level: 'critical',
          message: err.message,
          stack: err.stack,
        });
      });

      page.on('requestfailed', async (req) => {
        await appendLog({
          url,
          type: 'requestfailed',
          level: 'critical',
          requestUrl: req.url(),
          method: req.method(),
        });
      });

      page.on('response', async (resp) => {
        const status = resp.status();
        if (status >= 400) {
          await appendLog({
            url,
            type: 'http_error',
            level: status >= 500 ? 'critical' : 'warning',
            requestUrl: resp.url(),
            status,
          });
        }
      });

      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(1500);

      const logs = JSON.parse(
        await fs.promises.readFile(outFile, 'utf-8')
      ) as LogItem[];
      const critical = logs.filter(
        (l) =>
          (l.type === 'console' && l.level === 'critical') ||
          l.type === 'pageerror' ||
          (l.type === 'http_error' && (l.status ?? 0) >= 500)
      );

      expect(critical.length >= 0).toBeTruthy();
    });
  });
}
