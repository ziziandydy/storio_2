// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

const m = vi.hoisted(() => ({ locale: 'zh-TW' as 'zh-TW' | 'en-US' }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/useTranslation', async () => {
  const { translations } = await import('@/i18n/locales');
  return { useTranslation: () => ({ t: translations[m.locale] }) };
});

import StoryCard from '../StoryCard';

const base = { title: 'Modern Family', type: 'tv' as const, external_id: '1', source: 'tmdb' };

// 類型與年份所在的那一行（標題 h3 的前一個兄弟節點）
const metaRow = () => screen.getByRole('heading', { level: 3 }).previousElementSibling as HTMLElement;

describe('StoryCard 類型與年份', () => {
  afterEach(cleanup);

  for (const locale of ['zh-TW', 'en-US'] as const) {
    it(`${locale}：年份顯示為「· 年份」，不含 Released／發行於`, () => {
      m.locale = locale;
      render(<StoryCard {...base} year={2009} />);
      expect(metaRow().textContent).toContain('· 2009');
      expect(metaRow().textContent).not.toMatch(/released|發行於/i);
    });
  }

  it('年份標籤不可換行（窄卡片不應斷成兩行）', () => {
    m.locale = 'en-US';
    render(<StoryCard {...base} year={2009} />);
    const yearEl = screen.getByText('· 2009');
    expect(yearEl.className).toContain('whitespace-nowrap');
  });

  it('沒有年份時不顯示分隔點', () => {
    m.locale = 'en-US';
    render(<StoryCard {...base} />);
    expect(metaRow().textContent).not.toContain('·');
  });
});
