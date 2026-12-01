import { test, expect, Page } from '@playwright/test';
import { setupE2EContext, mockCorsRoute } from './utils';

// 搜尋頁版面回歸：底部控制列貼底、年份不斷行、最後一排不被遮住、提示文字語言。
// jsdom 量不到版面，這些只能在真實瀏覽器驗證。

const MAGENTA =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="300" height="450" fill="#ff00ff"/></svg>'
  );

const results = Array.from({ length: 10 }, (_, i) => ({
  external_id: String(i + 1),
  title: i === 1 ? 'The Modern Family With A Rather Long Title' : `Modern Family ${i + 1}`,
  media_type: i % 3 === 0 ? 'movie' : 'tv',
  source: 'tmdb',
  poster_path: MAGENTA,
  year: i === 4 ? null : 2000 + i,
}));

// 模擬 iPhone 的 home indicator 安全區（headless Chromium 沒有安全區）
const SAFE_AREA_BOTTOM = 34;

test.use({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });

async function openSearch(page: Page, language: 'zh-TW' | 'en-US') {
  await setupE2EContext(page);
  await page.addInitScript((lang) => {
    window.localStorage.setItem('storio-settings-storage', JSON.stringify({ state: { language: lang }, version: 0 }));
  }, language);
  await mockCorsRoute(page, '**/api/v1/search/**', { results, total: results.length });
  await page.goto('/search?q=modern%20family');
  await page.addStyleTag({ content: `:root{--sa-bottom:${SAFE_AREA_BOTTOM}px !important}` });
  await expect(page.locator('h3').first()).toBeVisible({ timeout: 20000 });
}

test.describe('搜尋頁版面', () => {
  test('底部控制列貼齊螢幕底，safe-area 區域沒有海報透出', async ({ page }) => {
    await openSearch(page, 'en-US');
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(300);

    const bar = page.locator('div.fixed.bottom-0').filter({ hasText: /Swipe or tap/ });
    const box = await bar.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.y + box!.height)).toBe(874);

    // 海報是洋紅色；底部 safe-area 那一條不可有洋紅像素
    const strip = await page.screenshot({ clip: { x: 0, y: 874 - SAFE_AREA_BOTTOM, width: 402, height: SAFE_AREA_BOTTOM } });
    const magentaPixels = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 1] < 60 && d[i + 2] > 120) n++;
      return n;
    }, strip.toString('base64'));
    expect(magentaPixels).toBe(0);
  });

  test('卡片的類型與年份不斷行，也沒有 Released 字樣', async ({ page }) => {
    await openSearch(page, 'en-US');
    const rows = await page.locator('h3').evaluateAll((hs) =>
      hs.map((h) => {
        const label = (h.previousElementSibling as HTMLElement).querySelector('span:last-child') as HTMLElement;
        const lh = parseFloat(getComputedStyle(label).lineHeight) || 14;
        return { height: label.getBoundingClientRect().height, lh, text: label.innerText };
      })
    );
    expect(rows.length).toBe(results.length);
    for (const r of rows) {
      expect(r.height).toBeLessThan(r.lh * 1.6);
      expect(r.text).not.toMatch(/released|發行於/i);
    }
  });

  test('捲到底時最後一排不被底部控制列遮住', async ({ page }) => {
    await openSearch(page, 'en-US');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const lastBottom = await page.locator('h3').last().evaluate((h) => (h.closest('.group') as HTMLElement).getBoundingClientRect().bottom);
    const controlsTop = await page
      .locator('div.fixed.bottom-0 .max-w-md')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(lastBottom).toBeLessThanOrEqual(controlsTop + 1);
  });

  for (const [language, hint] of [
    ['zh-TW', '滑動或點擊邊緣切換搜尋模式'],
    ['en-US', 'Swipe or tap the edge to switch search mode'],
  ] as const) {
    test(`${language}：模式提示文字使用對應語言`, async ({ page }) => {
      await openSearch(page, language);
      await expect(page.getByText(hint)).toBeVisible();
    });
  }
});
