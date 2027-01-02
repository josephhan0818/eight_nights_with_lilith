(function (global) {
  'use strict';

  const PixelDreamGame = global.LILITH && global.LILITH.PixelDreamGame;
  const Art = global.LILITH && global.LILITH.PixelArt;
  if (!PixelDreamGame || !Art) return;

  const { LOGICAL_W, LOGICAL_H, TILE, drawPixelRect, drawCharacterSprite, drawPixelIcon } = Art;
  const proto = PixelDreamGame.prototype;

  // ===========================================================================
  // 擴充：夢境 4–8 關卡建置（四王戰＋惡意醫生真魔王戰）
  // ===========================================================================
  proto._buildDreamExt = function (num, timeScale) {
    this.extraSuccessMeta = null;
    this.subPhase = 'main';
    this.rainDrops = [];
    this.iceSpikes = [];
    this.speechBubbles = [];
    this.floatWhispers = [];
    this.slowZones = [];
    this.playerVel = { x: 0, y: 0 };
    this.playerSlowTimer = 0;
    this.damageInvuln = 0;
    this.endingState = null;

    if (num === 4) {
      // 夢 4：雨街護送 → 星星王子阿梅爾 Armel（溫暖・紅橙）
      this.mapW = 58 * TILE;
      this.mapH = 18 * TILE;
      this.theme = { bg: '#070B16', floorA: '#131C30', floorB: '#0F1729', wall: '#1B2540', accent: '#FF7A45', danger: '#E6243C' };
      this.roomBounds = { x1: 2 * TILE, y1: 4 * TILE, x2: 56 * TILE, y2: 15 * TILE };
      this.stationX = 41 * TILE;
      this.subPhase = 'escort';
      this.player = { kind: 'player_umbrella', x: 5 * TILE, y: 9.8 * TILE, dir: 'right', walkPhase: 0, moving: false, pose: 'idle', speed: 196, umbrellaLean: 0 };
      this.girl = { kind: 'girl_daily', x: 6.4 * TILE, y: 9.8 * TILE, dir: 'right', walkPhase: 0, moving: true, pose: 'idle' };
      this.armel = { kind: 'king_armel', x: 50.5 * TILE, y: 6.2 * TILE, dir: 'down', walkPhase: 0, moving: false };
      this.dryness = 100;
      this.timerMax = 75 * timeScale;
      this.timerLeft = this.timerMax;
      this.windClock = 0;
      this.rainPauseTimer = 0;
      this.armelOrder = [0, 1, 2, 3];
      this.armelStep = 0;
      this.armelDemoTimer = 0;
      this.stationLit = false;

      // 2 座屋簷下避雨同時踏板（escort 階段）+ 4 顆車站星星依序踏板（Armel 王戰）
      this.pads = [
        { id: 'd4_awning1', x: 17 * TILE, y: 6.4 * TILE, r: 26, icon: 'umbrella', color: '#FFD166', mode: 'simultaneous', active: true, lit: false, pressDepth: 0, role: 'awning' },
        { id: 'd4_awning2', x: 31 * TILE, y: 6.4 * TILE, r: 26, icon: 'umbrella', color: '#FFD166', mode: 'simultaneous', active: true, lit: false, pressDepth: 0, role: 'awning' },
        { id: 'd4_star0', x: 45.5 * TILE, y: 7.5 * TILE, r: 24, icon: 'star', color: '#FF7A45', mode: 'sequence', order: 0, active: false, lit: false, pressDepth: 0, role: 'star' },
        { id: 'd4_star1', x: 53.5 * TILE, y: 7.5 * TILE, r: 24, icon: 'star', color: '#FF9F43', mode: 'sequence', order: 1, active: false, lit: false, pressDepth: 0, role: 'star' },
        { id: 'd4_star2', x: 52.5 * TILE, y: 12.6 * TILE, r: 24, icon: 'star', color: '#FFD166', mode: 'sequence', order: 2, active: false, lit: false, pressDepth: 0, role: 'star' },
        { id: 'd4_star3', x: 46.5 * TILE, y: 12.6 * TILE, r: 24, icon: 'star', color: '#FFF3B0', mode: 'sequence', order: 3, active: false, lit: false, pressDepth: 0, role: 'star' }
      ];

      // 3 名雨夜影子行人橫越馬路
      this.npcs = [
        { kind: 'shadow_guest', x: 14 * TILE, y: 6 * TILE, dir: 'down', walkPhase: 0, moving: true, vy: 64, minY: 5.5 * TILE, maxY: 13.5 * TILE },
        { kind: 'shadow_guest', x: 24.5 * TILE, y: 13 * TILE, dir: 'up', walkPhase: 0, moving: true, vy: -72, minY: 5.5 * TILE, maxY: 13.5 * TILE },
        { kind: 'shadow_guest', x: 36 * TILE, y: 7 * TILE, dir: 'down', walkPhase: 0, moving: true, vy: 68, minY: 5.5 * TILE, maxY: 13.5 * TILE }
      ];
      for (let i = 0; i < 65; i++) {
        this.rainDrops.push({ x: Math.random() * LOGICAL_W, y: Math.random() * LOGICAL_H, len: 10 + Math.random() * 10 });
      }
    } else if (num === 5) {
      // 夢 5：冰封融冰 → 冰雪女王雅莎 Asha（浪漫・洋紅帶冰藍）
      this.mapW = 34 * TILE;
      this.mapH = 19 * TILE;
      this.theme = { bg: '#06101B', floorA: '#12293F', floorB: '#0E2235', wall: '#1B3B5A', accent: '#E6243C', danger: '#7AE7FF' };
      this.roomBounds = { x1: 3 * TILE, y1: 4 * TILE, x2: 31 * TILE, y2: 16 * TILE };
      this.subPhase = 'thaw_girl';
      this.player = { kind: 'player_storyteller', x: 17 * TILE, y: 13.4 * TILE, dir: 'up', walkPhase: 0, moving: false, pose: 'idle', speed: 205 };
      this.girl = { kind: 'girl_daily', x: 17 * TILE, y: 9.6 * TILE, dir: 'down', walkPhase: 0, moving: false, pose: 'crouch' };
      this.asha = { kind: 'king_asha', x: 17 * TILE, y: 5.2 * TILE, dir: 'down', walkPhase: 0, moving: false };
      this.carryingFlame = false;
      this.flameTimer = 0;
      this.girlIceLayers = 1; // 攜火融冰一次喚醒雅莎四角冰柱（不冗長、節奏明快）
      this.spikeCooldown = 2.6;
      this.timerMax = 72 * timeScale;
      this.timerLeft = this.timerMax;

      this.pads = [
        { id: 'd5_flame', x: 17 * TILE, y: 14.8 * TILE, r: 24, icon: 'flame', color: '#FF9F43', mode: 'source', active: true, lit: true, pressDepth: 0, role: 'flame' },
        { id: 'd5_girl_ice', x: 17 * TILE, y: 11.2 * TILE, r: 24, icon: 'crystal', color: '#E6243C', mode: 'sequence', active: true, lit: false, pressDepth: 0, role: 'thaw_girl', freezeLock: 0 },
        { id: 'd5_p1', x: 6.5 * TILE, y: 6.2 * TILE, r: 24, icon: 'crystal', color: '#7AE7FF', mode: 'sequence', active: false, lit: false, pressDepth: 0, role: 'pillar', freezeLock: 0 },
        { id: 'd5_p2', x: 27.5 * TILE, y: 6.2 * TILE, r: 24, icon: 'crystal', color: '#7AE7FF', mode: 'sequence', active: false, lit: false, pressDepth: 0, role: 'pillar', freezeLock: 0 },
        { id: 'd5_p3', x: 6.5 * TILE, y: 13.8 * TILE, r: 24, icon: 'crystal', color: '#E6243C', mode: 'sequence', active: false, lit: false, pressDepth: 0, role: 'pillar', freezeLock: 0 },
        { id: 'd5_p4', x: 27.5 * TILE, y: 13.8 * TILE, r: 24, icon: 'crystal', color: '#E6243C', mode: 'sequence', active: false, lit: false, pressDepth: 0, role: 'pillar', freezeLock: 0 }
      ];
    } else if (num === 6) {
      // 夢 6A：《面具工坊》→ 殺手路卡 Luca（黑暗・靛紫，記住受害者名字，零血腥）
      this.mapW = 48 * TILE;
      this.mapH = 18 * TILE;
      this.theme = { bg: '#07050F', floorA: '#150F24', floorB: '#100B1C', wall: '#23163B', accent: '#A855F7', danger: '#E6243C' };
      this.roomBounds = { x1: 2 * TILE, y1: 4 * TILE, x2: 46 * TILE, y2: 15 * TILE };
      this.dividerX = 26 * TILE;
      this.subPhase = 'mask_hall';
      this.player = { kind: 'player_storyteller', x: 5 * TILE, y: 9.5 * TILE, dir: 'right', walkPhase: 0, moving: false, pose: 'idle', speed: 205 };
      this.luca = { kind: 'king_luca', x: 43.2 * TILE, y: 9.5 * TILE, dir: 'left', walkPhase: 0, moving: false, unmasked: false };
      this.removedCount = 0;
      this.wornCount = 0;
      this.resolvedMaskCols = [false, false, false];
      this.maskPressure = 100;
      this.timerMax = 78 * timeScale;
      this.timerLeft = this.timerMax;
      this.victimNames = ['林小姐', '陳小姐', '蘇小姐', '許小姐', '周小姐'];

      // 隔斷門（完成 3 排面具抉擇即開啟）
      this.walls = [
        { x: this.dividerX, y: 4 * TILE, w: 1 * TILE, h: 4 * TILE, label: 'divider' },
        { x: this.dividerX, y: 11 * TILE, w: 1 * TILE, h: 4 * TILE, label: 'divider' },
        { x: this.dividerX, y: 8 * TILE, w: 1 * TILE, h: 3 * TILE, label: 'gate', removable: true }
      ];

      this.pads = [
        // Stage 1: 3 列摘面具(上) / 戴面具(下)
        { id: 'd6_c0_rm', x: 10 * TILE, y: 6.5 * TILE, r: 22, icon: 'mask_tear', color: '#5CE1E6', mode: 'choice', col: 0, kind: 'remove', active: true, lit: false, pressDepth: 0, role: 'choice' },
        { id: 'd6_c0_wr', x: 10 * TILE, y: 12.5 * TILE, r: 22, icon: 'mask', color: '#B8325A', mode: 'choice', col: 0, kind: 'wear', active: true, lit: false, pressDepth: 0, role: 'choice' },
        { id: 'd6_c1_rm', x: 16 * TILE, y: 6.5 * TILE, r: 22, icon: 'mask_tear', color: '#5CE1E6', mode: 'choice', col: 1, kind: 'remove', active: true, lit: false, pressDepth: 0, role: 'choice' },
        { id: 'd6_c1_wr', x: 16 * TILE, y: 12.5 * TILE, r: 22, icon: 'mask', color: '#B8325A', mode: 'choice', col: 1, kind: 'wear', active: true, lit: false, pressDepth: 0, role: 'choice' },
        { id: 'd6_c2_rm', x: 22 * TILE, y: 6.5 * TILE, r: 22, icon: 'mask_tear', color: '#5CE1E6', mode: 'choice', col: 2, kind: 'remove', active: true, lit: false, pressDepth: 0, role: 'choice' },
        { id: 'd6_c2_wr', x: 22 * TILE, y: 12.5 * TILE, r: 22, icon: 'mask', color: '#B8325A', mode: 'choice', col: 2, kind: 'wear', active: true, lit: false, pressDepth: 0, role: 'choice' },
        // Stage 2: 5 張受害者名字紙頁踏板 + 路卡祭壇踏板
        { id: 'd6_n0', x: 30 * TILE, y: 6.0 * TILE, r: 21, icon: 'page', color: '#C084FC', mode: 'timed', active: false, lit: false, pressDepth: 0, role: 'name', nameText: '林' },
        { id: 'd6_n1', x: 36 * TILE, y: 5.8 * TILE, r: 21, icon: 'page', color: '#C084FC', mode: 'timed', active: false, lit: false, pressDepth: 0, role: 'name', nameText: '陳' },
        { id: 'd6_n2', x: 33 * TILE, y: 9.5 * TILE, r: 21, icon: 'page', color: '#C084FC', mode: 'timed', active: false, lit: false, pressDepth: 0, role: 'name', nameText: '蘇' },
        { id: 'd6_n3', x: 30 * TILE, y: 13.0 * TILE, r: 21, icon: 'page', color: '#C084FC', mode: 'timed', active: false, lit: false, pressDepth: 0, role: 'name', nameText: '許' },
        { id: 'd6_n4', x: 36.5 * TILE, y: 13.0 * TILE, r: 21, icon: 'page', color: '#C084FC', mode: 'timed', active: false, lit: false, pressDepth: 0, role: 'name', nameText: '周' },
        { id: 'd6_altar', x: 40.8 * TILE, y: 9.5 * TILE, r: 26, icon: 'mask', color: '#FFD166', mode: 'hold', active: false, lit: false, pressDepth: 0, role: 'altar' }
      ];

      this.npcs = [
        { kind: 'mask_stalker', x: 35 * TILE, y: 7.5 * TILE, dir: 'left', walkPhase: 0, moving: true, speed: 74, trailTimer: 0.8 },
        { kind: 'mask_stalker', x: 38 * TILE, y: 12.2 * TILE, dir: 'left', walkPhase: 0, moving: true, speed: 68, trailTimer: 1.5 }
      ];
    } else if (num === 7) {
      // 夢 7A：《最後的診療室》→ 偵探辛德拉 Cindra（荒謬・黑金）
      this.mapW = 34 * TILE;
      this.mapH = 18 * TILE;
      this.theme = { bg: '#120D0A', floorA: '#241A13', floorB: '#1E150F', wall: '#36261B', accent: '#F5B700', danger: '#E6243C' };
      this.roomBounds = { x1: 3 * TILE, y1: 4 * TILE, x2: 31 * TILE, y2: 15 * TILE };
      this.subPhase = 'consult';
      this.player = { kind: 'player_storyteller', x: 17 * TILE, y: 13.5 * TILE, dir: 'up', walkPhase: 0, moving: false, pose: 'idle', speed: 200 };
      this.girl = { kind: 'girl_daily', x: 14 * TILE, y: 8.6 * TILE, dir: 'right', walkPhase: 0, moving: false, pose: 'idle' };
      this.calmDoctor = { kind: 'doctor_real', x: 20 * TILE, y: 8.6 * TILE, dir: 'left', walkPhase: 0, moving: false };
      this.cindra = { kind: 'king_cindra', x: 17 * TILE, y: 6.3 * TILE, dir: 'down', walkPhase: 0, moving: false };
      this.roomWarmth = 0.2;
      this.cindraStep = 0;
      this.cindraShake = 0;
      this.teaUsesLeft = 2;
      this.teaCooldown = 0;
      this.timerMax = 70 * timeScale;
      this.timerLeft = this.timerMax;

      this.pads = [
        // Stage 1: 溫暖診療室 3 話題踏板（順序自由）
        { id: 'd7_t_tea', x: 17 * TILE, y: 10.6 * TILE, r: 22, icon: 'tea', color: '#F59E0B', mode: 'topic', active: true, lit: false, pressDepth: 0, role: 'topic' },
        { id: 'd7_t_book', x: 8 * TILE, y: 8.5 * TILE, r: 22, icon: 'book', color: '#FFD166', mode: 'topic', active: true, lit: false, pressDepth: 0, role: 'topic' },
        { id: 'd7_t_win', x: 26 * TILE, y: 8.5 * TILE, r: 22, icon: 'window', color: '#FDE68A', mode: 'topic', active: true, lit: false, pressDepth: 0, role: 'topic' },
        // Stage 2: 辛德拉線索牆 4 步邏輯踏板（依序 door → shelf → lamp → tea；位置交錯考推理）+ 軍醫熱茶延時踏板
        { id: 'd7_c0', x: 25 * TILE, y: 12.6 * TILE, r: 23, icon: 'door', color: '#F5B700', mode: 'sequence', order: 0, active: false, lit: false, pressDepth: 0, role: 'clue' },
        { id: 'd7_c1', x: 8.5 * TILE, y: 6.4 * TILE, r: 23, icon: 'shelf', color: '#F5B700', mode: 'sequence', order: 1, active: false, lit: false, pressDepth: 0, role: 'clue' },
        { id: 'd7_c2', x: 25.5 * TILE, y: 6.4 * TILE, r: 23, icon: 'lamp', color: '#F5B700', mode: 'sequence', order: 2, active: false, lit: false, pressDepth: 0, role: 'clue' },
        { id: 'd7_c3', x: 8.5 * TILE, y: 12.6 * TILE, r: 23, icon: 'tea', color: '#F5B700', mode: 'sequence', order: 3, active: false, lit: false, pressDepth: 0, role: 'clue' },
        { id: 'd7_hot_tea', x: 17 * TILE, y: 13.8 * TILE, r: 22, icon: 'tea', color: '#6EE7B7', mode: 'bonus', active: false, lit: false, pressDepth: 0, role: 'hot_tea' }
      ];
    } else if (num === 8) {
      // 夢 8：扭曲的診療室・惡意醫生真魔王戰（3 階段，Stage 3 用腳踩 3 秒直接決定雙真結局！）
      this.mapW = 36 * TILE;
      this.mapH = 20 * TILE;
      this.theme = { bg: '#16111F', floorA: '#EAE4F2', floorB: '#DFD7EB', wall: '#2B1F3D', accent: '#5CE1E6', danger: '#E6243C' };
      this.roomBounds = { x1: 3 * TILE, y1: 3 * TILE, x2: 33 * TILE, y2: 17 * TILE };
      this.d8Stage = 1; // 1 = 言語階段, 2 = 面具迷宮, 3 = 抉擇階段（無文字選單，用腳踩 3 秒）
      this.player = { kind: 'player_storyteller', x: 18 * TILE, y: 14.8 * TILE, dir: 'up', walkPhase: 0, moving: false, pose: 'idle', speed: 210 };
      this.girl = { kind: 'girl_patient', x: 18 * TILE, y: 10.1 * TILE, dir: 'down', walkPhase: 0, moving: false, pose: 'crouch' };
      this.boss = { kind: 'boss_doctor', x: 18 * TILE, y: 6.4 * TILE, dir: 'down', walkPhase: 0, moving: true, masked: false };
      this.willHp = 100;
      this.bubbleTimer = 1.4;
      this.pursuerBoostTimer = 0;
      this.d8ChoiceDispatched = false;
      this.timerMax = 999;
      this.timerLeft = 999;

      this._setupDream8Stage(1);
    }
  };

  proto._setupDream8Stage = function (stage) {
    this.d8Stage = stage;
    this.walls = [];
    this.npcs = [];
    this.speechBubbles = [];
    this.damageInvuln = 0.8;

    if (stage === 1) {
      this.theme = { bg: '#16111F', floorA: '#EAE4F2', floorB: '#DFD7EB', wall: '#2B1F3D', accent: '#5CE1E6', danger: '#E6243C' };
      this.boss.masked = false;
      this.pads = [
        { id: 'd8_m0', x: 7.5 * TILE, y: 6.2 * TILE, r: 24, icon: 'door', color: '#5CE1E6', mode: 'timed', active: true, lit: false, pressDepth: 0, role: 'memory' },
        { id: 'd8_m1', x: 28.5 * TILE, y: 6.2 * TILE, r: 24, icon: 'shelf', color: '#6EE7B7', mode: 'timed', active: true, lit: false, pressDepth: 0, role: 'memory' },
        { id: 'd8_m2', x: 7.5 * TILE, y: 13.8 * TILE, r: 24, icon: 'lamp', color: '#FF9F43', mode: 'timed', active: true, lit: false, pressDepth: 0, role: 'memory' },
        { id: 'd8_m3', x: 28.5 * TILE, y: 13.8 * TILE, r: 24, icon: 'star', color: '#FFD166', mode: 'timed', active: true, lit: false, pressDepth: 0, role: 'memory' }
      ];
    } else if (stage === 2) {
      this.theme = { bg: '#05040A', floorA: '#120D1E', floorB: '#0E0A18', wall: '#241536', accent: '#5CE1E6', danger: '#E6243C' };
      this.boss.masked = true;
      // 寬敞對稱迷宮隔牆（走廊寬 >= 3 TILE，絕不卡死）
      this.walls = [
        { x: 11.5 * TILE, y: 6.5 * TILE, w: 3.5 * TILE, h: 1 * TILE, label: 'maze' },
        { x: 21 * TILE, y: 6.5 * TILE, w: 3.5 * TILE, h: 1 * TILE, label: 'maze' },
        { x: 11.5 * TILE, y: 12.5 * TILE, w: 3.5 * TILE, h: 1 * TILE, label: 'maze' },
        { x: 21 * TILE, y: 12.5 * TILE, w: 3.5 * TILE, h: 1 * TILE, label: 'maze' }
      ];
      // 4 張面具踏板：唯有左下角(或固定明顯位置)為會流淚的青色面具踏板！
      this.pads = [
        { id: 'd8_mask_f1', x: 7.5 * TILE, y: 5.5 * TILE, r: 24, icon: 'mask', color: '#C8C2D8', mode: 'choice', isTear: false, active: true, lit: false, pressDepth: 0, role: 'mask' },
        { id: 'd8_mask_f2', x: 28.5 * TILE, y: 5.5 * TILE, r: 24, icon: 'mask', color: '#C8C2D8', mode: 'choice', isTear: false, active: true, lit: false, pressDepth: 0, role: 'mask' },
        { id: 'd8_mask_tear', x: 7.5 * TILE, y: 14.5 * TILE, r: 26, icon: 'mask_tear', color: '#5CE1E6', mode: 'choice', isTear: true, active: true, lit: false, pressDepth: 0, role: 'mask' },
        { id: 'd8_mask_f3', x: 28.5 * TILE, y: 14.5 * TILE, r: 24, icon: 'mask', color: '#C8C2D8', mode: 'choice', isTear: false, active: true, lit: false, pressDepth: 0, role: 'mask' }
      ];
      this.npcs = [
        { kind: 'mask_stalker', x: 8 * TILE, y: 9.8 * TILE, dir: 'right', walkPhase: 0, moving: true, speed: 78 },
        { kind: 'mask_stalker', x: 28 * TILE, y: 9.8 * TILE, dir: 'left', walkPhase: 0, moving: true, speed: 78 },
        { kind: 'mask_stalker', x: 18 * TILE, y: 5.0 * TILE, dir: 'down', walkPhase: 0, moving: true, speed: 72 }
      ];
      this.player.x = 18 * TILE;
      this.player.y = 15.2 * TILE;
    } else if (stage === 3) {
      // 抉擇階段：惡意消散、無敵人、零失敗，左右兩塊 3 秒踩住確認踏板
      this.theme = { bg: '#090714', floorA: '#171128', floorB: '#130E22', wall: '#281C40', accent: '#FFD166', danger: '#E6243C' };
      this.boss = null;
      this.dangerLevel = 0;
      this.willHp = 100;
      this.particles = [];
      this.shockwaves = [];
      this.flashWhite = 0;
      if (this.onMidCue) this.onMidCue('dream8_stage3');
      this.pads = [
        {
          id: 'd8_choose_wake',
          x: 11.2 * TILE,
          y: 10.2 * TILE,
          r: 34,
          icon: 'sun',
          color: '#38BDF8',
          mode: 'hold',
          active: true,
          lit: false,
          pressDepth: 0,
          holdTime: 0,
          holdNeed: 3.0,
          role: 'ending_choice',
          choiceId: 'true_wake',
          label: '敲醒她'
        },
        {
          id: 'd8_choose_stay',
          x: 24.8 * TILE,
          y: 10.2 * TILE,
          r: 34,
          icon: 'book',
          color: '#E6243C',
          mode: 'hold',
          active: true,
          lit: false,
          pressDepth: 0,
          holdTime: 0,
          holdNeed: 3.0,
          role: 'ending_choice',
          choiceId: 'true_stay',
          label: '留在夢裡'
        }
      ];
      this.player.x = 18 * TILE;
      this.player.y = 13.6 * TILE;
      this.clickTarget = null;
    }
  };

  // ===========================================================================
  // Intro 與目標流光引導覆寫
  // ===========================================================================
  proto._updateIntroExt = function (dt) {
    if (this.dreamNum === 4) {
      this.windClock += dt;
      this.player.umbrellaLean = Math.sin(this.windClock * 2.2) * 0.7;
      for (const rd of this.rainDrops) {
        rd.x += 80 * dt;
        rd.y += 420 * dt;
        if (rd.y > LOGICAL_H) { rd.y = -12; rd.x = Math.random() * LOGICAL_W; }
      }
    } else if (this.dreamNum === 5 && this.asha) {
      this.asha.walkPhase += dt * 1.8;
    } else if (this.dreamNum === 6 && this.luca) {
      this.luca.walkPhase += dt * 1.6;
    } else if (this.dreamNum === 7 && this.cindra) {
      this.cindra.walkPhase += dt * 1.6;
    } else if (this.dreamNum === 8 && this.boss) {
      this.boss.walkPhase += dt * 2.4;
    }
  };

  const origGetPrimaryTargetPad = proto._getPrimaryTargetPad;
  proto._getPrimaryTargetPad = function () {
    if (this.dreamNum <= 3) return origGetPrimaryTargetPad.call(this);
    if (this.dreamNum === 4) {
      if (this.subPhase === 'escort') {
        const nextAwning = this.pads.find(p => p.role === 'awning' && !p.lit);
        return nextAwning || { x: this.stationX + 4 * TILE, y: 9.8 * TILE, color: '#FFD166' };
      }
      return this.pads.find(p => p.role === 'star' && p.order === this.armelStep && !p.lit) || null;
    }
    if (this.dreamNum === 5) {
      if (!this.carryingFlame) return this.pads.find(p => p.role === 'flame') || null;
      return this.pads.find(p => p.active && !p.lit && p.role !== 'flame') || null;
    }
    if (this.dreamNum === 6) {
      if (this.subPhase === 'mask_hall') {
        return this.pads.find(p => p.role === 'choice' && p.active && !p.lit) || null;
      }
      const nextName = this.pads.find(p => p.role === 'name' && p.active && !p.lit);
      return nextName || this.pads.find(p => p.role === 'altar' && p.active && !p.lit) || null;
    }
    if (this.dreamNum === 7) {
      if (this.subPhase === 'consult') {
        return this.pads.find(p => p.role === 'topic' && !p.lit) || null;
      }
      // 規格 1.3：辛德拉線索踏板光點「只提示第一個」，其餘靠觀察線索牆圖示推理！
      if (this.cindraStep === 0) {
        return this.pads.find(p => p.role === 'clue' && p.order === 0 && !p.lit) || null;
      }
      return null;
    }
    if (this.dreamNum === 8) {
      if (this.d8Stage === 1) return this.pads.find(p => p.role === 'memory' && !p.lit) || null;
      // Stage 2 流淚面具＆Stage 3 抉擇皆不強制流光指向單側，交給玩家眼睛與雙腳判斷
      return null;
    }
    return null;
  };

  proto._getHudProgressPads = function () {
    if (this.dreamNum === 2) return this.pads.slice(1);
    if (this.dreamNum === 4) {
      return this.subPhase === 'escort'
        ? this.pads.filter(p => p.role === 'awning')
        : this.pads.filter(p => p.role === 'star');
    }
    if (this.dreamNum === 5) {
      return this.subPhase === 'thaw_girl'
        ? this.pads.filter(p => p.role === 'thaw_girl')
        : this.pads.filter(p => p.role === 'pillar');
    }
    if (this.dreamNum === 6) {
      if (this.subPhase === 'mask_hall') {
        return [0, 1, 2].map(col => ({
          lit: this.resolvedMaskCols[col],
          active: !this.resolvedMaskCols[col],
          color: '#A855F7'
        }));
      }
      return this.pads.filter(p => p.role === 'name' || p.role === 'altar');
    }
    if (this.dreamNum === 7) {
      return this.subPhase === 'consult'
        ? this.pads.filter(p => p.role === 'topic')
        : this.pads.filter(p => p.role === 'clue');
    }
    if (this.dreamNum === 8) {
      return this.pads;
    }
    return this.pads;
  };

  // ===========================================================================
  // 冰面滑動＆減速支援（覆寫 _movePlayer）
  // ===========================================================================
  const origMovePlayer = proto._movePlayer;
  proto._movePlayer = function (dt) {
    if (this.endingMode) return;
    if (this.dreamNum === 5) {
      // 冰封廳堂慣性滑行（溫和可控，不失手感）
      const { dx, dy } = this._getInputVector();
      const moving = Math.hypot(dx, dy) > 0.05;
      this.player.moving = moving;
      if (moving) {
        this.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
        this.player.walkPhase += dt * 2.4;
      } else {
        this.player.walkPhase += dt * 1.2;
      }
      const accel = 760;
      const damp = Math.exp(-5.4 * dt);
      this.playerVel.x = this.playerVel.x * damp + dx * accel * dt;
      this.playerVel.y = this.playerVel.y * damp + dy * accel * dt;
      const spd = Math.hypot(this.playerVel.x, this.playerVel.y);
      const maxSpd = this.player.speed;
      if (spd > maxSpd) {
        this.playerVel.x = (this.playerVel.x / spd) * maxSpd;
        this.playerVel.y = (this.playerVel.y / spd) * maxSpd;
      }
      const nx = this.player.x + this.playerVel.x * dt;
      const ny = this.player.y + this.playerVel.y * dt;
      if (!this._hitsWall(nx, this.player.y, 12)) this.player.x = nx;
      else this.playerVel.x = 0;
      if (!this._hitsWall(this.player.x, ny, 12)) this.player.y = ny;
      else this.playerVel.y = 0;
      return;
    }

    const baseSpd = this.player._baseSpeed || this.player.speed;
    this.player._baseSpeed = baseSpd;
    if (this.playerSlowTimer > 0) {
      this.playerSlowTimer = Math.max(0, this.playerSlowTimer - dt);
      this.player.speed = baseSpd * 0.56;
    } else {
      this.player.speed = baseSpd;
    }
    origMovePlayer.call(this, dt);
  };

  // ===========================================================================
  // 夢境 4–8 主更新邏輯
  // ===========================================================================
  proto._updateDreamExt = function (dt) {
    if (this.damageInvuln > 0) this.damageInvuln = Math.max(0, this.damageInvuln - dt);
    for (let i = this.floatWhispers.length - 1; i >= 0; i--) {
      const w = this.floatWhispers[i];
      w.y -= 26 * dt;
      w.life -= dt;
      if (w.life <= 0) this.floatWhispers.splice(i, 1);
    }

    if (this.dreamNum === 4) this._updateDream4(dt);
    else if (this.dreamNum === 5) this._updateDream5(dt);
    else if (this.dreamNum === 6) this._updateDream6(dt);
    else if (this.dreamNum === 7) this._updateDream7(dt);
    else if (this.dreamNum === 8) this._updateDream8(dt);
  };

  // --- 夢 4：雨街護送 ＋ 阿梅爾星星踏板依序點亮 ---
  proto._updateDream4 = function (dt) {
    this.timerLeft = Math.max(0, this.timerLeft - dt);
    this.windClock += dt;
    if (this.rainPauseTimer > 0) this.rainPauseTimer = Math.max(0, this.rainPauseTimer - dt);
    this.player.umbrellaLean = this.rainPauseTimer > 0 ? 0 : Math.sin(this.windClock * 1.45) * 1.0;

    // 雨絲更新
    const rainSpd = this.rainPauseTimer > 0 ? 90 : 420;
    for (const rd of this.rainDrops) {
      rd.x += this.player.umbrellaLean * 95 * dt;
      rd.y += rainSpd * dt;
      if (rd.y > LOGICAL_H) { rd.y = -12; rd.x = Math.random() * LOGICAL_W; }
      if (rd.x < 0) rd.x += LOGICAL_W;
      if (rd.x > LOGICAL_W) rd.x -= LOGICAL_W;
    }

    if (this.subPhase === 'escort') {
      // 影子行人橫越，輕輕擦撞推開
      for (const npc of this.npcs) {
        npc.walkPhase += dt * 2.2;
        npc.y += npc.vy * dt;
        if (npc.y < npc.minY) { npc.y = npc.minY; npc.vy = Math.abs(npc.vy); npc.dir = 'down'; }
        if (npc.y > npc.maxY) { npc.y = npc.maxY; npc.vy = -Math.abs(npc.vy); npc.dir = 'up'; }
        const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
        if (d < 26 && this.damageInvuln <= 0) {
          this.damageInvuln = 0.8;
          this.shakeAmp = 5;
          const pushX = this.player.x < npc.x ? -24 : 24;
          if (!this._hitsWall(this.player.x + pushX, this.player.y, 12)) this.player.x += pushX;
          if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
        }
      }

      // 少女跟著玩家前進向車站（若玩家靠近屋簷，她會自然走向屋簷一起避雨！）
      const nearAwning = this.pads.find(
        p => p.role === 'awning' && Math.hypot(this.player.x - p.x, this.player.y - p.y) < 78
      );
      let gTargetX = Math.min(this.stationX + 2.2 * TILE, Math.max(this.girl.x, this.player.x + 28));
      let gTargetY = 9.8 * TILE;
      if (nearAwning) {
        gTargetX = nearAwning.x + 14;
        gTargetY = nearAwning.y;
      } else if (this.highAffection) {
        gTargetX = Math.min(this.stationX + 2.2 * TILE, this.player.x + 18);
        gTargetY = this.player.y;
      }
      const gdx = gTargetX - this.girl.x;
      const gdy = gTargetY - this.girl.y;
      const gd = Math.hypot(gdx, gdy);
      if (gd > 6) {
        const gSpd = nearAwning ? 150 : 122;
        this.girl.x += (gdx / gd) * Math.min(gd, gSpd * dt);
        this.girl.y += (gdy / gd) * Math.min(gd, gSpd * dt);
        this.girl.moving = true;
        this.girl.dir = Math.abs(gdx) > Math.abs(gdy) ? (gdx < 0 ? 'left' : 'right') : gdy < 0 ? 'up' : 'down';
        this.girl.walkPhase += dt * 3.0;
      } else {
        this.girl.moving = false;
        this.girl.walkPhase += dt * 1.2;
      }

      // 屋簷下「同時踩」避雨踏板：兩人同時站上回覆乾爽並短暫停雨！
      let underAwning = false;
      for (const ap of this.pads.filter(p => p.role === 'awning')) {
        const pOn = Math.hypot(this.player.x - ap.x, this.player.y - ap.y) < ap.r + 18;
        const gOn = Math.hypot(this.girl.x - ap.x, this.girl.y - ap.y) < ap.r + 28;
        if (pOn && gOn) {
          underAwning = true;
          ap.pressDepth = 1;
          if (!ap.lit) {
            ap.lit = true;
            this.rainPauseTimer = 3.2;
            this.dryness = Math.min(100, this.dryness + 35);
            this.padCombo++;
            this.shockwaves.push({ x: ap.x, y: ap.y, r: 12, alpha: 1, color: '#FFD166' });
            this.spawnMoteBurst(ap.x, ap.y, '#FFD166', 12);
            if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
          }
        } else {
          ap.pressDepth = Math.max(0, ap.pressDepth - dt * 4);
        }
      }

      // 傘下覆蓋判定（傘會隨風偏斜）
      const umbX = this.player.x + this.player.umbrellaLean * 16;
      const umbY = this.player.y;
      const covered = underAwning || this.rainPauseTimer > 0 || Math.hypot(this.girl.x - umbX, this.girl.y - umbY) < 74;
      if (covered) {
        this.dryness = Math.min(100, this.dryness + 14 * dt);
      } else {
        this.dryness = Math.max(0, this.dryness - (this.relaxedMode ? 5.2 : 8.5) * dt);
      }

      // 抵達車站廣場 → 進入阿梅爾星星序列考驗！
      if (this.girl.x >= this.stationX || this.player.x >= this.stationX + 2 * TILE) {
        this.subPhase = 'boss_armel';
        this.dryness = 100;
        this.rainPauseTimer = 999; // 車站屋頂遮雨
        this.armelStep = 0;
        this.armelDemoTimer = 2.0;
        this.pads.filter(p => p.role === 'star').forEach(p => { p.active = true; p.lit = false; });
        if (!this._midCueFired) {
          this._midCueFired = true;
          this.onMidCue(4);
        }
        this.spawnMoteBurst(this.armel.x, this.armel.y, '#FFD166', 16);
        if (this.audio && this.audio.playPadStep) this.audio.playPadStep(2);
      }
    } else {
      // 阿梅爾王戰：4 顆星星踏板依序點亮
      if (this.armel) this.armel.walkPhase += dt * 1.6;
      if (this.armelDemoTimer > 0) {
        const prevSlot = Math.floor((2.0 - this.armelDemoTimer) / 0.45);
        this.armelDemoTimer = Math.max(0, this.armelDemoTimer - dt);
        const curSlot = Math.floor((2.0 - this.armelDemoTimer) / 0.45);
        if (curSlot !== prevSlot && curSlot < 4) {
          const sp = this.pads.find(p => p.role === 'star' && p.order === curSlot);
          if (sp) {
            this.shockwaves.push({ x: sp.x, y: sp.y, r: 8, alpha: 0.9, color: '#FFD166' });
            if (this.audio && this.audio.playPadStep) this.audio.playPadStep(curSlot);
          }
        }
      } else {
        const starPads = this.pads.filter(p => p.role === 'star');
        for (const sp of starPads) {
          const onPad = Math.hypot(this.player.x - sp.x, this.player.y - sp.y) < sp.r + 14;
          if (!onPad) {
            sp._wasOn = false;
            sp.pressDepth = Math.max(0, sp.pressDepth - dt * 4);
            continue;
          }
          if (sp._wasOn || sp.lit) continue;
          sp._wasOn = true;
          if (sp.order === this.armelStep) {
            sp.lit = true;
            sp.pressDepth = 1;
            this.armelStep++;
            this.padCombo++;
            this.shockwaves.push({ x: sp.x, y: sp.y, r: 12, alpha: 1, color: '#FFD166' });
            this.spawnMoteBurst(sp.x, sp.y, '#FF7A45', 14);
            if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.armelStep);
            if (this.armelStep >= starPads.length) {
              this.stationLit = true;
              this.extraSuccessMeta = { kingId: 'armel' };
              this._triggerSuccess();
              return;
            }
          } else {
            // 踩錯順序：星星全熄重來，不扣血不跳字
            sp.pressDepth = 0.5;
            this.armelStep = 0;
            starPads.forEach(p => { p.lit = false; });
            this.shakeAmp = 4;
            if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
          }
        }
      }
    }

    this.dangerLevel = Math.max(1 - this.dryness / 100, 1 - this.timerLeft / this.timerMax);
    if (this.dryness <= 0 || this.timerLeft <= 0) this._triggerFail();
  };

  // --- 夢 5：冰封融冰 ＋ 冰雪女王雅莎 Asha ---
  proto._updateDream5 = function (dt) {
    this.timerLeft = Math.max(0, this.timerLeft - dt);
    if (this.asha) this.asha.walkPhase += dt * 1.8;
    if (this.girl) this.girl.walkPhase += dt * 1.5;

    if (this.carryingFlame) {
      this.flameTimer -= dt;
      if (Math.random() < dt * 14) {
        this.particles.push({
          x: this.player.x + (Math.random() * 12 - 6),
          y: this.player.y - 24,
          vx: (Math.random() - 0.5) * 18,
          vy: -32 - Math.random() * 20,
          life: 0.45,
          maxLife: 0.45,
          size: 4,
          color: Math.random() > 0.5 ? '#FF9F43' : '#FFD166'
        });
      }
      if (this.flameTimer <= 0) this.carryingFlame = false;
    }

    // 燭火踏板取火
    const flamePad = this.pads.find(p => p.role === 'flame');
    if (flamePad && Math.hypot(this.player.x - flamePad.x, this.player.y - flamePad.y) < flamePad.r + 16) {
      if (!this.carryingFlame || this.flameTimer < 6) {
        this.carryingFlame = true;
        this.flameTimer = this.relaxedMode ? 14 : 10;
        flamePad.pressDepth = 1;
        this.shockwaves.push({ x: flamePad.x, y: flamePad.y, r: 10, alpha: 0.9, color: '#FF9F43' });
        if (this.audio && this.audio.playPadStep) this.audio.playPadStep(0);
      }
    } else if (flamePad) {
      flamePad.pressDepth = Math.max(0, flamePad.pressDepth - dt * 4);
    }

    // 冰晶踏板互動（有火融柱、無火結冰暫封）
    const crystalPads = this.pads.filter(p => p.role === 'thaw_girl' || p.role === 'pillar');
    for (const cp of crystalPads) {
      if (cp.freezeLock > 0) cp.freezeLock = Math.max(0, cp.freezeLock - dt);
      if (!cp.active || cp.lit) continue;
      const onPad = Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < cp.r + 14;
      if (!onPad) {
        cp._wasOn = false;
        cp.pressDepth = Math.max(0, cp.pressDepth - dt * 4);
        continue;
      }
      if (cp._wasOn) continue;
      cp._wasOn = true;
      if (this.carryingFlame && cp.freezeLock <= 0) {
        this.carryingFlame = false;
        cp.lit = true;
        cp.pressDepth = 1;
        this.padCombo++;
        this.shockwaves.push({ x: cp.x, y: cp.y, r: 14, alpha: 1, color: '#E6243C' });
        this.spawnMoteBurst(cp.x, cp.y, '#FF7A9E', 16);
        if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);

        if (cp.role === 'thaw_girl') {
          this.subPhase = 'boss_asha';
          this.girl.pose = 'idle';
          this.pads.filter(p => p.role === 'pillar').forEach(p => { p.active = true; });
          if (!this._midCueFired) {
            this._midCueFired = true;
            this.onMidCue(5);
          }
        } else {
          const pillars = this.pads.filter(p => p.role === 'pillar');
          if (pillars.every(p => p.lit)) {
            this.extraSuccessMeta = { kingId: 'asha' };
            this._triggerSuccess();
            return;
          }
        }
      } else {
        cp.pressDepth = 0.45;
        cp.freezeLock = 1.2;
        if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
      }
    }

    // 雅莎冰錐影子預告與落下（Boss 階段）
    if (this.subPhase === 'boss_asha') {
      this.spikeCooldown -= dt;
      if (this.spikeCooldown <= 0) {
        this.spikeCooldown = this.relaxedMode ? 3.8 : 2.6;
        const count = 2;
        for (let i = 0; i < count; i++) {
          const ox = i === 0 ? (Math.random() - 0.5) * 70 : (Math.random() - 0.5) * 260;
          const oy = i === 0 ? (Math.random() - 0.5) * 70 : (Math.random() - 0.5) * 200;
          const sx = Math.max(this.roomBounds.x1 + 36, Math.min(this.roomBounds.x2 - 36, this.player.x + ox));
          const sy = Math.max(this.roomBounds.y1 + 36, Math.min(this.roomBounds.y2 - 36, this.player.y + oy));
          this.iceSpikes.push({ x: sx, y: sy, r: 24, warn: 1.35, erupt: 0, hit: false });
        }
      }
      for (let i = this.iceSpikes.length - 1; i >= 0; i--) {
        const sp = this.iceSpikes[i];
        if (sp.warn > 0) {
          sp.warn -= dt;
          if (sp.warn <= 0) {
            sp.erupt = 0.42;
            this.shakeAmp = 4;
            this.spawnMoteBurst(sp.x, sp.y, '#7AE7FF', 8);
            if (!sp.hit && Math.hypot(this.player.x - sp.x, this.player.y - sp.y) < sp.r + 8 && this.damageInvuln <= 0) {
              sp.hit = true;
              this.damageInvuln = 1.0;
              this.carryingFlame = false;
              this.timerLeft = Math.max(0.5, this.timerLeft - (this.relaxedMode ? 2.5 : 4.2));
              this.flashRed = 0.35;
              if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
            }
          }
        } else {
          sp.erupt -= dt;
          if (sp.erupt <= 0) this.iceSpikes.splice(i, 1);
        }
      }
    }

    this.dangerLevel = Math.max(0, 1 - this.timerLeft / this.timerMax);
    if (this.timerLeft <= 0) this._triggerFail();
  };

  // --- 夢 6A：《面具工坊》＋ 殺手路卡 Luca ---
  proto._updateDream6 = function (dt) {
    this.timerLeft = Math.max(0, this.timerLeft - dt);
    if (this.luca) this.luca.walkPhase += dt * 1.6;

    if (this.subPhase === 'mask_hall') {
      const choicePads = this.pads.filter(p => p.role === 'choice');
      for (const cp of choicePads) {
        if (!cp.active || this.resolvedMaskCols[cp.col]) continue;
        if (Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < cp.r + 14) {
          this.resolvedMaskCols[cp.col] = true;
          cp.lit = true;
          cp.pressDepth = 1;
          if (cp.kind === 'remove') this.removedCount++;
          else this.wornCount++;
          // 同列另一側關閉
          choicePads.filter(p => p.col === cp.col && p !== cp).forEach(p => { p.active = false; });
          this.padCombo++;
          this.shockwaves.push({ x: cp.x, y: cp.y, r: 12, alpha: 1, color: cp.color });
          this.spawnMoteBurst(cp.x, cp.y, cp.color, 10);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
        }
      }

      if (this.resolvedMaskCols.every(Boolean)) {
        this.subPhase = 'boss_luca';
        this.walls = this.walls.filter(w => !w.removable);
        this.pads.filter(p => p.role === 'name').forEach(p => { p.active = true; });
        if (!this._midCueFired) {
          this._midCueFired = true;
          this.onMidCue(6);
        }
      }
    } else {
      // Stage 2：收集 5 張名字紙頁踏板 + 面具影子追逐減速區
      const namePads = this.pads.filter(p => p.role === 'name');
      for (const np of namePads) {
        if (!np.active || np.lit) continue;
        if (Math.hypot(this.player.x - np.x, this.player.y - np.y) < np.r + 15) {
          np.lit = true;
          np.pressDepth = 1;
          this.padCombo++;
          this.shockwaves.push({ x: np.x, y: np.y, r: 12, alpha: 1, color: '#C084FC' });
          this.spawnMoteBurst(np.x, np.y, '#F5F3FF', 12);
          this.floatWhispers.push({ x: np.x, y: np.y - 20, text: np.nameText, life: 1.8, color: '#F5F3FF' });
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
        }
      }

      const altar = this.pads.find(p => p.role === 'altar');
      if (namePads.every(p => p.lit) && altar && !altar.active) {
        altar.active = true;
        this.shockwaves.push({ x: altar.x, y: altar.y, r: 18, alpha: 1, color: '#FFD166' });
      }
      if (altar && altar.active && Math.hypot(this.player.x - altar.x, this.player.y - altar.y) < altar.r + 18) {
        altar.lit = true;
        if (this.luca) this.luca.unmasked = true;
        this.extraSuccessMeta = { kingId: 'luca', dream6Removed: this.removedCount, dream6Worn: this.wornCount };
        this._triggerSuccess();
        return;
      }

      // 影子追逐者（僅在深處工坊區域活動）
      if (this.player.x > this.dividerX + 24) {
        for (const npc of this.npcs) {
          npc.walkPhase += dt * 2.4;
          const dx = this.player.x - npc.x;
          const dy = this.player.y - npc.y;
          const d = Math.hypot(dx, dy);
          if (d > 8) {
            const spd = this.relaxedMode ? npc.speed * 0.78 : npc.speed;
            const nx = Math.max(this.dividerX + 36, npc.x + (dx / d) * spd * dt);
            const ny = npc.y + (dy / d) * spd * dt;
            if (!this._hitsWall(nx, npc.y, 10)) npc.x = nx;
            if (!this._hitsWall(npc.x, ny, 10)) npc.y = ny;
            npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
          }
          npc.trailTimer -= dt;
          if (npc.trailTimer <= 0) {
            npc.trailTimer = 2.6;
            this.slowZones.push({ x: npc.x, y: npc.y, r: 22, life: 4.5 });
          }
          if (d < 22 && this.damageInvuln <= 0) {
            this.damageInvuln = 1.6;
            this.maskPressure = Math.max(0, this.maskPressure - (this.relaxedMode ? 14 : 22));
            this.playerSlowTimer = 1.2;
            this.shakeAmp = 7;
            this.flashRed = 0.35;
            if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
          }
        }
      }
      for (let i = this.slowZones.length - 1; i >= 0; i--) {
        const z = this.slowZones[i];
        z.life -= dt;
        if (Math.hypot(this.player.x - z.x, this.player.y - z.y) < z.r + 6) {
          this.playerSlowTimer = Math.max(this.playerSlowTimer, 0.45);
        }
        if (z.life <= 0) this.slowZones.splice(i, 1);
      }
    }

    this.dangerLevel = Math.max(1 - this.maskPressure / 100, 1 - this.timerLeft / this.timerMax);
    if (this.maskPressure <= 0 || this.timerLeft <= 0) this._triggerFail();
  };

  // --- 夢 7A：《最後的診療室》＋ 偵探辛德拉 Cindra ---
  proto._updateDream7 = function (dt) {
    this.timerLeft = Math.max(0, this.timerLeft - dt);
    if (this.cindra) this.cindra.walkPhase += dt * 1.6;
    if (this.girl) this.girl.walkPhase += dt * 1.3;
    if (this.cindraShake > 0) this.cindraShake = Math.max(0, this.cindraShake - dt);
    if (this.teaCooldown > 0) this.teaCooldown = Math.max(0, this.teaCooldown - dt);

    if (this.subPhase === 'consult') {
      const topics = this.pads.filter(p => p.role === 'topic');
      for (const tp of topics) {
        if (tp.lit) continue;
        if (Math.hypot(this.player.x - tp.x, this.player.y - tp.y) < tp.r + 16) {
          tp.lit = true;
          tp.pressDepth = 1;
          this.roomWarmth = Math.min(1, this.roomWarmth + 0.28);
          this.padCombo++;
          this.shockwaves.push({ x: tp.x, y: tp.y, r: 12, alpha: 1, color: '#FFD166' });
          this.spawnMoteBurst(tp.x, tp.y, '#FDE68A', 12);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
        }
      }
      if (topics.every(p => p.lit)) {
        this.subPhase = 'boss_cindra';
        this.cindraStep = 0;
        this.pads.filter(p => p.role === 'clue' || p.role === 'hot_tea').forEach(p => { p.active = true; });
        if (!this._midCueFired) {
          this._midCueFired = true;
          this.onMidCue(7);
        }
      }
    } else {
      // 軍醫熱茶延時踏板（最多使用 2 次，每次 +35% 時間）
      const hotTea = this.pads.find(p => p.role === 'hot_tea');
      if (hotTea && this.teaUsesLeft > 0 && this.teaCooldown <= 0) {
        if (Math.hypot(this.player.x - hotTea.x, this.player.y - hotTea.y) < hotTea.r + 14) {
          this.teaUsesLeft--;
          this.teaCooldown = 3.0;
          this.timerLeft = Math.min(this.timerMax, this.timerLeft + this.timerMax * 0.35);
          hotTea.pressDepth = 1;
          if (this.teaUsesLeft <= 0) { hotTea.lit = true; hotTea.active = false; }
          this.shockwaves.push({ x: hotTea.x, y: hotTea.y, r: 14, alpha: 1, color: '#6EE7B7' });
          this.spawnMoteBurst(hotTea.x, hotTea.y, '#6EE7B7', 12);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(5);
        }
      } else if (hotTea) {
        hotTea.pressDepth = Math.max(0, hotTea.pressDepth - dt * 4);
      }

      // 辛德拉 4 步線索踏板順序（door → shelf → lamp → tea）
      const clues = this.pads.filter(p => p.role === 'clue');
      for (const cp of clues) {
        const onPad = Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < cp.r + 14;
        if (!onPad) {
          cp._wasOn = false;
          cp.pressDepth = Math.max(0, cp.pressDepth - dt * 4);
          continue;
        }
        if (cp._wasOn || cp.lit) continue;
        cp._wasOn = true;
        if (cp.order === this.cindraStep) {
          cp.lit = true;
          cp.pressDepth = 1;
          this.cindraStep++;
          this.padCombo++;
          this.shockwaves.push({ x: cp.x, y: cp.y, r: 14, alpha: 1, color: '#F5B700' });
          this.spawnMoteBurst(cp.x, cp.y, '#FFD166', 14);
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.cindraStep);
          if (this.cindraStep >= clues.length) {
            this.extraSuccessMeta = { kingId: 'cindra' };
            this._triggerSuccess();
            return;
          }
        } else {
          // 錯序：辛德拉搖頭重置線索段
          cp.pressDepth = 0.5;
          this.cindraStep = 0;
          this.cindraShake = 0.7;
          clues.forEach(p => { p.lit = false; });
          this.shakeAmp = 4;
          if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
        }
      }
    }

    this.dangerLevel = Math.max(0, 1 - this.timerLeft / this.timerMax);
    if (this.timerLeft <= 0) this._triggerFail();
  };

  // --- 夢 8：惡意醫生真魔王戰（3 階段） ---
  proto._updateDream8 = function (dt) {
    if (this.girl) this.girl.walkPhase += dt * 1.1;
    if (this.boss) {
      this.boss.walkPhase += dt * 2.2;
      this.boss.x = 18 * TILE + Math.sin(this.stateTimer * 1.4) * 5.5 * TILE;
    }

    if (this.d8Stage === 1) {
      // 階段一：言語泡泡＋4 記憶踏板反駁
      this.bubbleTimer -= dt;
      if (this.bubbleTimer <= 0) {
        this.bubbleTimer = this.relaxedMode ? 2.5 : 1.75;
        const lines = ['她不想醒', '你只是實習生', '這八夜全是徒勞', '大家都會走'];
        const ang = Math.atan2(this.player.y - this.boss.y, this.player.x - this.boss.x);
        const spd = this.relaxedMode ? 88 : 118;
        this.speechBubbles.push({
          x: this.boss.x,
          y: this.boss.y + 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 32,
          text: lines[Math.floor(Math.random() * lines.length)],
          life: 6.0
        });
      }
      for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
        const b = this.speechBubbles[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.exp(-0.55 * dt);
        b.vy *= Math.exp(-0.55 * dt);
        b.life -= dt;
        if (Math.hypot(this.player.x - b.x, this.player.y - b.y) < b.r + 6 && this.damageInvuln <= 0) {
          this.damageInvuln = 0.85;
          this.willHp = Math.max(0, this.willHp - (this.relaxedMode ? 12 : 18));
          this.shakeAmp = 6;
          this.flashRed = 0.3;
          if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
        }
        if (b.life <= 0) this.speechBubbles.splice(i, 1);
      }

      const memPads = this.pads.filter(p => p.role === 'memory');
      for (const mp of memPads) {
        if (mp.lit) continue;
        if (Math.hypot(this.player.x - mp.x, this.player.y - mp.y) < mp.r + 16) {
          mp.lit = true;
          mp.pressDepth = 1;
          this.padCombo++;
          this.flashWhite = 0.32;
          // 震碎場上全部言語泡泡！
          for (const sb of this.speechBubbles) this.spawnMoteBurst(sb.x, sb.y, '#FFFFFF', 6);
          this.speechBubbles = [];
          this.shockwaves.push({ x: mp.x, y: mp.y, r: 16, alpha: 1, color: mp.color });
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(this.padCombo);
        }
      }
      if (memPads.every(p => p.lit)) {
        this.flashWhite = 0.72;
        if (!this._midCueFired) {
          this._midCueFired = true;
          this.onMidCue(8);
        }
        this._setupDream8Stage(2);
        return;
      }
      this.dangerLevel = Math.max(0, 1 - this.willHp / 100);
      if (this.willHp <= 0) this._triggerFail();
    } else if (this.d8Stage === 2) {
      // 階段二：面具迷宮＋尋找唯一會流淚的面具踏板
      if (this.pursuerBoostTimer > 0) this.pursuerBoostTimer = Math.max(0, this.pursuerBoostTimer - dt);
      const speedMul = (this.relaxedMode ? 0.76 : 1.0) * (this.pursuerBoostTimer > 0 ? 1.38 : 1.0);
      for (const npc of this.npcs) {
        npc.walkPhase += dt * 2.5;
        const dx = this.player.x - npc.x;
        const dy = this.player.y - npc.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          const nx = npc.x + (dx / d) * npc.speed * speedMul * dt;
          const ny = npc.y + (dy / d) * npc.speed * speedMul * dt;
          if (!this._hitsWall(nx, npc.y, 10)) npc.x = nx;
          if (!this._hitsWall(npc.x, ny, 10)) npc.y = ny;
          npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
        }
        if (d < 22 && this.damageInvuln <= 0) {
          this.damageInvuln = 1.1;
          this.willHp = Math.max(0, this.willHp - (this.relaxedMode ? 15 : 22));
          this.shakeAmp = 8;
          this.flashRed = 0.4;
          if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
        }
      }

      for (const mp of this.pads) {
        if (!mp.active) continue;
        const onPad = Math.hypot(this.player.x - mp.x, this.player.y - mp.y) < mp.r + 16;
        if (!onPad) {
          mp._wasOn = false;
          mp.pressDepth = Math.max(0, mp.pressDepth - dt * 4);
          continue;
        }
        if (mp._wasOn) continue;
        mp._wasOn = true;
        if (mp.isTear) {
          mp.lit = true;
          this.flashWhite = 0.85;
          this.spawnMoteBurst(mp.x, mp.y, '#5CE1E6', 24);
          if (this.audio && this.audio.playDreamClear) this.audio.playDreamClear();
          this._setupDream8Stage(3);
          return;
        } else {
          mp.active = false;
          mp.pressDepth = 0.5;
          this.pursuerBoostTimer = 2.0;
          this.shakeAmp = 5;
          if (this.audio && this.audio.playPadWrong) this.audio.playPadWrong();
        }
      }
      this.dangerLevel = Math.max(0, 1 - this.willHp / 100);
      if (this.willHp <= 0) this._triggerFail();
    } else if (this.d8Stage === 3) {
      // 階段三：抉擇階段（無文字選單，踩住 3 秒直接走向真結局一／真結局二！）
      this.dangerLevel = 0;
      if (this.d8ChoiceDispatched) return;
      for (const cp of this.pads) {
        const onPad = Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < cp.r + 14;
        if (onPad) {
          cp.pressDepth = Math.min(1, cp.pressDepth + dt * 5);
          const prevSec = Math.floor(cp.holdTime);
          cp.holdTime = Math.min(cp.holdNeed, cp.holdTime + dt);
          if (Math.floor(cp.holdTime) > prevSec && this.audio && this.audio.playPadStep) {
            this.audio.playPadStep(Math.floor(cp.holdTime) + 1);
          }
          if (Math.random() < dt * 12) {
            this.spawnMoteBurst(cp.x, cp.y, cp.color, 2);
          }
          if (cp.holdTime >= cp.holdNeed) {
            cp.lit = true;
            this.d8ChoiceDispatched = true;
            this.flashWhite = 0.9;
            if (this.audio && this.audio.playDreamClear) this.audio.playDreamClear();
            const chosen = cp.choiceId;
            setTimeout(() => {
              if (this.running) this.onDream8Choice(chosen);
            }, 650);
            return;
          }
        } else {
          cp.pressDepth = Math.max(0, cp.pressDepth - dt * 4);
          cp.holdTime = Math.max(0, cp.holdTime - dt * 1.4);
        }
      }
    }
  };

  // ===========================================================================
  // 夢境 4–8 專屬地圖＆光影渲染
  // ===========================================================================
  proto._renderMapExt = function (ctx) {
    const b = this.roomBounds;
    if (this.dreamNum === 4) {
      // 雨街屋簷棚頂＋車站月台亮光＋阿梅爾
      for (const ap of this.pads.filter(p => p.role === 'awning')) {
        drawPixelRect(ctx, ap.x - 48, b.y1 - 14, 96, 22, '#2B3759');
        drawPixelRect(ctx, ap.x - 44, b.y1 - 10, 88, 6, '#FFD166');
      }
      // 車站入口線與地磚
      drawPixelRect(ctx, this.stationX, b.y1, this.mapW - this.stationX - 2 * TILE, b.y2 - b.y1, this.stationLit ? '#2C2318' : '#181E34');
      drawPixelRect(ctx, this.stationX, b.y1 - 36, 12, b.y2 - b.y1 + 36, '#334155');
      // 車站頂燈（全星點亮時暖黃全亮）
      drawPixelRect(ctx, 48.5 * TILE, b.y1 - 28, 120, 18, this.stationLit ? '#FFD166' : '#26314A');
      if (this.armel) drawCharacterSprite(ctx, this.spriteBank, this.armel);
    } else if (this.dreamNum === 5) {
      // 冰封王座＋冰晶裂紋＋雅莎
      drawPixelRect(ctx, 15 * TILE, b.y1 - 10, 4 * TILE, 2.2 * TILE, '#1F4B73');
      drawPixelRect(ctx, 15.5 * TILE, b.y1 - 6, 3 * TILE, 1.4 * TILE, '#7AE7FF');
      // 冰面反光斜線
      ctx.fillStyle = 'rgba(165, 243, 252, 0.14)';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(b.x1 + 40 + i * 140, b.y1 + 24, 52, 6);
      }
      if (this.subPhase === 'thaw_girl' && this.girl) {
        drawPixelRect(ctx, this.girl.x - 36, this.girl.y - 80, 72, 88, 'rgba(122, 231, 255, 0.34)');
        ctx.strokeStyle = '#E0F7FF';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.girl.x - 36, this.girl.y - 80, 72, 88);
      }
      if (this.asha) drawCharacterSprite(ctx, this.spriteBank, this.asha);
      // 冰錐落點影子預告與冰柱
      for (const sp of this.iceSpikes) {
        if (sp.warn > 0) {
          const frac = 1 - sp.warn / 1.35;
          ctx.fillStyle = 'rgba(10, 20, 40, 0.65)';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * (0.4 + frac * 0.6), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#7AE7FF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          drawPixelRect(ctx, sp.x - 10, sp.y - 36, 20, 40, '#A5F3FC');
          drawPixelRect(ctx, sp.x - 6, sp.y - 32, 12, 32, '#FFFFFF');
        }
      }
    } else if (this.dreamNum === 6) {
      // 牆上掛滿鳥嘴面具剪影
      for (let x = b.x1 + 24; x < b.x2 - 24; x += 64) {
        drawPixelRect(ctx, x, b.y1 - 32, 14, 18, '#E6E0F0');
        drawPixelRect(ctx, x + 4, b.y1 - 24, 6, 4, '#0A080C');
      }
      for (const w of this.walls) {
        drawPixelRect(ctx, w.x, w.y, w.w, w.h, w.removable ? '#6B21A8' : '#1B112B');
      }
      // 影子減速區
      for (const z of this.slowZones) {
        ctx.fillStyle = 'rgba(16, 6, 28, 0.62)';
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (this.luca) drawCharacterSprite(ctx, this.spriteBank, this.luca);
    } else if (this.dreamNum === 7) {
      // 溫暖診療室地毯、茶几、書櫃、窗光＋辛德拉線索牆（無文字圖示順序：door → shelf → lamp → tea！）
      drawPixelRect(ctx, 11 * TILE, 7 * TILE, 12 * TILE, 5.5 * TILE, '#3B251B');
      drawPixelRect(ctx, 15.8 * TILE, 8.2 * TILE, 2.4 * TILE, 1.4 * TILE, '#5C3A21');
      // 線索牆 4 枚圖示順序牌（零文字推理依據！）
      const boardX = 12 * TILE;
      const boardY = b.y1 - 44;
      drawPixelRect(ctx, boardX, boardY, 10 * TILE, 36, '#1E140E');
      ctx.strokeStyle = '#F5B700';
      ctx.lineWidth = 2;
      ctx.strokeRect(boardX, boardY, 10 * TILE, 36);
      const orderIcons = ['door', 'shelf', 'lamp', 'tea'];
      orderIcons.forEach((ic, idx) => {
        const ix = boardX + 40 + idx * 78;
        const iy = boardY + 18;
        const lit = this.subPhase === 'boss_cindra' && idx < this.cindraStep;
        drawPixelRect(ctx, ix - 14, iy - 12, 28, 24, lit ? '#F5B700' : '#2D1E15');
        drawPixelIcon(ctx, ic, ix, iy, 16, lit ? '#0A080C' : '#FDE68A');
        if (idx < 3) {
          drawPixelRect(ctx, ix + 18, iy - 1, 24, 2, lit ? '#F5B700' : '#8C5B32');
        }
      });
      if (this.subPhase === 'consult' && this.calmDoctor) {
        drawCharacterSprite(ctx, this.spriteBank, this.calmDoctor);
      }
      if (this.cindra) {
        const cx = this.cindra.x + (this.cindraShake > 0 ? Math.sin(this.cindraShake * 40) * 6 : 0);
        drawCharacterSprite(ctx, this.spriteBank, { ...this.cindra, x: cx });
      }
    } else if (this.dreamNum === 8) {
      // 中央沉睡病床
      drawPixelRect(ctx, 16.5 * TILE, 8.2 * TILE, 3 * TILE, 3.2 * TILE, '#D8DCE6');
      drawPixelRect(ctx, 16.8 * TILE, 8.5 * TILE, 2.4 * TILE, 1.0 * TILE, '#FFFFFF');
      drawPixelRect(ctx, 16.8 * TILE, 9.6 * TILE, 2.4 * TILE, 1.6 * TILE, '#8B9CB5');
      for (const w of this.walls) {
        drawPixelRect(ctx, w.x, w.y, w.w, w.h, '#2D1A45');
        drawPixelRect(ctx, w.x + 3, w.y + 3, w.w - 6, w.h - 6, '#170E26');
      }
      if (this.boss) drawCharacterSprite(ctx, this.spriteBank, this.boss);
      // 言語階段灰色壓迫文字泡泡
      for (const sb of this.speechBubbles) {
        ctx.save();
        ctx.fillStyle = 'rgba(26, 22, 34, 0.88)';
        ctx.beginPath();
        ctx.arc(sb.x, sb.y, sb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9CA3AF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#E5E7EB';
        ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sb.text, sb.x, sb.y + 4);
        ctx.restore();
      }
      // 階段三抉擇踏板清晰標籤（敲醒她／留在夢裡，附深底墊色確保高對比）
      if (this.d8Stage === 3) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 15px "Noto Serif TC", serif';
        for (const cp of this.pads) {
          const lbl = cp.label || '';
          drawPixelRect(ctx, cp.x - 42, cp.y - 62, 84, 24, 'rgba(9, 7, 20, 0.88)');
          ctx.strokeStyle = cp.color;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cp.x - 42, cp.y - 62, 84, 24);
          ctx.fillStyle = cp.color;
          ctx.fillText(lbl, cp.x, cp.y - 45);
        }
        ctx.restore();
      }
    }
  };

  proto._renderLightingExt = function (ctx) {
    if (this.dreamNum === 4) {
      // 雨絲與傘下暖光圈
      ctx.save();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
      ctx.beginPath();
      ctx.arc(this.player.x + this.player.umbrellaLean * 14, this.player.y - 10, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.rainPauseTimer > 0 ? 'rgba(180,210,255,0.18)' : 'rgba(165, 205, 255, 0.55)';
      ctx.lineWidth = 1.5;
      for (const rd of this.rainDrops) {
        const rx = this.cam.x + rd.x;
        const ry = this.cam.y + rd.y;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + this.player.umbrellaLean * 6, ry + rd.len);
        ctx.stroke();
      }
      ctx.restore();
    } else if (this.dreamNum === 5 && this.carryingFlame) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 160, 65, 0.24)';
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y - 14, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.dreamNum === 6 && this.floatWhispers.length) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px "Noto Serif TC", serif';
      for (const w of this.floatWhispers) {
        ctx.globalAlpha = Math.max(0, Math.min(1, w.life));
        ctx.fillStyle = w.color;
        ctx.fillText(w.text, w.x, w.y);
      }
      ctx.restore();
    } else if (this.dreamNum === 7) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 196, 92, ${(0.06 + this.roomWarmth * 0.14).toFixed(3)})`;
      ctx.fillRect(this.roomBounds.x1, this.roomBounds.y1, this.roomBounds.x2 - this.roomBounds.x1, this.roomBounds.y2 - this.roomBounds.y1);
      ctx.restore();
    }
  };

  // ===========================================================================
  // 覆寫 HUD 渲染：讓夢 6 / 夢 8 顯示正確耐久條、夢 8 階段三隱藏計時條
  // ===========================================================================
  const origRenderCanvasHud = proto._renderCanvasHud;
  proto._renderCanvasHud = function (ctx) {
    if (this.endingMode) return;
    if (this.dreamNum === 8 && this.d8Stage === 3) return;
    if (this.dreamNum === 6 || this.dreamNum === 8) {
      if (this.state === 'fail' || this.state === 'story_hold' || this.state === 'success') return;
      const bx = 18;
      const by = 16;
      drawPixelRect(ctx, bx, by, 210, 44, 'rgba(10, 8, 16, 0.86)');
      ctx.strokeStyle = this.dangerLevel > 0.65 ? '#FF2E4C' : this.theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 210, 44);
      drawPixelIcon(ctx, this.dreamNum === 6 ? 'mask' : 'rose', bx + 24, by + 22, 20, this.theme.accent);
      const ratio = this.dreamNum === 6
        ? Math.min(this.maskPressure / 100, this.timerLeft / this.timerMax)
        : this.willHp / 100;
      drawPixelRect(ctx, bx + 46, by + 12, 148, 10, '#1B162B');
      drawPixelRect(ctx, bx + 47, by + 13, Math.max(0, Math.round(146 * Math.max(0, Math.min(1, ratio)))), 8, ratio < 0.35 ? '#FF2E4C' : this.theme.accent);
      const targetPads = this._getHudProgressPads();
      const stepW = Math.min(24, Math.floor(150 / Math.max(1, targetPads.length)));
      const boxW = Math.max(10, stepW - 5);
      targetPads.forEach((p, idx) => {
        drawPixelRect(ctx, bx + 46 + idx * stepW, by + 28, boxW, 10, p.lit ? '#FFD166' : p.active ? '#3B2F52' : '#181426');
        ctx.strokeStyle = p.lit ? '#FFFFFF' : p.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx + 46 + idx * stepW, by + 28, boxW, 10);
      });
      return;
    }
    origRenderCanvasHud.call(this, ctx);
  };

  // ===========================================================================
  // 雙真結局純上帝視角像素演出（不切 CG！直接銜接 The End 書頁字卡）
  // ===========================================================================
  proto.startEnding = function (endingId, { heart = 0 } = {}) {
    const id = endingId === 'true_stay' ? 'true_stay' : 'true_wake';
    this.endingMode = id;
    this.heart = Number(heart || 0);
    this.state = 'active'; // 允許真結局一病房下床互動行走！
    this.stateTimer = 0;
    this.keys.clear();
    this.dpadDir = { x: 0, y: 0 };
    this.clickTarget = null;
    this.particles = [];
    this.shockwaves = [];
    this.cam = { x: 0, y: 0 };
    this._endingDispatched = false;

    if (id === 'true_wake') {
      this.endingState = {
        phase: 'ecg', // ecg -> walk_ward -> curtain_open -> gaze -> medics_rush -> fade_out
        t: 0,
        ecgX: 0,
        ecgPoints: [],
        beepTimer: 0.4,
        curtainAmt: 0,
        fadeAlpha: 0,
        player: { kind: 'player_patient', x: 300, y: 292, dir: 'right', walkPhase: 0, moving: false, speed: 92 },
        ivStand: { x: 266, y: 282 },
        girl: { kind: 'girl_patient', x: 642, y: 274, dir: 'left', walkPhase: 0, moving: false, eyesOpen: false },
        medics: [
          { kind: 'medic_doctor', x: 430, y: 520, tx: 345, ty: 318, dir: 'up', walkPhase: 0, moving: true },
          { kind: 'medic_nurse', x: 470, y: 540, tx: 405, ty: 248, dir: 'up', walkPhase: 0, moving: true },
          { kind: 'medic_nurse', x: 500, y: 555, tx: 575, ty: 315, dir: 'up', walkPhase: 0, moving: true },
          { kind: 'medic_doctor', x: 530, y: 530, tx: 605, ty: 235, dir: 'up', walkPhase: 0, moving: true },
          { kind: 'medic_nurse', x: 480, y: 575, tx: 692, ty: 295, dir: 'up', walkPhase: 0, moving: true }
        ]
      };
      this.player = this.endingState.player;
    } else {
      this.endingState = {
        phase: 'hearth', // hearth -> fade_out
        t: 0,
        pageFlipTimer: 0,
        pageFrame: 0,
        fadeAlpha: 0,
        petals: Array.from({ length: 22 }, () => ({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * LOGICAL_H,
          vx: -14 - Math.random() * 18,
          vy: 16 + Math.random() * 20,
          col: Math.random() > 0.35 ? '#E6243C' : '#FFD166'
        })),
        player: { kind: 'player_storyteller', x: 422, y: 318, dir: 'up', walkPhase: 0, moving: false },
        lilith: { kind: 'lilith_gown', x: 538, y: 318, dir: 'up', walkPhase: 0, moving: false }
      };
      this.player = this.endingState.player;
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
  };

  proto._updatePixelEnding = function (dt) {
    const es = this.endingState;
    if (!es) return;
    es.t += dt;

    if (this.endingMode === 'true_wake') {
      if (es.phase === 'ecg') {
        es.ecgX += 265 * dt;
        const steady = es.t > 1.8;
        const period = steady ? 140 : 190;
        const local = es.ecgX % period;
        let dy = 0;
        if (local > 40 && local < 48) dy = -12;
        else if (local >= 48 && local < 56) dy = 48 * (steady ? -1.1 : -0.75);
        else if (local >= 56 && local < 64) dy = 20;
        else if (local >= 72 && local < 88) dy = -10;
        es.ecgPoints.push({ x: es.ecgX % LOGICAL_W, y: LOGICAL_H / 2 + dy });
        if (es.ecgPoints.length > 260) es.ecgPoints.shift();

        es.beepTimer -= dt;
        if (es.beepTimer <= 0) {
          es.beepTimer = steady ? 0.78 : 1.08;
          if (this.audio && this.audio.playSoftBeep) this.audio.playSoftBeep(880, 0.06, 0.14);
        }
        if (es.t >= 3.3) {
          es.phase = 'walk_ward';
          es.t = 0;
        }
      } else if (es.phase === 'walk_ward') {
        // 玩家最後一次手動操控：下床拖著點滴架走向中央簾子！
        const { dx, dy } = this._getInputVector();
        const moving = Math.hypot(dx, dy) > 0.05;
        es.player.moving = moving;
        if (moving) {
          es.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
          es.player.walkPhase += dt * 2.2;
          es.player.x = Math.max(230, Math.min(468, es.player.x + dx * es.player.speed * dt));
          es.player.y = Math.max(242, Math.min(372, es.player.y + dy * es.player.speed * dt));
        } else {
          es.player.walkPhase += dt * 1.1;
        }
        // 點滴架拖行跟隨
        const ivDx = (es.player.x - 32) - es.ivStand.x;
        const ivDy = (es.player.y - 6) - es.ivStand.y;
        const ivD = Math.hypot(ivDx, ivDy);
        if (ivD > 26) {
          es.ivStand.x += (ivDx / ivD) * (ivD - 26) * Math.min(1, dt * 6);
          es.ivStand.y += (ivDy / ivD) * (ivD - 26) * Math.min(1, dt * 6);
        }
        // 走到簾子前即拉開簾子
        if (es.player.x >= 442) {
          es.phase = 'curtain_open';
          es.t = 0;
          es.player.moving = false;
          es.player.dir = 'right';
          if (this.audio && this.audio.playDramaticDrop) this.audio.playDramaticDrop('wake_reveal');
        }
      } else if (es.phase === 'curtain_open') {
        es.curtainAmt = Math.min(1, es.t / 2.2);
        if (es.t >= 1.4) es.girl.eyesOpen = true;
        if (es.t >= 2.6) {
          es.phase = 'gaze';
          es.t = 0;
          if (this.audio && this.audio.playResonanceChime) this.audio.playResonanceChime();
        }
      } else if (es.phase === 'gaze') {
        es.player.walkPhase += dt;
        es.girl.walkPhase += dt;
        if (es.t >= 3.2) {
          es.phase = 'medics_rush';
          es.t = 0;
        }
      } else if (es.phase === 'medics_rush') {
        for (const m of es.medics) {
          m.walkPhase += dt * 3.8;
          const mdx = m.tx - m.x;
          const mdy = m.ty - m.y;
          const md = Math.hypot(mdx, mdy);
          if (md > 6) {
            m.x += (mdx / md) * Math.min(md, 165 * dt);
            m.y += (mdy / md) * Math.min(md, 165 * dt);
            m.dir = Math.abs(mdx) > Math.abs(mdy) ? (mdx < 0 ? 'left' : 'right') : mdy < 0 ? 'up' : 'down';
          } else {
            m.x += Math.sin(es.t * 4 + m.tx) * 14 * dt;
            m.moving = true;
          }
        }
        if (es.t >= 3.8) {
          es.phase = 'fade_out';
          es.t = 0;
        }
      } else if (es.phase === 'fade_out') {
        es.fadeAlpha = Math.min(1, es.t / 1.3);
        if (es.t >= 1.35 && !this._endingDispatched) {
          this._endingDispatched = true;
          this.stop();
          this.onEndingComplete('true_wake');
        }
      }
    } else {
      // 真結局二：壁爐前並肩翻書＋花瓣飄落
      es.player.walkPhase += dt * 1.1;
      es.lilith.walkPhase += dt * 1.1;
      es.pageFlipTimer += dt;
      if (es.pageFlipTimer >= 1.1) {
        es.pageFlipTimer = 0;
        es.pageFrame = (es.pageFrame + 1) % 2;
        if (this.audio && this.audio.playPageFlip) this.audio.playPageFlip();
      }
      for (const pt of es.petals) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.y > LOGICAL_H + 10) { pt.y = -10; pt.x = Math.random() * LOGICAL_W; }
        if (pt.x < -10) pt.x = LOGICAL_W + 10;
      }
      if (es.phase === 'hearth' && es.t >= 6.8) {
        es.phase = 'fade_out';
        es.t = 0;
      } else if (es.phase === 'fade_out') {
        es.fadeAlpha = Math.min(1, es.t / 1.3);
        if (es.t >= 1.35 && !this._endingDispatched) {
          this._endingDispatched = true;
          this.stop();
          this.onEndingComplete('true_stay');
        }
      }
    }
  };

  proto._renderPixelEnding = function (ctx) {
    const es = this.endingState;
    if (!es) return;

    if (this.endingMode === 'true_wake') {
      if (es.phase === 'ecg') {
        drawPixelRect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, '#030508');
        // 像素心電圖線條
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 1; i < es.ecgPoints.length; i++) {
          const a = es.ecgPoints[i - 1];
          const b = es.ecgPoints[i];
          if (Math.abs(b.x - a.x) > 40) continue;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
        const head = es.ecgPoints[es.ecgPoints.length - 1];
        if (head) drawPixelRect(ctx, head.x - 4, head.y - 4, 8, 8, '#A7F3D0');
        return;
      }

      // 陽光像素病房（地板與北牆精準對齊 21 格 = 672px：x=144..816）
      drawPixelRect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, '#B8CCD8');
      for (let y = 120; y < 440; y += TILE) {
        for (let x = 144; x < 816; x += TILE) {
          const alt = (((x - 144) / TILE + (y - 120) / TILE) & 1) === 0;
          drawPixelRect(ctx, x, y, TILE, TILE, alt ? '#E4EEF5' : '#D9E6F0');
        }
      }
      // 病房北牆與晨光大窗（與地板左右完全切齊）
      drawPixelRect(ctx, 144, 60, 672, 64, '#CBDCE8');
      drawPixelRect(ctx, 240, 72, 160, 40, '#FFF8DC');
      drawPixelRect(ctx, 560, 72, 160, 40, '#FFF8DC');
      // 病房下方雙開門
      drawPixelRect(ctx, 430, 438, 100, 18, es.phase === 'medics_rush' ? '#94A3B8' : '#64748B');

      // 左側病床（主角）與右側病床（黑髮莉莉絲）
      drawPixelRect(ctx, 224, 214, 96, 118, '#F8FAFC');
      drawPixelRect(ctx, 232, 224, 80, 26, '#E2E8F0');
      drawPixelRect(ctx, 232, 256, 80, 68, '#93C5FD');

      drawPixelRect(ctx, 604, 214, 96, 118, '#F8FAFC');
      drawPixelRect(ctx, 612, 224, 80, 26, '#E2E8F0');
      drawPixelRect(ctx, 612, 256, 80, 68, '#FBCFE8');

      // 目標導引微光點（引導玩家拖著點滴架走近簾子，無需文字規則）
      if (es.phase === 'walk_ward') {
        const pulse = 0.45 + Math.sin(performance.now() * 0.008) * 0.35;
        ctx.save();
        ctx.globalAlpha = pulse;
        drawPixelRect(ctx, 444, 274, 28, 24, '#38BDF8');
        ctx.restore();
      }

      // 點滴架與連線（僅於 Muse pixel-v4 病號服圖集尚未載入時繪製程式後備點滴架，避免與內建點滴架重疊！）
      if (!this.spriteBank.request('player_patient', 'px-player-patient-4dir.png')) {
        drawPixelRect(ctx, es.ivStand.x - 2, es.ivStand.y - 44, 4, 44, '#64748B');
        drawPixelRect(ctx, es.ivStand.x - 8, es.ivStand.y - 40, 16, 12, '#BAE6FD');
        drawPixelRect(ctx, es.ivStand.x - 8, es.ivStand.y - 2, 16, 4, '#475569');
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(es.ivStand.x, es.ivStand.y - 28);
        ctx.lineTo(es.player.x, es.player.y - 14);
        ctx.stroke();
      }

      // 角色層
      drawCharacterSprite(ctx, this.spriteBank, es.girl);
      drawCharacterSprite(ctx, this.spriteBank, es.player);
      if (es.phase === 'medics_rush') {
        for (const m of es.medics) drawCharacterSprite(ctx, this.spriteBank, m);
      }

      // 中央病床隔簾（curtainAmt 0→1 緩緩拉開）
      const curtainH = Math.round(230 * (1 - es.curtainAmt));
      if (curtainH > 4) {
        drawPixelRect(ctx, 476, 168, 12, curtainH, '#E2E8F0');
        drawPixelRect(ctx, 478, 168, 4, curtainH, '#CBD5E1');
      }

      // 對視無台詞：頭頂浮現像素愛心／傾心玫瑰（拉高至 64×80 小人頭頂上方）
      if (es.phase === 'gaze' || es.phase === 'medics_rush') {
        const bob = Math.round(Math.sin(es.t * 4) * 3);
        const iconKind = this.heart >= 150 ? 'rose' : 'heart';
        const iconCol = this.heart >= 150 ? '#FFD166' : '#F43F5E';
        drawPixelIcon(ctx, iconKind, es.player.x, es.player.y - 86 + bob, 18, iconCol);
        drawPixelIcon(ctx, iconKind, es.girl.x, es.girl.y - 86 + bob, 18, iconCol);
      }

      // 晨光斜射光束
      ctx.save();
      ctx.fillStyle = 'rgba(255, 250, 220, 0.14)';
      ctx.fillRect(230, 112, 180, 310);
      ctx.fillRect(550, 112, 180, 310);
      ctx.restore();

      if (es.fadeAlpha > 0) {
        ctx.fillStyle = `rgba(244, 236, 224, ${es.fadeAlpha})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }
    } else {
      // 真結局二：像素古堡大廳壁爐前並肩翻書（對等像素待遇）
      drawPixelRect(ctx, 0, 0, LOGICAL_W, LOGICAL_H, '#0B0612');
      for (let y = 130; y < 450; y += TILE) {
        for (let x = 160; x < 800; x += TILE) {
          const alt = (((x - 160) / TILE + (y - 130) / TILE) & 1) === 0;
          drawPixelRect(ctx, x, y, TILE, TILE, alt ? '#1E112A' : '#180E22');
        }
      }
      // 北牆與燃燒壁爐
      drawPixelRect(ctx, 160, 64, 640, 72, '#281538');
      drawPixelRect(ctx, 412, 74, 136, 66, '#140A1E');
      const fireFlick = Math.round(Math.sin(es.t * 10) * 4);
      drawPixelRect(ctx, 444, 102 - fireFlick, 72, 34 + fireFlick, '#E6243C');
      drawPixelRect(ctx, 456, 110 - fireFlick, 48, 24 + fireFlick, '#FF9F43');
      drawPixelRect(ctx, 468, 118, 24, 16, '#FFD166');

      // 深紅長地毯與兩張並肩靠背椅
      drawPixelRect(ctx, 340, 210, 280, 175, '#4A0E22');
      drawPixelRect(ctx, 352, 222, 256, 151, '#61142D');

      drawCharacterSprite(ctx, this.spriteBank, es.player);
      drawCharacterSprite(ctx, this.spriteBank, es.lilith);

      // 兩人之間攤開翻頁的故事書
      drawPixelRect(ctx, 462, 294, 36, 22, '#F7F1E5');
      drawPixelRect(ctx, 479, 294, 2, 22, '#B91C1C');
      if (es.pageFrame === 1) drawPixelRect(ctx, 481, 290, 14, 20, '#FFFBEB');

      // 頭頂雙人愛心／玫瑰（位於 64×80 小人頭頂上方）
      const bob = Math.round(Math.sin(es.t * 3.5) * 3);
      const ic = this.heart >= 150 ? 'rose' : 'heart';
      drawPixelIcon(ctx, ic, 480, 224 + bob, 20, this.heart >= 150 ? '#FFD166' : '#E6243C');

      // 暖紅壁爐光圈
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 130, 60, 0.16)';
      ctx.beginPath();
      ctx.arc(480, 200, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 飄落花瓣
      for (const pt of es.petals) {
        drawPixelRect(ctx, pt.x, pt.y, 6, 4, pt.col);
      }

      if (es.fadeAlpha > 0) {
        ctx.fillStyle = `rgba(18, 10, 22, ${es.fadeAlpha})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
