
# 🏝️ Island Wanderer - 部署全攻略

這份指南將帶領你將這個 Web App 轉換為真正可以安裝在手機上的原生感 App。

---

## 📅 第一階段：電腦本地執行 (Local)

### 1. 準備工作
- 安裝 [Node.js](https://nodejs.org/) (LTS版本)。
- 建立一個名為 `island-wanderer` 的資料夾。
- 將本專案的所有檔案下載並放入該資料夾。

### 2. 安裝與啟動
打開終端機 (Terminal / CMD)，進入該資料夾後輸入：
```bash
# 安裝所有必要的引擎套件
npm install

# 啟動開發伺服器
npm run dev
```
當你看到網址 `http://localhost:5173` 時，表示電腦版已成功運行！

---

## ☁️ 第二階段：上傳到 GitHub

### 1. 初始化 Git
在同一個終端機視窗輸入：
```bash
git init
git add .
git commit -m "Initial island wanderer app"
```

### 2. 推送到 GitHub
1. 前往 [GitHub](https://github.com/) 登入。
2. 點選 **New Repository**，取名為 `island-wanderer`。
3. 按照 GitHub 給你的指令（通常是兩行 `remote add` 和 `push`）輸入到終端機即可。

---

## 🚀 第三階段：部署到 Vercel (變身 App)

1. 登入 [Vercel](https://vercel.com/)。
2. 點選 **"Add New" -> "Project"**。
3. 連結你的 GitHub 帳號，並選擇剛才上傳的 `island-wanderer`。
4. 點選 **"Deploy"**。
5. Vercel 會給你一個正式網址 (例如 `https://island-wanderer.vercel.app`)。

---

## 📱 第四階段：安裝到手機

1. 在手機上使用 **Safari (iOS)** 或 **Chrome (Android)** 打開你的 Vercel 網址。
2. **iOS**: 點擊「分享」圖示 -> **「加入主畫面」**。
3. **Android**: 點擊選單圖示 -> **「安裝應用程式」**。

**現在，你的小島旅行助手就正式成為一個 App 住在你的手機裡了！✨**
