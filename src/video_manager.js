(function (global) {
  'use strict';

  // 傳統 2D 遊戲原生 2K 逐格精靈引擎（零影片編碼、零 4:2:0 色度壓縮）：
  // Layer 0：5 張原生 2048×1152 2K 無虎牙原畫（neutral / blink / moved / happy / bored）+ 過渡專用 2K 無角色空房底圖
  // Layer 1：2K 無損 VP8L RGB 4:4:4 壁爐火焰精靈序列（352×336 × 24 幀，由 <canvas> rAF 穩定逐格繪製）
  // Layer 2：2K 無損 VP8L RGB 4:4:4 雙向補間精靈序列（896×1040 × 30 幀/組，單組正播／倒播共用，支援中途順向折返）

  const MASTER_SPRITES = {
    neutral: {
      label: '經典・安靜聆聽（2K 原畫）',
      file: './assets/lilith-master-neutral-nofang.webp'
    },
    blink: {
      label: '經典・快速眨眼（2K 原畫）',
      file: './assets/lilith-master-blink-nofang.webp'
    },
    moved: {
      label: '經典・被打動（2K 原畫）',
      file: './assets/lilith-master-moved-nofang.webp'
    },
    happy: {
      label: '經典・開心微笑（2K 原畫）',
      file: './assets/lilith-master-happy-nofang.webp'
    },
    bored: {
      label: '經典・不滿別開臉（2K 原畫）',
      file: './assets/lilith-master-bored-nofang.webp'
    },
    sat0: {
      label: '經典・滿足度 0%（冷淡不滿）',
      file: './assets/lilith-classic-sat0.webp'
    },
    sat50: {
      label: '經典・滿足度 50%（平靜微動）',
      file: './assets/lilith-classic-sat50.webp'
    },
    sat75: {
      label: '經典・滿足度 75%（害羞心動）',
      file: './assets/lilith-classic-sat75.webp'
    },
    sat100: {
      label: '經典・滿足度 100%（防線被擊破）',
      file: './assets/lilith-classic-sat100.webp'
    }
  };

  const CLOAK_SPRITES = {
    neutral: {
      label: '斗篷・淡定聆聽（2K 原畫）',
      file: './assets/lilith-cloak-stage-neutral.webp'
    },
    blink: {
      label: '斗篷・快速眨眼（2K 原畫）',
      file: './assets/lilith-cloak-stage-blink.webp'
    },
    moved: {
      label: '斗篷・微動容（2K 原畫）',
      file: './assets/lilith-cloak-stage-moved.webp'
    },
    happy: {
      label: '斗篷・淺笑（2K 原畫）',
      file: './assets/lilith-cloak-stage-happy.webp'
    },
    bored: {
      label: '斗篷・冷淡（2K 原畫）',
      file: './assets/lilith-cloak-stage-bored.webp'
    },
    sat0: {
      label: '斗篷・滿足度 0%（冷淡不滿）',
      file: './assets/lilith-cloak-stage-sat0.webp'
    },
    sat50: {
      label: '斗篷・滿足度 50%（平靜微動）',
      file: './assets/lilith-cloak-stage-sat50.webp'
    },
    sat75: {
      label: '斗篷・滿足度 75%（害羞心動）',
      file: './assets/lilith-cloak-stage-sat75.webp'
    },
    sat100: {
      label: '斗篷・滿足度 100%（掩面指縫偷看）',
      file: './assets/lilith-cloak-stage-sat100.webp'
    }
  };

  const WEDDING_SPRITES = {
    neutral: {
      label: '晚禮服・安靜依戀（2K 原畫）',
      file: './assets/lilith-wedding-stage-neutral.webp'
    },
    blink: {
      label: '晚禮服・快速眨眼（2K 原畫）',
      file: './assets/lilith-wedding-stage-blink.webp'
    },
    moved: {
      label: '晚禮服・臉紅心動（2K 原畫）',
      file: './assets/lilith-wedding-stage-moved.webp'
    },
    happy: {
      label: '晚禮服・幸福微笑（2K 原畫）',
      file: './assets/lilith-wedding-stage-happy.webp'
    },
    bored: {
      label: '晚禮服・委屈（2K 原畫）',
      file: './assets/lilith-wedding-stage-bored.webp'
    },
    sat0: {
      label: '晚禮服・滿足度 0%（冷淡失落）',
      file: './assets/lilith-wedding-stage-sat0.webp'
    },
    sat50: {
      label: '晚禮服・滿足度 50%（平靜微笑）',
      file: './assets/lilith-wedding-stage-sat50.webp'
    },
    sat75: {
      label: '晚禮服・滿足度 75%（害羞心動）',
      file: './assets/lilith-wedding-stage-sat75.webp'
    },
    sat100: {
      label: '晚禮服・滿足度 100%（淚水溢出）',
      file: './assets/lilith-wedding-stage-sat100.webp'
    }
  };

  // 三階段造型系統：1-2 夜斗篷裝 / 3-6 夜經典裝（含無損補間動畫）/ 7-8 夜白色晚禮服
  const OUTFIT_SPRITES = {
    cloak: {
      label: '斗篷裝（第 1–2 夜）',
      supportsTransitions: false,
      readyAssets: true,
      sprites: CLOAK_SPRITES
    },
    classic: {
      label: '經典裝（第 3–6 夜）',
      supportsTransitions: true,
      readyAssets: true,
      sprites: MASTER_SPRITES
    },
    wedding: {
      label: '白色晚禮服（第 7–8 夜）',
      supportsTransitions: false,
      readyAssets: true,
      sprites: WEDDING_SPRITES
    }
  };

  const SPRITE_BANKS = {
    flame: {
      label: '2K 無損壁爐火精靈（24 幀）',
      dir: './sprites/flame',
      count: 24,
      width: 352,
      height: 336,
      fps: 7.5
    },
    moved: {
      label: '被打動 ↔ 安靜（2K 無損 30 幀）',
      dir: './sprites/moved',
      count: 30,
      width: 896,
      height: 1040,
      fps: 15
    },
    happy: {
      label: '開心 ↔ 安靜（2K 無損 30 幀）',
      dir: './sprites/happy',
      count: 30,
      width: 896,
      height: 1040,
      fps: 15
    },
    bored: {
      label: '不滿 ↔ 安靜（2K 無損 30 幀）',
      dir: './sprites/bored',
      count: 30,
      width: 896,
      height: 1040,
      fps: 15
    }
  };

  const TRANS_EMPTY_BG_SRC = './assets/lilith-bg-trans-base-2k.webp';

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  class ExpressionVideoManager {
    constructor(stageContainer) {
      this.container = stageContainer;
      this.stageFrame = null;
      this.requestedOutfit = 'classic';
      this.currentOutfit = 'classic';
      this.outfitSpriteImgs = {};
      this.outfitSpriteReady = {};
      this.spriteImgs = {};
      this.transBgImg = null;
      this.flameCanvas = null;
      this.flameCtx = null;
      this.transCanvas = null;
      this.transCtx = null;

      this.spriteReady = {};
      this.transBgReady = false;
      this.banks = {}; // key -> { frames: Image[], loaded: number, total: number, ready: boolean }

      this.targetExpr = 'neutral';
      this.activeSpriteKey = 'neutral';
      this.prevSpriteKey = null;
      this.crossfadeTimer = null;
      this.blushCap = 1.0;
      this.isBlinking = false;
      this.blinkTimer = null;
      this.blinkCloseTimer = null;

      // rAF 傳統遊戲逐格排程狀態
      this.rafId = null;
      this.flameFrame = 0;
      this.flameLastTs = 0;
      this.activeTransition = null; // { bankKey, dir: +1|-1, frame: number, toExpr, lastTs, started }

      this.enabled = true;
      this.flameEnabled = true;
      this.transitionsEnabled = true;
      this.crispSharpen = false;
      this.onStatusChange = null;
    }

    init() {
      if (!this.container) return;
      this.container.innerHTML = '';

      const frame = document.createElement('div');
      frame.className = 'stage-frame-16x9';
      this.stageFrame = frame;
      this.container.appendChild(frame);

      // Layer 0A：預載所有已就緒造型之 2048×1152 2K 原畫立繪（0ms 硬切、全造型共用 2K 動態壁爐）
      Object.entries(OUTFIT_SPRITES).forEach(([outfitKey, outfitCfg]) => {
        if (!outfitCfg.readyAssets) return;
        this.outfitSpriteImgs[outfitKey] = {};
        this.outfitSpriteReady[outfitKey] = {};

        Object.entries(outfitCfg.sprites).forEach(([key, meta]) => {
          const img = document.createElement('img');
          img.className = 'stage-master-sprite';
          img.dataset.outfit = outfitKey;
          img.dataset.key = key;
          img.alt = outfitKey === this.currentOutfit && key === 'neutral' ? '莉莉絲 2K 原畫立繪' : '';
          img.style.visibility = outfitKey === this.currentOutfit && key === 'neutral' ? 'visible' : 'hidden';
          this.outfitSpriteReady[outfitKey][key] = false;

          img.addEventListener('load', () => {
            this.outfitSpriteReady[outfitKey][key] = true;
            this.applyVisibility();
            if (this.onStatusChange) this.onStatusChange(this.getSlotStatuses());
          });
          img.addEventListener('error', () => {
            this.outfitSpriteReady[outfitKey][key] = false;
            this.applyVisibility();
          });

          img.src = meta.file;
          this.outfitSpriteImgs[outfitKey][key] = img;
          frame.appendChild(img);
        });
      });

      this.spriteImgs = this.outfitSpriteImgs[this.currentOutfit] || {};
      this.spriteReady = this.outfitSpriteReady[this.currentOutfit] || {};

      // Layer 0B：過渡專用 2K 無角色空房底圖（杜絕髮尾雙重殘影）
      const transBg = document.createElement('img');
      transBg.className = 'stage-master-sprite';
      transBg.alt = '';
      transBg.style.visibility = 'hidden';
      transBg.addEventListener('load', () => {
        this.transBgReady = true;
      });
      transBg.src = TRANS_EMPTY_BG_SRC;
      frame.appendChild(transBg);
      this.transBgImg = transBg;

      // Layer 1：2K 原生尺寸壁爐火焰 <canvas>（352×336，1:1 無損繪製）
      const fCanvas = document.createElement('canvas');
      fCanvas.className = 'stage-flame-layer';
      fCanvas.width = SPRITE_BANKS.flame.width;
      fCanvas.height = SPRITE_BANKS.flame.height;
      fCanvas.style.visibility = 'hidden';
      frame.appendChild(fCanvas);
      this.flameCanvas = fCanvas;
      this.flameCtx = typeof fCanvas.getContext === 'function' ? fCanvas.getContext('2d') : null;

      // Layer 2：2K 原生尺寸角色補間精靈 <canvas>（896×1040，1:1 無損繪製）
      const tCanvas = document.createElement('canvas');
      tCanvas.className = 'stage-char-layer stage-trans-layer';
      tCanvas.width = 896;
      tCanvas.height = 1040;
      tCanvas.style.visibility = 'hidden';
      frame.appendChild(tCanvas);
      this.transCanvas = tCanvas;
      this.transCtx = typeof tCanvas.getContext === 'function' ? tCanvas.getContext('2d') : null;

      // 優先載入火焰精靈，隨後背景預載三組 2K 無損補間精靈序列
      this.loadSpriteBank('flame');
      this.loadSpriteBank('moved');
      this.loadSpriteBank('happy');
      this.loadSpriteBank('bored');

      this.applyCrispClass();
      this.setExpression('neutral', { immediate: true });
      this.startRafLoop();
    }

    loadSpriteBank(key) {
      const cfg = SPRITE_BANKS[key];
      const bank = {
        key,
        frames: new Array(cfg.count),
        loaded: 0,
        total: cfg.count,
        ready: false
      };
      this.banks[key] = bank;

      const ImgCtor = global.Image;
      for (let i = 0; i < cfg.count; i++) {
        const src = `${cfg.dir}/f_${pad2(i)}.webp`;
        if (typeof ImgCtor !== 'function') {
          bank.frames[i] = { src, complete: true };
          bank.loaded++;
          continue;
        }
        const img = new ImgCtor();
        img.decoding = 'async';
        img.onload = () => {
          bank.loaded++;
          if (bank.loaded === bank.total) {
            bank.ready = true;
            if (key === 'flame') {
              this.drawFlameFrame(0);
              this.applyVisibility();
            }
            if (this.onStatusChange) this.onStatusChange(this.getSlotStatuses());
          }
        };
        img.onerror = () => {
          // 單幀失敗不阻斷整個遊戲，維持優雅降級至 2K 靜態原畫
        };
        img.src = src;
        bank.frames[i] = img;
      }
      if (bank.loaded === bank.total) {
        bank.ready = true;
      }
    }

    resolveOutfitKey(outfitKey) {
      const cfg = OUTFIT_SPRITES[outfitKey];
      if (!cfg) return 'classic';
      if (!cfg.readyAssets && cfg.fallbackTo && OUTFIT_SPRITES[cfg.fallbackTo]) {
        return cfg.fallbackTo;
      }
      return this.outfitSpriteImgs[outfitKey] ? outfitKey : 'classic';
    }

    setOutfit(outfitKey) {
      this.requestedOutfit = outfitKey || 'classic';
      const resolved = this.resolveOutfitKey(this.requestedOutfit);
      if (resolved === this.currentOutfit) return;

      this.cancelActiveTransition();
      this.stopBlinkLoop();
      this.currentOutfit = resolved;
      this.spriteImgs = this.outfitSpriteImgs[resolved] || {};
      this.spriteReady = this.outfitSpriteReady[resolved] || {};
      this.activeSpriteKey = this.targetExpr;
      this.applyVisibility();
      this.scheduleBlinkIfNeutral();
      if (this.onStatusChange) this.onStatusChange(this.getSlotStatuses());
    }

    getOutfit() {
      return this.currentOutfit;
    }

    unlockPlayback() {}

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        this.cancelActiveTransition();
        this.stopBlinkLoop();
      } else {
        this.scheduleBlinkIfNeutral();
      }
      this.applyVisibility();
    }

    setBgSyncEnabled(enabled) {
      this.flameEnabled = Boolean(enabled);
      this.applyVisibility();
    }

    setTransitionsEnabled(enabled) {
      this.transitionsEnabled = Boolean(enabled);
      if (!this.transitionsEnabled) {
        this.cancelActiveTransition();
        this.applyVisibility();
      }
    }

    setCrispSharpen(enabled) {
      this.crispSharpen = Boolean(enabled);
      this.applyCrispClass();
    }

    applyCrispClass() {
      if (!this.stageFrame) return;
      this.stageFrame.classList.toggle('crisp-sharpen', this.crispSharpen);
    }

    // =========================================================================
    // 傳統 2D 遊戲統一 rAF 逐格繪製迴圈（壁爐火＋角色無損補間精靈）
    // =========================================================================
    startRafLoop() {
      if (this.rafId || typeof global.requestAnimationFrame !== 'function') return;
      const tick = ts => {
        this.rafId = global.requestAnimationFrame(tick);
        this.stepFrame(ts);
      };
      this.rafId = global.requestAnimationFrame(tick);
    }

    stopRafLoop() {
      if (this.rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(this.rafId);
      }
      this.rafId = null;
    }

    stepFrame(ts) {
      // 1. 壁爐 2K 無損火焰逐格輪播
      const flBank = this.banks.flame;
      if (this.enabled && this.flameEnabled && flBank && flBank.ready) {
        const flInterval = 1000 / SPRITE_BANKS.flame.fps;
        if (!this.flameLastTs || ts - this.flameLastTs >= flInterval) {
          this.flameLastTs = ts;
          this.drawFlameFrame(this.flameFrame);
          this.flameFrame = (this.flameFrame + 1) % flBank.total;
        }
      }

      // 2. 角色 2K 無損補間精靈逐格推進
      const tr = this.activeTransition;
      if (!tr) return;
      const bank = this.banks[tr.bankKey];
      if (!bank || !bank.ready) {
        this.finishTransition(tr.toExpr);
        return;
      }

      const interval = 1000 / SPRITE_BANKS[tr.bankKey].fps;
      if (!tr.started) {
        tr.started = true;
        tr.lastTs = ts;
        this.drawTransFrame(bank, tr.frame);
        this.applyVisibility();
        return;
      }

      if (ts - tr.lastTs >= interval) {
        const steps = Math.max(1, Math.min(3, Math.floor((ts - tr.lastTs) / interval)));
        tr.lastTs = ts;
        tr.frame += tr.dir * steps;

        if ((tr.dir > 0 && tr.frame >= bank.total - 1) || (tr.dir < 0 && tr.frame <= 0)) {
          // 最後一幀播完同幀切換回 2048×1152 原畫母版（零閃爍）
          this.finishTransition(tr.toExpr);
          return;
        }
        this.drawTransFrame(bank, tr.frame);
      }
    }

    drawFlameFrame(idx) {
      const bank = this.banks.flame;
      if (!this.flameCtx || !bank || !bank.frames[idx]) return;
      this.flameCtx.clearRect(0, 0, this.flameCanvas.width, this.flameCanvas.height);
      this.flameCtx.drawImage(bank.frames[idx], 0, 0);
    }

    drawTransFrame(bank, idx) {
      if (!this.transCtx || !bank || !bank.frames[idx]) return;
      const clamped = Math.max(0, Math.min(bank.total - 1, idx));
      this.transCtx.clearRect(0, 0, this.transCanvas.width, this.transCanvas.height);
      this.transCtx.drawImage(bank.frames[clamped], 0, 0);
    }

    // =========================================================================
    // 2K 自然快眨眼排程（僅於 neutral 2K 待機時啟動，閉眼 115–145ms）
    // =========================================================================
    stopBlinkLoop() {
      if (this.blinkTimer) {
        clearTimeout(this.blinkTimer);
        this.blinkTimer = null;
      }
      if (this.blinkCloseTimer) {
        clearTimeout(this.blinkCloseTimer);
        this.blinkCloseTimer = null;
      }
      this.isBlinking = false;
    }

    scheduleBlinkIfNeutral() {
      this.stopBlinkLoop();
      if (!this.enabled || this.targetExpr !== 'neutral' || this.activeTransition) return;

      const waitMs = 2600 + Math.floor(Math.random() * 2400);
      this.blinkTimer = setTimeout(() => {
        if (!this.enabled || this.targetExpr !== 'neutral' || this.activeTransition) return;
        this.triggerFastBlink(Math.random() < 0.18);
      }, waitMs);
    }

    triggerFastBlink(doubleBlink = false) {
      this.isBlinking = true;
      this.applyVisibility();

      const closeMs = 115 + Math.floor(Math.random() * 30);
      this.blinkCloseTimer = setTimeout(() => {
        this.isBlinking = false;
        this.applyVisibility();

        if (doubleBlink && this.enabled && this.targetExpr === 'neutral' && !this.activeTransition) {
          this.blinkTimer = setTimeout(() => {
            if (this.enabled && this.targetExpr === 'neutral' && !this.activeTransition) {
              this.triggerFastBlink(false);
            }
          }, 140);
        } else {
          this.scheduleBlinkIfNeutral();
        }
      }, closeMs);
    }

    cancelActiveTransition() {
      this.activeTransition = null;
      if (this.transCanvas) {
        this.transCanvas.style.visibility = 'hidden';
      }
    }

    finishTransition(toExpr) {
      this.cancelActiveTransition();
      this.activeSpriteKey = toExpr;
      this.applyVisibility();
      this.scheduleBlinkIfNeutral();
    }

    setBlushCap(cap = 1.0) {
      this.blushCap = Math.max(0.2, Math.min(1.0, Number(cap) || 1.0));
      this.applyVisibility();
    }

    setExpression(nextExpr, { immediate = false, crossfade = false } = {}) {
      const target = MASTER_SPRITES[nextExpr] && nextExpr !== 'blink' ? nextExpr : 'neutral';
      const prev = this.targetExpr;
      const isSatTier = /^sat(0|50|75|100)$/.test(target);

      if (!immediate && target === prev && !this.activeTransition) {
        this.applyVisibility();
        return;
      }
      if (!immediate && target === prev && this.activeTransition && this.activeTransition.toExpr === target) {
        return;
      }

      const outfitCfg = OUTFIT_SPRITES[this.currentOutfit] || OUTFIT_SPRITES.classic;
      const canAnimateTransition = Boolean(this.enabled && this.transitionsEnabled && outfitCfg.supportsTransitions && !isSatTier);

      // 支援中途順向折返：若正在 neutral <-> expr 半途被玩家打斷並切回反方向，直接從當前幀折返！
      const curTr = this.activeTransition;
      if (!immediate && canAnimateTransition && curTr) {
        if (curTr.toExpr === 'neutral' && target === curTr.bankKey) {
          curTr.dir = -1;
          curTr.toExpr = target;
          this.targetExpr = target;
          return;
        }
        if (curTr.toExpr === curTr.bankKey && target === 'neutral') {
          curTr.dir = +1;
          curTr.toExpr = 'neutral';
          this.targetExpr = 'neutral';
          return;
        }
      }

      const effectivePrev = curTr ? curTr.toExpr : prev;
      this.cancelActiveTransition();
      this.stopBlinkLoop();
      this.targetExpr = target;

      // 滿足度四檔位跨檔（0/50/75/100）採用 0.58s 柔順交叉淡入，絕不硬切跳閃！
      if ((isSatTier || crossfade) && !immediate && effectivePrev && effectivePrev !== target) {
        if (this.crossfadeTimer) {
          clearTimeout(this.crossfadeTimer);
          this.crossfadeTimer = null;
        }
        this.prevSpriteKey = this.activeSpriteKey || effectivePrev;
        this.activeSpriteKey = target;
        this.applyVisibility({ animateCrossfade: true });
        this.crossfadeTimer = setTimeout(() => {
          this.prevSpriteKey = null;
          this.crossfadeTimer = null;
          this.applyVisibility();
        }, 620);
        return;
      }

      if (!canAnimateTransition || immediate || effectivePrev === target) {
        this.prevSpriteKey = null;
        this.activeSpriteKey = target;
        this.applyVisibility();
        this.scheduleBlinkIfNeutral();
        return;
      }

      // 單組無損精靈雙向播放：
      //   expr -> neutral：dir = +1，由 f_00 順播至 f_29
      //   neutral -> expr：dir = -1，由 f_29 倒播至 f_00
      let bankKey = null;
      let dir = 1;
      if (effectivePrev !== 'neutral' && target === 'neutral' && SPRITE_BANKS[effectivePrev]) {
        bankKey = effectivePrev;
        dir = +1;
      } else if (effectivePrev === 'neutral' && target !== 'neutral' && SPRITE_BANKS[target]) {
        bankKey = target;
        dir = -1;
      }

      const bank = bankKey ? this.banks[bankKey] : null;
      if (bank && bank.ready) {
        const startFrame = dir > 0 ? 0 : bank.total - 1;
        this.activeTransition = {
          key: dir > 0 ? `trans-${bankKey}-neutral` : `trans-neutral-${bankKey}`,
          bankKey,
          dir,
          frame: startFrame,
          toExpr: target,
          lastTs: 0,
          started: false
        };
        // 立刻先畫起始幀並切至空房底圖，0ms 啟動無延遲
        this.drawTransFrame(bank, startFrame);
        this.activeTransition.started = true;
        this.applyVisibility();
        return;
      }

      // 精靈尚在背景預載或跨表情直切：直接硬切 2K 原畫
      this.activeSpriteKey = target;
      this.applyVisibility();
      this.scheduleBlinkIfNeutral();
    }

    applyVisibility({ animateCrossfade = false } = {}) {
      const showingTrans = Boolean(this.activeTransition && this.activeTransition.started);

      const displaySpriteKey =
        this.activeSpriteKey === 'neutral' && this.isBlinking && this.spriteReady.blink
          ? 'blink'
          : this.activeSpriteKey;

      const resolvedKey = this.spriteReady[displaySpriteKey] ? displaySpriteKey : 'neutral';
      const prevKey =
        this.prevSpriteKey && this.prevSpriteKey !== resolvedKey && this.spriteReady[this.prevSpriteKey]
          ? this.prevSpriteKey
          : null;

      // 低好感時稍微壓低 sat75 / sat100 強烈紅潤對比（表現「她還沒卸下防備」）
      const isHighBlush = resolvedKey === 'sat75' || resolvedKey === 'sat100';
      const satFilter = isHighBlush && this.blushCap < 0.85
        ? `saturate(${(0.76 + this.blushCap * 0.28).toFixed(2)})`
        : '';

      const useEmptyBg = showingTrans && this.transBgReady;
      Object.entries(this.outfitSpriteImgs).forEach(([outfitKey, map]) => {
        const isActiveOutfit = outfitKey === this.currentOutfit;
        Object.entries(map).forEach(([key, img]) => {
          const isCur = !useEmptyBg && isActiveOutfit && key === resolvedKey;
          const isPrev = !useEmptyBg && isActiveOutfit && key === prevKey;
          if (isCur) {
            img.style.visibility = 'visible';
            img.style.zIndex = prevKey ? '2' : '1';
            img.style.filter = satFilter;
            if (animateCrossfade && prevKey) {
              img.style.transition = 'none';
              img.style.opacity = '0';
              void img.offsetWidth;
              img.style.transition = 'opacity 0.58s ease';
              img.style.opacity = '1';
            } else {
              img.style.transition = 'none';
              img.style.opacity = '1';
            }
          } else if (isPrev) {
            img.style.visibility = 'visible';
            img.style.zIndex = '1';
            img.style.transition = 'none';
            img.style.opacity = '1';
          } else {
            img.style.visibility = 'hidden';
            img.style.zIndex = '0';
            img.style.transition = 'none';
            img.style.opacity = '0';
            img.style.filter = '';
          }
        });
      });
      if (this.transBgImg) {
        this.transBgImg.style.visibility = useEmptyBg ? 'visible' : 'hidden';
      }
      if (this.transCanvas) {
        this.transCanvas.style.visibility = showingTrans ? 'visible' : 'hidden';
      }
      if (this.flameCanvas) {
        const flBank = this.banks.flame;
        const showFlame = this.enabled && this.flameEnabled && Boolean(flBank && flBank.ready);
        this.flameCanvas.style.visibility = showFlame ? 'visible' : 'hidden';
      }
    }

    reprobeMissingSlots() {
      Object.entries(OUTFIT_SPRITES).forEach(([outfitKey, cfg]) => {
        if (!cfg.readyAssets || !this.outfitSpriteImgs[outfitKey]) return;
        Object.entries(cfg.sprites).forEach(([key, meta]) => {
          if (!this.outfitSpriteReady[outfitKey][key] && this.outfitSpriteImgs[outfitKey][key]) {
            this.outfitSpriteImgs[outfitKey][key].src = `${meta.file}?t=${Date.now()}`;
          }
        });
      });
      Object.keys(SPRITE_BANKS).forEach(k => {
        if (!this.banks[k] || !this.banks[k].ready) this.loadSpriteBank(k);
      });
    }

    getSlotStatuses() {
      const activeCfg = OUTFIT_SPRITES[this.currentOutfit] || OUTFIT_SPRITES.classic;
      const sprites = Object.entries(activeCfg.sprites).map(([key, meta]) => ({
        kind: 'sprite',
        outfit: this.currentOutfit,
        key,
        label: meta.label,
        file: meta.file,
        ready: Boolean(this.spriteReady[key]),
        active: !this.activeTransition && (key === 'blink' ? this.isBlinking : this.targetExpr === key && !this.isBlinking)
      }));
      const banks = Object.entries(SPRITE_BANKS).map(([key, cfg]) => {
        const b = this.banks[key];
        const ready = Boolean(b && b.ready);
        const pct = b ? `${b.loaded}/${b.total}` : '0/0';
        return {
          kind: key === 'flame' ? 'flame' : 'transition',
          key,
          label: cfg.label,
          file: `${cfg.dir}/ (${pct} 無損幀)`,
          ready,
          active:
            key === 'flame'
              ? this.enabled && this.flameEnabled && ready
              : Boolean(this.activeTransition && this.activeTransition.bankKey === key)
        };
      });
      return [...sprites, ...banks];
    }
  }

  global.LILITH = global.LILITH || {};
  global.LILITH.MASTER_SPRITES = MASTER_SPRITES;
  global.LILITH.CLOAK_SPRITES = CLOAK_SPRITES;
  global.LILITH.WEDDING_SPRITES = WEDDING_SPRITES;
  global.LILITH.OUTFIT_SPRITES = OUTFIT_SPRITES;
  global.LILITH.SPRITE_BANKS = SPRITE_BANKS;
  global.LILITH.ExpressionVideoManager = ExpressionVideoManager;
})(typeof window !== 'undefined' ? window : globalThis);
