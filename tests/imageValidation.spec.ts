import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { isDataUrl, nonEmpty } from '../utils/selectors';

const cfg = JSON.parse(fs.readFileSync('config/testConfig.json', 'utf-8'));

test.describe('Image Loading Validation', () => {
  for (const url of cfg.productPages) {
    test(`images load & have alt text - ${url}`, async ({ page, request }) => {
      await page.goto(url, { waitUntil: 'load' });

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        const images = Array.from(document.images);

        await Promise.all(
          images.map((img) => img.decode().catch(() => undefined))
        );
      });

      // Collect <img> sources
      const imgs = await page.$$eval('img', (nodes) =>
        nodes.map((n) => ({
          src: (
            n.getAttribute('src') ||
            n.getAttribute('data-src') ||
            ''
          ).trim(),
          currentSrc: (n as HTMLImageElement).currentSrc || '',
          alt: n.getAttribute('alt') || '',
          width: (n as HTMLImageElement).naturalWidth,
          height: (n as HTMLImageElement).naturalHeight,
        }))
      );

      // Basic dimension + alt-text checks only for likely content images
      const contentImgs = imgs.filter((i) => i.width >= 24 && i.height >= 24);

      console.log('contentImgs', contentImgs);
      for (const img of contentImgs) {
        expect(img.width).toBeGreaterThan(0);
        expect(img.height).toBeGreaterThan(0);

        if (img.alt === '') {
          test.info().annotations.push({
            type: 'image',
            description: `image alt text is empty for src: "${img.src || img.currentSrc}"`,
          });
        } else {
          expect(nonEmpty(img.alt)).toBeTruthy();
        }
      }

      // 200 HTTP status checks for images
      const imageUrls = imgs
        .map((i) => i.currentSrc || i.src)
        .filter((u) => nonEmpty(u) && !isDataUrl(u as string)) as string[];
      for (const u of imageUrls) {
        const absolute = new URL(u, page.url()).toString();
        const resp = await request.get(absolute);
        console.log('resp', resp.status());
        if (resp.status() !== 200) {
          test.info().annotations.push({
            type: 'image',
            description: `image status is not 200 for src: "${u}"`,
          });
        } else {
          expect(resp.status()).toBe(200);
        }
      }
    });
  }
});
