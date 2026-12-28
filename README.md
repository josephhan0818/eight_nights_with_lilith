# 莉莉絲 — 八夜物語（本地可玩版）

> 標題依規劃保留未定；本專案完整實作序章互動新手教學、4 階文學故事牌與圓形指針同階判定、八夜爐火牌局、深夜線索（支援場景差分圖）、入夢現代閃回、單一晨光大廳探索、第六夜 5 擊碎屏破鏡、BOSS 心魔德古拉戰、雙真結局電影級演出（含 15 秒 POV 影片與雙線片尾）、以及開發者全劇情／全圖鑑檢視模式。

## 啟動方式
- **方式一（最直接）**：直接以瀏覽器（Chrome / Edge）雙擊開啟 `index.html`。
- **方式二（本地伺服器，推薦用於完整影音串流與熱測）**：
  ```powershell
  node start-server.js
  ```
  接著以瀏覽器開啟 `http://127.0.0.1:4173/`。
- **自動驗證測試**：
  ```powershell
  node test/verify.js
  ```

## 開發者模式（DEV）
- 點擊標題畫面右下角 **`DEV · 開發者模式`**（或於 `CONFIG` 開啟）即可：
  - 立即解鎖全圖鑑（12 結局含直接播放演出、16 記憶側寫、32 故事牌）。
  - 開啟 4 分頁總控台（含 **`劇情演出全目錄`** 一鍵跳轉全遊戲每一個演出段落與結局）。
  - 於劇情段落使用上方浮動 **`DEV 逐句檢視條`**（`◂ 上一句` / `下一句 ▸`）即時核對換圖與表情。

## 傳統 2D 遊戲原生 2K 無損逐格精靈引擎（SpriteAnimator）
- **Layer 0（5 張 `2048×1152` 2K 無虎牙原畫）**：`assets/lilith-master-{neutral,blink,moved,happy,bored}-nofang.webp`——待機直出 2K 原畫，常態搭配自然隨機快眨眼（閉眼 115–145ms）。
- **Layer 1（2K 無損壁爐火焰 `<canvas>`）**：`sprites/flame/f_00.webp`–`f_23.webp`。
- **Layer 2（2K 無損雙向補間精靈 `<canvas>`）**：`sprites/{moved,happy,bored}/f_00.webp`–`f_29.webp`。
- **雙緩衝 CG 切換層（`#night-story-cg` / `#dream-story-cg`）**：背景預載＋離屏解碼後平滑疊切＋自動 `cgFallback` 差分圖保護，零換圖閃爍。

## 檔案架構
- `index.html`：全系統畫面骨架（含新手引導浮層、圓形指針判定環、預告片與大結局影片、DEV 檢視條）
- `styles/main.css`：TRIGGER 哥德色票、雙緩衝 CG 層、扇形手牌與響應式樣式
- `src/data/stories.js`：32 張 4 階文學故事牌（含隨機書名）、自然口語心情與回應庫、4 件遺留物
- `src/data/story_events.js`：序章三連拍、線索 1–8（含差分圖槽）、夢境 1–6、離開古堡、假名單碎屏、BOSS 德古拉、資料一～五、雙真結局演出與字幕時間軸
- `src/data/nights_and_days.js`：八夜配置與遞進死法、Day 1–7 晨光探索、全 12＋1 結局圖鑑定義
- `src/engine.js`：完整純邏輯狀態機（含同階判定、破鏡元敘事、存檔序列化與 DEV 逐句檢視）
- `src/video_manager.js`：2K 無損逐格精靈與動態壁爐控制器
- `src/audio.js`：Web Audio 爐火氛圍、圓形判定與碎屏音效合成器
- `src/storage.js`：6 格存檔＋自動存檔＋全圖鑑與設定持久化
- `src/svg_art.js`：玫瑰、月相／太陽徽章、遺留物與備援向量繪製
- `src/ui.js`：畫面渲染、一步一腳印新手引導、雙緩衝換圖、圓形判定環與開發者總控台
