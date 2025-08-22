import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { SELECTORS, hasCurrencyLike, nonEmpty } from '../utils/selectors';

const cfg = JSON.parse(fs.readFileSync('config/testConfig.json', 'utf-8'));

const url = cfg.productPages[0];

test.describe(`Product Page - ${url}`, () => {
  test(`loads within ${cfg.timeouts.pageLoad}ms`, async ({ page }) => {
    const t0 = Date.now();
    await page.goto(url, {
      timeout: cfg.timeouts.pageLoad,
      waitUntil: 'load',
    });
    const t = Date.now() - t0;
    expect(t).toBeLessThanOrEqual(cfg.timeouts.pageLoad);
  });

  test('has product title', async ({ page }) => {
    await page.goto(url);
    const title = await page
      .locator(SELECTORS.product.title)
      .first()
      .textContent()
      .catch(() => null);
    expect(nonEmpty(title)).toBeTruthy();
  });

  test('has product description', async ({ page }) => {
    await page.goto(url);
    const desc = await page
      .locator(SELECTORS.product.description)
      .first()
      .textContent()
      .catch(() => null);
    expect(nonEmpty(desc)).toBeTruthy();
  });

  test('has product price', async ({ page }) => {
    await page.goto(url);
    const priceText = await page
      .locator(SELECTORS.product.price)
      .first()
      .textContent()
      .catch(() => null);

    expect(hasCurrencyLike(priceText!)).toBeTruthy();
  });

  test('add-to-cart button visible (or sold-out state detected)', async ({
    page,
  }) => {
    await page.goto(url);
    const atc = page.locator(SELECTORS.product.addToCart).first();
    const isATCVisible = await atc.isVisible().catch(() => false);

    if (!isATCVisible) {
      const soldOut = await page
        .locator('text=/sold out|out of stock/i')
        .first()
        .isVisible()
        .catch(() => false);
      expect(soldOut).toBeTruthy();
    } else {
      await expect(atc).toBeEnabled();
    }
  });

  test('add to cart functionality', async ({ page }) => {
    await page.goto(url);

    // Read current cart count if visible
    const cartCountLocator = page.locator(SELECTORS.cart.count).first();
    const hadCartCount = await cartCountLocator.isVisible().catch(() => false);
    const initialCount = hadCartCount
      ? parseInt(
          ((await cartCountLocator.textContent()) || '0').replace(
            /[^0-9]/g,
            ''
          ),
          10
        ) || 0
      : undefined;

    const atc = page.locator(SELECTORS.product.addToCart).first();
    await expect(atc).toBeVisible();
    await expect(atc).toBeEnabled();
    await atc.click();

    // If the store shows a cart count, expect it to increment
    if (hadCartCount) {
      await expect
        .poll(async () => {
          const txt = (await cartCountLocator.textContent()) || '';
          const num = parseInt(txt.replace(/[^0-9]/g, ''), 10) || 0;
          return num;
        })
        .toBe((initialCount ?? 0) + 1);
    } else {
      // Otherwise, expect some cart feedback: button disabled/hidden or cart/mini-cart visible
      const hiddenOrDisabled =
        (await atc.isHidden().catch(() => false)) ||
        !(await atc.isEnabled().catch(() => true));
      if (!hiddenOrDisabled) {
        const miniCartOpened = await page
          .locator(
            '.minicart, [data-cart-drawer], #CartDrawer, .cart-count-bubble'
          )
          .first()
          .isVisible()
          .catch(() => false);
        expect(miniCartOpened || hiddenOrDisabled).toBeTruthy();
      }
    }
  });

  test('variant of product detected if applicable', async ({ page }) => {
    await page.goto(url);

    console.log('', SELECTORS.product.variantControl);
    const count = await page.locator(SELECTORS.product.variantControl).count();

    if (count > 0) {
      expect(count > 0).toBeTruthy();
    } else {
      test.info().annotations.push({
        type: 'variants',
        description: `no variant controls found`,
      });
    }
  });

  test('meta title + description present', async ({ page }) => {
    await page.goto(url);
    const metaTitle = await page.title();
    const metaDesc = await page
      .locator(SELECTORS.meta.description)
      .getAttribute('content')
      .catch(() => null);
    expect(nonEmpty(metaTitle)).toBeTruthy();
    expect(nonEmpty(metaDesc)).toBeTruthy();
  });
});
