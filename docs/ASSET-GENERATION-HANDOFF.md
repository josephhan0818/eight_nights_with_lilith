# 《莉莉絲》（片名未定）— 現行美術規範與素材規格書（最新定案版）

> **最新狀態（已全面更新，舊版 6 間白天探索房間與底部黑帶要求皆已廢除）**：
> - ✅ 全遊戲核心＋序章三連拍＋關鍵劇情 6 張＋夢境 1–6＋全 13 張結局圖＋第六夜雙選配＋2 支 MP4 影片皆已 **100% 上線 `lilith-game/assets/`**。
> - 🎨 後續所有**場景差分圖與零黑條新版 Prompt**，請統一以 [../../md文件整理/04-場景差分圖規劃與Prompt（零黑條新版）.md](../../md文件整理/04-場景差分圖規劃與Prompt（零黑條新版）.md) 為唯一基準。

---

## 一、全域視覺與生圖鐵律（所有新圖與差分圖必守）

1. **哥德古堡層畫風鎖定**
   - **Studio TRIGGER 風格粗黑線平塗賽璐璐動漫**（bold black ink outlines, sharp cel-shaded flat colors, high-contrast gothic anime）。
   - **禁止**：軟糊漸層、寫實 3D 渲染、過度柔焦光暈、廉價網遊光效。
   - **色票鎖定**：純黑 `#0A080C`、深紫 `#2A0A44`–`#5C1B8A`、深紅 `#D91E18` / `#C9184A`、月白 `#F2EFE9`；**青色 `#38E8FF` 僅限織夢室儀器與系統記憶微光**；**洋紅 `#D628A7` 為莉莉絲胸前大蝴蝶結專屬色**。
2. **現代夢境層畫風鎖定**
   - **冷灰藍 2D 平塗漫畫風（Anime-noir flat cel）**：乾淨細中黑線、低飽和冷灰藍陰影（`#0C1018`、`#1E2533`、`#3C506B`、`#AAB6C2`），禁止照片寫實風、禁止 3D 柔焦、**禁止出現任何特定國家／地名／招牌等寫實地域元素或文字**。
3. **角色造型鎖定（莉莉絲）**
   - 銀白齊瀏海＋低雙馬尾（紅玫瑰髮飾；深夜睡衣場可披散長髮）、銳利紅眸、**常態無虎牙**、鋸齒蝙蝠翼黑披肩、胸前洋紅大蝴蝶結、深紫紅鋸齒邊洋裝、前臂纏紅絲帶、腰間銀鍊與小鑰匙。
4. **畫幅與「嚴禁底部黑條」新規則（重要！）**
   - 統一 **16:9 滿版（Full-Bleed Edge-to-Edge）**，建議 `2048×1152` 或 `1920×1080`，輸出 WebP 或 PNG（透明疊層須為 RGBA PNG）。
   - **絕對禁止在圖片下方自行畫出黑色矩形條、黑框、暗色帶或 UI 對話底欄**（遊戲程式會動態疊加對話框）。只需將人物臉部與核心焦點維持在畫面上方 70%，下方 30% 由自然環境（地板、衣擺、石牆、窗影）完整畫滿至底緣。
   - **嚴禁任何可讀文字、數字、書名、LOGO 或簽名浮水印**。
   - **標題畫面左上角保留空白**（片名未定，禁止自創遊戲標題字）。
5. **白天探索場景定案**
   - Day 1–7 統一採用單一晨光大廳（`lilith-bg-nochair-v33.webp`），**不再製作額外 6 間白天房間底圖**。

---

## 二、已上線核心與劇情資產清冊（`lilith-game/assets/`）

| 類別 | 現行檔案 | 狀態 |
| :--- | :--- | :---: |
| 主舞台 2K 無虎牙莉莉絲＋無損逐格精靈 | `lilith-master-{neutral,blink,moved,happy,bored}-nofang.webp`、`sprites/` | ✅ |
| 首頁與白天晨光大廳 | `cg-homepage-keyvisual.webp`、`lilith-bg-nochair-v33.webp` | ✅ |
| 序章三連拍（鳥嘴面具／揭面／害羞） | `cg-prologue-beakmask.webp`、`cg-prologue-maskoff.webp`、`cg-prologue-shy.webp` | ✅ |
| 關鍵劇情高光 6 張 | `clue-01-window.webp`、`clue-04-doctor.webp`、`clue-05-doctor-end.webp`、`clue-07-dracula-past.webp`、`clue-08-waltz.webp`、`dream-04-doctor-note.webp` | ✅ |
| 第六夜破鏡雙選配 | `bg-escape-castle.webp`、`prop-torn-invitation-letter.png` | ✅ |
| BOSS 透明壓迫疊層 | `overlay-boss-dracula.png` | ✅ |
| 全 6 場現實夢境底圖 | `dream-01.webp` ～ `dream-06.webp` | ✅ |
| 全 13 張結局畫框圖 | `end-bad_1..6.webp`、`end-bad_8.webp`、`end-normal.webp`、`end-end_darkness.webp`、`end-end_consort.webp`、`end-end_wings.webp`、`end-true_wake.webp`、`end-true_stay.webp` | ✅ |
| 預告片與大結局影片 | `lilith-trailer.mp4`、`true-end2-pov.mp4` | ✅ |
