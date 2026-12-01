// CI 專用：next/font/google 的離線假回應（NEXT_FONT_GOOGLE_MOCKED_RESPONSES）。
// 原因：GitHub runner 上 Google Fonts 回傳的字型檔網址沒有副檔名，Next 的解析會丟 TypeError 讓建置失敗。
// e2e 不驗證字型外觀，任何網址都回同一份最小 CSS；字型檔本身由 Next 在此模式下以網址字串代替，不會真的下載。
const css = `/* latin */
@font-face {
  font-family: 'Mock';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/mock/v1/mock.woff2) format('woff2');
  unicode-range: U+0000-00FF;
}
`;

module.exports = new Proxy({}, { get: () => css });
