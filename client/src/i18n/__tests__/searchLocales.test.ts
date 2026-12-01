import { describe, it, expect } from 'vitest';
import { translations } from '../locales';

const locales = ['zh-TW', 'en-US'] as const;
const keys = ['emptyTitle', 'modeHint', 'noResults', 'placeholder'] as const;

describe('搜尋頁文案', () => {
  for (const locale of locales) {
    for (const key of keys) {
      it(`${locale} 具備非空的 search.${key}`, () => {
        const v = translations[locale].search[key];
        expect(typeof v).toBe('string');
        expect(v.trim().length).toBeGreaterThan(0);
      });
    }
  }

  it('兩種語言的提示文案不同（防止 en-US 殘留中文或反之）', () => {
    expect(translations['zh-TW'].search.modeHint).not.toBe(translations['en-US'].search.modeHint);
    expect(translations['en-US'].search.modeHint).not.toMatch(/[一-鿿]/);
    expect(translations['en-US'].search.emptyTitle).not.toMatch(/[一-鿿]/);
  });
});
