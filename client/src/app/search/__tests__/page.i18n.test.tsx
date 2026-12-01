// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

const m = vi.hoisted(() => ({ locale: 'zh-TW' as 'zh-TW' | 'en-US' }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('next/link', () => ({ default: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock('@/components/StoryCard', () => ({ default: () => null }));
vi.mock('@/components/AddToFolioModal', () => ({ default: () => null }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ token: 'tok', loading: false }) }));
vi.mock('@/components/ToastProvider', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('@/hooks/useTranslation', async () => {
  const { translations } = await import('@/i18n/locales');
  return { useTranslation: () => ({ t: translations[m.locale] }) };
});
vi.mock('@/lib/api', () => ({ getApiUrl: (p: string) => `http://api${p}` }));
vi.mock('@/lib/analytics', () => ({ track: vi.fn() }));

import SearchPage from '../page';
import { translations } from '@/i18n/locales';

describe('搜尋頁 i18n 與底部控制列', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  for (const locale of ['zh-TW', 'en-US'] as const) {
    it(`${locale}：空狀態標題與模式提示走 i18n`, () => {
      m.locale = locale;
      render(<SearchPage />);
      expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(translations[locale].search.emptyTitle);
      expect(screen.getByText(translations[locale].search.modeHint)).toBeTruthy();
    });
  }

  // jsdom 沒有版面，這裡只守住「貼底」的 class 不被改回去；實際版面由瀏覽器 e2e 驗證。
  it('底部控制列貼齊螢幕底，safe-area 只加在內距', () => {
    m.locale = 'en-US';
    render(<SearchPage />);
    const bar = screen.getByText(translations['en-US'].search.modeHint).closest('.fixed') as HTMLElement;
    expect(bar.className).toContain('bottom-0');
    expect(bar.className).not.toContain('bottom-[var(--sa-bottom)]');
    expect(bar.className).toContain('pb-[calc(2rem+var(--sa-bottom))]');
  });
});
