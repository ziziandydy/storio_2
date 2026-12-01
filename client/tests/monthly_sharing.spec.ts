import { test, expect } from '@playwright/test';
import { setupE2EContext } from './utils';


// 用「現在」的時間，確保行事曆一定有當月
const NOW_ISO = new Date().toISOString();

test.describe('Monthly Sharing Flow', () => {
    // Use a user ID that we assume exists or the test e2e user
    const USER_ID = 'e2e-user';

    test.beforeEach(async ({ page, context }) => {
        // 繞過 splash／新手學習卡，並以 E2E_TEST 旗標跳過 Supabase 驗證
        await setupE2EContext(page);
        // 館藏頁預設是列表檢視；月分享鈕在行事曆檢視
        await page.addInitScript(() => {
            window.localStorage.setItem('storio-view-storage', JSON.stringify({ state: { currentView: 'calendar' }, version: 0 }));
        });

        // Auth bypass inside tests (simplified for demonstration)
        await page.goto('/collection');
    });

    // Basic Integration Test to ensure the button is visible and clicking it opens the modal
    test('Share button opens MonthlyRecapModal', async ({ page }) => {

        // Pre-requisites: We need to make sure the user has items so that a Month label appears
        // Alternatively, wait until any share button exists (e.g. "FEB 2026")

        // We will just wait for the calendar grid to load. If it's empty, we might not see the share button.
        // Assuming our test user has memories, or the UI is rendering them.
        // For pure UI rendering test without db seeded:
        // We can intercept the API and mock an item!
        await page.route('**/api/v1/collection/', route => {
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([
                    {
                        id: 'fake-id',
                        external_id: 'fake-ext-id',
                        title: 'Fake Movie',
                        media_type: 'movie',
                        poster_path: '/fake-image.jpg',
                        created_at: NOW_ISO,
                        user_id: USER_ID
                    }
                ])
            });
        });

        // We also intercept the monthly stats API to return a mock response
        await page.route('**/api/v1/collection/stats/monthly*', route => {
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    summary: { movie: 1, tv: 0, book: 0 },
                    items: [
                        {
                            id: 'fake-id',
                            title: 'Fake Movie',
                            media_type: 'movie',
                            poster_path: '/fake-image.jpg',
                            created_at: NOW_ISO
                        }
                    ]
                })
            });
        });

        await page.goto('/collection');

        // Look for the share button next to a month header (e.g. FEB 2026)
        // The share button has a lucide-react Share2 icon, it's inside the MonthGrid header
        // We can target the button with className "p-2 rounded-full text-accent-gold"
        const shareButton = page.locator('button:has(.lucide-share2)').first();

        await expect(shareButton).toBeVisible();
        await shareButton.click();

        // Verify the Modal is open by checking for "Visual Style" translation or the actual template
        await expect(page.locator('text=Visual Style').first()).toBeVisible({ timeout: 5000 });

        // Verify one of the templates "Calendar" is a button
        await expect(page.getByRole('button', { name: /Calendar|行事曆/i })).toBeVisible();

        // 不點模板、不驗 Share/Download：開啟後會呼叫分享圖渲染服務（Puppeteer）並顯示處理中遮罩，
        // 本測試不啟動該服務；渲染流程由 vitest 的 MonthlyRecapModal 測試涵蓋。

        // Close the modal
        const closeBtn = page.locator('button:has(.lucide-x)');
        await closeBtn.click();

        // Should be closed
        await expect(page.locator('text=Visual Style').first()).not.toBeVisible();
    });
});
