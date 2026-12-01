# Storio 專案待辦清單與未來優化 (Backlog & Future Improvements)

最後更新：2026-10-28

---

## 📍 最新狀態（2026-10-29）

> 下方各里程碑是 v1.13～v1.16 的歷史紀錄；v1.17 之後的詳細內容見 `client/CHANGELOG.md`。

**App 版本**：iOS v1.23.0（build 29）2026-12-01 已送審（搜尋頁底部列貼底／年份不斷行／提示文字 i18n、Gemini 備援改 gemini-3.5-flash-lite、ops 報表排除清單；**首個以 Next 15 打包的 iOS 版**，Android 這版未打包）。以下為更早的紀錄：iOS v1.20.0（build 26）2026-10-29 已送審（互動事件、匿名帳號灌水修正、分享網址、依賴升級）；v1.19.0（build 25）為目前上線版，含分季收藏（v1.17）、churn-rescue 通知階梯（v1.18）、分享「Saved 假成功」修復與 AI 建議改寫（v1.19）。Android 技術落地完成，Play 送審素材備妥於 `docs/play-store-assets/`，等 Tu 在 Play Console 操作。

**營運觀測（2026-10-27 完成）**：Supabase keepalive（GitHub Actions 每日）、UptimeRobot 6 個監控、Looker Studio 報表（成長／AI 與成本／啟用與留存／活躍／互動／健康）。2026-10-29 起記錄 App／網頁互動事件，並修正匿名帳號灌水。入口與維護見 [`docs/OPS_DASHBOARD.md`](OPS_DASHBOARD.md)。

### 待辦

| 優先 | 項目 | 說明 |
|------|------|------|
| P1 | **iOS v1.20.0（build 26）2026-10-29 已送審，等審核** | ① 分享文字網址修復（`7c3c025`）。② 依賴升級：`next` 14.2.35、Capacitor 7.6.10、`npm audit fix`（`04a54e9`）。③ ✅ iOS App Privacy：AI 第三方處理（2026-10-28）＋ **Usage Data → Product Interaction（2026-10-29 Tu 已補）**，對照表見 `docs/app-store-privacy-answers.md`。④ 互動事件記錄＋匿名帳號灌水修正（openspec `add-engagement-events`）：6 種事件分平台記錄、爬蟲與分享圖服務不建匿名帳號、全 App 只建 1 個匿名帳號、登入後正確搬移訪客收藏。後端、網頁、migration 006／007 已於 2026-10-29 上線（dev／prod 皆已執行）；iPhone XR 實機（連 prod）已驗證 6 種事件皆記為 ios、升級不多建帳號。**iOS 要等新版上架才生效。** |
| P1 | **Bug：訪客收滿 10 部的登入按鈕沒有可用頁面** | 2026-11-09 開發「新用戶首次收藏」時發現（原有問題，非該功能造成）：`GuestLimitModal`（`AddToFolioModal.tsx:393`）的 Apple／Google 按鈕執行 `router.push('/auth?provider=…')`，但 `client/src/app/auth/` 只有 `callback`，沒有 `/auth` 頁面，因此收滿 10 部的訪客沒有可用的登入入口（Email 與其他入口未查）。建議改用首頁 `handleLogin` 的登入分派（原生 Apple／Google、網頁 OAuth），並抽成共用函式一併收斂 `app/page.tsx`、Profile、`GuestSaveCard` 三處重複的登入分派。需先用 `/investigate` 確認重現，再走 TDD。 |
| P3 | /qa（2026-11-09）發現的原有小問題 | ① 熱門書籍清單 React 重複 key（`LnDmngEACAAJ`，同一本書出現兩次）。② 後端熱門書籍快取寫入失敗：`trending_cache_type_check` 違反約束，`book_zh-TW_US` 寫不進去，每次都重打 Google Books，首次載入書籍列約 17 秒（需檢查 `trending_cache` 的 type 約束是否缺 `book_zh-TW_US` 這類值）。③ 其他全螢幕視窗（如單獨使用的 `GuestLimitModal`）若同樣包在首頁 `main.z-10` 內，也會被 FAB 蓋住；`AddToFolioModal` 已於本分支改用 portal 修正。 |
| ✅ | 依賴安全更新（伺服器端完成） | 2026-10-28 完成：刪除 `client/pnpm-lock.yaml`；後端依賴 120→85 行並升級 PyJWT／anyio／certifi／cryptography 等；**FastAPI 0.162.0＋Starlette 1.10.0**（`f785e36`，升級前逐項比對嚴格 Content-Type、null 處理、回應序列化、slowapi 與 CORS，新舊行為一致）；**Puppeteer 25.16.0（Chrome 156、Node 22）**（`1541195`，`puppeteer-service` 漏洞歸零，10 種模板新舊渲染比對一致）；`vitest` 4。Railway 兩服務部署成功、線上渲染正常，Tu 已在 iOS App 實測登入／收藏／編輯／AI 建議與潤飾／AI 搜尋／單張與月回顧分享皆正常。**剩餘**只在 `client/`：`next`、`@capacitor/ios`、`tar` 3 個 critical 與 eslint 工具鏈等 high，全部併入「下次 iOS 發版內容」② |
| P1 | **Next 14.2.35 → 15.5.29 升級：網頁版已驗證，iOS／Android 尚未發版** | 2026-11-13 於分支 `chore/next-15-upgrade` 完成（不升 React，維持 18）。修掉 3 個 critical 與所有 Next high（client 漏洞 12→8，剩 1 high＝`next` 內嵌的 `postcss@8.4.31`，要 Next 16 才解，且只在建置時處理 CSS，不處理不受信任輸入）。**唯一的不相容**：`output: 'export'` 下 Next 15 要求 `app/manifest.ts` 加 `export const dynamic = 'force-static'`，否則 `next build` 失敗（已加）。已驗證：tsc、lint、623 個單元測試、`next build` 19 頁靜態輸出、headless Chromium 載入 10 頁無 console 錯誤。**Tu 於 2026-11-13 合併上線後在手機瀏覽器實測網頁版登入與收藏，沒有問題。** **仍未驗證**：iOS WKWebView 實機（App 內）、Android、網頁版的分享／Recap／通知等其餘登入後流程。**已上架的 iOS App 不受影響**（打包進去的是舊的靜態檔，API 沒變）。**下次發 iOS／Android 前必讀** `CLAUDE.md`「iOS 發佈階段 → Next 15 之後的額外檢查」。 |
| P1 | **下次上版前：App Store 隱私標籤（App Privacy）要重新確認並更新** | 2026-11-13 隱私頁與服務條款改為如實描述（`c1e2aa4`），並在隱私頁 §2 加入「email 可用於帳號通知與回饋邀請，用戶可隨時要求停止」。**待辦（在 App Store Connect 操作，Tu 親自做）：** ① Contact Info → Email Address 的用途目前只勾 App Functionality（帳號與登入）；若確定會用 email 邀請回饋，確認是否要加 Other Purposes（Apple 如何認定回饋信，我無法替 Tu 判斷）。② 對照 `docs/app-store-privacy-answers.md` 逐項核對，修改後同步更新該檔。③ 隱私政策網址指向的網頁版已即時生效；**App 內打包的舊版隱私頁與條款要等下次發版才會換**。④ 隱私頁 §4 現在承諾「不用第三方追蹤、不放廣告、不賣資料、不拿用戶內容訓練 AI」；日後要改變方向，必須先改政策與標籤。⑤ 日後修改隱私頁或條款時，手動更新兩頁的 `Last Updated`（已改成固定日期，不會自動更新）。 |
| ✅ | Railway 部署設定 | 2026-10-28 完成：Watch Paths 已設（`storio_2`→`/server/**`、`worthy-beauty`→`/puppeteer-service/**`，實測未動對應資料夾的 push 會顯示 SKIPPED）；分享圖服務 CORS 已放行本帳號的 Vercel 預覽網址。遺留：`worthy-beauty` 的環境變數 `ALLOWED_ORIGIN`（單數）程式不讀，可刪或改名 |
| ✅ | GitHub 安全功能 | 2026-10-27 已開啟 Dependabot alerts、secret scanning 與 push protection；Dependabot 自動升級 PR 與 code scanning 刻意未開 |
| P2 | 新用戶不收藏 | 2026-10 數據：註冊（含匿名）約 2,588，收藏過的僅約 20 人（⚠️ 2026-10-29 查明分母嚴重灌水：prod 2,778 個匿名帳號中 2,750 個是「一次造訪同一秒建多個帳號」的 bug 產物，392 次爆發，實際造訪約 420 次且含爬蟲；已修，之後看「互動」分頁的真實用戶與 engagement rate）；近 30 天只有 1 人新增收藏，啟用率近期為 0。需要產品面解法（引導、首次收藏流程） |
| ✅ | App 開啟事件記錄 | 2026-10-29 完成：`public.engagement_events`＋`ops.v_engagement_daily`／`v_engagement_rate_weekly`／`v_real_users`，Looker「互動」分頁。報表只算帳號，訪客代號只用於疑似爬蟲來訪次數。設計 `docs/superpowers/specs/2026-10-29-engagement-events-design.md` |
| ✅ | `migrate_guest_data` 權限漏洞 | 2026-10-29 migration 007（dev／prod 已執行）：原函式 SECURITY DEFINER 且開放 PUBLIC 呼叫、不檢查呼叫者，持 anon key 者知道 UUID 即可搬走任何人收藏。現在只能搬到自己、來源須為匿名帳號、anon 不可呼叫。已知取捨：知道某匿名帳號 UUID 的已登入者仍可搬走該匿名帳號的收藏 |
| P2 | 找回卡在匿名帳號的收藏 | 2026-10-29 prod 有 11 個匿名帳號仍有收藏（共 26 筆），部分建立日與正式帳號註冊日相同，疑似舊版登入時搬錯帳號。資料未刪，若用戶反映收藏不見，可人工移轉 |
| ✅ | 訪客事件總量上限／舊列清理／限流 IP 偽造 | 2026-11-01 上線（`62159f8`，migration 008 dev／prod 已執行）：限流 key 取 `X-Forwarded-For` 最右邊一段；未登入 `open` 每個 UTC 日最多 5000 列，超過靜默丟棄；pg_cron 每天 03:15 UTC 刪除超過 365 天的訪客列。已用 prod 實測：偽造 XFF 前段不再繞過 429；手機行動網路（不同 IP）在同一秒我方被擋時仍回 204，計數不共用。另發現單一 Railway 實例的計數約為每分鐘 120 次上下（疑似 2 個 worker 各自計數），屬原有行為。測試殘留：prod 有 1 筆 visitor `00000000-0000-4000-8000-0000000000a1` 的 web open（會被計入疑似爬蟲來訪），約 365 天後由排程清掉 |
| P3 | 互動事件小改進（/review 延後） | 頁面埋點（search／detail_view／browse／open）元件測試；兩個分享 modal 共 8 處 `track('share')` 可收斂；origin→platform 對照抽常數；`useAuth` 改用欄位 selector；event repo 共用 Supabase client；同日重複 `add_collection` 改 upsert ignore；`ops` views 的 `created_at` 索引（資料量大時）；visitor_id 與 user_id 去重碰撞（需知道 UUID）；migration log 空 code 時用 `||` |
| P1 | App Store 16:9 creative asset 上傳 | 2026-10-29 已產出中英文 5244×2950 PNG（`marketing/app-store-screenshots/render-banner.mjs`，輸出在 `out/creative-asset/`，頁首＋搜尋結果共用，重點在 21:9 與 3:2 共同安全區）。待 Tu 在 App Store Connect → Asset Library 上傳並勾「Use header asset in search results」。動機：近期曝光 2,360（+80%）但曝光→產品頁只有 1.6%，搜尋結果素材正對這個瓶頸；只在 iOS 27+ 顯示。已改為只用虛構作品的分享卡（月回顧 SEP 2026＋票根＋書桌），不含真實劇照 |
| P1 | **下次開發上版時：搞定 iOS 27 SDK／Xcode 27 相容性（期限 2027-04）** | 2026-12-01 v1.23.0 Archive 時 Xcode 跳出警告：App 以 iOS 26.5 SDK 建置，**2027 年 4 月起上傳 App Store Connect 必須用 iOS 27 SDK（Xcode 27 以上）**。目前只是預告，v1.23.0 照常上傳。**下一次開發上版時處理，不可拖到期限前才做**，並與下一列的 iPhone Duo 截圖（同為 2027-04）合併進同一版。要查：① Capacitor 7.6.x 能否在 Xcode 27 建置，必要時升級 Capacitor 與各 plugin；② `@codetrix-studio/capacitor-google-auth`（3.4.0-rc.4，更新少，風險最高）是否相容，不行就找替代或自行 patch；③ 新 SDK 的棄用 API 與編譯警告、最低支援版本（deployment target）是否調整；④ Android 不受此限，但 Capacitor 升級會連帶影響，一併驗證。驗收：用 Xcode 27 Archive 成功並通過實機走查（清單見 `CLAUDE.md`「iOS 發佈階段」）。 |
| P2 | iPhone Duo 截圖 | 第三方報導：2027-04 起送審必須附 iPhone Duo 截圖（裝置 2026-10-23 上市）。等 Apple 公布規格後，用現有截圖產線加一組尺寸，排進下一版 |
| P3 | openspec 主規格格式修正 | 15 份 `openspec/specs/*/spec.md` 檔頭仍是變更用的 `## ADDED Requirements`（早期歸檔遺留），openspec 解析不到裡面的需求，之後歸檔若要更新這些能力會被擋。改成 `# <name> Specification`／`## Purpose`／`## Requirements` 即可（2026-10-29 已修 `share-render-route`） |
| P2 | 心得潤飾 prompt 改寫 | v1.19.0 後潤飾輸出仍偏匠氣 |
| ✅ | `nixpacks.toml` 失效 → 改用 `railpack.json` | 2026-10-28 確認 Railway 改用 Railpack，`nixpacks.toml` 未被讀取；改以 `railpack.json` 的 `deploy.aptPackages: ["...", "fonts-noto-cjk"]` 安裝中文備援字型。⚠️ 必須保留 `"..."`，否則會取代 Railpack 偵測的 Chrome 系統函式庫（第一版漏掉，分享圖約 2～3 分鐘無法產生，已修） |
| ✅ | v1.16.0 人物搜尋 4 個 Minor findings | 2026-10-28（`e1d39ad`）：#1 details 遇缺 id／name 的人物、類型改為略過該筆；#2 AI 搜尋 fallback 的人名偵測保留並補測試；#4 類型 chip 依 TMDB 電影／影集類型表對應（原本電影類型查影集永遠 0 筆，線上已驗證科幻 878 現在影集有結果）；#3 見下一列 |
| P3 | 觀察 Google Books 配額 | 自由輸入搜尋會對 Google Books 打兩次（一般＋inauthor），用量翻倍；以目前每週約 34 位上線用戶與前端 debounce，遠低於免費額度，先不改。若 Google Cloud 配額頁接近上限，再改成只在偵測到作者名時才查 inauthor |
| P3 | 雙平台導流頁（Recap 結尾 QR 的長期目標） | 2026-11-11 Tu 決定：年度 Recap 結尾場景的 QR 先指向 App Store（`client/src/lib/recap/download.ts` 的 `DOWNLOAD_URL`）；日後做一頁依裝置導向 App Store／Google Play 的導流頁，上線後更新 `DOWNLOAD_URL` 與 `STORE_LABELS`，並重新產生 `client/public/image/recap/download-qr.png` |
| P3 | 觀察 keepalive 有效性 | keepalive 只讀；若收到 Supabase「即將暫停」警告信，補寫入（做法見維運手冊） |
| P3 | 監控成本複查 | 約 2026-11-24 到 Railway Usage 頁確認監控沒有讓用量明顯增加 |
| 決策 | 預設語言維持 `zh-TW`（2026-11-30，Tu 決定不改） | `useTranslation`（`client/src/hooks/useTranslation.ts`）以 `useState('zh-TW')` 起始，`useEffect` 才依設定或 `navigator.language` 切換，所以英文使用者每頁初次 render 會是中文、約一幀後切成英文（全站共用機制，搜尋頁空狀態在 QA 時量到；**肉眼是否看得見未實測**）。評估過的方案：改預設 `en-US`（只是把閃爍換邊給中文使用者）、`useEffect` 改 `useLayoutEffect`（paint 前同步切換，兩種語言都不閃，一行改動但是全站共用 hook）、初始值直接讀 `navigator.language`（靜態匯出會 hydration mismatch，不採用）。**決定不動**；日後若有人回報英文版閃中文，優先試 `useLayoutEffect`。 |
| P2 | 修好 Playwright e2e（`client/tests/`） | 2026-11-30 Tu 決定要修。現況：未進 CI、落後多版（見 `CLAUDE.md` 測試規範）；`playwright.config.ts` 的 `webServer` 被註解、固定 port 3010。目的：把 jsdom 測不到的版面類驗證固定下來——底部控制列貼底且無海報透出（含 `--sa-bottom` 模擬）、卡片年份不斷行、最後一排不被控制列遮住、中英文提示文字。2026-11-30 QA 用過的做法：以 `page.route` 攔截 `/api/v1/search/**` 回假資料、用 `addStyleTag` 覆蓋 `--sa-bottom`、`channel: 'chrome'` 啟動（本機 Playwright 瀏覽器版本與套件不符）；像素檢查（洋紅海報＋底部 34px 條）可證明無縫隙。localStorage 語言設定 key 是 `storio-settings-storage`。 |

---

## 🎉 里程碑：v1.16.0（2026-07-16 App Store 已上架）

人物/類型搜尋擴充 (add-person-search) 上線，build 18。真機前先跑過 iOS 模擬器 CDP 驗證（見下方功能說明），確認搜尋 chip 跳轉與 push-based 返回動線在真實 WKWebView 下行為正確。

**版號**：v1.16.0（build 18）。送審前已通過：後端 CI 綠、`npm run build:ios` production build 乾淨、iOS 模擬器手動驗證核心動線。2026-07-14 送審，2026-07-16 審核通過並成功發佈。

---

## 🎉 功能：人物/類型搜尋擴充 (add-person-search)（2026-07-13 完成，v1.16.0 送審）

Details 頁的演員、導演、Studio、影視類型（電影/書籍作者）變為可點擊 chips，導向 Explore 搜尋頁顯示相關作品；返回用 `router.push` 回到原 details 頁。Explore 手動輸入人名（中英文皆可）也能自動偵測並回傳該人物完整作品清單，不需先知道要點哪裡。

- **後端**：details response additive 新增 `cast_refs`/`director_refs`/`genre_refs`/`company_refs`（TMDB numeric ID），既有欄位零回歸，已上架 iOS 舊版不受影響。標準搜尋（`GET /search/`）新增人名自動偵測（TMDB `search/multi` + `discover with_people`）與精準參數（`pid`/`cid`/`gid`/`author`），精準參數空結果不觸發 AI fallback。
- **前端**：details 頁 chips（cast/genre 既有 pill 加 onClick；director 由純文字重寫為 chip 列；Studio 由單一公司擴充為完整清單）；`*_refs` 缺失時 chip 降級為不可點純顯示，不壞版。
- **QA 抓到並修復的 bug**：Explore 手動輸入知名人物英文名（如 Christopher Nolan）時，TMDB `search/multi` 混入低相關度同名紀錄片標題，誤判為「標題命中」而不觸發人物 discover——改為優先判斷 `results[0]` 是否為人物，用真實 API 資料驗證修復（現在正確回傳《奧本海默》《星際效應》等作品）。
- **iOS 模擬器驗證**（送審前補跑，headless browser QA 之外的真機環境確認）：details → 點導演 chip → 搜尋結果正確（諾蘭完整作品清單，非誤判的紀錄片）→ 點返回鈕 → 正確回到原 details 頁，`router.push` 返回動線在真實 WKWebView 下行為符合預期。
- **範圍排除（v1 不做）**：書籍 genre（BISAC 分類）點擊、出版社點擊、獨立人物詳情頁。
- Spec：`openspec/changes/archive/2026-07-13-add-person-search/`（已歸檔）；設計文件：`~/.gstack/projects/ziziandydy-storio_2/iTubai-main-design-20260712-103457.md`

---

## 🎉 里程碑：v1.15.1（2026-06-09 送審 App Store）

真機回報兩個潛伏 bug（splash autoplay + 通知用戶名），build 17 已送審。

### ✅ 本批完成

1. **Splash 影片不自動播放**：`SplashScreen.tsx` 加 `videoRef`，在 `useEffect` 強制設 `video.muted = true` 並呼叫 `video.play()`。根因：React `muted` prop 只設 HTML attribute，不設 DOM property，iOS WKWebView autoplay 判斷 DOM property，故自動播放被擋（並出現播放鍵）。
2. **通知文字缺少用戶名稱**：`AppOpenReset.tsx` 從 `useAuth()` 取 `user`，讀 `user_metadata.display_name`（fallback `full_name` → `name` → `''`）傳給 `fetchNotificationState`。根因：第二個參數一直是空字串 `''`。

**版號**：v1.15.1（build 17）。

---

## 🎉 里程碑：v1.15.0（2026-06-07 真機驗證通過）

v1.14.0 上線後真機回報的三個 bug 修復 + 後端測試 CI，已完成並真機驗證。

### ✅ 本批完成

1. **後端測試 CI（P0）**：`.github/workflows/backend-tests.yml`，push/PR 觸發 pytest（dummy env，36 tests）。發版安全網第一層。
2. **導航 bug（P1）**：`AddToFolioModal` 內部導航 `window.location.href` → Next `router.push`，修 Capacitor 靜態 export 下「Go to my Storio 跳首頁」。
3. **通知 Primer polish（P2）**：Primer enable 成功後 `onComplete` 關卡片；`@capacitor/app` `appStateChange` 在 app 回前台重新檢查權限自動同步（修 13.5「deny→系統設定開→回 app 無反應」閉環）。OpenSpec 歸檔。
4. **時區修復（P3）**：方案 C 拆欄位——collections 新增 `archived_date` (date) 純日期欄位，`created_at` 收斂為建立時間。前端 `dateUtils` 全程無時區偏移。修「選 30 顯示 29」（負時區）。含 Supabase migration（dev+prod 已執行）。OpenSpec 歸檔。
5. **額外抓到**：`created_at` 為 None 覆蓋 DB default 成 null 的回歸（模擬器驗證時發現，上線前修掉）。

**版號**：v1.15.0（build 15）。OpenSpec specs 新增 `collection-date-model`、更新 `local-notifications`。

---

## 🚧 v1.14.0 規劃中（等待 v1.13.0 審核通過後實作）

**核心功能**：個人化本機通知（Local Notification）

### 功能概覽

| 功能 | 說明 |
|------|------|
| Log a story 通知 | 距上次典藏 ≥ 3 天時提醒 |
| Folio reflection 通知 | 未評分收藏或心得逾期時提醒 |
| 行為學習時段 | 靜默學習用戶活躍時段，自動調整通知時間 |
| 智慧忽略偵測 | 連續 3 次未回應自動停止該觸發路徑 |
| Permission Primer | 首筆 Storio 後才請求 iOS 通知權限 |
| Profile > Notifications | 主開關 + 兩個類型開關 |

**OpenSpec**：`openspec/changes/local-notifications/`
**PRD**：見 `docs/PRD.md` Section 3.7
**技術決策**：見 `openspec/changes/local-notifications/design.md`

> v1.14.0 不開放使用者自行設定時間與間隔，全部 hardcoded 於 `notification-config.ts`。
> v1.15.x 將視情況加入：Push Notification（n8n）、通知時間自訂 UI。

---

## 🎉 里程碑：v1.13.0 送審 App Store（2026-06-03）

v1.13.0（build 13）修復三個 bug 後送審：編輯 Storio 日期無效、Monthly Recap 書籍圖片（Google Books CORS）、混合搜尋/AI Search 空結果。

### ✅ 本版修復（v1.13.0）

1. **編輯 Storio 日期無效**：`RateAndReflectForm` 補傳 `initialDate`，`handleUpdate` 傳遞 `created_at` 至 API，service 層允許更新 `created_at`。

2. **Monthly Recap 書籍圖片（Google Books）無法渲染**：`MonthlyRecapTemplate` 外部圖片改走後端 proxy，修復 Puppeteer headless Chrome 的 CORS 限制。

3. **混合搜尋 / AI Search 空結果**：
   - 後端：語意搜尋（TMDB Discover / Google Books）空結果時 fallback 到 `fallback_query` 關鍵字搜尋
   - 前端：移除 `isSemanticQuery` 的 `q.length > 12`（避免精確標題誤送 AI endpoint）
   - 前端：keyword 搜尋空結果時自動 fallback 到 `/search/ai`

---

## 🎉 里程碑：v1.0 正式上架 App Store（2026-04-17）

Storio 1.0 正式通過 Apple 審核並上架 App Store。歷經動態島修復、Puppeteer 截圖重構、Apple Sign-In 整合、多次送審拒絕修復（NSCameraUsageDescription、隱私標籤、建構環境變數），最終成功上架。

---

## ✅ 最近完成 (Completed)

1.  **搜尋 Auto 模式改為 Keyword-First** *(2026-07-11)*:
    *   移除 Auto 模式的正則語意預判，改為一律先 keyword 搜尋、依當前分頁過濾後為空才自動 fallback 到 AI。
    *   Keyword 模式改為純關鍵字（空結果顯示 No Results，不再偷打 AI），三模式行為獨立。
    *   Spec：`docs/superpowers/specs/2026-07-11-auto-search-keyword-first-design.md`

1.  **iOS App Store v1.0 正式上架** *(2026-04-17)*:
    *   Build 3 通過 Apple 審查，Storio 1.0 正式上架 App Store。
    *   修復項目：`NSCameraUsageDescription`、`NSFaceIDUsageDescription`、隱私標籤（Name/Email 改為 Authentication）、移除無效測試帳號、修正建構環境變數（build-ios.sh 暫移 .env.local）。
    *   官網新增 Support & FAQ 區塊（修復 Apple Support URL 拒絕問題）。

2.  **iOS App Store 審核被拒修復（Build 2）** *(2026-04-10)*:
    *   **根本原因**：`Info.plist` 缺少 `NSCameraUsageDescription`，Profile 頭像 `<input type="file" accept="image/*">` 觸發相機選項時，iOS TCC crash（Bug Type 309 / SIGABRT）。
    *   **修復**：補齊 `NSCameraUsageDescription`（頭像拍照）與 `NSFaceIDUsageDescription`（Apple Sign-In）。
    *   **版號**：Xcode Build Number 從 1 升至 2，版號維持 1.0。
    *   **策略調整**：改為先 TestFlight 內部測試（相機/FaceID 權限提示驗證），通過後再送審。

2.  **iOS App Store Phase 1：Xcode & Apple Developer 設定** *(2026-04-10)*:
    *   App Icons 所有尺寸填滿（AppIcon.co 生成）。
    *   Bundle ID `com.storio.app` 與 Apple Developer Console 確認一致。
    *   版號升至 `1.0.0`（`package.json` + Xcode Build Number）。
    *   Sign in with Apple Capability 已加入 Xcode Signing & Capabilities。
    *   Deployment Target 確認 iOS 14.0+。
    *   隱私政策 URL `/privacy` 頁面內容確認符合 Apple 審查要求。

2.  **帳號刪除 UAT 測試（add-account-deletion Tasks 4.1~4.3）** *(2026-04-10)*:
    *   測試「清除資料」：`collections` 與 `stories` 紀錄移除，帳號 Profile 保留。
    *   測試「刪除帳號」：Supabase Auth 使用者已不存在，關聯資料同步清除。
    *   驗證多語系切換在 Privacy & Safety 頁面與 Modal 中正確。

3.  **iOS 動態島 UI Bug 修復** *(2026-04-07 真機驗證通過)*:
    *   修復動態島透明穿透問題（safe-area 遮罩、BACK 按鈕、Toast、Modal 關閉鈕位置）。
    *   修復動態島區域透明穿透與返回鍵遮擋問題。
    *   全頁面 QA 掃描通過，真機驗證（iPhone 16 Pro）。

4.  **分享圖片 Puppeteer 微服務 (Share Image Puppeteer Refactor)** *(2026-04-05)*:
    *   以 Railway Puppeteer 截圖微服務（`puppeteer-service/`）完全取代 `html-to-image`，徹底解決 `preserve-3d`、`backdrop-filter` 在 Safari/WKWebView 截圖失真問題。
    *   前端新增 `/share/render` 渲染頁，`ShareModal` 與 `MonthlyRecapModal` 改呼叫 Puppeteer service API。
    *   TTL Cache (`render-cache.ts`) + queue 機制確保不重複截圖、不阻塞 UI。
    *   10 個模板（6 MemoryCard + 4 MonthlyRecap）E2E 驗證全數通過，含繁體中文渲染。
    *   **修復 CJK 字型 Bug**：Puppeteer headless Chrome 在 `uppercase` + CSS 繼承 font-family 組合下無法正確載入 Noto TC 字型。修復方式：所有 CJK + `uppercase` 元素直接設定 `font-serif` / `font-sans`，不依賴繼承。
    *   `3d` 模板 preserve-3d 效果已可正確截圖（原 html-to-image 限制已解除）。

2.  **首次使用引導學習卡 (Onboarding Feature Guide)** *(2026-03-20)*:
    *   新增 `OnboardingGuideModal`：4 張卡片輪播（Embla Carousel + dot indicator 可點擊回上一步）。
    *   新增 `FeatureGuideCard`：Storio / Explore & Collect / Score & Reflect / Recap & Share。
    *   略過 / 底部按鈕使用 `safe-area-inset` 適配 iOS 瀏海 & Home Indicator。
    *   首頁登入流程結束後 400ms 延遲 fade-in，`localStorage` 控制不重複顯示。
    *   Profile → About 新增「如何使用 / How to Use」入口（可重新觀看）。
    *   支援繁中 / 英文雙語，統一使用 `locales.ts`。
2.  **隱私與安全性 (Privacy & Safety)** *(實作完成，待 UAT 驗證)*:
    *   在 Profile 頁面實作 `Privacy & Safety` 子視圖。
    *   實作「清除所有資料」與「刪除帳號」功能，整合後端 API。
    *   採用與 `StoryCard` 刪除一致的 UX，需輸入確認字串 ("CLEAR DATA" / "DELETE ACCOUNT")。
    *   OpenSpec change: `add-account-deletion`（剩 4.1~4.3 UAT 測試任務未完成）
2.  **正式產品介紹頁 (Landing Page Refinement)**:
    *   重構 `index.html` 為沉浸式產品介紹頁。
    *   實作「金探子」滑鼠跟隨光暈、啟動展開動畫。
    *   實作雙語切換 (EN/ZH) 邏輯。
    *   整合「多次觀看紀錄」、「AI 共筆心得」等核心敘事。
    *   展示團隊成員與 Builder 轉型故事。
2.  **Sprint 7 基礎建設 (Native iOS Refactor)** *(路由靜態化完成；iOS 原生部分待 Apple Developer 帳號)*:
    *   **路由靜態化**: ✅ 將 `/details/[type]/[id]` 重構成 `/details?id=...`，確保 `output: 'export'` 成功。
    *   **原生分享整合**: ✅ 導入 `@capacitor/share` 與 `@capacitor/filesystem` 解決 iOS 分享空白問題。
    *   **啟動體驗優化**: 設定 `launchAutoHide: false` 並更換原生 Splash 圖檔為純黑，實現無縫進入動畫。
    *   **動態島適配**: 修正 Header `sticky` 邏輯與安全區域遮罩，防止內容穿透動態島。
    *   OpenSpec change: `ios-static-export-refactor`（Tasks 4.x~7.x 需 Apple Developer 帳號，暫緩）
3.  **Profile 頁面重構 (UX Polish)**:
    *   移除未開發完成的「安全性與隱私」與「通知」。
    *   重構「聯絡我們」為次級頁面 (Sub-view)，支援自動帶入標題的 `mailto:` 功能。
    *   將版號改為動態讀取 `package.json`。
4.  **自動化 Release 流程**: 導入 `standard-version` 實作自動版號升級與 `CHANGELOG.md` 生成。
5.  **訪客登入 Logo**: 修復 `OnboardingModal.tsx` 中損壞的 Logo 路徑。
2.  **描述文字截斷**: 在 `StoryDetailsView.tsx` 實作「查看更多」/「顯示部分」功能。
3.  **隱藏未評分顯示**: 在 `StoryCard.tsx` 中，將尚未評分的項目完全隱藏評分指標。
4.  **重複收藏警告**: 更新 `AddToFolioModal` 與 `DetailsPage`，若已收藏則提示「再次觀看/閱讀」的意圖，而非簡單的警告。
5.  **空白心得設計**: 重新設計 `/collection/[id]` 中的個人心得卡片，使其在沒有內容時依然優雅。
6.  **導覽一致性**: 將首頁的手動 FAB 替換為統一的 `NavigationFAB`，並更新顏色以符合 Storio 美學。
7.  **術語優化**:
    - 將 "Builder" 替換為 "Apprentice"。
    - 英文版統一將 "TV Series" 改為 "Series"。
    - 更新「新增/詳情」按鈕。
8.  **身分驗證與引導 (Auth & Onboarding)**:
    - 實作 Email OTP 登入流程。
    - 優化 Onboarding Modal 佈局 (動態寬度)。
    - 設定 Google/Apple OAuth。✅ Apple Sign-In 已完成（native + web hybrid）。✅ Google Sign-In 已完成（native iOS，v1.1.3）。
9.  **館藏與詳情 (Collection & Details)**:
    - 修復 "Series" 顯示為 "Book" 的 Bug。
    - 實作安全的刪除對話框 (需輸入 "REMOVE")。
    - 支援自訂收藏日期。
    - 優化行事曆視圖 (聚焦當月，為未來留白)。
    - 優化 StoryDetailsView 佈局 (高斯模糊背景、海報下方顯示 Metadata)。
10. **搜尋 (Search)**:
    - 實作手動觸發搜尋 (Enter/點擊)。
    - 修復手機版鍵盤收合問題。
    - 優化輸入框佈局 (右側送出按鈕、針對中日韓語系優化輸入狀態)。
11. **AI 功能**:
    - 加入 OpenAI 作為建議功能的備援。
    - 修復建議渲染邏輯 (傳遞劇情大綱)。
12. **書籍詳情 (Book Details)**:
    - 在檔案區加入 ISBN (可複製)、出版商、頁數資訊。
    - 加入「閱讀指南」(Google Play 連結)。
    - 在媒體區加入「試閱」與封面縮圖。
    - **深度客製化分享 (Share & Export)**:
        - 實作 `ShareModal` 提供即時預覽、內容開關。
        - 比例切換: 暫時隱藏 4:5 與 1:1，專注於 9:16 (IG Story) 最佳體驗。
        - 按鈕視覺: 移除不自然的金色陰影，改用一致的細邊框發光樣式 (`bg-white/10`)，模板選單改為兩欄 (2-column) 佈局。
    - **視覺模板完成**:
        - **Default**: 模糊背景 + 懸浮卡片。
        - **Pure**: 極簡滿版海報 Overlay (底部 Logo 簡化)。
        - **Ticket**: 復古電影票根 (Logo 簡化)。
        - **Retro TV**: CRT 螢幕效果，支援 "TV Series" 標籤。
        - **Shelf**: 深色圖書館背景，評分移至上方，心得移至下方浮水印卡片。
        - **Desk (New)**: 桌面平放視角 (`desk_bg.jpg`)，書本完美置中，文字與評分完全移出書本封面，展現極致寫實感。
    - **統一設計**: 全模板導入 **Stamp Rating (印章評分)** 元件。
    - **原生分享**: 整合 Web Share API，支援 iOS/Android 原生分享選單。
14. **測試強韌性 (Test Robustness)**:
    - 重構 Playwright 測試 (`guest_limit`, `search_and_collect`) 以支援多語系環境與 UI 動畫等待。
15. **Sprint 5.5 UI/UX 細節優化 (Terminology & Consistency)**:
    - **多國語系字串與術語統一**:
        - "加入" 動作統一為 "Add to Storio" / "加入"。
        - 切換頁籤的 "Search" 改為 "Explore" / "探索"。
        - 撰寫心得統一為 "Reflection" / "心得" (取代 Note/Inscribe)。
        - 英文版社群評分顯示 "Rating"，中文顯示 "評分"。
    - **視覺與排版修正**:
        - 針對未評分卡片的金色呼吸字串從 `RATE` 改為 `SCORE`。
        - 詳情頁 (`StoryDetailsView`) 重新接回後台 `public_rating` 資料，顯示社群評分 (Star icon)。
        - 強制將撰寫心得 (`RateAndReflectForm`) 的輸入框與 AI 潤飾限制在 100 字 (含字數計數器)。
        - 館藏 ID 前綴由 `FOLIO_REF_` 簡化為 `REF_`。
        - 修正首頁 `HeroStats` 與 `RateAndReflectForm` 按鈕中 Hardcoded 寫死的英文字串，全面接入 `locales.ts`。
    - 實作 PWA 支援，使用者可將 Web App 加入主畫面。
17. **Sprint 7 基礎建設 (Native iOS Refactor)**:
    - **動態網路適配**: 實作自動偵測與綁定區網 IP 腳本 (`get-ip.js`)，解決 iOS Simulator / 真機測試時跨網段的 CORS 與連線失聯問題。
    - **iOS 模擬器除錯**: 排除了 503 Backend 無法回傳 CORS Headers 的假錯覺，確保 `cap sync` 與 Xcode 的靜態資源更新流程順暢。
    - **原生視覺優化**: 取代預設 Capacitor Splash Screen 與 Icon。實作 `NativeSplash.hide()` 以無縫銜接 Web 端飛入動畫。
    - **路由降級策略**: 將原有的 Next.js App Router 的動態路由 (`[id]`) 完全重構成依賴 Query Parameters 的靜態頁面，使得 `output: 'export'` 能夠 100% 成功。

## 🚀 SPRINT 5: 深度客製化分享 (已完成大部分核心功能)
- [x] **分享控制中心**: 實作 `ShareModal` 提供即時預覽、比例切換 (9:16, 4:5, 1:1) 與內容開關。
- [x] **主視覺模板**:
    - [x] **預設模糊 (Default Blur)**
    - [x] **純海報 (Pure Image)**
    - [x] **電影票根 (Cinema Ticket)**
    - [x] **3D立體書 (3D Paperback)**: 包含書櫃環境與厚度優化。
    - [x] **復古電視 (Retro TV)**: 新增模板。
- [x] **典藏容量限制 (Guest Limit Upsell)**: 完成訪客 10 筆上限與引導註冊流程。
- [x] **原生分享 (Native Sharing)**: 整合 Web Share API。

### 🔒 Security & Reliability (Wave 3 Deferred — 2026-03-24)

> 以下項目來自 security-hardening change Wave 3，已分析影響範圍與嚴重度。

- [x] **[REL-1] 環境變數啟動驗證 (Env Var Startup Validation)** *(已完成 2026-03-24)*
  - **說明**：`TMDB_API_KEY`、`SUPABASE_URL`、`SUPABASE_ANON_KEY` 缺少時，服務仍正常啟動，直到第一次請求才會拋出錯誤（Supabase 連線失敗 / TMDB API 401）。
  - **影響範圍**：所有 API endpoints，Railway 部署後偵錯困難。
  - **Severity**：`Medium` — 不影響正常運行的使用者，但部署時若漏設 env var 會造成所有功能靜默失效，難以即時察覺。
  - **修復方向**：在 `server/app/main.py` 的 FastAPI `lifespan` startup event 中驗證必要 env var，缺少時立即 `raise RuntimeError` 中止啟動。

- [x] **[REL-2] datetime 解析容錯 (datetime.fromisoformat Error Handling)** *(已完成 2026-03-24)*
  - **說明**：`server/app/repositories/collection_repo.py:110` 使用 `datetime.fromisoformat()` 解析 Supabase 回傳的 `created_at`，若欄位為 `None` 或格式異常（如時區字串差異），直接拋出 `ValueError` / `TypeError`，導致整個 API call 500。
  - **影響範圍**：`GET /api/v1/collection/` — 館藏列表頁面完全無法載入。
  - **Severity**：`Medium-High` — 資料異常時影響核心功能，使用者看到空白頁面且無有意義的錯誤訊息。
  - **修復方向**：對所有 `datetime.fromisoformat()` 呼叫加入 `try/except (ValueError, TypeError)`，解析失敗返回 `None`，上層 service 層以 `None` 作為預設值排序。

### 🐛 Known Issues (Bugs to Fix)
- [x] **分享「Saved」但相簿沒圖 (Fake Saved on Native)**: *(已修復 2026-10-03，v1.19.0 build 25 已於 2026-10-07 確認上線)* `ShareModal`/`MonthlyRecapModal` 的 Download 用 `<a download>` + blob URL，在 iOS WKWebView 無效但仍顯示 Saved。→ 原生 App 移除 Download 鈕，分享鈕改「Share / Download」，由系統分享面板的「儲存影像」存進相簿；網頁桌面保留 Download。
- [x] **分享渲染佇列 4 個 bug**: *(已修復 2026-10-03，補 121 項前端測試時挖出)* ① 開啟後 1.5s 重複渲染整輪並 revoke 畫面上的圖；② 渲染途中切換模板，被選的模板被 `slice(1)` 誤刪而卡在「請稍候」；③ 月回顧在統計資料到達前以空資料渲染並快取，導致分享空白圖；④ 快取過期（5 分鐘）後按分享毫無反應。
- [ ] **「心得潤飾」prompt 匠氣 (Refine Reflection Prompt)**: `refine_reflection` 的 prompt 要求 "more insightful / expand even short thoughts into meaningful sentences"，會把「看完哭了，推。」改成「深深觸動了我的心…真誠推薦給每個人」——文謅謅且擅自加內容。建議比照心得建議的做法重寫：保留使用者原意與口氣、只順稿、不加新觀點、不拉長，並補測試。
- [ ] **iOS App Privacy 聲明漏報 AI 資料流**: 「心得建議／潤飾」會把作品標題、簡介與使用者心得文字送到 Gemini / OpenAI 第三方處理，但 iOS App Privacy 只聲明 Email/Name（Authentication）。Google Play Data Safety 已補上，iOS 之後應回頭補正。**已併入「下次 iOS 發版內容」③（送審前處理）。**
- [x] **分享預覽與匯出圖片空白 (Share Image Blank Issue — Round 2)**: *(已修復 2026-03-20)*
  - **Root Cause 1**：`proxy.py` 手動設定 `Access-Control-Allow-Origin: *` 與 `CORSMiddleware` 的 `allow_credentials=True` 產生規範衝突，導致 Safari 拒絕 CORS 回應。→ 已移除手動 Header。
  - **Root Cause 2**：`3d` 書架模板使用外部 Unsplash URL 作為 CSS `background-image`，繞過 Proxy 機制，`html-to-image` 無法安全抓取，觸發 Tainted Canvas。→ 已下載圖片至本地 `library_bg.jpg` 並改為 `<img>` 標籤。
  - **加強**：新增 `SHARE_DEBUG` 全流程 log（6 個環節）與空白圖自動偵測，方便未來真機除錯。
- [x] **`3d` 書架模板截圖視覺失真 (CSS 3D Transforms)** *(已修復 2026-04-05)*: 改用 Puppeteer 微服務截圖後，`preserve-3d` 透視效果完整保留，3D 書本視覺正常。`html-to-image` 限制已解除。
- [x] **行事曆視圖進入時跳至一月 (CalendarView Month Jump Bug)**: *(已修復 2026-03-20)* IntersectionObserver 在掛載瞬間觸發 `loadMoreMonths('prev')`，將舊月份 prepend 至頂部，導致頁面跳回最舊月份。→ 新增 `isScrollReadyRef`，等初始 `scrollIntoView` 完成後才開放 Observer 觸發。

## 📅 SPRINT 6: 月度回顧與擴充功能 (已完成核心分享機制)
- [x] **月度回顧**: 實作行事曆視圖的總結分享 (Instagram 貼文格式)。

## 🔮 未來開發事項 (Future Roadmap)
- [ ] **分享格式擴充**: 實作不同比例的圖片分享 (Portrait 4:5, Square 1:1)。
- [x] **智慧提醒 (Notifications)**: ✅ 已完成（v1.14.0，見 `docs/PRD.md` Section 3.7 與 `openspec/changes/archive/`）。
- [ ] **影像辨識 (Vision AI)**: 支援上傳票根或截圖，自動辨識並快速加入 Memory。
- [ ] **新增類別 (Shows)**: 擴充系統以支援「展演 (Show)」類別（如表演、劇場、演唱會等），包含搜索與建立 Memory。評估結論見 `~/.gstack/projects/ziziandydy-storio_2/iTubai-main-design-20260712-103457.md`（擱置中，重啟門檻：Ticketmaster TW API 覆蓋率 spike 或 3+ 用戶明確需求）。
- [x] **Apple Sign-in**: ✅ 已完成（2026-04-05）。Hybrid 方案：iOS 原生用 Face ID（`@capacitor-community/apple-sign-in` + `signInWithIdToken`），Web 用 OAuth redirect。GitHub Actions 每 5 個月自動更新 JWT Secret Key。
- [x] **智慧搜尋 (AI Search)**: ✅ 已完成（v1.13.0 起上線 Auto/AI/Keyword 三模式搜尋；v1.16.0 擴充人物/類型 chips 探索，見上方 add-person-search 條目）。
- [x] **分季收藏 (Seasons)**: 讓使用者可以自由新增影集的不同季別，例如只將已觀看的第 1~5 季加入收藏，而尚未觀看的第 6~8 季則保留。✅ 已完成（v1.17.0，2026-08-02 送審上架）。
- [x] **心得建議改寫 + 換模型 (AI Reflection Suggestions)**: ✅ 已完成（後端 2026-10-03 上線，前端隨 v1.19.0 build 25，2026-10-07 確認 App 已上線）。建議改為口語短句（隨機角度、禁問句與「適合…／Best watched when…」推薦公式、規則過濾），`/api/v1/ai/suggestions` 新增選填 `media_type`/`rating`；「心得建議」與「心得潤飾」改用 `gemini-3.1-flash-lite`（約 0.9 秒，成本約 2.5 Flash 的十分之一），建議備援順序 Flash-Lite → 2.5 Flash → OpenAI。
- [x] **行銷素材產線**: ✅ IG Story 15 秒廣告影片（三受眾版＋優雅版）與 App Store 6.5 吋截圖（en-US / zh-Hant 各 6 張），原始碼在 `marketing/`；第三方海報與成品 MP4 不進公開 repo。待辦：用繁中介面重截元件，替換繁中截圖裡殘留的英文介面。
- [ ] **Android 版本上架**: 技術落地已完成（Capacitor Android 整合、Google 登入、CORS、圖示/啟動畫面、Play App Signing、target API 36 升級，皆已模擬器驗證）。Google Play 上架送審的 spec/plan 已寫好，素材（圖示/feature graphic/截圖/文案/Data Safety 對照表）已產出於 `docs/play-store-assets/`。**卡在 Play Console 帳號的裝置驗證關卡**——「Verify that you have access to an Android mobile device」需要實體 Android 手機安裝 Google Play Console App 掃碼驗證，才能解鎖建立 App，等使用者取得實體機後繼續。

## 🎨 UI/UX 優化 (UI/UX Polish)
- [x] **多次觀看記錄 (Multi-View)**: 已確立設計方向，針對重複觀看同一作品，將建立**多張獨立的 Memory Card**。
- [x] **社群功能**: 目前確認**沒有社群發佈的規劃**，專注於個人典藏室體驗。
- [x] **社群功能**: 目前確認**沒有社群發佈的規劃**，專注於個人典藏室體驗。