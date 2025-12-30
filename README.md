# Pixel Art 闖關問答遊戲

一個基於 React + Vite 開發的像素風 (Pixel Art) 闖關問答網頁遊戲。
結合 Google Sheets 作為後端資料庫，透過 Google Apps Script (GAS) 進行題目存取與成績紀錄。

## ✨ 特色
- 🎨 **Pixel Art 風格**：復古街機視覺體驗。
- 🤖 **動態關主**：使用 DiceBear API 生成像素風頭像。
- 📊 **Google Sheets 後端**：題目與成績直接在試算表管理，無需架設伺服器。
- ⚡ **即時互動**：流暢的答題與過關特效。

---

## 🚀 快速開始

### 1. 安裝專案
```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev
```

### 2. Google Sheets 設定 (後端資料庫)
請建立一個新的 Google Sheet，並重新命名兩個工作表 (Tabs)：

#### 工作表 1：`題目`
請依照以下順序設定第一列的標題：
| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| 題號 | 題目 | A | B | C | D | 解答 |

> **注意**：欄位 G (解答) 填寫正確選項的代號 (例如 "A" 或 "B")。

#### 工作表 2：`回答`
用於儲存玩家成績，請依照以下順序設定標題：
| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| ID | 闖關次數 | 總分 | 最高分 | 第一次通關分數 | 花了幾次通關 | 最近遊玩時間 |

---

### 3. Google Apps Script (GAS) 部署
這是連接遊戲與 Google Sheets 的橋樑。

1. 在你的 Google Sheet 中，點選選單的 **擴充功能** > **Apps Script**。
2. 清空編輯器中的內容，將專案中的 `gas-backend.js` 程式碼全部複製貼上。
3. 存檔 (Ctrl + S)。
4. 點選右上角的 **部署** > **新增部署**。
5. 點選「選取類型」齒輪圖示 > **網頁應用程式**。
   - **描述**：Pixel Game Backend (可隨意填)
   - **執行身分**：`我 (你的帳號)`
   - **存取權**：`任何人 (Anyone)` ⚠️ **重要：必須設為任何人，否則前端無法存取**
6. 點選 **部署**，授權程式存取你的試算表。
7. 複製產生的 **網頁應用程式網址 (Web App URL)** (以 `/exec` 結尾)。

### 4. 環境變數設定
在專案根目錄建立或修改 `.env` 檔案：

```properties
# 貼上你的 GAS Web App URL
VITE_GOOGLE_APP_SCRIPT_URL=https://script.google.com/macros/s/你的ID/exec

# 通過門檻 (答對幾題及格)
VITE_PASS_THRESHOLD=3

# 每次遊戲題目數量
VITE_QUESTION_COUNT=5
```

---

## 📝 測試題庫：生成式 AI 基礎知識 (可直接複製到 Google Sheet)

你可以直接複製下表內容（不含標題列），貼上到你的 `題目` 工作表中進行測試。

| 題號 | 題目 | A | B | C | D | 解答 |
|---|---|---|---|---|---|---|
| 1 | 生成式 AI (Generative AI) 的核心功能是什麼？ | 僅能分析數據 | 創造新的內容 (如文字、圖像) | 只能搜尋網頁 | 僅能執行數學運算 | B |
| 2 | 以下哪個模型是著名的語言模型？ | Excel | Photoshop | GPT-4 | Windows | C |
| 3 | 什麼是「Prompt (提示詞)」？ | 電腦病毒的一種 | 用來指揮 AI 生成內容的指令 | 網路連線速度 | 螢幕的解析度 | B |
| 4 | LLM 全名是什麼？ | Large Language Model | Long Lasting Machine | Low Latency Mode | Little Learning Map | A |
| 5 | 下列哪項**不是**生成式 AI 目前常見的應用？ | 撰寫電子郵件 | 生成圖片 | 預知未來股市確切走勢 | 撰寫程式碼 | C |
| 6 | Midjourney 主要用於生成什麼類型的內容？ | Excel 表格 | 圖像 | 音樂 | 純文字報告 | B |
| 7 | ChatGPT 是由哪家公司開發的？ | Google | Apple | OpenAI | Microsoft | C |
| 8 | 在使用生成式 AI 時，什麼是「幻覺 (Hallucination)」？ | AI 看到鬼 | AI 產生看似合理但錯誤的資訊 | AI 螢幕閃爍 | AI 拒絕回答 | B |
| 9 | 訓練大型語言模型通常需要什麼？ | 大量的數據與計算資源 | 一台普通的筆記型電腦 | 僅需連上網路 | 只需要一張顯卡 | A |
| 10 | 為了讓 AI 生成更精確的結果，我們應該？ | 給予模糊不清的指令 | 提供具體且明確的 Prompt | 隨意輸入亂碼 | 使用錯誤的文法 | B |


---

## 🚀 部署到 GitHub Pages

本專案已設定 GitHub Actions 自動化部署流程。

### 1. 準備 GitHub Repository
1. 將專案上傳到 GitHub。
2. 進入 Repository 的 **Settings**。

### 2. 設定 Secrets 與 Variables
進入 **Settings** > **Secrets and variables** > **Actions**。

#### Secrets (機密資訊)
點選 `New repository secret`，新增：
- `VITE_GOOGLE_APP_SCRIPT_URL`: 填入你的 GAS Web App URL

#### Variables (一般變數)
點選 `Variables` 分頁 > `New repository variable` (可選，若不填則由程式預設)：
- `VITE_PASS_THRESHOLD`: 例如 `3`
- `VITE_QUESTION_COUNT`: 例如 `5`

### 3. 開啟 Pages 權限
1. 進入 **Settings** > **Pages**。
2. 在 **Build and deployment** 區塊：
   - Source 選擇 `GitHub Actions`。
3. 程式碼推送到 `main` 分支後，Action 會自動開始建置。
4. 完成後，你可以在 Pages 設定頁面看到部署後的網址！

---

## 🛠️ 開發與建置

```bash
# 開發模式
npm run dev

# 建置生產版本
npm run build
```

