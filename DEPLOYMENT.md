# 🚀 Vercel 部署指南

本專案配置了自動部署到 Vercel，當你推送到 GitHub 後會自動觸發部署。

## 📋 部署前準備

### 1. 取得必要的 API Keys

#### OpenAI API Key（GPT-4o-mini）
1. 前往 https://platform.openai.com/api-keys
2. 登入或註冊帳號
3. 點擊「Create new secret key」
4. 複製 API Key（格式：`sk-proj-...`）
5. **重要：** 請妥善保管，不要提交到 Git

#### Google Maps API Key
1. 前往 https://console.cloud.google.com/google/maps-apis
2. 建立或選擇專案
3. 啟用以下 API：
   - Maps JavaScript API
   - Geocoding API
   - Places API（可選）
4. 前往「憑證」頁面
5. 建立 API 金鑰
6. 複製 API Key（格式：`AIzaSy...`）
7. **建議：** 設定金鑰限制（HTTP referrer 或 IP 限制）

### 2. 連接 GitHub 到 Vercel

1. 前往 https://vercel.com
2. 使用 GitHub 帳號登入
3. 點擊「Import Project」
4. 選擇你的 `paris-tour` repository
5. Vercel 會自動偵測到 `vercel.json` 配置

### 3. 設定環境變數

在 Vercel 專案設定中：

1. 進入「Settings」→「Environment Variables」
2. 新增以下變數：

| 變數名稱 | 值 | 說明 |
|---------|-----|------|
| `OPENAI_API_KEY` | `sk-proj-xxxxx` | OpenAI API 金鑰 |
| `GOOGLE_MAPS_API_KEY` | `AIzaSyxxxxx` | Google Maps API 金鑰 |
| `NODE_ENV` | `production` | 環境設定（自動） |

3. 確認所有環境都勾選（Production, Preview, Development）

## 🔧 本地開發

### 安裝 Vercel CLI

```bash
npm install -g vercel
```

### 設定本地環境變數

複製 `.env.example` 為 `.env`：

```bash
cp .env.example .env
```

編輯 `.env` 填入你的 API Keys：

```env
OPENAI_API_KEY=sk-proj-your-key-here
GOOGLE_MAPS_API_KEY=AIzaSy-your-key-here
```

**重要：** `.env` 已加入 `.gitignore`，不會被提交到 Git

### 本地測試

```bash
# 使用 Vercel 開發伺服器
vercel dev

# 或使用簡單的 HTTP 伺服器（Serverless Functions 將呼叫已部署的 API）
python -m http.server 8000
```

訪問：http://localhost:3000（使用 vercel dev）

## 📤 部署流程

### 自動部署（推薦）

每次推送到 GitHub 會自動觸發部署：

```bash
git add .
git commit -m "Add AI assistant feature"
git push origin claude/tourist-map-guide-planning-01DJQ2J9P4GfT6wZJ4tUd5zG
```

Vercel 會：
1. 自動偵測推送
2. 建置專案
3. 部署 Serverless Functions
4. 部署靜態檔案
5. 提供預覽 URL

### 手動部署

```bash
# 部署到 production
vercel --prod

# 部署到 preview（測試用）
vercel
```

## 🏗️ 專案架構

```
paris-tour/
├── api/                      # Vercel Serverless Functions
│   ├── ai-suggestions.js     # AI 景點推薦 API
│   └── geocode.js            # 地址轉座標 API
├── assets/
│   ├── css/
│   │   └── ai-assistant.css  # AI 助手樣式
│   └── js/
│       └── ai-assistant.js   # AI 助手前端邏輯
├── *.html                    # 靜態網頁
├── vercel.json               # Vercel 配置
└── .env.example              # 環境變數範例
```

## 🔗 API Endpoints

部署後可使用以下 API：

### AI 景點建議
```
POST https://your-project.vercel.app/api/ai-suggestions
Content-Type: application/json

{
  "city": "Paris",
  "query": "推薦必去景點",
  "language": "zh-TW"
}
```

### 地址轉座標
```
GET https://your-project.vercel.app/api/geocode?address=Eiffel+Tower+Paris
```

## ✅ 部署檢查清單

- [ ] 取得 OpenAI API Key
- [ ] 取得 Google Maps API Key
- [ ] 連接 GitHub repository 到 Vercel
- [ ] 在 Vercel 設定環境變數
- [ ] 推送程式碼到 GitHub
- [ ] 等待自動部署完成（約 2-3 分鐘）
- [ ] 訪問 Vercel 提供的 URL 測試功能
- [ ] 測試 AI 景點推薦功能
- [ ] 測試地圖標記功能

## 🐛 常見問題

### 1. API 回傳 500 錯誤
**原因：** 環境變數未設定
**解決：** 在 Vercel 設定頁面檢查 `OPENAI_API_KEY` 和 `GOOGLE_MAPS_API_KEY` 是否正確

### 2. CORS 錯誤
**原因：** 跨域請求被阻擋
**解決：** Serverless Functions 已設定 CORS headers，確認使用正確的 API endpoint

### 3. 本地開發無法呼叫 API
**原因：** `.env` 檔案未設定
**解決：** 複製 `.env.example` 為 `.env` 並填入 API Keys

### 4. 部署成功但功能無法使用
**原因：** JavaScript 檔案路徑錯誤
**解決：** 檢查瀏覽器 Console，確認所有 JS/CSS 檔案都正確載入

## 💰 成本估算

### OpenAI GPT-4o-mini
- **價格：** $0.15/1M input tokens, $0.60/1M output tokens
- **每次搜尋：** 約 $0.001（台幣 0.03 元）
- **每月 1000 次：** 約台幣 30 元

### Google Maps API
- **Maps JavaScript API：** 每月 $200 免費額度
- **Geocoding API：** 每月 $200 免費額度
- **一般使用：** 免費額度通常足夠

### Vercel
- **Hobby 方案：** 免費
- **Serverless Functions：** 每月 100GB-hrs 免費
- **頻寬：** 每月 100GB 免費

**總結：** 對於個人專案，基本上是免費的！

## 📊 監控與分析

### Vercel Dashboard
1. 前往 https://vercel.com/dashboard
2. 選擇你的專案
3. 查看：
   - 部署狀態
   - 函式執行次數
   - 錯誤日誌
   - 效能指標

### 檢查日誌
```bash
vercel logs your-project-url
```

## 🔐 安全性建議

1. **不要提交 API Keys 到 Git**
   - 已加入 `.gitignore`：`.env`
   - 只使用環境變數

2. **限制 Google Maps API Key**
   - 設定 HTTP referrer 限制
   - 只允許你的網域

3. **監控 API 使用量**
   - 定期檢查 OpenAI 和 Google Cloud 使用量
   - 設定預算警報

4. **Rate Limiting**
   - 考慮在 Serverless Functions 加入 rate limiting
   - 防止濫用

## 📚 相關資源

- [Vercel 文件](https://vercel.com/docs)
- [Vercel Serverless Functions](https://vercel.com/docs/functions)
- [OpenAI API 文件](https://platform.openai.com/docs)
- [Google Maps API 文件](https://developers.google.com/maps/documentation)

## 🎉 完成！

部署完成後，你的專案將擁有：
- ✅ 自動部署功能
- ✅ AI 智能景點推薦
- ✅ 互動式 Google Maps
- ✅ 響應式設計
- ✅ 全球 CDN 加速

有問題？查看 Vercel 的部署日誌或開啟 issue！
