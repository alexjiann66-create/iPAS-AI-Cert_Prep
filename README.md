# iPAS AI 應用規劃師 考前複習系統

純網頁（HTML／CSS／JavaScript），不需伺服器、資料庫或建置步驟，可直接放在 GitHub Pages。

目前題庫：115 年第一次初級能力鑑定，第一科「人工智慧基礎概論」50 題。

## 功能
- 亂數出題（10／20／50 題），選項順序可打亂
- 網頁作答、送出後評分（單科及格標準 70 分）
- 每題顯示正確答案、各選項說明與考點提醒，並依主題給複習建議
- 接續練習、只練錯題、停止使用（可清除紀錄）

## 放上 GitHub Pages
1. 在 GitHub 建立新的 repository（免費帳號需設為 **Public**），例如 `ipas-ai-quiz`。
2. 點 **Add file → Upload files**，把本資料夾「裡面的內容」拖進去（`index.html` 必須在最上層），按 **Commit changes**。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾 `/ (root)`，按 **Save**。
4. 等幾分鐘，網址為 `https://你的帳號.github.io/ipas-ai-quiz/`，把它發給學生。

`.nojekyll` 是隱藏檔，若沒上傳到也不影響本網站。

## 上線後檢查
首頁出現題庫數量 → 選 10 題 → 送出 → 看到分數與解析 → 按「停止使用」。

## 維護題庫
編輯 `data/questions.js`；`answer` 為 0–3（代表 A–D），`notes` 依 A–D 排列。改完執行 `node tests/check.js`。

## 限制
- 答案存在網頁檔案中，懂技術的人看得到；適合自我複習，不適合正式考試。
- 作答紀錄只存在學生自己的瀏覽器，老師無法彙整成績。
- 解析為輔助教材，非官方內容。
