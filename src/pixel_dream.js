(function (global) {
  'use strict';

  // ===========================================================================
  // 莉莉絲夢境像素探索引擎（上帝視角 3/4・960×540 邏輯像素・32×32 地圖格・32×48 人物）
  // - 共通語言：發光地面踏板（hold / push / sequence / simultaneous / timed）
  // - 零規則文字教學：3 秒開場自動演出＋流光引導＋圖示 HUD＋音階回饋
  // - 混合美術管線：優先自動熱載入 ./assets/pixel/px-*.png，未放入前使用高對比 Trigger 精繪像素
  // ===========================================================================

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;
  const TILE = 32;

  const DEATH_META = {
    1: {
      id: 'dream_death_1',
      dreamNum: 1,
      title: '被撞開的房門',
      line: '門被撞開了，漆黑湧進狹小房間，角落裡的尖叫戛然而止。'
    },
    2: {
      id: 'dream_death_2',
      dreamNum: 2,
      title: '永不開啟的自動門',
      line: '自動門徹底鎖死，慘白燈管下的廣播永遠重複著同一句話。'
    },
    3: {
      id: 'dream_death_3',
      dreamNum: 3,
      title: '消失在無盡暗街',
      line: '你在岔路口跟丟了她。無邊的黑暗很快也吞沒了你的腳步。'
    },
    4: {
      id: 'dream_death_4',
      dreamNum: 4,
      title: '落進雨幕的傘下',
      line: '她淋濕消失在雨幕裡，車站燈箱熄滅，傘下只剩你一個人。'
    },
    5: {
      id: 'dream_death_5',
      dreamNum: 5,
      title: '無聲廳堂的冰雕',
      line: '火光熄滅，整間房徹底凍結，你們一起成了靜止的冰雕。'
    },
    6: {
      id: 'dream_death_6',
      dreamNum: 6,
      title: '下一個面具人',
      line: '冰冷的白色面具扣上了你的臉，工坊牆架上又多了一張沒有名字的臉。'
    },
    7: {
      id: 'dream_death_7',
      dreamNum: 7,
      title: '熄燈的診療室',
      line: '時鐘敲響最後一聲，房裡熄了燈。她望著空掉的對座說：果然，大家都會走。'
    },
    8: {
      id: 'dream_death_8',
      dreamNum: 8,
      title: '換人坐上的椅子',
      line: '你戴上了鳥嘴面具，坐在診療室椅子裡安靜等待下一個人推門進來。'
    }
  };

  const MEMORY_FRAGMENTS = {
    1: {
      id: 'dream_1',
      day: 1,
      isDream: true,
      icon: 'door',
      title: '夢境碎片 I：反鎖的房門',
      text: '門外的拍打震碎了整晚的安寧。你第一次站在她與黑暗之間，替她頂住了那扇門。'
    },
    2: {
      id: 'dream_2',
      day: 2,
      isDream: true,
      icon: 'shelf',
      title: '夢境碎片 II：深夜日光燈',
      text: '慘白燈管下，怎麼補也補不完的貨架與推不開的自動門——那段做不好就會被困在原地的疲憊。'
    },
    3: {
      id: 'dream_3',
      day: 3,
      isDream: true,
      icon: 'lamp',
      title: '夢境碎片 III：熄燈的長街',
      text: '她從緊閉房門前的走廊逃進漆黑長街。嘴裡說著不要追，心底卻盼著有人點亮下一盞路燈找到她。'
    },
    4: {
      id: 'dream_4',
      day: 4,
      isDream: true,
      icon: 'star',
      title: '夢境碎片 IV：雨夜傘下與星光',
      text: '傾盆大雨中第一次有人替她撐傘；車站燈亮起時，星星王子阿梅爾交出了兩頁溫暖的四星故事。'
    },
    5: {
      id: 'dream_5',
      day: 5,
      isDream: true,
      icon: 'crystal',
      title: '夢境碎片 V：敲裂的冰封王座',
      text: '冰雪女王雅莎用寒冰把自己封起來以防受傷；火光融碎冰柱後，兩頁浪漫的四星故事在春霧裡浮現。'
    },
    6: {
      id: 'dream_6',
      day: 6,
      isDream: true,
      icon: 'mask',
      title: '夢境碎片 VI：面具工坊的名單',
      text: '她戴上面具是因為不敢被看見；在工坊裡記住她們的名字後，路卡摘下面具留下了兩頁黑暗四星故事。'
    },
    7: {
      id: 'dream_7',
      day: 7,
      isDream: true,
      icon: 'magnifier',
      title: '夢境碎片 VII：最後的診療室',
      text: '暖黃診療室裡那杯剛好的熱茶，與辛德拉結案蓋章後拼出的兩頁荒謬四星故事。'
    },
    8: {
      id: 'dream_8',
      day: 8,
      isDream: true,
      icon: 'rose',
      title: '夢境核心：恐懼的盡頭',
      text: '你穿過言語泡泡與流淚面具的迷宮，在沉睡的她身旁親手用腳步寫下了最終結局。'
    }
  };

  // ===========================================================================
  // 外掛像素圖集熱載入器（Muse 放入 assets/pixel/px-*.png 即自動啟用，無報錯靜默退回精繪）
  // ===========================================================================
  class PixelSpriteBank {
    constructor() {
      this.sheets = new Map();
      this.failed = new Set();
    }

    request(key, fileName) {
      if (this.failed.has(key)) return null;
      const existing = this.sheets.get(key);
      if (existing) return existing.loaded ? existing.img : null;
      if (typeof Image !== 'function') return null;
      const entry = { img: new Image(), loaded: false };
      entry.img.onload = () => {
        if (entry.img.naturalWidth >= 32) entry.loaded = true;
        else this.failed.add(key);
      };
      entry.img.onerror = () => {
        this.failed.add(key);
      };
      entry.img.src = `./assets/pixel/${fileName}`;
      this.sheets.set(key, entry);
      return null;
    }

    preloadAll() {
      Object.entries(PIXEL_SPRITE_FILES).forEach(([k, fn]) => {
        this.request(k, fn);
      });
    }
  }

  // Muse pixel-v4 四方向透明 PNG（512×160：正面/背面/左側/右側，每格 128×160，腳底統一對齊）
  // 註：夢 1 門外聲音 player_void 定案為無形體黑漆漆一片，不映射人形精靈！
  const PIXEL_SPRITE_FILES = {
    player_storyteller: 'px-storyteller-4dir.png',
    player_umbrella: 'px-storyteller-4dir.png',
    player_patient: 'px-player-patient-4dir.png',
    girl_daily: 'px-girl-daily-4dir.png',
    girl_clerk: 'px-girl-clerk-4dir.png',
    girl_patient: 'px-girl-patient-4dir.png',
    shadow_guest: 'px-shadow-guest-4dir.png',
    mask_stalker: 'px-mask-stalker-4dir.png',
    king_armel: 'px-king-armel-4dir.png',
    king_asha: 'px-king-asha-4dir.png',
    king_luca: 'px-king-luca-4dir.png',
    king_cindra: 'px-king-cindra-4dir.png',
    doctor_real: 'px-doctor-real-4dir.png',
    boss_doctor: 'px-doctor-malice-4dir.png',
    medic_doctor: 'px-medic-doctor-4dir.png',
    medic_nurse: 'px-medic-nurse-4dir.png',
    medic_npc: 'px-medic-nurse-4dir.png',
    lilith_castle: 'px-lilith-castle-4dir.png',
    lilith_gown: 'px-lilith-gown-4dir.png',
    lilith_pixel: 'px-lilith-gown-4dir.png'
  };

  // ===========================================================================
  // TRIGGER 高對比精繪像素人物（32×48 邏輯尺寸，1:2 Q 版剪影辨識度拉滿）
  // ===========================================================================
  function drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawCharacterSprite(ctx, bank, spec) {
    const {
      kind,
      x,
      y,
      dir = 'down',
      walkPhase = 0,
      moving = false,
      pose = 'idle',
      carrying = false,
      alpha = 1
    } = spec;

    const px = Math.round(x - 16);
    const py = Math.round(y - 40);

    // 1) 若 Muse pixel-v4 四方向圖集（512×160，4 格各 128×160：下/上/左/右）已載入，直接渲染！
    //    （夢 1 門外聲音 player_void 依定案 2.1 嚴格保留無形體漆黑墨霧，不掛人形精靈）
    const sheet = PIXEL_SPRITE_FILES[kind] ? bank.request(kind, PIXEL_SPRITE_FILES[kind]) : null;
    if (sheet && sheet.naturalWidth === 512 && sheet.naturalHeight === 160) {
      const dirCol = { down: 0, up: 1, left: 2, right: 3 }[dir] || 0;
      const hop = moving ? Math.abs(Math.sin(walkPhase * Math.PI * 2)) : 0;
      const bobY = moving ? -hop * 4.5 : 0;
      const tilt = moving ? Math.sin(walkPhase * Math.PI * 2) * 0.055 : 0;
      const breathe = moving ? 1 : 1 + Math.sin(walkPhase * 1.4) * 0.016;
      const crouchScaleY = pose === 'crouch' ? 0.88 : 1;
      const shiverX = pose === 'crouch' && (kind === 'girl_daily') ? Math.round(Math.sin(walkPhase * 14) * 1.2) : 0;
      const drawW = kind === 'player_patient' ? 72 : 64;
      const drawH = kind === 'player_patient' ? 90 : 80;

      // 腳底動態地面陰影（跳步時微縮）
      ctx.save();
      ctx.globalAlpha = 0.42 * alpha;
      const shW = Math.round(28 - hop * 5);
      drawPixelRect(ctx, x - shW / 2, y - 3, shW, 6, '#050408');
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(Math.round(x + shiverX), Math.round(y + bobY));
      if (tilt) ctx.rotate(tilt);
      ctx.scale(1, breathe * crouchScaleY);
      // 腳底位於格內 y=153/160（約 95.6%），以腳底對齊邏輯座標 (x, y)
      ctx.drawImage(sheet, dirCol * 128, 0, 128, 160, -drawW / 2, -drawH + 4, drawW, drawH);
      ctx.restore();

      // 夢 4 撐傘人：在 Muse 說書人小人頭頂上方清楚架起隨風偏斜的黑金雨傘（不壓帽沿）
      if (kind === 'player_umbrella') {
        const lean = Math.round((spec.umbrellaLean || 0) * 12);
        const uy = Math.round(y + bobY - drawH - 8);
        drawPixelRect(ctx, x + lean - 1, uy + 4, 2, 22, '#C8C2D8');
        drawPixelRect(ctx, x - 27 + lean, uy - 4, 54, 10, '#1D1830');
        drawPixelRect(ctx, x - 21 + lean, uy - 8, 42, 6, '#32294D');
        drawPixelRect(ctx, x - 14 + lean, uy - 6, 28, 2, '#FFD166');
      }
      // 夢 2 超商搬貨：頭頂上方留白疊加金色補貨箱
      if (carrying) drawCarriedCrate(ctx, x, Math.round(y + bobY - drawH - 8));
      return;
    }

    // 地面像素投影（fallback 精繪像素用）
    ctx.save();
    ctx.globalAlpha = 0.42 * alpha;
    drawPixelRect(ctx, x - 10, y - 4, 20, 6, '#050408');
    ctx.restore();

    if (sheet && sheet.naturalWidth >= 128 && sheet.naturalHeight >= 192) {
      const dirRow = { down: 0, up: 1, left: 2, right: 3 }[dir] || 0;
      const frameCol = moving ? Math.floor(walkPhase * 4) % 4 : Math.floor(walkPhase * 1.2) % 2 === 0 ? 0 : 2;
      const row = pose === 'push' || pose === 'crouch' ? (sheet.naturalHeight >= 240 ? 4 : dirRow) : dirRow;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(sheet, frameCol * 32, row * 48, 32, 48, px, py, 32, 48);
      ctx.restore();
      if (carrying) drawCarriedCrate(ctx, x, py - 10);
      return;
    }

    // 2) 原生 Trigger 高對比色塊像素精繪（32×48 格內繪製，無抗鋸齒糊邊）
    ctx.save();
    ctx.globalAlpha = alpha;
    const step = moving ? Math.sin(walkPhase * Math.PI * 2) : 0;
    const bob = moving ? (Math.abs(step) > 0.45 ? -2 : 0) : Math.sin(walkPhase * Math.PI) > 0.5 ? -1 : 0;
    const lLeg = moving ? Math.round(step * 3) : 0;
    const rLeg = moving ? Math.round(-step * 3) : 0;
    const by = py + bob;

    if (kind === 'player_void' || kind === 'player_ghost') {
      // 【2.1 定案更正】夢 1 門外的聲音：沒有形體、就是黑漆漆的一片（非半透明人影！）
      const wisp = Math.round(Math.sin(walkPhase * 2.2) * 2);
      ctx.globalAlpha = 0.96 * alpha;
      // 外圍極暗紫黑殘影（讓黑影在深藍黑地板上依然保有清晰可讀邊緣）
      drawPixelRect(ctx, px + 3, by + 10 + wisp, 26, 26, 'rgba(38, 18, 66, 0.55)');
      drawPixelRect(ctx, px + 6, by + 7 - wisp, 20, 32, 'rgba(20, 12, 36, 0.72)');
      // 核心無形體純黑墨霧塊（頂門／推桌時向周圍延展壓迫感）
      const expand = pose === 'push' ? 3 : 0;
      drawPixelRect(ctx, px + 5 - expand, by + 10 - expand, 22 + expand * 2, 24 + expand * 2, '#040307');
      drawPixelRect(ctx, px + 8, by + 6, 16, 30, '#020205');
      drawPixelRect(ctx, px + 3 + wisp, by + 16, 26, 14, '#050409');
      // 浮動微黑霧像素碎粒
      drawPixelRect(ctx, px + 4 - wisp, by + 8, 4, 4, '#08060f');
      drawPixelRect(ctx, px + 24 + wisp, by + 28, 4, 4, '#08060f');
      drawPixelRect(ctx, px + 14, by + 36 + Math.abs(wisp), 5, 4, '#050409');
    } else if (kind === 'player_storyteller' || kind === 'player_umbrella' || kind === 'player_patient') {
      // 說書人／撐傘人／病號服主角
      drawPixelRect(ctx, px + 8, by + 4, 16, 15, '#120E1A');
      if (dir !== 'up') {
        drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#EDE4DC');
        const ex = dir === 'left' ? px + 11 : dir === 'right' ? px + 17 : px + 12;
        drawPixelRect(ctx, ex, by + 13, 2, 2, '#14101C');
        if (dir === 'down') drawPixelRect(ctx, ex + 6, by + 13, 2, 2, '#14101C');
      }
      if (kind === 'player_patient') {
        drawPixelRect(ctx, px + 7, by + 19, 18, 18, '#DCE8F2');
        drawPixelRect(ctx, px + 9, by + 21, 14, 14, '#BFD7EA');
        drawPixelRect(ctx, px + 10, by + 37 + lLeg, 4, 7, '#A4C3D9');
        drawPixelRect(ctx, px + 18, by + 37 + rLeg, 4, 7, '#A4C3D9');
      } else {
        drawPixelRect(ctx, px + 6, by + 19, 20, 18, '#1B1528');
        drawPixelRect(ctx, px + 13, by + 19, 6, 14, '#D81B3B');
        drawPixelRect(ctx, px + 8, by + 21, 5, 14, '#2A213D');
        drawPixelRect(ctx, px + 19, by + 21, 5, 14, '#2A213D');
        drawPixelRect(ctx, px + 10, by + 37 + lLeg, 4, 7, '#0D0A12');
        drawPixelRect(ctx, px + 18, by + 37 + rLeg, 4, 7, '#0D0A12');
      }
      if (kind === 'player_umbrella') {
        const lean = Math.round((spec.umbrellaLean || 0) * 10);
        drawPixelRect(ctx, px + 15 + lean, by - 6, 2, 24, '#C8C2D8');
        drawPixelRect(ctx, px - 6 + lean, by - 10, 44, 10, '#1D1830');
        drawPixelRect(ctx, px - 2 + lean, by - 14, 36, 6, '#32294D');
        drawPixelRect(ctx, px + 4 + lean, by - 12, 24, 2, '#FFD166');
      }
    } else if (kind === 'king_armel') {
      // 星星王子阿梅爾：金髮白袍、金色星星飾品
      drawPixelRect(ctx, px + 7, by + 3, 18, 13, '#FFD166');
      drawPixelRect(ctx, px + 9, by + 5, 14, 4, '#FFF3B0');
      drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#F8EFE8');
      drawPixelRect(ctx, px + 12, by + 13, 2, 2, '#5C3A12');
      drawPixelRect(ctx, px + 18, by + 13, 2, 2, '#5C3A12');
      drawPixelRect(ctx, px + 6, by + 19, 20, 20, '#F7F3EA');
      drawPixelRect(ctx, px + 8, by + 20, 16, 17, '#FFFFFF');
      drawPixelRect(ctx, px + 14, by + 22, 4, 4, '#FF7A45');
      drawPixelRect(ctx, px + 12, by + 33, 8, 2, '#FFD166');
      drawPixelRect(ctx, px + 10, by + 39 + lLeg, 4, 5, '#D9A84E');
      drawPixelRect(ctx, px + 18, by + 39 + rLeg, 4, 5, '#D9A84E');
    } else if (kind === 'king_asha') {
      // 冰雪女王雅莎：銀冰髮冠、洋紅冰藍長裙、冰杖
      drawPixelRect(ctx, px + 11, by, 10, 5, '#7AE7FF');
      drawPixelRect(ctx, px + 6, by + 5, 20, 26, '#D8F3FF');
      drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#F9F3F6');
      drawPixelRect(ctx, px + 12, by + 13, 2, 2, '#1A4B78');
      drawPixelRect(ctx, px + 18, by + 13, 2, 2, '#1A4B78');
      drawPixelRect(ctx, px + 6, by + 19, 20, 22, '#2B6E9E');
      drawPixelRect(ctx, px + 10, by + 20, 12, 18, '#7AE7FF');
      drawPixelRect(ctx, px + 13, by + 21, 6, 4, '#E6243C');
      // 冰杖
      drawPixelRect(ctx, px + 26, by + 8, 3, 30, '#A5F3FC');
      drawPixelRect(ctx, px + 24, by + 4, 7, 6, '#E6243C');
    } else if (kind === 'king_luca') {
      // 殺手路卡：黑高帽、長大衣、白面具、黑玫瑰
      drawPixelRect(ctx, px + 9, by - 4, 14, 10, '#09070F');
      drawPixelRect(ctx, px + 5, by + 5, 22, 3, '#171024');
      drawPixelRect(ctx, px + 10, by + 8, 12, 10, spec.unmasked ? '#181424' : '#F4F1FA');
      if (!spec.unmasked) {
        drawPixelRect(ctx, px + 12, by + 12, 2, 2, '#0A080C');
        drawPixelRect(ctx, px + 18, by + 12, 2, 2, '#0A080C');
      }
      drawPixelRect(ctx, px + 5, by + 18, 22, 22, '#110B1C');
      drawPixelRect(ctx, px + 13, by + 19, 6, 16, '#2D144A');
      drawPixelRect(ctx, px + 8, by + 22, 5, 5, '#D81B3B'); // 黑紅玫瑰
      drawPixelRect(ctx, px + 10, by + 40 + lLeg, 4, 5, '#07050C');
      drawPixelRect(ctx, px + 18, by + 40 + rLeg, 4, 5, '#07050C');
    } else if (kind === 'king_cindra') {
      // 偵探辛德拉：灰偵探帽與大衣、黑領結、放大鏡
      drawPixelRect(ctx, px + 6, by + 2, 20, 6, '#7C8594');
      drawPixelRect(ctx, px + 4, by + 7, 24, 3, '#555E6E');
      drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#F5ECE4');
      drawPixelRect(ctx, px + 12, by + 13, 2, 2, '#1E1B26');
      drawPixelRect(ctx, px + 18, by + 13, 2, 2, '#1E1B26');
      drawPixelRect(ctx, px + 6, by + 19, 20, 20, '#8A93A2');
      drawPixelRect(ctx, px + 13, by + 19, 6, 4, '#14111A'); // 黑領結
      drawPixelRect(ctx, px + 24, by + 22, 6, 6, '#F5B700'); // 放大鏡
      drawPixelRect(ctx, px + 10, by + 39 + lLeg, 4, 5, '#2A2D38');
      drawPixelRect(ctx, px + 18, by + 39 + rLeg, 4, 5, '#2A2D38');
    } else if (kind === 'boss_doctor' || kind === 'medic_npc') {
      // 醫生／醫護人員白袍（惡意醫生帶紫紅暗影／鳥嘴面具）
      const isMalice = kind === 'boss_doctor';
      drawPixelRect(ctx, px + 8, by + 4, 16, 14, isMalice && spec.masked ? '#E8E4F0' : '#1E1B26');
      if (!isMalice || !spec.masked) {
        drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#F0E6DC');
        drawPixelRect(ctx, px + 11, by + 13, 3, 2, isMalice ? '#E6243C' : '#1C2833');
        drawPixelRect(ctx, px + 18, by + 13, 3, 2, isMalice ? '#E6243C' : '#1C2833');
      } else {
        drawPixelRect(ctx, px + 16, by + 12, 10, 4, '#FFFFFF'); // 鳥嘴面具
        drawPixelRect(ctx, px + 12, by + 11, 3, 2, '#E6243C');
      }
      drawPixelRect(ctx, px + 6, by + 18, 20, 20, isMalice ? '#E8E4EE' : '#F4F9FC');
      drawPixelRect(ctx, px + 13, by + 19, 6, 14, isMalice ? '#230A3B' : '#38BDF8');
      drawPixelRect(ctx, px + 10, by + 38 + lLeg, 4, 6, '#1E2430');
      drawPixelRect(ctx, px + 18, by + 38 + rLeg, 4, 6, '#1E2430');
    } else if (kind === 'lilith_pixel') {
      // 銀灰雙馬尾＋紅玫瑰的古堡莉莉絲像素小人（對照黑髮少女）
      drawPixelRect(ctx, px + 5, by + 5, 22, 28, '#D2DCE8');
      drawPixelRect(ctx, px + 10, by + 10, 12, 9, '#FBF3F6');
      drawPixelRect(ctx, px + 12, by + 14, 2, 2, '#E6243C');
      drawPixelRect(ctx, px + 18, by + 14, 2, 2, '#E6243C');
      drawPixelRect(ctx, px + 6, by + 9, 4, 4, '#D81B3B'); // 左紅玫瑰
      drawPixelRect(ctx, px + 22, by + 9, 4, 4, '#D81B3B'); // 右紅玫瑰
      drawPixelRect(ctx, px + 7, by + 19, 18, 19, '#F5F0FA');
      drawPixelRect(ctx, px + 12, by + 19, 8, 4, '#8A1C9E');
      drawPixelRect(ctx, px + 10, by + 38 + lLeg, 4, 5, '#D81B3B');
      drawPixelRect(ctx, px + 18, by + 38 + rLeg, 4, 5, '#D81B3B');
    } else if (kind === 'girl_daily' || kind === 'girl_clerk' || kind === 'girl_patient') {
      // 黑髮少女（日常素服 or 超商青綠背心制服；絕無紅玫瑰與蝴蝶結！）
      const isClerk = kind === 'girl_clerk';
      const crouchY = pose === 'crouch' ? 7 : 0;
      const gy = by + crouchY;
      // 垂腰長黑髮背片
      drawPixelRect(ctx, px + 6, gy + 5, 20, pose === 'crouch' ? 22 : 29, '#0B0912');
      drawPixelRect(ctx, px + 8, gy + 4, 16, 6, '#1E1A2B');
      // 臉龐
      if (dir !== 'up') {
        drawPixelRect(ctx, px + 10, gy + 10, 12, 9, '#F6EFE8');
        // 齊瀏海
        drawPixelRect(ctx, px + 9, gy + 8, 14, 4, '#0B0912');
        const ex = dir === 'left' ? px + 11 : dir === 'right' ? px + 17 : px + 12;
        drawPixelRect(ctx, ex, gy + 14, 2, 2, '#14101B');
        if (dir === 'down') drawPixelRect(ctx, ex + 6, gy + 14, 2, 2, '#14101B');
      }
      // 身體衣著
      if (pose === 'crouch') {
        drawPixelRect(ctx, px + 8, gy + 19, 16, 13, '#D8D3E0');
        drawPixelRect(ctx, px + 10, gy + 24, 12, 6, '#B8B0C6');
      } else if (isClerk) {
        // 超商制服青綠背心＋白條紋
        drawPixelRect(ctx, px + 8, gy + 19, 16, 16, '#E8ECF0');
        drawPixelRect(ctx, px + 8, gy + 19, 16, 12, '#1F8A78');
        drawPixelRect(ctx, px + 8, gy + 23, 16, 2, '#A7F3D0');
        drawPixelRect(ctx, px + 14, gy + 19, 4, 12, '#F4F7F9');
        drawPixelRect(ctx, px + 10, gy + 35 + lLeg, 4, 7, '#1B1A26');
        drawPixelRect(ctx, px + 18, gy + 35 + rLeg, 4, 7, '#1B1A26');
      } else {
        // 素白灰長袖洋裝（衣著完整）
        drawPixelRect(ctx, px + 8, gy + 19, 16, 17, '#DFDBE6');
        drawPixelRect(ctx, px + 10, gy + 20, 12, 4, '#B9B2C8');
        drawPixelRect(ctx, px + 10, gy + 36 + lLeg, 4, 7, '#F0E6DC');
        drawPixelRect(ctx, px + 18, gy + 36 + rLeg, 4, 7, '#F0E6DC');
      }
    } else if (kind === 'shadow_guest') {
      // 黑色影子客人（鋸齒剪影＋猩紅眼點）
      drawPixelRect(ctx, px + 7, by + 5, 18, 34, '#08060D');
      drawPixelRect(ctx, px + 5, by + 16, 22, 18, '#120A1C');
      drawPixelRect(ctx, px + 9, by + 3, 14, 12, '#08060D');
      drawPixelRect(ctx, px + 11, by + 11, 3, 2, '#FF2E4C');
      drawPixelRect(ctx, px + 18, by + 11, 3, 2, '#FF2E4C');
      drawPixelRect(ctx, px + 9, by + 37 + lLeg, 5, 6, '#08060D');
      drawPixelRect(ctx, px + 18, by + 37 + rLeg, 5, 6, '#08060D');
    }

    ctx.restore();
    if (carrying) drawCarriedCrate(ctx, x, by - 10);
  }

  function drawCarriedCrate(ctx, cx, cy) {
    drawPixelRect(ctx, cx - 8, cy - 4, 16, 12, '#FFD166');
    drawPixelRect(ctx, cx - 6, cy - 2, 12, 8, '#F59E0B');
    drawPixelRect(ctx, cx - 6, cy + 1, 12, 2, '#FFF3C4');
  }

  // ===========================================================================
  // 像素圖示繪製器（踏板中央圖示＆角落無文字目標圖示共用）
  // ===========================================================================
  function drawPixelIcon(ctx, icon, cx, cy, size = 16, color = '#FFF5F0') {
    const s = Math.max(8, Math.round(size));
    const x = Math.round(cx - s / 2);
    const y = Math.round(cy - s / 2);
    ctx.save();
    ctx.fillStyle = color;
    if (icon === 'door') {
      ctx.fillRect(x + 3, y + 1, s - 6, s - 2);
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(x + 5, y + 3, s - 10, s - 6);
      ctx.fillStyle = color;
      ctx.fillRect(x + s - 7, y + Math.floor(s / 2), 2, 2);
    } else if (icon === 'box' || icon === 'push') {
      ctx.fillRect(x + 2, y + 3, s - 4, s - 6);
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(x + 4, y + 5, s - 8, s - 10);
      ctx.fillStyle = color;
      ctx.fillRect(x + 4, y + Math.floor(s / 2) - 1, s - 8, 2);
    } else if (icon === 'shelf') {
      ctx.fillRect(x + 2, y + 2, s - 4, 2);
      ctx.fillRect(x + 2, y + Math.floor(s / 2) - 1, s - 4, 2);
      ctx.fillRect(x + 2, y + s - 4, s - 4, 2);
      ctx.fillRect(x + 2, y + 2, 2, s - 4);
      ctx.fillRect(x + s - 4, y + 2, 2, s - 4);
    } else if (icon === 'lamp') {
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 6, 2, s - 8);
      ctx.fillRect(x + 4, y + 2, s - 8, 5);
      ctx.fillRect(x + 4, y + s - 3, s - 8, 2);
    } else if (icon === 'clock') {
      ctx.fillRect(x + 3, y + 2, s - 6, 2);
      ctx.fillRect(x + 3, y + s - 4, s - 6, 2);
      ctx.fillRect(x + 2, y + 4, 2, s - 8);
      ctx.fillRect(x + s - 4, y + 4, 2, s - 8);
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 5, 2, 4);
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 8, 4, 2);
    } else if (icon === 'girl') {
      ctx.fillRect(x + 5, y + 2, s - 10, 5);
      ctx.fillRect(x + 4, y + 8, s - 8, s - 10);
    } else if (icon === 'umbrella') {
      ctx.fillRect(x + 2, y + 3, s - 4, 4);
      ctx.fillRect(x + 4, y + 1, s - 8, 3);
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 7, 2, s - 9);
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + s - 3, 4, 2);
    } else if (icon === 'flame') {
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 1, 2, 4);
      ctx.fillRect(x + Math.floor(s / 2) - 3, y + 4, 6, 5);
      ctx.fillRect(x + Math.floor(s / 2) - 4, y + 8, 8, 5);
      ctx.fillStyle = '#FFF5D6';
      ctx.fillRect(x + Math.floor(s / 2) - 2, y + 9, 4, 3);
    } else if (icon === 'crystal') {
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 1, 2, s - 2);
      ctx.fillRect(x + Math.floor(s / 2) - 3, y + 4, 6, s - 8);
      ctx.fillRect(x + 3, y + Math.floor(s / 2) - 1, s - 6, 2);
    } else if (icon === 'mask' || icon === 'mask_tear') {
      ctx.fillRect(x + 3, y + 2, s - 6, s - 5);
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(x + 5, y + 5, 2, 2);
      ctx.fillRect(x + s - 7, y + 5, 2, 2);
      ctx.fillStyle = color;
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 8, 4, 5);
      if (icon === 'mask_tear') {
        ctx.fillStyle = '#5CE1E6';
        ctx.fillRect(x + 5, y + 8, 2, 4);
        ctx.fillRect(x + s - 7, y + 8, 2, 4);
      }
    } else if (icon === 'page' || icon === 'book') {
      ctx.fillRect(x + 3, y + 2, s - 6, s - 4);
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(x + 5, y + 5, s - 10, 2);
      ctx.fillRect(x + 5, y + 9, s - 10, 2);
    } else if (icon === 'magnifier') {
      ctx.fillRect(x + 3, y + 2, 8, 2);
      ctx.fillRect(x + 3, y + 8, 8, 2);
      ctx.fillRect(x + 2, y + 3, 2, 6);
      ctx.fillRect(x + 10, y + 3, 2, 6);
      ctx.fillRect(x + 10, y + 10, 4, 4);
    } else if (icon === 'tea') {
      ctx.fillRect(x + 3, y + 6, s - 7, 7);
      ctx.fillRect(x + s - 4, y + 7, 2, 4);
      ctx.fillRect(x + 5, y + 2, 2, 3);
      ctx.fillRect(x + 9, y + 2, 2, 3);
    } else if (icon === 'window' || icon === 'sun') {
      ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
      ctx.fillStyle = color;
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 2, 2, s - 4);
      ctx.fillRect(x + 2, y + Math.floor(s / 2) - 1, s - 4, 2);
    } else if (icon === 'heart' || icon === 'rose') {
      ctx.fillRect(x + 3, y + 4, 4, 4);
      ctx.fillRect(x + s - 7, y + 4, 4, 4);
      ctx.fillRect(x + 3, y + 6, s - 6, 4);
      ctx.fillRect(x + 5, y + 10, s - 10, 3);
      ctx.fillRect(x + 7, y + 13, 2, 2);
    } else {
      // star / generic
      ctx.fillRect(x + Math.floor(s / 2) - 1, y + 1, 2, s - 2);
      ctx.fillRect(x + 1, y + Math.floor(s / 2) - 1, s - 2, 2);
      ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
    }
    ctx.restore();
  }

  // ===========================================================================
  // 主像素夢境遊戲類別
  // ===========================================================================
  class PixelDreamGame {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.canvas.width = LOGICAL_W;
      this.canvas.height = LOGICAL_H;
      this.ctx.imageSmoothingEnabled = false;

      this.audio = options.audio || null;
      this.onSuccess = options.onSuccess || (() => {});
      this.onDeathRecorded = options.onDeathRecorded || (() => {});
      this.onVoiceTrigger = options.onVoiceTrigger || (() => {});
      this.onMidCue = options.onMidCue || (() => {});
      this.onHudUpdate = options.onHudUpdate || (() => {});
      this.onEndingComplete = options.onEndingComplete || (() => {});
      this.onDream8Choice = options.onDream8Choice || (() => {});
      this.endingMode = null;

      this.spriteBank = new PixelSpriteBank();
      this.spriteBank.preloadAll();
      this.relaxedMode = Boolean(options.relaxedMode);
      this.heart = Number(options.heart || 0);
      this.dreamNum = 1;

      this.running = false;
      this.rafId = null;
      this.lastTime = 0;

      // 輸入狀態
      this.keys = new Set();
      this.dpadDir = { x: 0, y: 0 };
      this.clickTarget = null;

      // 場景狀態機：intro | active | success | fail
      this.state = 'intro';
      this.stateTimer = 0;
      this.shakeAmp = 0;
      this.flashRed = 0;
      this.flashWhite = 0;
      this.padCombo = 0;
      this.particles = [];
      this.shockwaves = [];
      this.shatterBlocks = [];
      this.warnBeepTimer = 0;
      this.cam = { x: 0, y: 0 };

      this._bindInputs();
    }

    setRelaxedMode(on) {
      const prev = this.relaxedMode;
      this.relaxedMode = Boolean(on);
      if (prev !== this.relaxedMode && this.running && this.state === 'active') {
        const ratio = this.relaxedMode ? 1.5 : 1 / 1.5;
        if (typeof this.timerLeft === 'number') {
          this.timerLeft *= ratio;
          this.timerMax *= ratio;
        }
      }
    }

    _bindInputs() {
      this._onKeyDown = e => {
        if (!this.running) return;
        const k = e.key.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
          e.preventDefault();
          this.keys.add(k);
          if (k !== ' ') this.clickTarget = null;
          if (k === ' ' && this.state === 'fail' && this.stateTimer > 1.35) {
            this.restartCurrentDream();
          }
        }
      };
      this._onKeyUp = e => {
        this.keys.delete(e.key.toLowerCase());
      };
      this._onPointerDown = e => {
        if (!this.running) return;
        if (this.state === 'fail' && this.stateTimer > 1.2) {
          this.restartCurrentDream();
          return;
        }
        if (this.state !== 'active') return;
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
        const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
        this.clickTarget = { x: lx + this.cam.x, y: ly + this.cam.y };
        this.spawnMoteBurst(this.clickTarget.x, this.clickTarget.y, '#FFD166', 5);
      };
      global.addEventListener('keydown', this._onKeyDown);
      global.addEventListener('keyup', this._onKeyUp);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
    }

    setVirtualDpad(dx, dy) {
      this.dpadDir.x = dx;
      this.dpadDir.y = dy;
      if (dx !== 0 || dy !== 0) this.clickTarget = null;
    }

    start(dreamNum, { heart = 0, relaxedMode = this.relaxedMode, holdForStory = false } = {}) {
      this.dreamNum = Number(dreamNum) || 1;
      this.endingMode = null;
      this.heart = Number(heart || 0);
      this.relaxedMode = Boolean(relaxedMode);
      this.keys.clear();
      this.dpadDir = { x: 0, y: 0 };
      this.clickTarget = null;
      this._successDispatched = false;
      this._midCueFired = false;
      if (this._successFallbackTimer) {
        clearTimeout(this._successFallbackTimer);
        this._successFallbackTimer = null;
      }
      this._buildDream(this.dreamNum);
      if (holdForStory) {
        this.state = 'story_hold';
        this.stateTimer = 0;
      }
      this.running = true;
      this.lastTime = performance.now();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const loop = now => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    releaseStoryHold() {
      if (this.state === 'story_hold') {
        this.state = 'intro';
        this.stateTimer = 0;
      }
    }

    restartCurrentDream() {
      // 重試直接進任務不重複播踏入開場長文本
      this.start(this.dreamNum, { heart: this.heart, relaxedMode: this.relaxedMode, holdForStory: false });
    }

    stop() {
      this.running = false;
      this.keys.clear();
      this.dpadDir = { x: 0, y: 0 };
      this.clickTarget = null;
      if (this._successFallbackTimer) {
        clearTimeout(this._successFallbackTimer);
        this._successFallbackTimer = null;
      }
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    destroy() {
      this.stop();
      global.removeEventListener('keydown', this._onKeyDown);
      global.removeEventListener('keyup', this._onKeyUp);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }

    // =========================================================================
    // 建立夢 1 / 夢 2 / 夢 3 專屬地圖、踏板實體與狀態機
    // =========================================================================
    _buildDream(num) {
      this.state = 'intro';
      this.stateTimer = 0;
      this.shakeAmp = 0;
      this.flashRed = 0;
      this.flashWhite = 0;
      this.padCombo = 0;
      this.particles = [];
      this.shockwaves = [];
      this.shatterBlocks = [];
      this.warnBeepTimer = 0;
      this.walls = [];
      this.pads = [];
      this.boxes = [];
      this.npcs = [];
      this.lamps = [];
      this.girl = null;
      this.dangerLevel = 0;
      this.highAffection = this.heart >= 24;

      const timeScale = this.relaxedMode ? 1.5 : 1.0;

      if (num === 1) {
        // 夢 1《反鎖的房門》：擋門教學夢（hold 踏板 → push 推書桌壓踏板）
        this.mapW = 30 * TILE; // 960
        this.mapH = 17 * TILE; // 544
        this.theme = { bg: '#070914', floorA: '#13172B', floorB: '#101426', wall: '#221B3A', accent: '#5CE1E6', danger: '#E6243C' };
        // 房間內圍牆（中央房間 x: 6..23, y: 3..14）
        this.roomBounds = { x1: 6 * TILE, y1: 4 * TILE, x2: 24 * TILE, y2: 14 * TILE };
        this.doorPos = { x: 15 * TILE, y: 4 * TILE };
        this.player = { kind: 'player_void', x: 15 * TILE, y: 11 * TILE, dir: 'up', walkPhase: 0, moving: false, pose: 'idle', speed: 170 };
        this.girl = { kind: 'girl_daily', x: 8.2 * TILE, y: 12.2 * TILE, dir: 'right', walkPhase: 0, moving: false, pose: 'crouch' };
        this.stageStep = 0; // 0 = hold door pad, 1 = push desk onto brace pad
        this.doorHp = 100;
        this.doorBangTimer = 0.6;
        this.timerMax = 30 * timeScale;
        this.timerLeft = this.timerMax;

        // 踏板 1（門前頂住：hold）與踏板 2（門右固定書桌：push）
        this.pads = [
          {
            id: 'd1_hold',
            x: 15 * TILE,
            y: 5.2 * TILE,
            r: 26,
            icon: 'door',
            color: '#5CE1E6',
            mode: 'hold',
            active: true,
            lit: false,
            pressDepth: 0,
            holdTime: 0,
            holdNeed: 2.2
          },
          {
            id: 'd1_push',
            x: 17.4 * TILE,
            y: 5.8 * TILE,
            r: 24,
            icon: 'box',
            color: '#FFD166',
            mode: 'push',
            active: false,
            lit: false,
            pressDepth: 0
          }
        ];
        // 可推動的厚重書桌（保證四周保留可繞行安全邊距，絕不貼牆卡死）
        this.boxes = [
          { id: 'desk', x: 20.2 * TILE, y: 9.0 * TILE, w: 40, h: 32, locked: false, color: '#6E473B', rim: '#D49A6A' }
        ];
      } else if (num === 2) {
        // 夢 2《深夜便利商店》：擺貨（拿起補貨箱 → 踩亮 4 排貨架踏板，防影子客人弄亂）
        this.mapW = 32 * TILE; // 1024
        this.mapH = 18 * TILE; // 576
        this.theme = { bg: '#091311', floorA: '#162824', floorB: '#12221E', wall: '#203B34', accent: '#6EE7B7', danger: '#E6243C' };
        this.roomBounds = { x1: 2 * TILE, y1: 3 * TILE, x2: 30 * TILE, y2: 16 * TILE };
        this.autoDoor = { x: 16 * TILE, y: 3 * TILE, openAmt: 0 };
        this.player = { kind: 'girl_clerk', x: 16 * TILE, y: 14.3 * TILE, dir: 'up', walkPhase: 0, moving: false, pose: 'idle', carrying: false, speed: 195 };
        this.timerMax = 52 * timeScale;
        this.timerLeft = this.timerMax;
        this.flickerPhase = 0;

        // 4 座實體貨架障礙物
        this.walls = [
          { x: 9 * TILE, y: 6.2 * TILE, w: 4 * TILE, h: 1.2 * TILE, label: 'shelf' },
          { x: 19 * TILE, y: 6.2 * TILE, w: 4 * TILE, h: 1.2 * TILE, label: 'shelf' },
          { x: 9 * TILE, y: 10.6 * TILE, w: 4 * TILE, h: 1.2 * TILE, label: 'shelf' },
          { x: 19 * TILE, y: 10.6 * TILE, w: 4 * TILE, h: 1.2 * TILE, label: 'shelf' }
        ];

        // 1 個中央走道補貨源踏板 + 4 個對稱貨架踏板（往任一貨架都不會誤觸其他貨架！）
        this.pads = [
          { id: 'd2_stock', x: 16 * TILE, y: 14.3 * TILE, r: 24, icon: 'box', color: '#FFD166', mode: 'source', active: true, lit: true, pressDepth: 0 },
          { id: 'd2_s1', x: 11 * TILE, y: 8.3 * TILE, r: 22, icon: 'shelf', color: '#6EE7B7', mode: 'place', active: true, lit: false, pressDepth: 0 },
          { id: 'd2_s2', x: 21 * TILE, y: 8.3 * TILE, r: 22, icon: 'shelf', color: '#6EE7B7', mode: 'place', active: true, lit: false, pressDepth: 0 },
          { id: 'd2_s3', x: 11 * TILE, y: 12.7 * TILE, r: 22, icon: 'shelf', color: '#6EE7B7', mode: 'place', active: true, lit: false, pressDepth: 0 },
          { id: 'd2_s4', x: 21 * TILE, y: 12.7 * TILE, r: 22, icon: 'shelf', color: '#6EE7B7', mode: 'place', active: true, lit: false, pressDepth: 0 }
        ];

        // 2 名會隨機弄亂已亮貨架的影子客人（節奏公平，不造成無限惡性拉鋸）
        this.npcs = [
          { kind: 'shadow_guest', x: 6 * TILE, y: 6.5 * TILE, dir: 'right', walkPhase: 0, moving: true, speed: 74, targetPadIdx: 0, messCooldown: 9.0 },
          { kind: 'shadow_guest', x: 26 * TILE, y: 11.5 * TILE, dir: 'left', walkPhase: 0, moving: true, speed: 68, targetPadIdx: 3, messCooldown: 13.0 }
        ];
      } else if (num === 3) {
        // 夢 3《飯店走廊與暗街》：含蓄開場（緊閉房門→她衣著完整衝出走廊）→ 追逐＋踩路燈踏板開路
        this.mapW = 68 * TILE; // 2176 捲動長街
        this.mapH = 18 * TILE; // 576
        this.theme = { bg: '#05040A', floorA: '#12101A', floorB: '#0E0C16', wall: '#1E1126', accent: '#FF9F43', danger: '#E6243C' };
        this.roomBounds = { x1: 2 * TILE, y1: 4 * TILE, x2: 66 * TILE, y2: 14 * TILE };
        this.hotelZoneEndX = 16 * TILE; // x < 16*TILE 為飯店紅毯走廊與大廳，之後為黑暗長街
        this.player = { kind: 'player_storyteller', x: 5 * TILE, y: 9 * TILE, dir: 'right', walkPhase: 0, moving: false, pose: 'idle', speed: 205 };
        this.girl = { kind: 'girl_daily', x: 6.8 * TILE, y: 6.2 * TILE, dir: 'right', walkPhase: 0, moving: true, pose: 'idle', speed: 122 };
        this.chaseLink = 100; // 與她的光圈聯繫度（跟太遠或拖太久會下降）
        this.timerMax = 45 * timeScale;
        this.timerLeft = this.timerMax;
        this.voice3Played = false;
        this.allLitTimer = 0;

        // 暗街岔路分隔島（營造繞道與路燈岔路）
        this.walls = [
          { x: 16 * TILE, y: 4 * TILE, w: 1 * TILE, h: 3.4 * TILE, label: 'lobby_wall' },
          { x: 16 * TILE, y: 10.6 * TILE, w: 1 * TILE, h: 3.4 * TILE, label: 'lobby_wall' },
          { x: 26 * TILE, y: 7.4 * TILE, w: 4 * TILE, h: 3.2 * TILE, label: 'island' },
          { x: 40 * TILE, y: 4 * TILE, w: 3 * TILE, h: 4.5 * TILE, label: 'island' },
          { x: 49 * TILE, y: 9.5 * TILE, w: 3 * TILE, h: 4.5 * TILE, label: 'island' }
        ];

        // 少女專用無碰撞路點（繞過全部三座分隔島，杜絕卡牆軟鎖！）
        this.girlWaypoints = [
          { x: 22 * TILE, y: 9 * TILE },     // 0: 路燈 1 附近
          { x: 24.5 * TILE, y: 5.6 * TILE }, // 1: 繞過島 1 上方入口
          { x: 31.5 * TILE, y: 5.6 * TILE }, // 2: 繞過島 1 上方出口
          { x: 34 * TILE, y: 6.2 * TILE },   // 3: 路燈 2 附近
          { x: 38 * TILE, y: 11.4 * TILE },  // 4: 繞過島 2 下方入口
          { x: 46 * TILE, y: 11.4 * TILE },  // 5: 路燈 3 附近
          { x: 47.5 * TILE, y: 6.4 * TILE }, // 6: 繞過島 3 上方入口
          { x: 53.5 * TILE, y: 6.4 * TILE }, // 7: 繞過島 3 上方出口
          { x: 60.5 * TILE, y: 9 * TILE }    // 8: 路燈 4 旁停步回頭處
        ];
        this.girlWpIdx = 0;

        // 4 盞岔路路燈踏板（踩下即點亮整段暗街暖光）
        this.pads = [
          { id: 'd3_l1', x: 22 * TILE, y: 9 * TILE, r: 24, icon: 'lamp', color: '#FF9F43', mode: 'sequence', order: 0, active: true, lit: false, pressDepth: 0 },
          { id: 'd3_l2', x: 34 * TILE, y: 6.2 * TILE, r: 24, icon: 'lamp', color: '#FF9F43', mode: 'sequence', order: 1, active: false, lit: false, pressDepth: 0 },
          { id: 'd3_l3', x: 46 * TILE, y: 11.4 * TILE, r: 24, icon: 'lamp', color: '#FF9F43', mode: 'sequence', order: 2, active: false, lit: false, pressDepth: 0 },
          { id: 'd3_l4', x: 59 * TILE, y: 9 * TILE, r: 26, icon: 'lamp', color: '#FFD166', mode: 'sequence', order: 3, active: false, lit: false, pressDepth: 0 }
        ];
      } else if (typeof this._buildDreamExt === 'function') {
        this._buildDreamExt(num, timeScale);
      }

      // 初始相機對準玩家
      this.cam.x = Math.max(0, Math.min(this.mapW - LOGICAL_W, this.player.x - LOGICAL_W / 2));
      this.cam.y = Math.max(0, Math.min(this.mapH - LOGICAL_H, this.player.y - LOGICAL_H / 2));
      this._emitHud();
    }

    // =========================================================================
    // 移動、碰撞與推物件物理
    // =========================================================================
    _getInputVector() {
      let dx = this.dpadDir.x;
      let dy = this.dpadDir.y;
      if (this.keys.has('arrowleft') || this.keys.has('a')) dx -= 1;
      if (this.keys.has('arrowright') || this.keys.has('d')) dx += 1;
      if (this.keys.has('arrowup') || this.keys.has('w')) dy -= 1;
      if (this.keys.has('arrowdown') || this.keys.has('s')) dy += 1;

      if (dx === 0 && dy === 0 && this.clickTarget) {
        const tx = this.clickTarget.x - this.player.x;
        const ty = this.clickTarget.y - this.player.y;
        const dist = Math.hypot(tx, ty);
        if (dist < 10) {
          this.clickTarget = null;
        } else {
          dx = tx / dist;
          dy = ty / dist;
        }
      }
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }
      return { dx, dy };
    }

    _hitsWall(nx, ny, radius = 12) {
      const b = this.roomBounds;
      if (nx - radius < b.x1 || nx + radius > b.x2 || ny - radius < b.y1 || ny + radius > b.y2) return true;
      for (const w of this.walls) {
        if (nx + radius > w.x && nx - radius < w.x + w.w && ny + radius > w.y && ny - radius < w.y + w.h) {
          return true;
        }
      }
      return false;
    }

    _canMoveBoxTo(box, nx, ny) {
      // 可推動家具與房牆之間永遠保留 30px 通道（玩家寬 24px），確保任何方向都可繞背推回、永不卡牆死鎖
      const margin = 30;
      const b = this.roomBounds;
      const hw = box.w / 2;
      const hh = box.h / 2;
      if (nx - hw < b.x1 + margin || nx + hw > b.x2 - margin || ny - hh < b.y1 + margin || ny + hh > b.y2 - margin) {
        return false;
      }
      for (const w of this.walls) {
        if (nx + hw > w.x - 4 && nx - hw < w.x + w.w + 4 && ny + hh > w.y - 4 && ny - hh < w.y + w.h + 4) {
          return false;
        }
      }
      return true;
    }

    _resolvePlayerBoxOverlap(box) {
      const limX = box.w / 2 + 12;
      const limY = box.h / 2 + 10;
      const dx = this.player.x - box.x;
      const dy = this.player.y - box.y;
      if (Math.abs(dx) < limX && Math.abs(dy) < limY) {
        const penX = limX - Math.abs(dx);
        const penY = limY - Math.abs(dy);
        if (penX < penY) {
          const sx = dx >= 0 ? 1 : -1;
          const candX = box.x + sx * (limX + 1);
          if (!this._hitsWall(candX, this.player.y, 12)) this.player.x = candX;
        } else {
          const sy = dy >= 0 ? 1 : -1;
          const candY = box.y + sy * (limY + 1);
          if (!this._hitsWall(this.player.x, candY, 12)) this.player.y = candY;
        }
      }
    }

    _movePlayer(dt) {
      const { dx, dy } = this._getInputVector();
      const moving = Math.hypot(dx, dy) > 0.05;
      this.player.moving = moving;
      if (!moving) {
        this.player.walkPhase += dt * 1.4;
        return;
      }

      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.dir = dx < 0 ? 'left' : 'right';
      } else {
        this.player.dir = dy < 0 ? 'up' : 'down';
      }
      this.player.walkPhase += dt * 2.4;

      const stepX = dx * this.player.speed * dt;
      const stepY = dy * this.player.speed * dt;
      let pushing = false;

      // 嘗試 X 移動與同步等速推箱子（不穿模、不卡牆）
      if (Math.abs(stepX) > 0.001) {
        const tryX = this.player.x + stepX;
        if (!this._hitsWall(tryX, this.player.y, 12)) {
          let handledByBox = false;
          for (const box of this.boxes) {
            if (Math.abs(tryX - box.x) < box.w / 2 + 12 && Math.abs(this.player.y - box.y) < box.h / 2 + 10) {
              handledByBox = true;
              if (!box.locked) {
                const pushStep = stepX * 0.85;
                if (this._canMoveBoxTo(box, box.x + pushStep, box.y) && !this._hitsWall(this.player.x + pushStep, this.player.y, 12)) {
                  box.x += pushStep;
                  this.player.x += pushStep;
                  pushing = true;
                }
              }
              break;
            }
          }
          if (!handledByBox) this.player.x = tryX;
        }
      }

      // 嘗試 Y 移動與同步等速推箱子（不穿模、不卡牆）
      if (Math.abs(stepY) > 0.001) {
        const tryY = this.player.y + stepY;
        if (!this._hitsWall(this.player.x, tryY, 12)) {
          let handledByBox = false;
          for (const box of this.boxes) {
            if (Math.abs(this.player.x - box.x) < box.w / 2 + 12 && Math.abs(tryY - box.y) < box.h / 2 + 10) {
              handledByBox = true;
              if (!box.locked) {
                const pushStep = stepY * 0.85;
                if (this._canMoveBoxTo(box, box.x, box.y + pushStep) && !this._hitsWall(this.player.x, this.player.y + pushStep, 12)) {
                  box.y += pushStep;
                  this.player.y += pushStep;
                  pushing = true;
                }
              }
              break;
            }
          }
          if (!handledByBox) this.player.y = tryY;
        }
      }

      for (const box of this.boxes) {
        this._resolvePlayerBoxOverlap(box);
      }
      this._isPushingBox = pushing;
    }

    // =========================================================================
    // 主更新循環（每夢機制＋共用踏板回饋＋警告演出＋失敗像素崩解）
    // =========================================================================
    update(dt) {
      this.stateTimer += dt;
      if (this.shakeAmp > 0) this.shakeAmp = Math.max(0, this.shakeAmp - dt * 26);
      if (this.flashRed > 0) this.flashRed = Math.max(0, this.flashRed - dt * 2.2);
      if (this.flashWhite > 0) this.flashWhite = Math.max(0, this.flashWhite - dt * 1.8);

      // 更新粒子與光波
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += dt * 140;
        sw.alpha -= dt * 1.8;
        if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
      }

      if (this.state === 'fail') {
        for (const sb of this.shatterBlocks) {
          sb.x += sb.vx * dt;
          sb.y += sb.vy * dt;
          sb.vy += 260 * dt;
          sb.alpha = Math.max(0, sb.alpha - dt * 0.45);
        }
        return;
      }

      if (this.state === 'story_hold') {
        // 踏入未知空間對話期間：場景與人物維持微呼吸待機，不開始倒數也不扣血
        if (this.player) this.player.walkPhase += dt * 1.2;
        if (this.girl) this.girl.walkPhase += dt * 2.2;
        if (this.dreamNum === 2) this.flickerPhase += dt * 3.2;
        this._updateCamera(dt);
        return;
      }

      if (this.state === 'success') {
        // 通關後保持像素畫面柔和定格，將控制權交給原版劇情文本演出（不停止渲染迴圈）
        if (this.player) this.player.walkPhase += dt * 1.0;
        if (this.girl) this.girl.walkPhase += dt * 1.0;
        if (this.stateTimer > 0.9 && !this._successDispatched) {
          this._dispatchSuccessOnce();
        }
        return;
      }

      // 3 秒無文字開場演出（讓玩家一眼看懂要做什麼）
      if (this.state === 'intro') {
        this._updateIntro(dt);
        if (this.stateTimer >= 2.8) {
          this.state = 'active';
          this.stateTimer = 0;
        }
        this._updateCamera(dt);
        return;
      }

      if (this.endingMode && typeof this._updatePixelEnding === 'function') {
        this._updatePixelEnding(dt);
        return;
      }

      // Active 遊玩階段
      this._movePlayer(dt);

      if (this.dreamNum === 1) this._updateDream1(dt);
      else if (this.dreamNum === 2) this._updateDream2(dt);
      else if (this.dreamNum === 3) this._updateDream3(dt);
      else if (typeof this._updateDreamExt === 'function') this._updateDreamExt(dt);

      // 危險警告心跳加速
      if (this.dangerLevel > 0.65) {
        this.warnBeepTimer -= dt;
        if (this.warnBeepTimer <= 0) {
          this.warnBeepTimer = Math.max(0.32, 0.9 - (this.dangerLevel - 0.65) * 1.5);
          if (this.audio && typeof this.audio.playSoftBeep === 'function') {
            this.audio.playSoftBeep(92, 0.11, 0.24);
          }
        }
      }

      // 引導流光粒子：從玩家飄向目前未亮的目標踏板（零文字教學核心！）
      if (Math.random() < dt * 7) {
        const guidePad = this._getPrimaryTargetPad();
        if (guidePad) {
          const ang = Math.atan2(guidePad.y - this.player.y, guidePad.x - this.player.x);
          this.particles.push({
            x: this.player.x + (Math.random() * 16 - 8),
            y: this.player.y - 8 + (Math.random() * 12 - 6),
            vx: Math.cos(ang) * 95,
            vy: Math.sin(ang) * 95,
            life: 0.75,
            maxLife: 0.75,
            size: 4,
            color: guidePad.color || '#FFD166'
          });
        }
      }

      this._updateCamera(dt);
      this._emitHud();
    }

    _updateIntro(dt) {
      if (this.dreamNum === 1) {
        this.girl.walkPhase += dt * 4;
        this.doorBangTimer -= dt;
        if (this.doorBangTimer <= 0) {
          this.doorBangTimer = 0.85;
          this.shakeAmp = 8;
          this.flashRed = 0.25;
          if (this.audio && this.audio.playDoorBang) this.audio.playDoorBang();
        }
      } else if (this.dreamNum === 2) {
        this.flickerPhase += dt * 6;
        this.npcs.forEach(n => {
          n.walkPhase += dt * 2.2;
          n.x += Math.sin(this.stateTimer * 2.4) * 35 * dt;
        });
      } else if (this.dreamNum === 3) {
        // 含蓄開場：緊閉房門不動，衣著完整的她衝出走廊奔向大廳外黑暗街道
        this.girl.walkPhase += dt * 3.8;
        this.girl.moving = true;
        this.girl.x += 135 * dt;
        this.girl.y += (9 * TILE - this.girl.y) * Math.min(1, dt * 3);
      } else if (typeof this._updateIntroExt === 'function') {
        this._updateIntroExt(dt);
      }
    }

    _getPrimaryTargetPad() {
      if (this.dreamNum === 1) {
        const holdPad = this.pads[0];
        const pushPad = this.pads[1];
        const desk = this.boxes[0];
        if (holdPad && !holdPad.lit) return holdPad;
        if (pushPad && !pushPad.lit) {
          if (desk && Math.hypot(this.player.x - desk.x, this.player.y - desk.y) > 58) {
            return { x: desk.x, y: desk.y, color: '#FFD166' };
          }
          return pushPad;
        }
        return null;
      }
      if (this.dreamNum === 2 && !this.player.carrying) {
        return this.pads.find(p => p.mode === 'source') || null;
      }
      if (this.dreamNum === 3 && this.pads.every(p => p.lit) && this.girl) {
        return { x: this.girl.x, y: this.girl.y, color: '#FFD166' };
      }
      return this.pads.find(p => p.active && !p.lit) || null;
    }

    _updateDream1(dt) {
      this.girl.walkPhase += dt * (this.stageStep === 0 ? 4.5 : 2.2);
      const holdPad = this.pads[0];
      const pushPad = this.pads[1];
      const desk = this.boxes[0];

      // 門外持續拍打掉耐久（站上 holdPad 時穩定不掉血；門已穩住後拍擊減弱）
      const onHoldPad = Math.hypot(this.player.x - holdPad.x, this.player.y - holdPad.y) < holdPad.r + 12;
      this.player.pose = (onHoldPad && !holdPad.lit) || this._isPushingBox ? 'push' : 'idle';

      this.doorBangTimer -= dt;
      if (this.doorBangTimer <= 0) {
        this.doorBangTimer = holdPad.lit ? 2.2 : 1.15;
        this.shakeAmp = onHoldPad || holdPad.lit ? 2.5 : 7.5;
        if (!onHoldPad) {
          const dmg = holdPad.lit ? (this.relaxedMode ? 2.5 : 4) : (this.relaxedMode ? 5.5 : 8);
          this.doorHp = Math.max(0, this.doorHp - dmg);
          this.flashRed = holdPad.lit ? 0.1 : 0.22;
        }
        if (this.audio && this.audio.playDoorBang) this.audio.playDoorBang();
      }

      // 階段一（或任意順序）：站上門前踏板頂住房門
      if (!holdPad.lit) {
        if (onHoldPad) {
          holdPad.pressDepth = Math.min(1, holdPad.pressDepth + dt * 5);
          holdPad.holdTime += dt;
          if (Math.random() < dt * 10) {
            this.spawnMoteBurst(holdPad.x, holdPad.y, '#5CE1E6', 2);
          }
          if (holdPad.holdTime >= holdPad.holdNeed) {
            holdPad.lit = true;
            this.stageStep = 1;
            pushPad.active = true;
            this.padCombo++;
            this.shockwaves.push({ x: holdPad.x, y: holdPad.y, r: 10, alpha: 1, color: '#5CE1E6' });
            if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
            if (!this._midCueFired) {
              this._midCueFired = true;
              this.onMidCue(this.dreamNum);
            }
            if (this.highAffection) {
              this.girl.pose = 'idle';
              this.girl.x += 48;
            }
          }
        } else {
          holdPad.pressDepth = Math.max(0, holdPad.pressDepth - dt * 4);
        }
      }

      // 推書桌壓上門邊踏板（支援任意順序＋72px 磁吸導引＋48px 寬容鎖定）
      if (!pushPad.lit && desk) {
        const deskDist = Math.hypot(desk.x - pushPad.x, desk.y - pushPad.y);
        if (deskDist < 72 && deskDist > 2) {
          const pull = Math.min(1, dt * 3.6);
          const candX = desk.x + (pushPad.x - desk.x) * pull;
          const candY = desk.y + (pushPad.y - desk.y) * pull;
          if (this._canMoveBoxTo(desk, candX, candY)) {
            desk.x = candX;
            desk.y = candY;
          }
        }
        if (holdPad.lit && Math.random() < dt * 5) {
          const ang = Math.atan2(pushPad.y - desk.y, pushPad.x - desk.x);
          this.particles.push({
            x: desk.x + (Math.random() * 14 - 7),
            y: desk.y + (Math.random() * 10 - 5),
            vx: Math.cos(ang) * 75,
            vy: Math.sin(ang) * 75,
            life: 0.55,
            maxLife: 0.55,
            size: 3,
            color: '#FFD166'
          });
        }
        if (deskDist < 48) {
          desk.x = pushPad.x;
          desk.y = pushPad.y;
          desk.locked = true;
          pushPad.active = true;
          pushPad.lit = true;
          pushPad.pressDepth = 1;
          this._resolvePlayerBoxOverlap(desk);
          this.padCombo++;
          this.shockwaves.push({ x: pushPad.x, y: pushPad.y, r: 12, alpha: 1, color: '#FFD166' });
          this.spawnMoteBurst(pushPad.x, pushPad.y, '#FFD166', 14);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo + 1);
        }
      }

      // 兩塊踏板皆完成 → 立即通關！
      if (holdPad.lit && pushPad.lit) {
        this._triggerSuccess();
        return;
      }

      this.dangerLevel = Math.max(0, 1 - this.doorHp / 100);
      if (this.doorHp <= 0) {
        this._triggerFail();
      }
    }

    _updateDream2(dt) {
      this.flickerPhase += dt * 4.5;
      this.timerLeft = Math.max(0, this.timerLeft - dt);
      const stockPad = this.pads[0];
      const shelfPads = this.pads.slice(1);

      // 踩上補貨箱自動拿商品（放寬感應半徑）
      if (!this.player.carrying && Math.hypot(this.player.x - stockPad.x, this.player.y - stockPad.y) < stockPad.r + 16) {
        this.player.carrying = true;
        stockPad.pressDepth = 1;
        this.shockwaves.push({ x: stockPad.x, y: stockPad.y, r: 8, alpha: 0.9, color: '#FFD166' });
        if (this.audio && this.audio.playPadStep) this.audio.playPadStep(0);
      } else {
        stockPad.pressDepth = Math.max(0, stockPad.pressDepth - dt * 4);
      }

      // 踩上未亮貨架踏板補貨點亮
      for (const sp of shelfPads) {
        const dist = Math.hypot(this.player.x - sp.x, this.player.y - sp.y);
        if (dist < sp.r + 12) {
          if (this.player.carrying && !sp.lit) {
            this.player.carrying = false;
            sp.lit = true;
            sp.pressDepth = 1;
            this.padCombo++;
            this.shockwaves.push({ x: sp.x, y: sp.y, r: 10, alpha: 1, color: '#6EE7B7' });
            this.spawnMoteBurst(sp.x, sp.y, '#6EE7B7', 10);
            if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
          } else if (!this.player.carrying && !sp.lit && sp.pressDepth < 0.2) {
            sp.pressDepth = 0.45;
            if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
          }
        } else {
          sp.pressDepth = Math.max(0, sp.pressDepth - dt * 3);
        }
      }

      // 優先檢查 4 座貨架是否全部補滿（絕不讓影子客人在同幀滅燈取消通關！）
      const litCountNow = shelfPads.filter(p => p.lit).length;
      if (litCountNow >= 2 && !this._midCueFired) {
        this._midCueFired = true;
        this.onMidCue(this.dreamNum);
      }
      if (litCountNow >= shelfPads.length) {
        this.autoDoor.openAmt = 1;
        this._triggerSuccess();
        return;
      }

      // 影子客人巡邏並偶爾弄亂已點亮的貨架（含簡易貨架繞道避免卡牆）
      for (const npc of this.npcs) {
        npc.walkPhase += dt * 2.1;
        npc.messCooldown -= dt;
        const litShelves = shelfPads.filter(p => p.lit);
        const target = litShelves.length && npc.messCooldown <= 0
          ? litShelves[npc.targetPadIdx % litShelves.length]
          : shelfPads[npc.targetPadIdx % shelfPads.length];
        const dx = target.x - npc.x;
        const dy = target.y - npc.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) {
          npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
          const nx = npc.x + (dx / d) * npc.speed * dt;
          const ny = npc.y + (dy / d) * npc.speed * dt;
          let moved = false;
          if (!this._hitsWall(nx, npc.y, 10)) {
            npc.x = nx;
            moved = true;
          }
          if (!this._hitsWall(npc.x, ny, 10)) {
            npc.y = ny;
            moved = true;
          }
          if (!moved) {
            // 沿走道滑動繞過貨架邊緣
            const slideY = npc.y + (npc.y < 9.2 * TILE ? 1 : -1) * npc.speed * dt;
            if (!this._hitsWall(npc.x, slideY, 10)) npc.y = slideY;
          }
        } else {
          if (target.lit && npc.messCooldown <= 0 && Math.hypot(this.player.x - target.x, this.player.y - target.y) > 76) {
            target.lit = false;
            npc.messCooldown = this.relaxedMode ? 15 : 10.5;
            this.shakeAmp = 4;
            this.spawnMoteBurst(target.x, target.y, '#E6243C', 7);
            if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
          }
          npc.targetPadIdx = (npc.targetPadIdx + 1) % shelfPads.length;
        }
      }

      this.dangerLevel = Math.max(0, 1 - this.timerLeft / this.timerMax);
      if (this.timerLeft <= 0) {
        this._triggerFail();
      }
    }

    _updateDream3(dt) {
      const litCount = this.pads.filter(p => p.lit).length;
      const allLitBefore = litCount >= this.pads.length;
      if (!allLitBefore) {
        this.timerLeft = Math.max(0, this.timerLeft - dt);
      }

      const nextPadIdx = this.pads.findIndex(p => !p.lit);
      const nextPad = nextPadIdx >= 0 ? this.pads[nextPadIdx] : null;
      if (nextPad) nextPad.active = true;

      // 踩下路燈踏板點亮該段暗街（先處理踩亮，確保立即更新少女目標路點與通關判定）
      for (let i = 0; i < this.pads.length; i++) {
        const p = this.pads[i];
        if (!p.lit && p.active && Math.hypot(this.player.x - p.x, this.player.y - p.y) < p.r + 16) {
          p.lit = true;
          p.pressDepth = 1;
          this.padCombo++;
          this.chaseLink = Math.min(100, this.chaseLink + 28);
          this.shockwaves.push({ x: p.x, y: p.y, r: 14, alpha: 1, color: '#FF9F43' });
          this.spawnMoteBurst(p.x, p.y, '#FFD166', 14);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
          if (this.pads[i + 1]) this.pads[i + 1].active = true;
          if (i === 1 && !this._midCueFired) {
            this._midCueFired = true;
            this.onMidCue(this.dreamNum);
          }
        }
      }

      const curLitCount = this.pads.filter(p => p.lit).length;
      const allLit = curLitCount >= this.pads.length;

      // 少女沿預先校驗的無障礙路點奔跑（絕不會卡在任何分隔島後！）
      const maxWpByLit = [1, 4, 6, 8, 8][Math.min(4, curLitCount)];
      const waypoints = this.girlWaypoints || [{ x: this.pads[3].x + 1.5 * TILE, y: this.pads[3].y }];
      const wpIdx = Math.min(this.girlWpIdx || 0, waypoints.length - 1);
      const wp = waypoints[wpIdx];
      const gdx = wp.x - this.girl.x;
      const gdy = wp.y - this.girl.y;
      const gd = Math.hypot(gdx, gdy);
      const playerDist = Math.hypot(this.girl.x - this.player.x, this.girl.y - this.player.y);

      if (wpIdx < maxWpByLit || gd > 10) {
        if (gd <= 12 && wpIdx < maxWpByLit) {
          this.girlWpIdx = wpIdx + 1;
        } else if (gd > 2) {
          // 玩家跑得比她快或已全數點亮路燈時加速趕往下一路點，不落後也不卡牆
          const catchUpBoost = allLit || this.player.x > this.girl.x - 40 ? 225 : 0;
          const baseSpd = catchUpBoost || (playerDist < 190 ? (this.highAffection ? 115 : 138) : 96);
          const step = Math.min(gd, baseSpd * dt);
          this.girl.x += (gdx / gd) * step;
          this.girl.y += (gdy / gd) * step;
          this.girl.dir = Math.abs(gdx) > Math.abs(gdy) ? (gdx < 0 ? 'left' : 'right') : gdy < 0 ? 'up' : 'down';
          this.girl.moving = true;
          this.girl.walkPhase += dt * 3.4;
        }
      } else {
        this.girl.moving = false;
        this.girl.dir = this.player.x < this.girl.x ? 'left' : 'right';
        this.girl.walkPhase += dt * 1.4;
      }

      const finalDist = Math.hypot(this.girl.x - this.player.x, this.girl.y - this.player.y);

      // 全部 4 盞路燈點亮後：凍結失敗計時，靠近她（或等待她跑抵燈下）即刻接住通關！
      if (allLit) {
        this.chaseLink = 100;
        this.dangerLevel = 0;
        this.allLitTimer = (this.allLitTimer || 0) + dt;
        if (finalDist < 145 || this.allLitTimer >= 2.0) {
          if (!this.voice3Played) {
            this.voice3Played = true;
            this.onVoiceTrigger('vo-dream-03-quiet');
          }
          this._triggerSuccess();
          return;
        }
        return;
      }

      // 距離太遠時光圈衰減，靠近時回覆（給予繞過分隔島的合理距離容錯）
      if (finalDist > 380) {
        this.chaseLink = Math.max(0, this.chaseLink - (this.relaxedMode ? 7.5 : 11.5) * dt);
      } else if (finalDist < 230) {
        this.chaseLink = Math.min(100, this.chaseLink + 14 * dt);
      }

      this.dangerLevel = Math.max(1 - this.chaseLink / 100, 1 - this.timerLeft / this.timerMax);
      if (this.chaseLink <= 0 || this.timerLeft <= 0) {
        this._triggerFail();
      }
    }

    _dispatchSuccessOnce() {
      if (this._successDispatched) return;
      this._successDispatched = true;
      if (this._successFallbackTimer) {
        clearTimeout(this._successFallbackTimer);
        this._successFallbackTimer = null;
      }
      this.onSuccess({
        dreamNum: this.dreamNum,
        memory: MEMORY_FRAGMENTS[this.dreamNum],
        extra: this.extraSuccessMeta || null
      });
    }

    _triggerSuccess() {
      if (this.state === 'success') return;
      this.state = 'success';
      this.stateTimer = 0;
      this.flashWhite = 0.78;
      this.dangerLevel = 0;
      this.spawnMoteBurst(this.player.x, this.player.y - 12, '#FFD166', 24);
      if (this.audio && this.audio.playDreamClear) this.audio.playDreamClear();
      this._emitHud();
      if (this._successFallbackTimer) clearTimeout(this._successFallbackTimer);
      this._successFallbackTimer = setTimeout(() => {
        if (this.running && this.state === 'success' && !this._successDispatched) {
          this._dispatchSuccessOnce();
        }
      }, 1250);
    }

    _triggerFail() {
      if (this.state === 'fail') return;
      this.state = 'fail';
      this.stateTimer = 0;
      this.shakeAmp = 14;
      this.flashRed = 0.9;
      if (this.audio && this.audio.playPixelDeath) this.audio.playPixelDeath();

      // 產生像素逐格崩解碎片
      this.shatterBlocks = [];
      for (let i = 0; i < 65; i++) {
        this.shatterBlocks.push({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * LOGICAL_H,
          size: 8 + Math.floor(Math.random() * 18),
          vx: (Math.random() - 0.5) * 190,
          vy: -40 - Math.random() * 140,
          color: i % 3 === 0 ? '#E6243C' : i % 3 === 1 ? '#12081A' : '#FF4D6D',
          alpha: 1
        });
      }
      const meta = DEATH_META[this.dreamNum];
      if (meta) this.onDeathRecorded(meta);
      this._emitHud();
    }

    spawnMoteBurst(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 65;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 4,
          color
        });
      }
    }

    _updateCamera(dt) {
      const targetX = Math.max(0, Math.min(this.mapW - LOGICAL_W, this.player.x - LOGICAL_W / 2));
      const targetY = Math.max(0, Math.min(this.mapH - LOGICAL_H, this.player.y - LOGICAL_H / 2));
      const alpha = Math.min(1, dt * 8);
      this.cam.x += (targetX - this.cam.x) * alpha;
      this.cam.y += (targetY - this.cam.y) * alpha;
    }

    _emitHud() {
      let progress = 0;
      let goalIcon = 'door';
      let countText = '';
      if (this.dreamNum === 1) {
        goalIcon = 'door';
        progress = Math.round(this.doorHp);
        countText = `${this.pads.filter(p => p.lit).length} / 2`;
      } else if (this.dreamNum === 2) {
        goalIcon = 'shelf';
        progress = Math.round((this.timerLeft / this.timerMax) * 100);
        const lit = this.pads.slice(1).filter(p => p.lit).length;
        countText = `${lit} / 4`;
      } else {
        goalIcon = 'lamp';
        progress = Math.round(Math.min(this.chaseLink, (this.timerLeft / this.timerMax) * 100));
        countText = `${this.pads.filter(p => p.lit).length} / 4`;
      }
      this.onHudUpdate({
        dreamNum: this.dreamNum,
        state: this.state,
        goalIcon,
        progress,
        countText,
        dangerLevel: this.dangerLevel
      });
    }

    // =========================================================================
    // Canvas 2D 像素渲染管線
    // =========================================================================
    render() {
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      if (this.endingMode && typeof this._renderPixelEnding === 'function') {
        this._renderPixelEnding(ctx);
        return;
      }
      ctx.fillStyle = this.theme.bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const sx = this.shakeAmp > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeAmp * 2) : 0;
      const sy = this.shakeAmp > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeAmp * 2) : 0;

      ctx.save();
      ctx.translate(-Math.round(this.cam.x) + sx, -Math.round(this.cam.y) + sy);

      // 1) 地圖背景與格線地板
      this._renderMap(ctx);

      // 2) 地面發光踏板（共通語言）
      this._renderPads(ctx);

      // 3) 實體層（依 Y 座標排序做出 3/4 俯視前後遮擋感）
      const drawList = [];
      for (const b of this.boxes) {
        drawList.push({ y: b.y + b.h / 2, fn: () => this._renderBox(ctx, b) });
      }
      if (this.girl) {
        drawList.push({ y: this.girl.y, fn: () => drawCharacterSprite(ctx, this.spriteBank, this.girl) });
      }
      for (const npc of this.npcs) {
        drawList.push({ y: npc.y, fn: () => drawCharacterSprite(ctx, this.spriteBank, npc) });
      }
      drawList.push({ y: this.player.y, fn: () => drawCharacterSprite(ctx, this.spriteBank, this.player) });
      drawList.sort((a, b) => a.y - b.y);
      drawList.forEach(item => item.fn());

      // 4) 玩家光圈與夢境明暗對比層
      this._renderLighting(ctx);

      // 5) 粒子與踏板光波
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(Math.round(sw.x - sw.r), Math.round(sw.y - sw.r * 0.72), Math.round(sw.r * 2), Math.round(sw.r * 1.44));
        ctx.restore();
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        drawPixelRect(ctx, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, p.color);
        ctx.restore();
      }

      // 點擊目的地光點標記
      if (this.clickTarget && this.state === 'active') {
        const pulse = 4 + Math.round(Math.sin(performance.now() * 0.01) * 2);
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(this.clickTarget.x - pulse), Math.round(this.clickTarget.y - pulse), pulse * 2, pulse * 2);
      }

      ctx.restore();

      // 6) 螢幕邊緣紅警、成功白光、或像素崩解死亡畫面
      this._renderOverlays(ctx);
      this._renderCanvasHud(ctx);
    }

    _renderMap(ctx) {
      const b = this.roomBounds;
      // 棋盤粗像素地板
      for (let y = b.y1; y < b.y2; y += TILE) {
        for (let x = b.x1; x < b.x2; x += TILE) {
          const alt = ((x / TILE + y / TILE) & 1) === 0;
          let col = alt ? this.theme.floorA : this.theme.floorB;
          if (this.dreamNum === 3 && x < this.hotelZoneEndX) {
            col = y >= 6 * TILE && y < 12 * TILE ? (alt ? '#5E1025' : '#4E0C1E') : '#1E1428';
          }
          drawPixelRect(ctx, x, y, TILE, TILE, col);
        }
      }

      // 四周高對比牆壁
      drawPixelRect(ctx, b.x1 - TILE, b.y1 - 2 * TILE, b.x2 - b.x1 + 2 * TILE, 2 * TILE, this.theme.wall);
      drawPixelRect(ctx, b.x1 - TILE, b.y2, b.x2 - b.x1 + 2 * TILE, TILE, '#09070F');
      drawPixelRect(ctx, b.x1 - TILE, b.y1 - TILE, TILE, b.y2 - b.y1 + 2 * TILE, this.theme.wall);
      drawPixelRect(ctx, b.x2, b.y1 - TILE, TILE, b.y2 - b.y1 + 2 * TILE, this.theme.wall);

      // 各夢標誌性強烈場景物件
      if (this.dreamNum === 1) {
        // 夢 1：震動木門＋門縫刺眼強光
        const dx = this.doorPos.x - 24;
        const dy = this.doorPos.y - 44;
        const jitter = this.stageStep === 0 && this.shakeAmp > 1 ? Math.round((Math.random() - 0.5) * 4) : 0;
        drawPixelRect(ctx, dx - 4, dy - 4, 56, 48, '#0A0810');
        drawPixelRect(ctx, dx + jitter, dy, 48, 44, '#4E2A26');
        drawPixelRect(ctx, dx + 4 + jitter, dy + 4, 40, 16, '#361B1A');
        drawPixelRect(ctx, dx + 36 + jitter, dy + 22, 6, 4, '#FFD166');
        // 門縫紅白強光
        const lightAlpha = this.stageStep === 0 ? 0.55 + Math.sin(performance.now() * 0.015) * 0.25 : 0.12;
        ctx.save();
        ctx.globalAlpha = lightAlpha;
        drawPixelRect(ctx, dx - 4, dy + 42, 56, 10, '#FF4D6D');
        drawPixelRect(ctx, dx + 4, dy + 42, 40, 6, '#FFF5F0');
        ctx.restore();
      } else if (this.dreamNum === 2) {
        // 夢 2：超商自動玻璃門＋收銀台＋4 座實體貨架
        const ax = this.autoDoor.x - 40;
        const ay = this.autoDoor.y - 42;
        drawPixelRect(ctx, ax, ay, 80, 42, '#0B1A17');
        drawPixelRect(ctx, ax + 4, ay + 4, 34, 36, this.autoDoor.openAmt ? '#6EE7B7' : '#244A44');
        drawPixelRect(ctx, ax + 42, ay + 4, 34, 36, this.autoDoor.openAmt ? '#6EE7B7' : '#244A44');
        // 中央入口下方補貨箱堆（呼應中央走道補貨踏板）
        drawPixelRect(ctx, 14.3 * TILE, 14.0 * TILE, 30, 26, '#B45309');
        drawPixelRect(ctx, 14.5 * TILE, 14.2 * TILE, 22, 10, '#F59E0B');
        for (const w of this.walls) {
          drawPixelRect(ctx, w.x, w.y - 12, w.w, w.h + 12, '#1A342F');
          drawPixelRect(ctx, w.x + 4, w.y - 8, w.w - 8, 8, '#38A38F');
          drawPixelRect(ctx, w.x + 4, w.y + 4, w.w - 8, 10, '#275950');
        }
      } else if (this.dreamNum === 3) {
        // 夢 3：飯店緊閉房門（僅外觀、不顯示房內！）＋ 大廳雙開門 ＋ 岔路島 ＋ 路燈桿
        drawPixelRect(ctx, 5.2 * TILE, 2.5 * TILE, 42, 46, '#3B1622');
        drawPixelRect(ctx, 5.6 * TILE, 3.1 * TILE, 16, 6, '#E6243C'); // 緊閉門牌
        drawPixelRect(ctx, 6.2 * TILE, 3.8 * TILE, 4, 4, '#FFD166');
        // 飯店玻璃大門界線
        drawPixelRect(ctx, this.hotelZoneEndX + 8, 7.4 * TILE, 8, 3.2 * TILE, '#5CE1E6');
        for (const w of this.walls) {
          drawPixelRect(ctx, w.x, w.y, w.w, w.h, '#191224');
          drawPixelRect(ctx, w.x + 4, w.y + 4, w.w - 8, w.h - 8, '#281C38');
        }
        // 路燈柱
        for (const p of this.pads) {
          drawPixelRect(ctx, p.x - 3, p.y - 54, 6, 36, '#2A233A');
          drawPixelRect(ctx, p.x - 9, p.y - 58, 18, 8, p.lit ? '#FFD166' : '#3B324D');
        }
      } else if (typeof this._renderMapExt === 'function') {
        this._renderMapExt(ctx);
      }
    }

    _renderPads(ctx) {
      const now = performance.now() * 0.004;
      for (const p of this.pads) {
        const pulse = 0.55 + Math.sin(now + p.x * 0.02) * 0.35;
        const sink = Math.round((p.pressDepth || 0) * 4);
        const r = p.r;
        const cx = Math.round(p.x);
        const cy = Math.round(p.y + sink);

        // 底座陰影
        drawPixelRect(ctx, cx - r - 2, cy - Math.round(r * 0.72) + 4 - sink, (r + 2) * 2, Math.round(r * 1.44), '#07050A');

        // 踏板外框與本體
        const rimCol = p.lit ? '#FFFFFF' : p.active ? p.color : '#3C3650';
        const bodyCol = p.lit ? p.color : p.active ? '#1B162C' : '#12101B';
        drawPixelRect(ctx, cx - r, cy - Math.round(r * 0.7), r * 2, Math.round(r * 1.4), rimCol);
        drawPixelRect(ctx, cx - r + 3, cy - Math.round(r * 0.7) + 3, (r - 3) * 2, Math.round(r * 1.4) - 6, bodyCol);

        // 呼吸光外框
        if (p.active && !p.lit) {
          ctx.save();
          ctx.globalAlpha = pulse * 0.65;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - r - 4, cy - Math.round(r * 0.7) - 4, (r + 4) * 2, Math.round(r * 1.4) + 8);
          ctx.restore();
        }

        // hold 進度填充條
        if (p.mode === 'hold' && p.holdTime > 0 && !p.lit) {
          const frac = Math.min(1, p.holdTime / p.holdNeed);
          drawPixelRect(ctx, cx - r + 4, cy + Math.round(r * 0.7) - 7, Math.round((r * 2 - 8) * frac), 4, '#5CE1E6');
        }

        // 中央圖示
        drawPixelIcon(ctx, p.icon, cx, cy, 16, p.lit ? '#0A080C' : p.active ? p.color : '#6B6380');
      }
    }

    _renderBox(ctx, b) {
      const x = Math.round(b.x - b.w / 2);
      const y = Math.round(b.y - b.h / 2);
      drawPixelRect(ctx, x, y + 4, b.w, b.h, '#08060C');
      drawPixelRect(ctx, x, y, b.w, b.h, b.locked ? '#FFD166' : b.rim);
      drawPixelRect(ctx, x + 3, y + 3, b.w - 6, b.h - 6, b.color);
      drawPixelRect(ctx, x + 6, y + 6, b.w - 12, 4, b.rim);
    }

    _renderLighting(ctx) {
      // 夢境高對比暖光安全區（像素同心光暈，零模糊感）
      if (this.dreamNum === 3) {
        // 暗街壓迫黑幕，唯獨玩家光圈、少女周圍與已點亮路燈透出暖橘色
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // 玩家手提微光圈
        ctx.fillStyle = 'rgba(255, 190, 100, 0.14)';
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y - 10, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 220, 140, 0.1)';
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y - 10, 62, 0, Math.PI * 2);
        ctx.fill();
        // 已點亮路燈暖橘大光圈
        for (const p of this.pads) {
          if (!p.lit) continue;
          ctx.fillStyle = 'rgba(255, 160, 65, 0.22)';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 10, 155, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (this.dreamNum === 2) {
        // 超商慘白燈管微閃
        const flick = Math.sin(this.flickerPhase * 2.1) > 0.92 ? 0.08 : 0;
        if (flick > 0) {
          ctx.fillStyle = `rgba(180, 255, 235, ${flick})`;
          ctx.fillRect(this.cam.x, this.cam.y, LOGICAL_W, LOGICAL_H);
        }
      } else if (typeof this._renderLightingExt === 'function') {
        this._renderLightingExt(ctx);
      }
    }

    _renderOverlays(ctx) {
      // 危險邊緣變紅警告
      if (this.dangerLevel > 0.5 && this.state === 'active') {
        const pulse = 0.2 + Math.sin(performance.now() * 0.012) * 0.12;
        const a = Math.min(0.65, (this.dangerLevel - 0.5) * 1.1 + pulse * 0.35);
        ctx.strokeStyle = `rgba(230, 36, 60, ${a})`;
        ctx.lineWidth = 24;
        ctx.strokeRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      if (this.flashRed > 0.02) {
        ctx.fillStyle = `rgba(230, 36, 60, ${this.flashRed * 0.45})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }
      if (this.flashWhite > 0.02) {
        ctx.fillStyle = `rgba(255, 250, 240, ${this.flashWhite})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // 失敗專屬像素崩解＋純紅撕裂畫面
      if (this.state === 'fail') {
        const darkAlpha = Math.min(0.92, this.stateTimer * 1.1);
        ctx.fillStyle = `rgba(10, 4, 8, ${darkAlpha})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // 純紅水平撕裂線
        ctx.fillStyle = '#D81B3B';
        ctx.fillRect(0, Math.round(LOGICAL_H * 0.44), LOGICAL_W, 4);
        ctx.fillRect(0, Math.round(LOGICAL_H * 0.56), LOGICAL_W, 2);

        for (const sb of this.shatterBlocks) {
          ctx.save();
          ctx.globalAlpha = sb.alpha;
          drawPixelRect(ctx, sb.x, sb.y, sb.size, sb.size, sb.color);
          ctx.restore();
        }

        if (this.stateTimer > 0.7) {
          const meta = DEATH_META[this.dreamNum] || DEATH_META[1];
          ctx.save();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FF4D6D';
          ctx.font = 'bold 28px "Noto Serif TC", serif';
          ctx.fillText(meta.title, LOGICAL_W / 2, LOGICAL_H * 0.41);
          ctx.fillStyle = '#F6EEF2';
          ctx.font = '600 18px "Noto Sans TC", sans-serif';
          ctx.fillText(meta.line, LOGICAL_W / 2, LOGICAL_H * 0.51);
          if (this.stateTimer > 1.25) {
            ctx.fillStyle = '#FFD166';
            ctx.font = '700 14px "Noto Sans TC", sans-serif';
            ctx.fillText('點擊畫面或按 Space 重新開始', LOGICAL_W / 2, LOGICAL_H * 0.64);
          }
          ctx.restore();
        }
      }
    }

    _renderCanvasHud(ctx) {
      if (this.state === 'fail' || this.state === 'story_hold' || this.state === 'success') return;
      // 畫面左上角極簡圖示 HUD（絕不放文字教學！只放目標 Icon + 耐久／計時條 + 圖示進度）
      const bx = 18;
      const by = 16;
      drawPixelRect(ctx, bx, by, 210, 44, 'rgba(10, 8, 16, 0.86)');
      ctx.strokeStyle = this.dangerLevel > 0.65 ? '#FF2E4C' : this.theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 210, 44);

      const icon =
        this.dreamNum === 1 ? 'door'
        : this.dreamNum === 2 ? 'shelf'
        : this.dreamNum === 3 ? 'lamp'
        : this.dreamNum === 4 ? 'star'
        : this.dreamNum === 5 ? 'box'
        : this.dreamNum === 6 ? 'girl'
        : this.dreamNum === 7 ? 'clock'
        : 'star';
      drawPixelIcon(ctx, icon, bx + 24, by + 22, 20, this.theme.accent);

      // 耐久 / 計時條
      const ratio =
        this.dreamNum === 1
          ? this.doorHp / 100
          : this.dreamNum === 3
            ? Math.min(this.chaseLink / 100, this.timerLeft / this.timerMax)
            : this.dreamNum === 4
              ? Math.min((this.dryness ?? 100) / 100, this.timerLeft / this.timerMax)
              : this.timerLeft / Math.max(1, this.timerMax);
      const barX = bx + 46;
      const barY = by + 12;
      const barW = 148;
      drawPixelRect(ctx, barX, barY, barW, 10, '#1B162B');
      drawPixelRect(
        ctx,
        barX + 1,
        barY + 1,
        Math.max(0, Math.round((barW - 2) * Math.max(0, Math.min(1, ratio)))),
        8,
        ratio < 0.35 ? '#FF2E4C' : this.theme.accent
      );

      // 進度燈點（代表任務踏板完成數；多踏板自動縮窄間距防溢出）
      const targetPads =
        typeof this._getHudProgressPads === 'function'
          ? this._getHudProgressPads()
          : this.dreamNum === 2
            ? this.pads.slice(1)
            : this.pads;
      const count = Math.max(1, targetPads.length);
      const stepW = Math.min(24, Math.floor(150 / count));
      const boxW = Math.max(10, stepW - 5);
      targetPads.forEach((p, idx) => {
        const px = barX + idx * stepW;
        const py = by + 28;
        drawPixelRect(ctx, px, py, boxW, 10, p.lit ? '#FFD166' : p.active ? '#3B2F52' : '#181426');
        ctx.strokeStyle = p.lit ? '#FFFFFF' : p.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px, py, boxW, 10);
      });
    }
  }

  global.LILITH = global.LILITH || {};
  global.LILITH.PixelDreamGame = PixelDreamGame;
  global.LILITH.PixelArt = { LOGICAL_W, LOGICAL_H, TILE, PIXEL_SPRITE_FILES, drawPixelRect, drawCharacterSprite, drawPixelIcon, DEATH_META, MEMORY_FRAGMENTS };
  global.LILITH.PIXEL_DREAM_DEATHS = DEATH_META;
  global.LILITH.PIXEL_DREAM_MEMORIES = MEMORY_FRAGMENTS;
})(typeof window !== 'undefined' ? window : globalThis);
