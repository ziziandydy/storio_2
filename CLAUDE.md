# CLAUDE.md — Storio 2 開發指引

> 本文件為 Claude Code 在 Storio 2 專案中的核心指引。開始任何工作前請務必閱讀。

---

## 語言規範

- 所有對話、文件、程式碼註解一律使用**繁體中文 (zh-TW)**。
- 語氣：專業、精簡、充滿創造力。

---

## 專案概覽

**Storio** 是一個「沉浸式個人典藏室」App，核心概念：**"Collect stories in your folio"**。
使用者可以典藏電影、影集、書籍，撰寫心得，並生成精美的分享圖片。

---

## 技術棧

| 層級 | 技術 |
|------|------|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| Native Wrapper | Capacitor (iOS) |
| Backend | FastAPI (Python) — Railway 部署 |
| Database & Auth | Supabase (PostgreSQL + Anonymous Auth) |
| Landing Page | `index.html` (Tailwind CDN，GitHub Pages) |

---

## 目錄結構速覽

```
storio_2/
├── client/src/
│   ├── app/            # Next.js 路由 (auth, collection, details, profile, search)
│   ├── components/     # 可複用 UI 元件
│   ├── hooks/          # 客製化 React Hooks
│   ├── lib/ & utils/   # 工具函式庫與 API client
│   └── store/          # 狀態管理
├── server/app/
│   ├── api/v1/endpoints/   # Controller 層 (ai, collection, details, search)
│   ├── services/           # Service 層 (業務邏輯)
│   ├── repositories/       # Repository 層 (Supabase 讀寫)
│   └── schemas/            # Pydantic Models
├── docs/               # PRD, Wiki, Backlog, Sprint Specs, OPS_DASHBOARD（營運觀測維運手冊）
├── marketing/          # 行銷素材產線：IG Story 廣告影片 (ig-story-15s)、App Store 截圖 (app-store-screenshots)
├── openspec/           # OpenSpec 變更提案 (changes/, specs/)
└── GEMINI.md           # 專案核心規範 (必讀)
```

---

## 開發前必讀清單

1. **`docs/StorioWiki.md`** — 了解架構脈絡、元件關係、上下游依賴（每次開發前必讀）
2. **`GEMINI.md`** — 術語規範、視覺設計規則、開發標準
3. **`docs/BACKLOG.md`** — 確認當前任務優先級與已知 Bug
4. **`docs/PRD.md`** — 確認產品規格邊界
5. **`docs/DEV_SETUP.md`** — 啟動開發環境的正確指令
6. **`docs/OPS_DASHBOARD.md`** — 營運報表、keepalive、監控的入口與維護（動到 `server/migrations/` 的 `ops` views 或監控時必讀）

---

## 後端架構規範

嚴格遵守三層架構：

```
Controller (endpoints/) → Service (services/) → Repository (repositories/) → Supabase
```

- 禁止在 Controller 層直接操作資料庫。
- 使用 Pydantic Schema 進行 API 資料驗證。

---

## 核心 UI 元件

| 元件 | 用途 |
|------|------|
| `StoryCard` | 支援呼吸燈提示的收藏卡片 |
| `StoryDetailsView` | 共用詳情展示 (Backdrop-First 設計) |
| `RateAndReflectForm` | 評分與心得表單 (含 AI 潤飾，心得上限 300 字) |
| `ShareModal` | 分享圖片生成 (多模板：Default/Pure/Ticket/RetroTV/Shelf/Desk)；原生 App 只有「Share / Download」一顆鈕（走系統分享面板儲存影像，**不可用 `<a download>`**，WKWebView 無效），網頁桌面保留 Download |
| `MonthlyRecapModal` | 月回顧分享（Calendar/Collage/Waterfall/Shelf），與 `ShareModal` 共用 `useProgressiveRenderQueue` 與同一套分享/儲存邏輯 |
| `NavigationFAB` | 浮動操作按鈕 (取代底部導覽列) |
| `OnboardingGuideModal` | 首次使用功能學習卡 (4 張卡片輪播，localStorage 控制，safe-area 適配) |
| `AppOpenReset` | 本機通知核心 (掛於 layout，app 開啟時記錄 engagement、重排程通知、判斷 Primer/Banner) |
| `NotificationPrimerCard` | 新用戶通知權限請求底部卡片 |
| `NotificationBanner` | 舊用戶升級通知引導 Banner |

---

## 視覺設計系統

- **主色**: `#0d0d0d` (Folio Black), `#121212` (Card Surface), `#c5a059` (Storio Gold)
- **設計哲學**: Backdrop-First，純黑 Loading 背景 (`bg-[#000000]`)
- **行動優先**: 優先適配 iPhone 16 Pro，FAB 作主操作，Profile 圖示右上角
- **佈局**: 首頁橫向滑動、館藏頁 Bento Grid、詳情頁沉浸式

---

## 術語規範（嚴格執行）

| 禁止使用 | 應使用 |
|----------|--------|
| Desert, Pyramid, Sand, Dig | Folio, Stories, Memories |
| Bricks, Excavation | Collections, Items |
| Note / Inscribe | Reflection / 心得 |
| Builder | Apprentice |
| TV Series | Series |

---

## 可用 Skills

```
# 流程管理 (superpowers)
superpowers:brainstorming           # 新功能前必用：探索需求、對齊設計方向
superpowers:writing-plans           # 將 spec 拆解為實作步驟
superpowers:executing-plans         # 按計畫執行，含 review checkpoints
superpowers:test-driven-development # TDD 流程：先測試再實作
superpowers:systematic-debugging    # 遇到 bug 時系統化排查（無 browser 需求）
superpowers:verification-before-completion # 宣告完成前必跑驗證
superpowers:requesting-code-review  # 完成後請求 code review
superpowers:receiving-code-review   # 謹慎評估 review 意見
superpowers:dispatching-parallel-agents    # 並行派遣獨立任務
superpowers:using-git-worktrees     # 建立隔離功能分支
superpowers:finishing-a-development-branch # 決定如何整合完成的分支

# OpenSpec 工作流
openspec-propose                    # 新功能提案（生成 proposal/design/specs/tasks）
openspec-apply-change               # 執行 OpenSpec 任務
openspec-explore                    # 探索模式（思考夥伴）
openspec-archive-change             # 歸檔已完成的變更

# gstack — 瀏覽器 QA 與部署驗證（已安裝於 ~/.claude/skills/gstack）
gstack                              # headless Chrome 操控：截圖、驗部署、dogfood 流程
/qa                                 # 自動 QA：headless browser 找 UI bug → 自動修 → commit
/review                             # Pre-landing code review（SQL 安全、LLM trust boundary）
/investigate                        # 系統化 debug（含 browser 截圖存證）→ 取代或補充 systematic-debugging
/ship                               # 本專案不用於發版（見下方 Skill routing），會與 standard-version 衝突
/office-hours                       # 腦力激盪：YC 六個 forcing questions 幫助釐清需求與價值（用在 brainstorming 前）
/plan-ceo-review                    # CEO 視角 plan review：挑戰前提、找 10-star 產品、確認方向夠大膽
/plan-eng-review                    # Eng Manager 視角 plan review：架構、資料流、edge cases、測試覆蓋

# 領域技術
react-expert                        # 從 React 原始碼與測試研究某個 API（寫文件用，非日常開發）
supabase-postgres-best-practices    # PostgreSQL schema & RLS 設計
tdd                                 # TDD 最佳實踐
user-journeys                       # 使用者旅程分析
wireframe-prototyping               # UI 原型設計（視覺確認）
find-skills                         # 尋找新技能
```

## Skill routing（技能路由）

請求符合下列情境時，先用 Skill 工具呼叫對應技能，再動手。新功能一律先走下方「新功能開發流程」，路由規則不取代它。

- 新功能、改變行為 → `superpowers:brainstorming`（方向不確定時前面再加 `/office-hours`）
- Bug、錯誤、非預期行為 → `/investigate`（純程式碼問題可用 `superpowers:systematic-debugging`）
- 想確認網頁或 UI 是否正常 → `/qa`
- 合併或 push 前檢查 diff → `/review`
- 方向、範圍有疑慮 → `/plan-ceo-review`；架構複雜 → `/plan-eng-review`
- 部署後 smoke test → `/gstack` browse
- 宣告完成前 → `superpowers:verification-before-completion`

**不要用 `/ship` 發版**：iOS 發版走「iOS 發佈階段」的 `npm run release` → `ios:sync` → `build:ios` 流程，`/ship` 會自行改 VERSION 與 CHANGELOG，與 standard-version 衝突。

---

## 測試規範

- 遵循 **TDD**（先寫測試再實作）
- **後端**: Pytest — `server/tests/`。會走到 Gemini/OpenAI 備援路徑的測試，必須 patch 清空 `OPENAI_API_KEY`，否則本機 `.env` 的 key 會讓測試真的打外部 API
- **前端單元/元件**: Vitest — `client/src/**/__tests__/`（`cd client && npm test`；元件測試檔頂端加 `// @vitest-environment jsdom`，使用 `@testing-library/react`）。目前未進 CI
- **前端/E2E**: Playwright — `client/tests/`（2026-12-01 起進 CI：`.github/workflows/frontend-e2e.yml`，client/** 變更時於 push main／PR 執行；以 dummy env 建 static export 後伺服 `out/`，API 全以 `page.route` 攔截。本機 `npx playwright test` 會自動啟動 dev server。版面類驗證（底部列貼底、文字不斷行）放這裡，jsdom 量不到）。CI 建置用 `client/e2e-ci/google-fonts-mock.js` 離線假字型；Next 大版本升級時留意 `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` 是否仍可用
- 原則上禁止為了讓測試通過而 mock 資料庫；惟**現有後端測試實際以 mock（MagicMock/AsyncMock）為主**，與此原則有落差，待後續釐清是否導入測試用 Supabase 專案。

### CI（發版安全網）

- `.github/workflows/backend-tests.yml`：push 到 main 或 PR 且 `server/**` 變更時，自動跑後端 pytest。
- 後端測試用 **dummy env** 執行（測試全 mock，不連真實 Supabase）。詳見 `docs/DEV_SETUP.md` §5。
- **規則**：後端 CI 綠才發版。完整鏈路：改 code → CI 綠 → `npm run release` → `ios:sync` → `build:ios` → Archive → 送審。

---

## 新功能開發流程

新功能或會改變產品行為的任務，依序走以下流程；標「可選」的步驟視情況決定。Bug 修復走本節最後的簡化流程，文件、研究、設定類工作不適用。

### 設計階段
1. **`/office-hours`（可選）** — 新功能方向不確定時，先用 YC 六個 forcing questions 釐清需求
2. **`superpowers:brainstorming`** — 探索需求，對齊設計方向（**禁止在此步驟前寫任何程式碼**）
3. **`wireframe-prototyping`** — 若涉及 UI 變更，先視覺確認
4. 閱讀 `docs/StorioWiki.md` 確認架構脈絡，確認 `GEMINI.md` 術語規範
5. **`openspec-propose`** — 將 brainstorming 結論正式化為 proposal/design/specs/tasks
6. **`/plan-ceo-review`（可選）** — 對方向與範圍有疑慮時，做 CEO 視角的策略確認
7. **`/plan-eng-review`（可選）** — 架構複雜時，在寫程式前先做工程審查

### 實作階段
8. **`superpowers:writing-plans`** — 將 tasks.md 拆解為有依賴關係的實作步驟
9. **`superpowers:using-git-worktrees`** — 建立隔離功能分支
10. **`superpowers:test-driven-development`** — 先寫測試，再寫實作
11. **`openspec-apply-change`** — 按 tasks.md 逐一實作

### 完成階段
12. **`/qa`（gstack）** — 若涉及 UI 變更，headless browser 自動掃 UI bug、截圖存證、自動修復
13. **`superpowers:verification-before-completion`** — 跑全套測試，確認通過才宣告完成；前端變更**push 前必須再跑 `cd client && npx next lint`**（Next build 會 lint 整個 `src/`，含測試檔，漏跑會讓 Vercel 部署失敗）
14. **`/review`（gstack）** — Pre-landing code review（SQL 安全、LLM trust boundary 等）
15. **`openspec-archive-change`** — 歸檔變更

### iOS 發佈階段（每次上傳 TestFlight / App Store 前必跑）

> **版號規範：Semantic Versioning（`MAJOR.MINOR.PATCH`）**
> - `fix:` commits → PATCH（1.1.0 → 1.1.1）
> - `feat:` commits → MINOR（1.1.0 → 1.2.0）
> - `feat!:` 或 `BREAKING CHANGE` → MAJOR（1.1.0 → 2.0.0）
>
> ⚠️ **git tag 與 App Store 版號可能脫節**（直接從 Xcode 上傳、沒走 `npm run release` 時會發生）。發布前先到 App Store Connect 確認當前版號，若 `standard-version` 算出的版號低於實際，用 `npm run release -- --release-as X.Y.0` 手動指定。`ios:sync` 會連 Android 版號一起同步。

16. **版號更新（自動）**：
    ```bash
    cd client
    npm run release:dry   # 預覽版號變化（不實際執行）
    npm run release       # standard-version 自動算版號，更新 CHANGELOG，建立 git tag
    npm run ios:sync      # 同步版號至 pbxproj，遞增 build number，commit
    ```
    - 重新上傳同版本（TestFlight 拒絕時）：`npm run ios:build`
    - 手動指定版號（緊急情況）：`./scripts/bump-version.sh 1.x.x`

17. **重新 build 並 sync（iOS 必須用 build:ios，不能用 build）**：
    ```bash
    npm run build:ios   # ← iOS 專用！暫時移走 .env.local，改用 .env.production（Railway URL）
    # ⚠️ 不可用 npm run build，會把本機 IP bake 進靜態檔案導致 iOS 無法連後端
    ```
    **Next 15 之後的額外檢查（2026-11-13 起；已上架的舊版 App 仍是 Next 14 打包，不受影響）**
    - 網頁版（Vercel）會先於 iOS 用 Next 15；iOS／Android 要到下次打包才換。兩者共用同一個後端 API，升級不改 API 契約。
    - `next build` 的日誌必須出現 `Environments: .env.production`；打包後執行 `grep -rEl "(192\.168|172\.(1[6-9]|2[0-9]|3[01])|10\.[0-9]+)\.[0-9]+\.[0-9]+:[0-9]+" client/out/_next` 應無輸出（有輸出代表本機 IP 被打進去）。
    - 在 `output: 'export'` 下，所有 metadata route（`manifest.ts`、日後的 `sitemap.ts`／`robots.ts`／`opengraph-image`）都要 `export const dynamic = 'force-static'`，否則 build 失敗。
    - 不要為了消除 `npm audit` 而用 `npm audit fix --force`（會直接跳到 Next 16）。Next 16 要另案評估。
    - 網頁驗證只涵蓋未登入頁面與 headless Chromium；**送審前必須用實機（iPhone XR）走一遍**：Apple／Google 登入、訪客收藏、新增收藏、編輯心得、AI 建議、單張與月回顧分享、年度 Recap、通知權限、安全區。Android 同理。
    - `next-env.d.ts` 由 Next 15 自動改寫（多一行 `routes.d.ts` 參考），保留提交，不要還原。

    **送審前必做：重新確認 App Store 隱私標籤（App Privacy）**
    - 對照 `docs/app-store-privacy-answers.md` 逐項核對；功能有新增資料蒐集、第三方服務、email 用途時，同步更新標籤與該檔。
    - 待處理中：2026-11-13 隱私頁 §2 加入「email 可用於帳號通知與回饋邀請」，Contact Info → Email Address 的用途是否要加 Other Purposes，需 Tu 在 App Store Connect 確認（見 `docs/BACKLOG.md`「下次上版前：App Store 隱私標籤」）。
    - 隱私頁（`client/src/app/privacy/page.tsx`）與條款（`terms/page.tsx`）的內容必須與實際行為一致；改內容時手動更新兩頁的 `Last Updated`。App 內打包的是舊版頁面，要等發版才會換。
18. **Xcode Archive** — Product → Archive → Distribute App → App Store Connect → Upload

### 部署驗證階段（每次部署後必跑）
19. **`/gstack` browse** — 部署至 Vercel / Railway 後，headless browser 驗證 production 頁面正常：
    ```bash
    # Frontend smoke test
    $B goto https://storio.andismtu.com
    $B console          # 確認無 JS error
    $B screenshot /tmp/prod-check.png
    $B responsive /tmp/prod-responsive   # mobile / tablet / desktop 三張截圖
    ```

> **Bug 修復**可簡化為：`/investigate`（gstack，有 browser 截圖） 或 `superpowers:systematic-debugging`（純程式碼） → TDD → 實作 → `/qa` 驗證

---

## 部署資源

| 服務 | 平台 | 方案 |
|------|------|------|
| Frontend | Vercel | Hobby |
| Backend | Railway | Free Tier（含 Puppeteer 分享圖服務） |
| Database & Auth | Supabase | Free Tier |

> 注意：Supabase Free Tier 連續 7 天無活動會自動暫停；已有每日 keepalive（`.github/workflows/supabase-keepalive.yml`，只讀）防止，見 `docs/OPS_DASHBOARD.md`。
