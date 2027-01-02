(function (global) {
  'use strict';

  const getStoryData = () =>
    typeof module !== 'undefined' && module.exports
      ? require('./data/stories.js')
      : global.LILITH.STORY_DATA;

  const getWorldData = () =>
    typeof module !== 'undefined' && module.exports
      ? require('./data/nights_and_days.js')
      : global.LILITH.WORLD_DATA;

  const getStoryEvents = () =>
    typeof module !== 'undefined' && module.exports
      ? require('./data/story_events.js')
      : global.LILITH.STORY_EVENTS;

  function shuffleArray(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickRandom(pool, rng = Math.random) {
    return pool[Math.floor(rng() * pool.length)];
  }

  function parseTaggedSpeakerLine(rawLine, fallbackSpeaker) {
    const match = /^([^：]{1,12})：([\s\S]*)$/.exec(rawLine);
    if (match) {
      return { speaker: match[1].trim(), text: match[2].trim() };
    }
    return { speaker: fallbackSpeaker, text: rawLine };
  }

  function normalizeBeat(beat, fallbackSpeaker = '旁白') {
    if (typeof beat === 'string') {
      return { speaker: fallbackSpeaker, text: beat, expr: null, cgFile: null, cgFallback: null };
    }
    return {
      speaker: (beat && beat.speaker) || fallbackSpeaker,
      text: (beat && beat.text) || '',
      expr: (beat && beat.expr) || null,
      cgFile: (beat && beat.cgFile) || null,
      cgFallback: (beat && beat.cgFallback) || null
    };
  }

  class LilithEngine {
    constructor(options = {}) {
      this.storyData = options.storyData || getStoryData();
      this.worldData = options.worldData || getWorldData();
      this.storyEvents = options.storyEvents || getStoryEvents();
      this.rng = options.rng || Math.random;
      this.resetState();
    }

    resetState() {
      this.nightIndex = 0; // 0..7
      this.heart = 0; // 跨夜累積好感度（六階段：0 警戒 / 20 試探 / 45 好奇 / 75 親近 / 110 依賴 / 150 傾心）
      this.satisfaction = 0; // 當晚滿足度計量條（0–100%，達 100% 過關）
      this.lastSatDelta = 0;
      this.lastSatTier = 'sat0'; // sat0 | sat50 | sat75 | sat100
      this.defeatedKings = []; // ['armel', 'asha', 'luca', 'cindra']（未打敗前對應四星卡不進牌庫！）
      this.serialProgress = { armel: 0, asha: 0, luca: 0, cindra: 0 }; // 四王原創連載 0..8 章
      this.lastSerialEvent = null;
      this.nightsWithout4StarWish = 0;
      this.saw4StarWishTonight = false;
      this.fourStarConfig = {
        weight: 0.07,
        pityStep: 0.05,
        pityMax: 0.20,
        satGain: { 1: 10, 2: 15, 3: 22, 4: 40 }
      };
      this.hand = [];
      this.deck = [];
      this.bossDeck = [];
      this.discard = [];
      this.scorePile = [];
      this.statement = null;
      this.unlockedSkillIds = [];
      this.skills = [];
      // Phases:
      // title |
      // prologue_intro | prologue_pre | prologue_respond | prologue_unmask |
      // intro | pre | respond | discard | night_clear |
      // clue | dream | dream_choice | dream_after | daytime |
      // escape_intro | escape_run |
      // boss_intro | boss_pre | boss_respond | boss_clear | boss_failed |
      // failed | true_choice | truth_dossier | ending
      this.phase = 'title';
      this.isPrologue = false;
      this.isBoss = false;
      this.prologueRevealed = false;
      this.prologueIntroIndex = 0;
      this.prologueUnmaskIndex = 0;

      this.introLines = [];
      this.introIndex = 0;
      this.bossIntroIndex = 0;

      this.clueNum = null;
      this.clueBeatIndex = 0;
      this.dreamNum = null;
      this.dreamBeatIndex = 0;
      this.dreamAfterBeatIndex = 0;
      this.dreamSelectedChoice = null;
      this.pendingNightEcho = null;
      this.dreamHistory = [];

      this.escapeIntroIndex = 0;
      this.escapeStep = -1; // -1 = intro, 0..2 = runLoops

      this.metaInvitationUnlocked = false;
      this.metaTitleLockNight6 = false;
      this.fakeCreditsCrackCount = 0;
      this.fakeCreditsDialogueIndex = 0;

      this.dossierPage = 0;
      this.wakeEpilogueIndex = 0;
      this.stayPreIndex = 0;
      this.activeCgFile = null;
      this.activeCgFallback = null;

      this.log = [];
      this.allyUsed = false;
      this.discardNeed = 0;
      this.mood = null;
      this.streak = 0;
      this.expr = 'neutral'; // neutral | moved | happy | bored
      this.currentLine = '';
      this.currentSpeaker = '莉莉絲';
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.lastBonusDraw = false;
      this.dayIndex = 0; // 0..6 (Day 1..7)
      this.inspectedHotspots = [];
      this.discoveredMemories = [];
      this.playedStoryIds = [];
      this.activeEndingId = null;
      this.activeBadEnd = null;
      this.lastNightResult = null;
      this.allSkillsMode = false;
      this.retryCount = 0;
      this.retryCountByNight = {};
      this.currentIntuition = null;
      this.lastResonance = null;
      this.lastMaskedWin = false;
      this.bossRebuttalDone = false;
      this.bossRebuttalTriedIds = [];
    }

    startNewGame({ allSkillsMode = false, skipPrologue = false } = {}) {
      this.resetState();
      this.allSkillsMode = Boolean(allSkillsMode);
      if (this.allSkillsMode) {
        this.unlockedSkillIds = this.storyData.SKILLS.map(s => s.id);
      }
      if (skipPrologue) {
        return this.startNight(0, { skipIntro: false });
      }
      return this.startPrologue({ skipIntro: false });
    }

    getCurrentNight() {
      return this.worldData.NIGHTS[Math.min(this.nightIndex, this.worldData.NIGHTS.length - 1)];
    }

    getCurrentOutfit() {
      if (this.isPrologue) return 'cloak';
      const n = this.getCurrentNight();
      if (n && n.outfit) return n.outfit;
      if (this.nightIndex <= 1) return 'cloak';
      if (this.nightIndex >= 6) return 'wedding';
      return 'classic';
    }

    getCurrentStage() {
      if (this.isPrologue) return 'calm';
      const n = this.getCurrentNight();
      if (n && n.stage) return n.stage;
      if (this.nightIndex <= 1) return 'calm';
      if (this.nightIndex <= 3) return 'guarded';
      if (this.nightIndex <= 5) return 'warming';
      return 'devoted';
    }

    // 1–4 夜克制微笑表情；第 5–6 夜起於滿分後正式實裝微笑（happy），第 7–8 夜亦開放
    canShowHappySmile() {
      return !this.isPrologue && (this.isBoss || this.nightIndex >= 4);
    }

    getCurrentDay() {
      return this.worldData.DAYS[Math.min(this.dayIndex, this.worldData.DAYS.length - 1)];
    }

    getActiveClue() {
      if (!this.clueNum || !this.storyEvents || !this.storyEvents.CLUES) return null;
      return this.storyEvents.CLUES[this.clueNum] || null;
    }

    getActiveDream() {
      if (!this.dreamNum || !this.storyEvents || !this.storyEvents.DREAMS) return null;
      return this.storyEvents.DREAMS[this.dreamNum] || null;
    }

    getActiveReq() {
      if (this.isPrologue) return this.storyEvents.PROLOGUE.req;
      if (this.isBoss) return this.storyEvents.BOSS_DRACULA.req;
      return this.getCurrentNight().req;
    }

    hydrateCard(raw) {
      if (!raw) return null;
      const tier = raw.tier || this.storyData.getTierFromValue(raw.v);
      const suitList = this.storyData && this.storyData.STORIES && this.storyData.STORIES[raw.suit];
      const master = suitList ? suitList[(Number(raw.v) || 1) - 1] : null;
      const kingId = raw.kingId || (master && master.kingId) || null;
      const kingObj = kingId && this.storyData.DREAM_KINGS ? this.storyData.DREAM_KINGS[kingId] : null;
      const readCh = kingId ? Number((this.serialProgress && this.serialProgress[kingId]) || 0) : 0;
      const nextChIdx = kingObj ? Math.min(kingObj.chapters.length - 1, readCh) : 0;
      const nextChapter = kingObj ? kingObj.chapters[nextChIdx] : null;
      return {
        ...raw,
        tier,
        kind: raw.kind || (master && master.kind) || (tier <= 2 ? 'classic' : tier === 3 ? 'variant' : 'serial'),
        kingId,
        kingName: kingObj ? kingObj.name : null,
        kingIcon: kingObj ? kingObj.icon : null,
        serialRole: raw.serialRole || (master && master.serialRole) || null,
        serialRead: readCh,
        serialTotal: kingObj ? kingObj.chapters.length : 0,
        nextChapterTitle: nextChapter ? nextChapter.title : null,
        nextChapterNum: nextChapter ? nextChapter.num : 0,
        displayTitle: raw.displayTitle || raw.title || (master && master.title) || '',
        hoverIntro: raw.hoverIntro || (master && master.hoverIntro) || raw.summary || '',
        summary: raw.summary || (master && master.summary) || '',
        line: raw.line || (master && master.line) || '',
        note: raw.note || (master && master.note) || '',
        tierLabel: this.storyData.getTierLabel(raw.suit, tier),
        tierShort: this.storyData.getTierShortLabel(raw.suit, tier),
        tierPips: this.storyData.getTierPips(raw.suit, tier)
      };
    }

    isKingUnlocked(kingId) {
      if (!kingId) return true;
      if (this.allSkillsMode || this.isBoss) return true;
      return Array.isArray(this.defeatedKings) && this.defeatedKings.includes(kingId);
    }

    getUnlocked4StarSuits() {
      const map = (this.storyData && this.storyData.SUIT_TO_KING) || {};
      return this.storyData.SUITS.filter(s => this.isKingUnlocked(map[s]));
    }

    unlockDreamKing(kingId) {
      if (!kingId || !this.storyData.DREAM_KINGS || !this.storyData.DREAM_KINGS[kingId]) {
        return { firstTime: false, king: null };
      }
      const king = this.storyData.DREAM_KINGS[kingId];
      const firstTime = !this.defeatedKings.includes(kingId);
      if (firstTime) {
        this.defeatedKings.push(kingId);
      } else {
        // 已擊敗重玩：給 +1 好感小獎勵，不重複掉卡
        this.heart += 1;
      }
      return { firstTime, king };
    }

    applyFourStarConfig(cfg = {}) {
      if (!cfg) return;
      if (typeof cfg.fourStarWeight === 'number') this.fourStarConfig.weight = Math.max(0.01, Math.min(0.4, cfg.fourStarWeight));
      if (typeof cfg.fourStarPityStep === 'number') this.fourStarConfig.pityStep = Math.max(0, Math.min(0.15, cfg.fourStarPityStep));
      if (typeof cfg.fourStarPityMax === 'number') this.fourStarConfig.pityMax = Math.max(0.05, Math.min(0.5, cfg.fourStarPityMax));
    }

    buildFullDeck() {
      const cards = [];
      for (const suit of this.storyData.SUITS) {
        for (let v = 1; v <= 8; v++) {
          const st = this.storyData.STORIES[suit][v - 1];
          const tier = st.tier || this.storyData.getTierFromValue(v);
          // 未擊敗對應夢境之王前，該顏色 4★ 故事卡絕不進入牌庫（防死局且強化夢境收集回報！）
          if (tier === 4 && st.kingId && !this.isKingUnlocked(st.kingId)) {
            continue;
          }
          const titlePool = Array.isArray(st.altTitles) && st.altTitles.length ? st.altTitles : [st.title];
          cards.push(
            this.hydrateCard({
              id: `${suit}_${v}`,
              suit,
              v,
              tier,
              kind: st.kind,
              kingId: st.kingId || null,
              serialRole: st.serialRole || null,
              title: st.title,
              displayTitle: pickRandom(titlePool, this.rng),
              hoverIntro: st.hoverIntro || '',
              line: st.line,
              summary: st.summary || '',
              note: st.note
            })
          );
        }
      }
      return shuffleArray(cards, this.rng);
    }

    // 依第三節規格抽取莉莉絲當輪願望：1★ 27% / 2★ 33% / 3★ 33% / 4★ 7%（連續 2 夜未見每夜 +5% 保底至 20%），未收集顏色四星權重歸零防死局
    drawWeightedStatement() {
      if (!this.deck.length && this.discard.length) {
        this.deck = shuffleArray(this.discard.splice(0), this.rng);
      }
      if (!this.deck.length) return null;

      const unlocked4Suits = this.getUnlocked4StarSuits();
      const base4 = this.fourStarConfig.weight || 0.07;
      const pityBonus = Math.max(0, this.nightsWithout4StarWish - 1) * (this.fourStarConfig.pityStep || 0.05);
      const eff4 = unlocked4Suits.length ? Math.min(this.fourStarConfig.pityMax || 0.2, base4 + pityBonus) : 0;
      const rem = 1 - eff4;
      const w1 = 0.27 / 0.93 * rem;
      const w2 = 0.33 / 0.93 * rem;
      const w3 = 0.33 / 0.93 * rem;

      const r = this.rng();
      let wantedTier = 1;
      if (r < w1) wantedTier = 1;
      else if (r < w1 + w2) wantedTier = 2;
      else if (r < w1 + w2 + w3) wantedTier = 3;
      else wantedTier = 4;

      if (wantedTier === 4) {
        this.saw4StarWishTonight = true;
      }

      // 優先從牌庫挑出符合目標星級（且 4★ 限定已解鎖顏色）的牌
      let idx = this.deck.findIndex(c => {
        const t = c.tier || this.storyData.getTierFromValue(c.v);
        if (t !== wantedTier) return false;
        if (t === 4 && !unlocked4Suits.includes(c.suit)) return false;
        return true;
      });
      if (idx === -1) {
        idx = this.deck.findIndex(c => {
          const t = c.tier || this.storyData.getTierFromValue(c.v);
          return t < 4 || unlocked4Suits.includes(c.suit);
        });
      }
      if (idx === -1) idx = this.deck.length - 1;
      const [picked] = this.deck.splice(idx, 1);
      return picked;
    }

    sortHand() {
      const order = { 黑暗: 0, 浪漫: 1, 溫暖: 2, 荒謬: 3 };
      this.hand.sort((a, b) => {
        const sa = order[a.suit] !== undefined ? order[a.suit] : 99;
        const sb = order[b.suit] !== undefined ? order[b.suit] : 99;
        if (sa !== sb) return sa - sb;
        const ta = a.tier || this.storyData.getTierFromValue(a.v);
        const tb = b.tier || this.storyData.getTierFromValue(b.v);
        if (ta !== tb) return ta - tb;
        return (a.v || 0) - (b.v || 0);
      });
    }

    drawOneCardWithReshuffle() {
      if (!this.deck.length && this.discard.length) {
        this.deck = shuffleArray(this.discard.splice(0), this.rng);
      }
      return this.deck.length ? this.deck.pop() : null;
    }

    buildBossDeck() {
      const cards = [];
      for (const suit of this.storyData.SUITS) {
        for (let v = 4; v <= 8; v++) {
          const tier = this.storyData.getTierFromValue(v);
          cards.push(
            this.hydrateCard({
              id: `boss_${suit}_${v}`,
              suit,
              v,
              tier
            })
          );
        }
      }
      return shuffleArray(cards, this.rng);
    }

    // =========================================================================
    // 序章・監牢審判（新手教學 2 回合短局）
    // =========================================================================
    startPrologue({ skipIntro = false } = {}) {
      const p = this.storyEvents.PROLOGUE;
      this.isPrologue = true;
      this.isBoss = false;
      this.prologueRevealed = false;
      this.prologueIntroIndex = 0;
      this.prologueUnmaskIndex = 0;
      this.mood = p.mood;
      this.expr = 'neutral';
      this.streak = 0;
      this.hand = p.hand.map(c => this.hydrateCard(c));
      this.sortHand();
      this.deck = p.scriptedDeck.map(c => this.hydrateCard(c));
      this.bossDeck = [];
      this.discard = [];
      this.scorePile = [];
      this.statement = null;
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.lastBonusDraw = false;
      this.skills = [];
      this.log = [];
      this.allyUsed = false;
      this.discardNeed = 0;
      this.activeBadEnd = null;
      this.activeEndingId = null;

      if (!skipIntro && p.intro && p.intro.length > 0) {
        this.phase = 'prologue_intro';
        this.currentSpeaker = p.intro[0].speaker;
        this.currentLine = p.intro[0].text;
      } else {
        this.enterProloguePrePhase();
      }
      return this.getSnapshot();
    }

    advancePrologueIntro() {
      if (this.phase !== 'prologue_intro') return this.getSnapshot();
      const p = this.storyEvents.PROLOGUE;
      this.prologueIntroIndex++;
      if (this.prologueIntroIndex < p.intro.length) {
        const beat = p.intro[this.prologueIntroIndex];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
      } else {
        this.enterProloguePrePhase();
      }
      return this.getSnapshot();
    }

    skipPrologueToNight1() {
      this.isPrologue = false;
      this.prologueRevealed = true;
      return this.startNight(0, { skipIntro: false });
    }

    enterProloguePrePhase() {
      this.phase = 'prologue_pre';
      this.expr = 'neutral';
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.activeCgFile = null;
      this.activeCgFallback = null;
      this.currentSpeaker = '？？？';
      this.currentLine = '把懷裡那本書打開吧。讓我聽聽看，你有什麼值得我留你一命的故事。';
    }

    endPrologue() {
      const p = this.storyEvents.PROLOGUE;
      const got = this.scorePile.length;
      if (got >= p.req) {
        this.phase = 'prologue_unmask';
        this.prologueUnmaskIndex = 0;
        const first = p.unmaskBeats[0];
        this.prologueRevealed = Boolean(first.revealLilith);
        this.activeCgFile = first.cgFile || null;
        this.activeCgFallback = first.cgFallback || null;
        this.expr = 'moved';
        this.currentSpeaker = first.speaker;
        this.currentLine = first.text;
        return this.getSnapshot();
      }

      this.phase = 'failed';
      this.expr = 'bored';
      this.activeCgFile = null;
      this.activeCgFallback = null;
      this.retryCount++;
      this.activeBadEnd = p.badEnd;
      this.lastNightResult = { passed: false, got, req: p.req, nightIndex: -1, isPrologue: true };
      this.currentSpeaker = '？？？';
      this.currentLine = '浪費時間。';
      return this.getSnapshot();
    }

    advancePrologueUnmask() {
      if (this.phase !== 'prologue_unmask') return this.getSnapshot();
      const p = this.storyEvents.PROLOGUE;
      this.prologueUnmaskIndex++;
      if (this.prologueUnmaskIndex < p.unmaskBeats.length) {
        const beat = p.unmaskBeats[this.prologueUnmaskIndex];
        if (beat.revealLilith) {
          this.prologueRevealed = true;
        }
        this.activeCgFile = beat.cgFile || null;
        this.activeCgFallback = beat.cgFallback || null;
        if (beat.expr) {
          this.expr = beat.expr;
        } else if (beat.revealLilith) {
          this.expr = 'neutral';
        }
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      this.isPrologue = false;
      this.prologueRevealed = true;
      this.activeCgFile = null;
      this.activeCgFallback = null;
      return this.startNight(0, { skipIntro: false });
    }

    // =========================================================================
    // 常規八夜牌局（嚴格承襲 v10 核心規則）
    // =========================================================================
    startNight(index = this.nightIndex, { skipIntro = false } = {}) {
      this.nightIndex = index;
      this.isPrologue = false;
      this.isBoss = false;
      this.prologueRevealed = true;
      this.clueNum = null;
      this.dreamNum = null;
      this.dreamSelectedChoice = null;
      this.escapeStep = -1;
      this.activeCgFile = null;
      this.activeCgFallback = null;

      const n = this.getCurrentNight();
      this.mood = n.mood;
      this.satisfaction = 0;
      this.lastSatDelta = 0;
      this.lastSatTier = 'sat0';
      this.lastSerialEvent = null;
      this.saw4StarWishTonight = false;
      this.expr = 'sat0';
      this.streak = 0;
      this.deck = this.buildFullDeck();
      this.bossDeck = [];
      let dealCount = n.hand;
      if (index === 5 && !this.metaInvitationUnlocked && !this.allSkillsMode && n.firstAttemptHand) {
        dealCount = n.firstAttemptHand;
      }
      this.hand = this.deck.splice(0, dealCount);
      this.sortHand();
      this.discard = [];
      this.scorePile = [];
      this.statement = null;
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.lastBonusDraw = false;
      this.log = [];
      this.allyUsed = false;
      this.discardNeed = 0;
      this.activeBadEnd = null;
      this.activeEndingId = null;
      this.lastNightResult = null;
      this.currentIntuition = null;
      this.lastResonance = null;
      this.lastMaskedWin = false;

      // 依照已解鎖技能建立今晚可用技能（每晚各用一次）
      this.skills = this.storyData.SKILLS.filter(s =>
        this.allSkillsMode || this.unlockedSkillIds.includes(s.id)
      ).map(s => ({ ...s, used: false }));

      // 組合開場台詞：前一晚入夢後的獨白屬於主角內心旁白，莉莉絲完全不知情
      const lines = [];
      if (this.pendingNightEcho) {
        lines.push(`旁白：${this.pendingNightEcho}`);
        this.pendingNightEcho = null;
      }
      if (Array.isArray(n.intro)) {
        lines.push(...n.intro);
      }
      this.introLines = lines;

      if (!skipIntro && this.introLines.length > 0) {
        this.phase = 'intro';
        this.introIndex = 0;
        const firstParsed = parseTaggedSpeakerLine(this.introLines[0], '莉莉絲');
        this.currentSpeaker = firstParsed.speaker;
        this.currentLine = firstParsed.text;
      } else {
        this.enterPrePhase();
      }
      return this.getSnapshot();
    }

    advanceIntro() {
      if (this.phase !== 'intro') return this.getSnapshot();
      this.introIndex++;
      if (this.introIndex < this.introLines.length) {
        const parsed = parseTaggedSpeakerLine(this.introLines[this.introIndex], '莉莉絲');
        this.currentSpeaker = parsed.speaker;
        this.currentLine = parsed.text;
      } else {
        this.enterPrePhase();
      }
      return this.getSnapshot();
    }

    skipIntro() {
      if (this.phase === 'prologue_intro') {
        this.enterProloguePrePhase();
        return this.getSnapshot();
      }
      if (this.phase === 'prologue_unmask') {
        this.isPrologue = false;
        this.prologueRevealed = true;
        return this.startNight(0, { skipIntro: false });
      }
      if (this.phase === 'boss_intro') {
        this.enterBossPrePhase();
        return this.getSnapshot();
      }
      if (this.phase !== 'intro') return this.getSnapshot();
      this.enterPrePhase();
      return this.getSnapshot();
    }

    enterPrePhase() {
      this.phase = 'pre';
      this.expr = this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(this.satisfaction) : 'sat0';
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.activeCgFile = null;
      this.lastResonance = null;
      this.lastMaskedWin = false;
      this.lastSerialEvent = null;
      this.currentSpeaker = '莉莉絲';
      const intuitionMap = this.storyData && this.storyData.NIGHT_INTUITION_WHISPERS;
      this.currentIntuition =
        this.log.length === 0 && intuitionMap && intuitionMap[this.nightIndex]
          ? intuitionMap[this.nightIndex]
          : null;
      if (this.nightIndex === 5 && !this.metaInvitationUnlocked && !this.allSkillsMode) {
        this.currentLine = '鐵欄另一邊暗得很……你手邊剩下的故事也不多了吧？挑仔細點說。';
        return;
      }
      const nightRetries = (this.retryCountByNight && this.retryCountByNight[this.nightIndex]) || 0;
      const dejaVuPool = this.storyData && this.storyData.RETRY_DEJA_VU_LINES;
      if (this.log.length === 0 && nightRetries >= 1 && Array.isArray(dejaVuPool) && dejaVuPool.length) {
        this.expr = 'moved';
        this.currentLine = dejaVuPool[(nightRetries + this.nightIndex) % dejaVuPool.length];
        return;
      }
      const nightPrompts = [
        '火燒旺了。把書放在膝上吧——準備好了，我就先開口。',
        '長桌冷冰冰的，別光坐著發呆。今晚我有不少話想問你。',
        '露台的風挺舒服的……靠近一點吧，我慢慢說給你聽。',
        '圖書室裡全是舊紙味。坐穩了嗎？今晚我想聊點從前的事。',
        '別躲開我的視線。今晚的燭火燒得很躁——準備好接住我的話了嗎？',
        '門栓還沒徹底鬆開……如果你願意隔著欄杆陪我聊，我就聽聽看。',
        '城堡在微微發抖……你還在這裡對吧？別走神，聽我說。',
        '滿月照得整座廳堂好亮。最後一夜了……把我們的故事講完吧。'
      ];
      this.currentLine = nightPrompts[this.nightIndex] || '坐吧，準備好就繼續聊。';
    }

    // =========================================================================
    // 第七夜後特別高潮：BOSS 戰鬥「心魔・德古拉」
    // =========================================================================
    startBossBattle({ skipIntro = false } = {}) {
      const boss = this.storyEvents.BOSS_DRACULA;
      this.isBoss = true;
      this.isPrologue = false;
      this.prologueRevealed = true;
      this.clueNum = null;
      this.dreamNum = null;

      this.mood = boss.mood;
      this.expr = 'neutral';
      this.streak = 0;
      this.deck = this.buildFullDeck();
      this.hand = this.deck.splice(0, boss.hand);
      this.sortHand();
      this.bossDeck = this.buildBossDeck();
      this.discard = [];
      this.scorePile = [];
      this.statement = null;
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.lastBonusDraw = false;
      this.log = [];
      this.allyUsed = false;
      this.discardNeed = 0;
      this.activeBadEnd = null;
      this.activeEndingId = null;
      this.currentIntuition = null;
      this.lastResonance = null;
      this.lastMaskedWin = false;
      this.bossRebuttalDone = false;
      this.bossRebuttalTriedIds = [];
      // BOSS 戰四張技能牌全數刷新可用
      this.skills = this.storyData.SKILLS.map(s => ({ ...s, used: false }));

      if (!skipIntro && boss.intro && boss.intro.length > 0) {
        this.phase = 'boss_intro';
        this.bossIntroIndex = 0;
        this.currentSpeaker = boss.intro[0].speaker;
        this.currentLine = boss.intro[0].text;
      } else {
        this.enterBossPrePhase();
      }
      return this.getSnapshot();
    }

    advanceBossIntro() {
      if (this.phase !== 'boss_intro') return this.getSnapshot();
      const boss = this.storyEvents.BOSS_DRACULA;
      this.bossIntroIndex++;
      if (this.bossIntroIndex < boss.intro.length) {
        const beat = boss.intro[this.bossIntroIndex];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
      } else {
        this.enterBossPrePhase();
      }
      return this.getSnapshot();
    }

    enterBossPrePhase() {
      this.phase = 'boss_pre';
      this.expr = 'neutral';
      this.lastPlayedCard = null;
      this.pendingCheck = null;
      this.activeCgFile = null;
      this.currentSpeaker = '莉莉絲';
      this.currentLine = '別被他的聲音嚇住了！抓緊我的手——我們把這段故事講下去。';
    }

    endBossBattle() {
      const boss = this.storyEvents.BOSS_DRACULA;
      const got = this.scorePile.length;
      if (got >= boss.req) {
        this.lastNightResult = { passed: true, got, req: boss.req, nightIndex: this.nightIndex, isBoss: true };
        if (!this.bossRebuttalDone && boss.finalRebuttal && Array.isArray(boss.finalRebuttal.choices)) {
          this.phase = 'boss_rebuttal';
          this.expr = 'bored';
          this.bossRebuttalTriedIds = [];
          this.currentSpeaker = '心魔・德古拉';
          this.currentLine = boss.finalRebuttal.prompt;
          return this.getSnapshot();
        }
        this.phase = 'boss_clear';
        this.expr = 'happy';
        this.currentSpeaker = '莉莉絲';
        this.currentLine = '……黑霧散開了！說書人，我們真的把德古拉趕出去了！';
        return this.getSnapshot();
      }

      this.phase = 'boss_failed';
      this.expr = 'moved';
      this.retryCount++;
      this.retryCountByNight.boss = (this.retryCountByNight.boss || 0) + 1;
      this.activeBadEnd = boss.defeatEnd;
      this.lastNightResult = { passed: false, got, req: boss.req, nightIndex: this.nightIndex, isBoss: true };
      this.currentSpeaker = '莉莉絲';
      this.currentLine = '……沒關係。至少這一次，不是我一個人了。';
      return this.getSnapshot();
    }

    answerBossRebuttal(choiceId) {
      if (this.phase !== 'boss_rebuttal') return { ok: false, snapshot: this.getSnapshot() };
      const boss = this.storyEvents && this.storyEvents.BOSS_DRACULA;
      const reb = boss && boss.finalRebuttal;
      const choice = reb && Array.isArray(reb.choices) ? reb.choices.find(c => c.id === choiceId) : null;
      if (!choice) return { ok: false, snapshot: this.getSnapshot() };

      if (choice.correct) {
        this.bossRebuttalDone = true;
        this.phase = 'boss_clear';
        this.expr = 'happy';
        this.currentSpeaker = '莉莉絲';
        this.currentLine = choice.breakLine;
        return { ok: true, correct: true, choice, snapshot: this.getSnapshot() };
      }

      if (!this.bossRebuttalTriedIds.includes(choice.id)) {
        this.bossRebuttalTriedIds.push(choice.id);
      }
      this.expr = 'bored';
      this.currentSpeaker = '心魔・德古拉';
      this.currentLine = choice.tauntLine;
      return { ok: true, correct: false, choice, snapshot: this.getSnapshot() };
    }

    advanceAfterBossClear() {
      if (this.phase !== 'boss_clear') return this.getSnapshot();
      this.isBoss = false;
      return this.enterClue(8);
    }

    // =========================================================================
    // 4 階故事對決判定規則：高階勝 / 低階敗 / 同階觸發圓形指針判定 / 缺門出今晚主題勝
    // =========================================================================
    isCardLegal(card) {
      const responding =
        this.phase === 'respond' ||
        this.phase === 'prologue_respond' ||
        this.phase === 'boss_respond';
      if (!responding || !this.statement || !card) return false;
      const hasFollow = this.hand.some(x => x.suit === this.statement.suit);
      return hasFollow ? card.suit === this.statement.suit : true;
    }

    evaluateCardPlay(stmt, resp) {
      const sTier = stmt.tier || this.storyData.getTierFromValue(stmt.v);
      const rTier = resp.tier || this.storyData.getTierFromValue(resp.v);
      if (resp.suit === stmt.suit) {
        if (rTier > sTier) return { outcome: 'win', viaTrump: false };
        if (rTier < sTier) return { outcome: 'lose', viaTrump: false };
        return { outcome: 'skill_check', viaTrump: false };
      }
      if (stmt.suit !== this.mood && resp.suit === this.mood) {
        return { outcome: 'win', viaTrump: true };
      }
      return { outcome: 'lose', viaTrump: false };
    }

    doesCardWin(stmt, resp) {
      return this.evaluateCardPlay(stmt, resp).outcome === 'win';
    }

    revealMood() {
      this.lastPlayedCard = null;
      this.lastBonusDraw = false;
      if (this.phase === 'prologue_pre') {
        if (!this.deck.length) {
          this.endPrologue();
          return { ok: true, ended: true, snapshot: this.getSnapshot() };
        }
        this.statement = this.hydrateCard(this.deck.pop());
        this.phase = 'prologue_respond';
        this.expr = 'neutral';
        this.currentSpeaker = '？？？';
        this.currentLine = this.statement.line;
        return { ok: true, statement: this.statement, snapshot: this.getSnapshot() };
      }

      if (this.phase === 'boss_pre') {
        if (!this.bossDeck.length) {
          this.endBossBattle();
          return { ok: true, ended: true, snapshot: this.getSnapshot() };
        }
        const boss = this.storyEvents.BOSS_DRACULA;
        this.statement = this.hydrateCard(this.bossDeck.pop());
        this.phase = 'boss_respond';
        this.expr = 'neutral';
        this.currentSpeaker = '心魔・德古拉';
        this.currentLine = boss.whispers[this.statement.suit][this.statement.v];
        return { ok: true, statement: this.statement, snapshot: this.getSnapshot() };
      }

      if (this.phase !== 'pre') return { ok: false, snapshot: this.getSnapshot() };
      this.currentIntuition = null;
      this.lastResonance = null;
      this.lastMaskedWin = false;

      const curNight = this.getCurrentNight();
      const nextStmt = this.drawWeightedStatement();
      if (!nextStmt) {
        this.endNight();
        return { ok: true, ended: true, snapshot: this.getSnapshot() };
      }
      this.statement = this.hydrateCard(nextStmt);

      // 第八夜敘事機制：距離達標只剩最後一段滿足度（>= 80%）時，她主動放水遞出溫柔的一星話題
      if (this.nightIndex === 7 && this.satisfaction >= 80 && this.satisfaction < 100 && this.hand.length > 0) {
        const handSuits = Array.from(new Set(this.hand.map(c => c.suit)));
        const gentleSuit = handSuits.includes(this.mood) ? this.mood : handSuits[0];
        this.statement = this.hydrateCard({
          ...this.statement,
          suit: gentleSuit,
          v: 1,
          tier: 1,
          gentleYield: true
        });
        this.phase = 'respond';
        this.expr = this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(this.satisfaction) : 'sat75';
        this.currentSpeaker = '莉莉絲';
        this.currentLine = `……最後一段了。我不打算再考驗你了，說書人——隨便講一段${gentleSuit}的故事給我聽吧，只要是你說的我都願意聽。`;
        return { ok: true, statement: this.statement, snapshot: this.getSnapshot() };
      }

      // 第四夜敘事機制（猜心）：防備試探期奇數輪以紅霧遮住星數提示，玩家可從語氣口吻猜出深淺，猜中額外 +2 好感
      if (this.nightIndex === 3 && this.log.length % 2 === 1) {
        this.statement.maskedTier = true;
      }

      // 第六夜攜帶請帖重返微彩蛋
      if (this.nightIndex === 5 && this.metaInvitationUnlocked && this.log.length === 1) {
        this.currentIntuition = '她的視線隔著鐵欄停了一瞬，似乎無意間瞥見你袖口露出的殘破燙金紙角。';
      }

      this.phase = 'respond';
      this.expr = this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(this.satisfaction) : 'sat0';
      this.currentSpeaker = '莉莉絲';
      const stage = this.getCurrentStage();
      this.currentLine =
        typeof this.storyData.getHerMoodLine === 'function'
          ? this.storyData.getHerMoodLine(this.statement.suit, this.statement.v, stage)
          : this.storyData.HER_MOODS[this.statement.suit][this.statement.v - 1];
      return { ok: true, statement: this.statement, snapshot: this.getSnapshot() };
    }

    // 允許玩家隨時主動結束今夜講述並直接結算
    finishNightEarly() {
      if (this.phase === 'pre' || this.phase === 'respond') {
        this.statement = null;
        this.pendingCheck = null;
        return this.endNight();
      }
      if (this.phase === 'boss_pre' || this.phase === 'boss_respond') {
        this.statement = null;
        this.pendingCheck = null;
        return this.endBossBattle();
      }
      return this.getSnapshot();
    }

    playCard(handIndex) {
      const isPrologueTurn = this.phase === 'prologue_respond';
      const isBossTurn = this.phase === 'boss_respond';
      const isNightTurn = this.phase === 'respond';
      if (!isPrologueTurn && !isBossTurn && !isNightTurn) {
        return { ok: false, reason: 'not_respond' };
      }

      const card = this.hydrateCard(this.hand[handIndex]);
      if (!card || !this.isCardLegal(card)) {
        return { ok: false, reason: 'illegal_card' };
      }

      const stmt = this.hydrateCard(this.statement);
      const fromPhase = this.phase;
      this.hand.splice(handIndex, 1);
      if (!this.playedStoryIds.includes(card.id)) {
        this.playedStoryIds.push(card.id);
      }

      this.lastPlayedCard = {
        title: card.displayTitle || card.title,
        line: card.line,
        suit: card.suit,
        tier: card.tier,
        tierLabel: card.tierLabel
      };

      const evalRes = this.evaluateCardPlay(stmt, card);

      // 同主題且同階：不靠機率，進入 Dead by Daylight 風格圓形指針判定！
      if (evalRes.outcome === 'skill_check') {
        const diffLevel = this.isBoss || this.nightIndex >= 6 ? 2 : this.nightIndex >= 3 ? 1 : 0;
        const zoneWidthDeg = diffLevel === 2 ? 40 : diffLevel === 1 ? 48 : 58;
        const speedDegPerSec = diffLevel === 2 ? 285 : diffLevel === 1 ? 245 : 210;
        const zoneStartDeg = Math.round(135 + this.rng() * 145);
        this.pendingCheck = {
          fromPhase,
          card,
          stmt,
          zoneStartDeg,
          zoneWidthDeg,
          speedDegPerSec
        };
        this.phase = 'skill_check';
        this.currentSpeaker = '你';
        this.currentLine = card.line;
        return {
          ok: true,
          needsSkillCheck: true,
          check: { ...this.pendingCheck },
          snapshot: this.getSnapshot()
        };
      }

      return this.finalizeCardPlay({
        card,
        stmt,
        fromPhase,
        win: evalRes.outcome === 'win',
        viaTrump: evalRes.viaTrump,
        fromSkillCheck: false
      });
    }

    resolveSkillCheck(passed) {
      if (this.phase !== 'skill_check' || !this.pendingCheck) {
        return { ok: false, reason: 'no_pending_check', snapshot: this.getSnapshot() };
      }
      const { card, stmt, fromPhase } = this.pendingCheck;
      this.pendingCheck = null;
      return this.finalizeCardPlay({
        card,
        stmt,
        fromPhase,
        win: Boolean(passed),
        viaTrump: false,
        fromSkillCheck: true
      });
    }

    finalizeCardPlay({ card, stmt, fromPhase, win, viaTrump, fromSkillCheck }) {
      const isPrologueTurn = fromPhase === 'prologue_respond';
      const isBossTurn = fromPhase === 'boss_respond';

      this.discard.push(stmt);
      if (win) {
        this.scorePile.push(card);
        this.streak++;
      } else {
        this.discard.push(card);
        this.streak = 0;
      }

      const stage = this.getCurrentStage();
      const herLine = isPrologueTurn
        ? stmt.line
        : isBossTurn
          ? this.storyEvents.BOSS_DRACULA.whispers[stmt.suit][stmt.v]
          : typeof this.storyData.getHerMoodLine === 'function'
            ? this.storyData.getHerMoodLine(stmt.suit, stmt.v, stage)
            : this.storyData.HER_MOODS[stmt.suit][stmt.v - 1];

      const shownTitle = card.displayTitle || card.title;
      const entry = {
        her: herLine,
        stmtSuit: stmt.suit,
        stmtVal: stmt.v,
        stmtTier: stmt.tier,
        stmtTierLabel: stmt.tierLabel,
        title: shownTitle,
        line: card.line,
        cardSuit: card.suit,
        cardVal: card.v,
        cardTier: card.tier,
        cardTierLabel: card.tierLabel,
        win,
        viaTrump,
        fromSkillCheck
      };
      this.log.push(entry);

      this.statement = null;
      this.allyUsed = false;
      this.lastBonusDraw = false;

      // 1) 序章審判
      if (isPrologueTurn) {
        this.phase = 'prologue_pre';
        this.expr = win ? 'moved' : 'bored';
        if (this.deck.length === 0 || this.hand.length === 0) {
          this.endPrologue();
          return { ok: true, win, viaTrump, fromSkillCheck, streak: this.streak, ended: true, entry, snapshot: this.getSnapshot() };
        }
        this.currentSpeaker = '？？？';
        this.currentLine = win
          ? '……嗯？這段倒還算有點意思。再講最後一段看看。'
          : '無聊透頂。這種話打動不了我。只剩最後一次機會，想清楚再開口。';
        return { ok: true, win, viaTrump, fromSkillCheck, streak: this.streak, ended: false, entry, snapshot: this.getSnapshot() };
      }

      // 2) BOSS 戰「心魔・德古拉」
      if (isBossTurn) {
        const boss = this.storyEvents.BOSS_DRACULA;
        let bonusDraw = false;
        if (win && this.streak > 0 && this.streak % 2 === 0) {
          const bonusCard = this.drawOneCardWithReshuffle();
          if (bonusCard) {
            this.hand.push(bonusCard);
            this.sortHand();
            bonusDraw = true;
            this.lastBonusDraw = true;
          }
        }
        this.phase = 'boss_pre';
        this.expr = win ? (this.streak >= 2 ? 'happy' : 'moved') : 'bored';

        if (this.scorePile.length >= boss.req || this.hand.length === 0 || this.bossDeck.length === 0) {
          this.endBossBattle();
          return { ok: true, win, viaTrump, fromSkillCheck, bonusDraw, streak: this.streak, ended: true, entry, snapshot: this.getSnapshot() };
        }

        const pool = bonusDraw
          ? boss.streakSupportReactions
          : win
            ? boss.winReactions
            : boss.loseReactions;
        const raw = pickRandom(pool, this.rng).replace('{t}', shownTitle);
        const parsed = parseTaggedSpeakerLine(raw, win ? '莉莉絲' : '心魔・德古拉');
        this.currentSpeaker = parsed.speaker;
        this.currentLine = parsed.text;
        return { ok: true, win, viaTrump, fromSkillCheck, bonusDraw, streak: this.streak, ended: false, entry, snapshot: this.getSnapshot() };
      }

      // 3) 常規八夜（滿足度 0–100% 計量條＋四檔位表情 sat0/sat50/sat75/sat100＋六階段好感＋四王 8 章連載）
      const n = this.getCurrentNight();
      const prevSat = this.satisfaction;
      const prevSatTier = this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(prevSat) : 'sat0';
      const tier = card.tier || this.storyData.getTierFromValue(card.v);
      const satTable = (this.fourStarConfig && this.fourStarConfig.satGain) || { 1: 10, 2: 15, 3: 22, 4: 40 };
      const baseSat = satTable[tier] || 10;
      const isFavMood = card.suit === this.mood;
      const isNight6FirstMeta = this.nightIndex === 5 && !this.metaInvitationUnlocked && !this.allSkillsMode;

      let satDelta = 0;
      if (win) {
        // 命中偏愛情緒給滿額滿足度（1★+10% / 2★+15% / 3★+22% / 4★+40%）；依話題打動也給滿額、若同時契合今晚偏愛額外 +5%
        satDelta = isFavMood ? baseSat + (card.suit === stmt.suit ? 5 : 0) : baseSat;
        if (stmt && stmt.gentleYield) satDelta = Math.max(satDelta, 25);
      } else if (tier === 4) {
        // 四星未命中仍給 +20%（故事本身打中她，絕不浪費稀有連載卡）
        satDelta = 20;
      } else if (isFavMood) {
        // 未贏但切合今晚偏愛情緒：滿足度減半保底
        satDelta = Math.ceil(baseSat / 2);
      }

      const maxCap = isNight6FirstMeta ? 92 : 100;
      this.satisfaction = Math.min(maxCap, this.satisfaction + satDelta);
      this.lastSatDelta = this.satisfaction - prevSat;
      const nextSatTier = this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(this.satisfaction) : 'sat0';
      const crossedTier = nextSatTier !== prevSatTier;
      this.lastSatTier = nextSatTier;

      // 六階段好感度累積（跨夜只升不降：命中 +2 / 3★ +3 / 4★ +5 / 連載關鍵章額外 +5）
      let heartGain = 0;
      if (win) {
        heartGain = tier === 4 ? 5 : tier === 3 ? 3 : 2;
      } else if (tier === 4) {
        heartGain = 2;
      }

      // 四星主角原創連載推進（每打出一次推進一章 1..8，並更新你剛說出的話為該章內容！）
      this.lastSerialEvent = null;
      if (tier === 4 && card.kingId && this.storyData.DREAM_KINGS && this.storyData.DREAM_KINGS[card.kingId]) {
        const king = this.storyData.DREAM_KINGS[card.kingId];
        const prevCh = Number((this.serialProgress && this.serialProgress[card.kingId]) || 0);
        const nextChNum = Math.min(king.chapters.length, prevCh + 1);
        this.serialProgress[card.kingId] = nextChNum;
        const chObj = king.chapters[nextChNum - 1];
        if (chObj) {
          this.lastSerialEvent = {
            kingId: card.kingId,
            kingName: king.name,
            chapterNum: chObj.num,
            chapterTotal: king.chapters.length,
            chapterTitle: chObj.title,
            chapterLine: chObj.line,
            isKeyChapter: Boolean(chObj.keyChapter)
          };
          this.lastPlayedCard.title = `${shownTitle}・第${chObj.num}章《${chObj.title}》`;
          this.lastPlayedCard.line = chObj.line;
          if (chObj.keyChapter && nextChNum > prevCh) {
            heartGain += 5;
          }
        }
      }

      this.lastResonance = null;
      this.lastMaskedWin = false;
      this.currentIntuition = null;
      if (win && stmt && stmt.maskedTier) {
        heartGain += 2;
        this.lastMaskedWin = true;
      }
      if (heartGain > 0) this.heart += heartGain;

      // 常規夜勝出後自動從餘書補 1 張牌（保留第六夜初見 5 張必敗元敘事！）
      if (win && !isNight6FirstMeta && this.hand.length < 8 && this.deck.length > 0) {
        const drawCard = this.deck.pop();
        if (drawCard) {
          this.hand.push(drawCard);
          this.sortHand();
        }
      }

      const reachedFull = this.satisfaction >= 100;
      this.phase = 'pre';
      this.expr = nextSatTier;

      if (this.hand.length === 0 || (this.deck.length === 0 && this.discard.length === 0)) {
        this.endNight();
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: false,
          maskedWin: this.lastMaskedWin,
          ended: true,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      const special =
        (win || tier === 4) && typeof this.storyData.getSpecialCardReaction === 'function'
          ? this.storyData.getSpecialCardReaction(card.id)
          : null;

      if (reachedFull && prevSat < 100) {
        // 首次達 100% 檔（防線被擊破）：專屬哽咽道謝台詞，並提醒玩家可點計量條／對話區直接迎向深夜
        const sat100Pool =
          typeof this.storyData.getReactionPool === 'function'
            ? this.storyData.getReactionPool('sat100', stage)
            : this.storyData.REACTIONS.sat100;
        this.currentSpeaker = '莉莉絲';
        this.currentLine = pickRandom(sat100Pool && sat100Pool.length ? sat100Pool : this.storyData.REACTIONS.sat100, this.rng);
        this.lastResonance = { cardId: card.id, title: shownTitle, satBreakthrough: true, kingFx: special && special.kingFx };
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier: true,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: true,
          maskedWin: this.lastMaskedWin,
          ended: false,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      if (special) {
        this.lastResonance = { cardId: card.id, title: shownTitle, kingFx: special.kingFx || null };
        this.currentSpeaker = '莉莉絲';
        this.currentLine = special.win;
        if (special.intuition) {
          this.currentIntuition = special.intuition;
        }
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: true,
          maskedWin: this.lastMaskedWin,
          ended: false,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      if (crossedTier && nextSatTier === 'sat75') {
        const sat75Pool =
          typeof this.storyData.getReactionPool === 'function'
            ? this.storyData.getReactionPool('sat75', stage)
            : this.storyData.REACTIONS.sat75;
        this.currentSpeaker = '莉莉絲';
        this.currentLine = pickRandom(sat75Pool && sat75Pool.length ? sat75Pool : this.storyData.REACTIONS.sat75, this.rng);
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier: true,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: false,
          maskedWin: this.lastMaskedWin,
          ended: false,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      if (win && this.nightIndex === 5 && card.suit === '浪漫') {
        this.currentSpeaker = '莉莉絲';
        this.currentLine = '……別在這種時候對我說這種話。我已經不敢再信了……可謝謝你沒有轉身走開。';
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: true,
          maskedWin: this.lastMaskedWin,
          ended: false,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      if (this.lastMaskedWin) {
        this.currentSpeaker = '莉莉絲';
        this.currentLine = '……明明我都刻意把心事藏起來了，你居然還是從我的語氣聽出來了。真拿你沒辦法。';
        return {
          ok: true,
          win,
          viaTrump,
          fromSkillCheck,
          streak: this.streak,
          satDelta: this.lastSatDelta,
          satisfaction: this.satisfaction,
          satTier: nextSatTier,
          crossedTier,
          heartGain,
          serialEvent: this.lastSerialEvent,
          resonance: false,
          maskedWin: true,
          ended: false,
          entry,
          snapshot: this.getSnapshot()
        };
      }

      const pickPool = kind =>
        typeof this.storyData.getReactionPool === 'function'
          ? this.storyData.getReactionPool(kind, stage)
          : this.storyData.REACTIONS[kind];

      let pool;
      if (fromSkillCheck) {
        pool = pickPool(win ? 'checkWin' : 'checkLose');
      } else if (!win) {
        pool = pickPool('lose');
      } else if (viaTrump) {
        pool = pickPool('trump');
      } else if (this.streak >= 2) {
        pool = pickPool('streak');
      } else {
        pool = pickPool('win');
      }

      this.currentSpeaker = '莉莉絲';
      this.currentLine = pickRandom(pool, this.rng).replace('{t}', shownTitle);

      return {
        ok: true,
        win,
        viaTrump,
        fromSkillCheck,
        streak: this.streak,
        satDelta: this.lastSatDelta,
        satisfaction: this.satisfaction,
        satTier: nextSatTier,
        crossedTier,
        heartGain,
        serialEvent: this.lastSerialEvent,
        resonance: false,
        maskedWin: false,
        ended: false,
        entry,
        snapshot: this.getSnapshot()
      };
    }

    canUseSkill(skillId) {
      const prePhase = this.phase === 'pre' || this.phase === 'boss_pre';
      if (!prePhase || this.allyUsed) return { ok: false, reason: 'unavailable_now' };
      const sk = this.skills.find(s => s.id === skillId);
      if (!sk) return { ok: false, reason: 'locked' };
      if (sk.used) return { ok: false, reason: 'already_used' };
      if (sk.id === 'draw8' && this.hand.length >= 8) {
        return { ok: false, reason: 'hand_already_8' };
      }
      if (sk.id === 'discardMood' && !this.hand.some(c => c.suit !== this.mood)) {
        return { ok: false, reason: 'only_mood_in_hand' };
      }
      return { ok: true, skill: sk };
    }

    useSkill(skillId) {
      const check = this.canUseSkill(skillId);
      if (!check.ok) return { ok: false, reason: check.reason, snapshot: this.getSnapshot() };

      const a = check.skill;
      a.used = true;
      this.allyUsed = true;
      this.lastPlayedCard = null;
      this.currentSpeaker = '旁白';

      if (a.id === 'draw8') {
        let drawn = 0;
        while (this.hand.length < 8) {
          const card = this.drawOneCardWithReshuffle();
          if (!card) break;
          this.hand.push(card);
          drawn++;
        }
        this.sortHand();
        if (!this.deck.length && this.discard.length) {
          this.deck = shuffleArray(this.discard.splice(0), this.rng);
        }
        this.currentLine = `你展開《${a.name}》夾著的字跡，思緒頓時開闊起來，將手邊故事補齊到了 ${this.hand.length} 本（多拾起 ${drawn} 本）。`;
      } else if (a.id === 'draw2discard2') {
        for (let i = 0; i < 2; i++) {
          const card = this.drawOneCardWithReshuffle();
          if (!card) break;
          this.hand.push(card);
        }
        this.sortHand();
        this.discardNeed = Math.min(2, this.hand.length);
        this.phase = 'discard';
        this.currentLine = `你多翻出了兩頁筆記。先挑出 ${this.discardNeed} 本暫時不說的故事收起來吧。`;
        return { ok: true, skill: a, snapshot: this.getSnapshot() };
      } else if (a.id === 'discardMood') {
        const before = this.hand.length;
        this.hand = this.hand.filter(c => {
          if (c.suit !== this.mood) {
            this.discard.push(c);
            return false;
          }
          return true;
        });
        const count = before - this.hand.length;
        for (let i = 0; i < count; i++) {
          const card = this.drawOneCardWithReshuffle();
          if (!card) break;
          this.hand.push(card);
        }
        this.sortHand();
        this.currentLine = `你將玫瑰書籤夾進書頁，留住所有「${this.mood}」的故事，其餘換成了一批新書。`;
      } else if (a.id === 'swapMood') {
        const others = this.storyData.SUITS.filter(s => s !== this.mood);
        this.mood = pickRandom(others, this.rng);
        this.currentSpeaker = '莉莉絲';
        const stg = this.getCurrentStage();
        this.currentLine = this.isBoss
          ? `……換個語氣吧。這一次，用${this.mood}蓋過他的聲音！`
          : stg === 'calm'
            ? `……換個方向吧。今晚改聽些${this.mood}的故事。`
            : stg === 'devoted'
              ? `……突然想換個氣氛聽你說。今晚改講點${this.mood}的故事陪我，好不好？`
              : `……算了，突然換了心情。今晚改聽點${this.mood}的故事吧。`;
      }

      if (this.isBoss) {
        if (this.hand.length === 0 || this.bossDeck.length === 0) {
          this.endBossBattle();
        }
      } else if (this.hand.length === 0) {
        this.endNight();
      }

      return { ok: true, skill: a, snapshot: this.getSnapshot() };
    }

    pickDiscard(handIndex) {
      if (this.phase !== 'discard') return { ok: false, reason: 'not_discard' };
      if (handIndex < 0 || handIndex >= this.hand.length) return { ok: false, reason: 'invalid_index' };

      const [removed] = this.hand.splice(handIndex, 1);
      this.discard.push(removed);
      this.discardNeed--;

      if (this.discardNeed <= 0) {
        this.phase = this.isBoss ? 'boss_pre' : 'pre';
        this.currentSpeaker = '莉莉絲';
        this.currentLine = this.isBoss
          ? '挑好了嗎？抓緊我的手，下一道陰影來了！'
          : '嗯，挑好了嗎？那就繼續講吧。';
        if (this.isBoss) {
          if (this.hand.length === 0 || this.bossDeck.length === 0) {
            this.endBossBattle();
          }
        } else if (this.hand.length === 0) {
          this.endNight();
        }
      } else {
        this.currentSpeaker = '旁白';
        this.currentLine = `再挑 ${this.discardNeed} 本暫時不說的故事收起來。`;
      }

      return { ok: true, removed, snapshot: this.getSnapshot() };
    }

    endNight() {
      const n = this.getCurrentNight();
      const got = this.scorePile.length;
      const satPct = Math.round(this.satisfaction || 0);
      const passed = satPct >= 100;

      if (passed) {
        this.satisfaction = 100;
        this.heart += 3;
        this.nightsWithout4StarWish = this.saw4StarWishTonight ? 0 : this.nightsWithout4StarWish + 1;
        this.expr = 'sat100';
        this.lastNightResult = { passed: true, got, req: n.req, satisfaction: 100, nightIndex: this.nightIndex };

        if (this.nightIndex >= this.worldData.NIGHTS.length - 1) {
          if (this.heart >= 44) {
            return this.enterDream(8);
          } else {
            this.phase = 'ending';
            this.activeEndingId = 'normal';
            this.currentSpeaker = '莉莉絲';
            this.currentLine = '明天晚上，再來講給我聽。';
          }
          return this.getSnapshot();
        }

        this.phase = 'night_clear';
        this.currentSpeaker = '莉莉絲';
        this.currentLine = n.clearLine;
        return this.getSnapshot();
      }

      // 沒達標：總好感度絕對不扣
      this.retryCount++;
      this.retryCountByNight[this.nightIndex] = (this.retryCountByNight[this.nightIndex] || 0) + 1;
      this.lastNightResult = { passed: false, got, req: n.req, satisfaction: satPct, nightIndex: this.nightIndex };

      if (n.specialFail === 'escape') {
        const esc = this.storyEvents.ESCAPE_SEQUENCE;
        this.phase = 'escape_intro';
        this.escapeIntroIndex = 0;
        this.escapeStep = -1;
        this.expr = 'bored';
        this.activeBadEnd = esc.darknessEnd;
        const firstEsc = parseTaggedSpeakerLine(esc.introLines[0], '旁白');
        this.currentSpeaker = firstEsc.speaker;
        this.currentLine = firstEsc.text;
        return this.getSnapshot();
      }

      if (n.specialFail === 'consort') {
        this.phase = 'failed';
        this.expr = 'moved';
        this.activeBadEnd = n.badEnd;
        this.currentSpeaker = '莉莉絲';
        this.currentLine = '……故事沒講完也沒關係。別走了，留下來陪我，好不好？';
        return this.getSnapshot();
      }

      this.phase = 'failed';
      this.expr = 'bored';
      this.activeBadEnd = n.badEnd;
      this.currentSpeaker = '莉莉絲';
      this.currentLine = '今晚的故事，不夠好。';
      return this.getSnapshot();
    }

    retryNight() {
      if (this.isPrologue || (this.activeBadEnd && this.activeBadEnd.id === 'bad_1')) {
        return this.startPrologue({ skipIntro: true });
      }
      if (this.isBoss || this.phase === 'boss_failed' || (this.activeBadEnd && this.activeBadEnd.id === 'end_wings')) {
        return this.startBossBattle({ skipIntro: true });
      }
      if (this.phase === 'ending' && this.activeEndingId === 'end_darkness') {
        return this.startNight(5, { skipIntro: true });
      }
      if (this.phase === 'ending' && this.activeEndingId === 'normal') {
        if (this.lastNightResult && this.lastNightResult.passed) {
          this.heart = Math.max(0, this.heart - this.lastNightResult.got);
        }
        return this.startNight(7, { skipIntro: true });
      }
      return this.startNight(this.nightIndex, { skipIntro: true });
    }

    // =========================================================================
    // 深夜線索獨白（線索一～線索八）
    // =========================================================================
    advanceAfterNightClear() {
      if (this.phase !== 'night_clear') return this.getSnapshot();
      const n = this.getCurrentNight();
      if (n.clueNum) {
        return this.enterClue(n.clueNum);
      }
      return this.enterDaytime();
    }

    enterClue(clueNum) {
      const clue = this.storyEvents.CLUES[clueNum];
      if (!clue) return this.enterDaytime();
      this.phase = 'clue';
      this.clueNum = clueNum;
      this.clueBeatIndex = 0;
      const first = normalizeBeat(clue.beats[0], '莉莉絲');
      this.expr = first.expr || (clueNum === 7 ? 'bored' : clueNum === 8 ? 'happy' : 'neutral');
      this.activeCgFile = first.cgFile;
      this.activeCgFallback = first.cgFallback;
      this.currentSpeaker = first.speaker;
      this.currentLine = first.text;
      return this.getSnapshot();
    }

    advanceClue() {
      if (this.phase !== 'clue') return this.getSnapshot();
      const clue = this.getActiveClue();
      if (!clue) return this.enterDaytime();
      this.clueBeatIndex++;
      if (this.clueBeatIndex < clue.beats.length) {
        const beat = normalizeBeat(clue.beats[this.clueBeatIndex], '莉莉絲');
        if (beat.expr) this.expr = beat.expr;
        this.activeCgFile = beat.cgFile;
        this.activeCgFallback = beat.cgFallback;
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      return this.finishClue();
    }

    skipClue() {
      if (this.phase !== 'clue') return this.getSnapshot();
      return this.finishClue();
    }

    finishClue() {
      const finishedNum = this.clueNum;
      this.clueNum = null;
      this.clueBeatIndex = 0;
      this.activeCgFile = null;
      this.activeCgFallback = null;
      if (finishedNum === 8) {
        return this.enterDream(7);
      }
      const n = this.getCurrentNight();
      if (n.triggersBossAfterClue && finishedNum === 7) {
        return this.startBossBattle({ skipIntro: false });
      }
      if (n.dreamNum) {
        return this.enterDream(n.dreamNum);
      }
      return this.enterDaytime();
    }

    // =========================================================================
    // 入夢系統（夢境一～六：純觀察與主角心境描繪，不干涉莉莉絲）
    // =========================================================================
    enterDream(dreamNum) {
      const dream = this.storyEvents.DREAMS[dreamNum];
      if (!dream) return this.enterDaytime();
      this.phase = 'dream';
      this.dreamNum = dreamNum;
      this.dreamBeatIndex = 0;
      this.dreamAfterBeatIndex = 0;
      this.dreamSelectedChoice = null;
      this.lastDiscoveredDreamMemory = null;
      const firstRaw = Array.isArray(dream.beats) && dream.beats.length ? dream.beats[0] : (dream.enterBeats && dream.enterBeats[0]) || { speaker: '旁白', text: '' };
      const first = normalizeBeat(firstRaw, '旁白');
      this.activeCgFile = first.cgFile;
      this.activeCgFallback = first.cgFallback;
      this.currentSpeaker = first.speaker;
      this.currentLine = first.text;
      return this.getSnapshot();
    }

    finishPassiveDream() {
      const dream = this.getActiveDream();
      if (!dream) return { ok: false, newlyDiscoveredMemory: null, snapshot: this.enterDaytime() };
      const heartDelta = typeof dream.heartDelta === 'number' ? dream.heartDelta : 1;
      if (heartDelta) {
        this.heart += heartDelta;
      }
      this.pendingNightEcho = dream.nextNightEcho || null;

      this.dreamHistory.push({
        dreamNum: dream.day,
        choiceId: 'passive',
        stance: 'observe',
        heartDelta,
        memoryTitle: dream.memoryTitle || dream.title,
        memoryText: dream.memoryText || ''
      });

      const memId = `dream_${dream.day}`;
      const memObj = {
        id: memId,
        day: dream.day,
        isDream: true,
        title: dream.memoryTitle || dream.title,
        text: dream.memoryText || ''
      };
      if (!this.discoveredMemories.includes(memId)) {
        this.discoveredMemories.push(memId);
      }
      this.lastDiscoveredDreamMemory = memObj;

      this.dreamNum = null;
      this.dreamAfterBeatIndex = 0;
      this.dreamSelectedChoice = null;
      this.activeCgFile = null;
      this.activeCgFallback = null;
      const snap = this.enterDaytime();
      return { ok: true, newlyDiscoveredMemory: memObj, snapshot: snap };
    }

    // 像素夢境探索通關結算（依規格：+3 好感、寫入記憶碎片、進入隔日清晨）
    finishPixelDream(dreamNum, memoryObj = null) {
      const num = Number(dreamNum) || this.dreamNum || 1;
      this.heart += 3;
      const memId = (memoryObj && memoryObj.id) || `dream_${num}`;
      const memObj = memoryObj || {
        id: memId,
        day: num,
        isDream: true,
        title: `夢境碎片 ${num}`,
        text: ''
      };
      if (!this.discoveredMemories.includes(memId)) {
        this.discoveredMemories.push(memId);
      }
      this.dreamHistory.push({
        dreamNum: num,
        choiceId: 'pixel_clear',
        stance: 'protect',
        heartDelta: 3,
        memoryTitle: memObj.title,
        memoryText: memObj.text
      });
      this.dreamNum = null;
      this.dreamAfterBeatIndex = 0;
      this.dreamSelectedChoice = null;
      this.activeCgFile = null;
      this.activeCgFallback = null;
      if (num === 8) {
        return { ok: true, heartDelta: 3, newlyDiscoveredMemory: memObj, snapshot: this.getSnapshot() };
      }
      const snap = this.enterDaytime();
      return { ok: true, heartDelta: 3, newlyDiscoveredMemory: memObj, snapshot: snap };
    }

    enterPixelTrueEnding(endingId) {
      const id = endingId === 'true_stay' ? 'true_stay' : 'true_wake';
      this.activeEndingId = id;
      this.dreamNum = null;
      this.phase = 'pixel_ending';
      this.currentSpeaker = '旁白';
      this.currentLine = id === 'true_stay' ? '壁爐的火靜靜燃燒，這一夜不會天亮了。' : '心電圖的節拍漸漸平穩，清晨的光落進病房。';
      return this.getSnapshot();
    }

    advanceDream() {
      if (this.phase !== 'dream') return this.getSnapshot();
      const dream = this.getActiveDream();
      if (!dream) return this.enterDaytime();
      this.dreamBeatIndex++;
      if (this.dreamBeatIndex < dream.beats.length) {
        const beat = normalizeBeat(dream.beats[this.dreamBeatIndex], '旁白');
        this.activeCgFile = beat.cgFile;
        this.activeCgFallback = beat.cgFallback;
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
      } else if (dream.passive || !Array.isArray(dream.choices) || dream.choices.length === 0) {
        return this.finishPassiveDream().snapshot;
      } else {
        this.phase = 'dream_choice';
      }
      return this.getSnapshot();
    }

    skipDreamToChoice() {
      if (this.phase !== 'dream') return this.getSnapshot();
      const dream = this.getActiveDream();
      if (!dream) return this.enterDaytime();
      this.dreamBeatIndex = dream.beats.length - 1;
      const beat = normalizeBeat(dream.beats[this.dreamBeatIndex], '旁白');
      this.activeCgFile = beat.cgFile;
      this.activeCgFallback = beat.cgFallback;
      this.currentSpeaker = beat.speaker;
      this.currentLine = beat.text;
      if (!dream.passive && Array.isArray(dream.choices) && dream.choices.length > 0) {
        this.phase = 'dream_choice';
      }
      return this.getSnapshot();
    }

    pickDreamChoice(choiceId) {
      if (this.phase !== 'dream_choice') return { ok: false };
      const dream = this.getActiveDream();
      if (!dream) return { ok: false };
      const choice = dream.choices.find(c => c.id === choiceId);
      if (!choice) return { ok: false };

      this.dreamSelectedChoice = choice;
      this.dreamAfterBeatIndex = 0;
      if (choice.heartDelta) {
        this.heart += choice.heartDelta;
      }
      this.pendingNightEcho = choice.nextNightEcho || null;

      this.dreamHistory.push({
        dreamNum: dream.day,
        choiceId: choice.id,
        stance: choice.stance,
        heartDelta: choice.heartDelta,
        memoryTitle: choice.memoryTitle,
        memoryText: choice.memoryText
      });

      const memId = `dream_${dream.day}`;
      const memObj = {
        id: memId,
        day: dream.day,
        isDream: true,
        title: choice.memoryTitle,
        text: choice.memoryText
      };
      if (!this.discoveredMemories.includes(memId)) {
        this.discoveredMemories.push(memId);
      }

      this.phase = 'dream_after';
      if (Array.isArray(choice.afterBeats) && choice.afterBeats.length > 0) {
        const firstAfter = normalizeBeat(choice.afterBeats[0], '夢境迴響');
        this.currentSpeaker = firstAfter.speaker;
        this.currentLine = firstAfter.text;
      } else {
        this.currentSpeaker = '夢境迴響';
        this.currentLine = choice.afterText;
      }

      return {
        ok: true,
        choice,
        newlyDiscoveredMemory: memObj,
        snapshot: this.getSnapshot()
      };
    }

    advanceDreamAfter() {
      if (this.phase !== 'dream_after') return this.getSnapshot();
      const ch = this.dreamSelectedChoice;
      const beats = ch && Array.isArray(ch.afterBeats) ? ch.afterBeats : [];
      if (this.dreamAfterBeatIndex < beats.length - 1) {
        this.dreamAfterBeatIndex++;
        const beat = normalizeBeat(beats[this.dreamAfterBeatIndex], '夢境迴響');
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      return this.finishDream();
    }

    finishDream() {
      if (this.phase !== 'dream_after') return this.getSnapshot();
      this.dreamNum = null;
      this.dreamAfterBeatIndex = 0;
      this.dreamSelectedChoice = null;
      return this.enterDaytime();
    }

    // =========================================================================
    // 第六夜失敗特殊互動：「離開古堡」→ 結局一：淵面黑暗
    // =========================================================================
    advanceEscapeIntro() {
      if (this.phase !== 'escape_intro') return this.getSnapshot();
      const esc = this.storyEvents.ESCAPE_SEQUENCE;
      this.escapeIntroIndex++;
      if (this.escapeIntroIndex < esc.introLines.length) {
        const parsed = parseTaggedSpeakerLine(esc.introLines[this.escapeIntroIndex], '旁白');
        this.currentSpeaker = parsed.speaker;
        this.currentLine = parsed.text;
      } else {
        this.phase = 'escape_run';
        this.escapeStep = 0;
        this.currentSpeaker = '旁白';
        this.currentLine = esc.runLoops[0];
      }
      return this.getSnapshot();
    }

    continueEscape() {
      if (this.phase !== 'escape_run') return this.getSnapshot();
      const esc = this.storyEvents.ESCAPE_SEQUENCE;
      if (this.escapeStep < esc.runLoops.length - 1) {
        this.escapeStep++;
        this.currentLine = esc.runLoops[this.escapeStep];
      }
      return this.getSnapshot();
    }

    turnBackEscape() {
      if (this.phase !== 'escape_run') return this.getSnapshot();
      this.phase = 'ending';
      this.activeEndingId = 'end_darkness';
      this.activeBadEnd = this.storyEvents.ESCAPE_SEQUENCE.darknessEnd;
      return this.getSnapshot();
    }

    // =========================================================================
    // 第六夜元敘事碎屏事件（假製作名單 → 停在謝謝遊玩 → 點 5 下碎屏 → 獲邀請函 → 鎖定主畫面續玩第六夜）
    // =========================================================================
    enterFakeCredits() {
      const ev = this.storyEvents.FAKE_CREDITS_EVENT;
      this.phase = 'fake_credits';
      this.fakeCreditsCrackCount = 0;
      this.fakeCreditsDialogueIndex = 0;
      this.currentSpeaker = ev.freezeDialogue[0].speaker;
      this.currentLine = ev.freezeDialogue[0].text;
      return this.getSnapshot();
    }

    advanceFakeCreditsDialogue() {
      if (this.phase !== 'fake_credits') return this.getSnapshot();
      const dlg = this.storyEvents.FAKE_CREDITS_EVENT.freezeDialogue;
      if (this.fakeCreditsDialogueIndex < dlg.length - 1) {
        this.fakeCreditsDialogueIndex++;
        this.currentSpeaker = dlg[this.fakeCreditsDialogueIndex].speaker;
        this.currentLine = dlg[this.fakeCreditsDialogueIndex].text;
      }
      return this.getSnapshot();
    }

    clickCrackFakeCredits() {
      if (this.phase !== 'fake_credits') return { ok: false, snapshot: this.getSnapshot() };
      const ev = this.storyEvents.FAKE_CREDITS_EVENT;
      this.fakeCreditsDialogueIndex = ev.freezeDialogue.length - 1;
      this.fakeCreditsCrackCount = Math.min(5, this.fakeCreditsCrackCount + 1);

      if (this.fakeCreditsCrackCount < 5) {
        this.currentSpeaker = '你';
        this.currentLine = ev.crackLines[this.fakeCreditsCrackCount - 1] || '「再一下！」';
        return {
          ok: true,
          shattered: false,
          crackCount: this.fakeCreditsCrackCount,
          snapshot: this.getSnapshot()
        };
      }

      this.metaInvitationUnlocked = true;
      if (!this.unlockedSkillIds.includes('draw8')) {
        this.unlockedSkillIds.unshift('draw8');
      }
      this.metaTitleLockNight6 = true;
      this.phase = 'meta_title_locked';
      this.currentSpeaker = '系統';
      this.currentLine = `獲得特殊道具：《${ev.invitationReward.title}》`;
      return {
        ok: true,
        shattered: true,
        crackCount: 5,
        snapshot: this.getSnapshot()
      };
    }

    continueFromNight6Meta() {
      this.metaTitleLockNight6 = false;
      return this.startNight(5, { skipIntro: true });
    }

    // =========================================================================
    // 白天晨光探索（Day 1–7）
    // =========================================================================
    enterDaytime() {
      this.dayIndex = this.nightIndex; // Night 1 (0) -> Day 1 (0), ..., Night 7 (6) -> Day 7 (6)
      this.phase = 'daytime';
      this.isBoss = false;
      this.isPrologue = false;
      this.inspectedHotspots = [];
      const day = this.getCurrentDay();
      this.currentSpeaker = '你';
      this.currentLine = day.intro;
      return this.getSnapshot();
    }

    inspectHotspot(hotspotId) {
      if (this.phase !== 'daytime') return { ok: false };
      const day = this.getCurrentDay();
      const spot = day.hotspots.find(h => h.id === hotspotId);
      if (!spot) return { ok: false };

      const firstTime = !this.inspectedHotspots.includes(spot.id);
      if (firstTime) this.inspectedHotspots.push(spot.id);

      let newlyUnlockedSkill = null;
      if (spot.unlockSkill && !this.unlockedSkillIds.includes(spot.unlockSkill)) {
        this.unlockedSkillIds.push(spot.unlockSkill);
        newlyUnlockedSkill = this.storyData.SKILLS.find(s => s.id === spot.unlockSkill) || null;
      }

      let newlyDiscoveredMemory = null;
      if (spot.memoryId && !this.discoveredMemories.includes(spot.memoryId)) {
        this.discoveredMemories.push(spot.memoryId);
        newlyDiscoveredMemory = {
          id: spot.memoryId,
          day: day.day,
          title: spot.memoryTitle,
          text: spot.text
        };
      }

      this.currentSpeaker = spot.label.split('/')[0].trim();
      this.currentLine = spot.text;

      return {
        ok: true,
        spot,
        firstTime,
        newlyUnlockedSkill,
        newlyDiscoveredMemory,
        snapshot: this.getSnapshot()
      };
    }

    hasUncollectedDaySkill() {
      if (this.phase !== 'daytime') return false;
      const day = this.getCurrentDay();
      return day.hotspots.some(
        h => h.unlockSkill && !this.unlockedSkillIds.includes(h.unlockSkill)
      );
    }

    finishDaytime() {
      if (this.phase !== 'daytime') return this.getSnapshot();
      const nextNight = this.nightIndex + 1;
      return this.startNight(nextNight, { skipIntro: false });
    }

    // =========================================================================
    // 說書人的每日筆記本資料彙整（每晚入夢前記錄當夜經歷＋已蒐集遺留物與探索物品）
    // =========================================================================
    getNotebookData({ forUpcomingNightNum = null } = {}) {
      const allEntries = (this.worldData && Array.isArray(this.worldData.JOURNAL_ENTRIES))
        ? this.worldData.JOURNAL_ENTRIES
        : [];
      let unlockedNightCount = 0;
      if (forUpcomingNightNum !== null) {
        unlockedNightCount = Math.max(1, Math.min(8, Number(forUpcomingNightNum)));
      } else if (this.isPrologue || String(this.phase).startsWith('prologue_')) {
        unlockedNightCount = 0;
      } else if (this.phase === 'clue') {
        unlockedNightCount = Math.min(8, this.clueNum === 8 ? 7 : Math.max(1, this.clueNum || this.nightIndex + 1));
      } else if (this.phase === 'dream' || this.phase === 'daytime' || this.phase === 'night_clear' || this.phase === 'boss_clear') {
        unlockedNightCount = Math.min(8, this.nightIndex + 1);
      } else if (this.nightIndex >= 7) {
        unlockedNightCount = 8;
      } else {
        unlockedNightCount = Math.max(0, Math.min(8, this.nightIndex));
      }
      const entries = allEntries.filter(e => e.nightNum <= unlockedNightCount);

      // 1. 四件核心遺留物
      const relics = (this.storyData && Array.isArray(this.storyData.SKILLS) ? this.storyData.SKILLS : []).map(sk => {
        const owned =
          this.allSkillsMode ||
          this.unlockedSkillIds.includes(sk.id) ||
          (sk.id === 'draw8' && this.metaInvitationUnlocked);
        return {
          id: sk.id,
          category: 'relic',
          owned,
          name: sk.name,
          icon: sk.icon,
          unlockDay: sk.unlockDay,
          ability: sk.desc,
          flavor: sk.flavor,
          detail: sk.notebookDetail || sk.flavor
        };
      });

      // 2. 白天探索蒐集到的重要物件／線索紀錄
      const keepsakes = [];
      const days = (this.worldData && Array.isArray(this.worldData.DAYS)) ? this.worldData.DAYS : [];
      for (const day of days) {
        for (const h of day.hotspots || []) {
          if (!h.memoryId) continue;
          const owned =
            this.discoveredMemories.includes(h.memoryId) ||
            (this.phase === 'daytime' && this.dayIndex === day.day - 1 && this.inspectedHotspots.includes(h.id));
          keepsakes.push({
            id: h.id,
            memoryId: h.memoryId,
            category: 'keepsake',
            owned,
            day: day.day,
            name: h.label,
            subtitle: h.memoryTitle || h.label,
            detail: h.text
          });
        }
      }

      return {
        unlockedNightCount,
        entries,
        relics,
        keepsakes
      };
    }

    // =========================================================================
    // 第八夜真結局分歧：
    //   true_wake -> 白光轉場 -> 醫院甦醒演出（床前視角→睜眼全屏）-> 5 份結案檔案 -> 白晝片尾 -> 醒來結局卡
    //   true_stay -> 闔書前導對話 -> 15 秒 POV 大結局影片 -> 月夜正式片尾 -> 留下結局卡
    // =========================================================================
    chooseTrueEnding(choiceId) {
      if (this.phase !== 'true_choice') return { ok: false };
      if (choiceId !== 'true_wake' && choiceId !== 'true_stay') return { ok: false };

      if (choiceId === 'true_wake') {
        this.activeEndingId = 'true_wake';
        const cinema = this.storyEvents && this.storyEvents.TRUE_END_CINEMA;
        if (cinema && Array.isArray(cinema.wakeEpilogueBeats) && cinema.wakeEpilogueBeats.length > 0) {
          this.phase = 'wake_epilogue';
          this.wakeEpilogueIndex = 0;
          const first = normalizeBeat(cinema.wakeEpilogueBeats[0], '旁白');
          this.currentSpeaker = first.speaker;
          this.currentLine = first.text;
          return { ok: true, entersWakeEpilogue: true, snapshot: this.getSnapshot() };
        }
        this.phase = 'truth_dossier';
        this.dossierPage = 0;
        return { ok: true, entersDossier: true, snapshot: this.getSnapshot() };
      }

      // 隱藏・背德結局（真結局二）：需更高好感度（心動值 ≥ 54）方能動搖理智選擇共沉淪
      const stayChoice =
        this.worldData &&
        Array.isArray(this.worldData.TRUE_END_CHOICES) &&
        this.worldData.TRUE_END_CHOICES.find(c => c.id === 'true_stay');
      const minStayHeart = (stayChoice && stayChoice.minHeart) || 54;
      if (this.heart < minStayHeart) {
        return { ok: false, reason: 'heart_too_low', requiredHeart: minStayHeart };
      }

      const cinema = this.storyEvents && this.storyEvents.TRUE_END_CINEMA;
      this.activeEndingId = 'true_stay';
      if (cinema && Array.isArray(cinema.stayPreBeats) && cinema.stayPreBeats.length > 0) {
        this.phase = 'stay_pre';
        this.stayPreIndex = 0;
        const first = normalizeBeat(cinema.stayPreBeats[0], '旁白');
        this.expr = 'moved';
        this.currentSpeaker = first.speaker;
        this.currentLine = first.text;
        return { ok: true, entersStayCinema: true, snapshot: this.getSnapshot() };
      }

      this.phase = 'ending';
      return { ok: true, ending: this.worldData.ENDINGS.true_stay, snapshot: this.getSnapshot() };
    }

    advanceStayPre() {
      if (this.phase !== 'stay_pre') return this.getSnapshot();
      const cinema = this.storyEvents && this.storyEvents.TRUE_END_CINEMA;
      const beats = cinema && Array.isArray(cinema.stayPreBeats) ? cinema.stayPreBeats : [];
      this.stayPreIndex++;
      if (this.stayPreIndex < beats.length) {
        const beat = normalizeBeat(beats[this.stayPreIndex], '旁白');
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      this.phase = 'stay_video';
      return this.getSnapshot();
    }

    finishStayVideo() {
      if (this.phase !== 'stay_video') return this.getSnapshot();
      this.phase = 'true_credits';
      this.activeEndingId = 'true_stay';
      return this.getSnapshot();
    }

    finishTrueCredits() {
      if (this.phase !== 'true_credits') return this.getSnapshot();
      this.phase = 'ending';
      return this.getSnapshot();
    }

    setDossierPage(index) {
      if (this.phase !== 'truth_dossier') return this.getSnapshot();
      const max = this.storyEvents.TRUTH_DOSSIER.length - 1;
      this.dossierPage = Math.max(0, Math.min(max, index));
      return this.getSnapshot();
    }

    advanceDossier() {
      if (this.phase !== 'truth_dossier') return this.getSnapshot();
      if (this.dossierPage < this.storyEvents.TRUTH_DOSSIER.length - 1) {
        this.dossierPage++;
        return this.getSnapshot();
      }
      return this.finishDossier();
    }

    finishDossier() {
      if (this.phase !== 'truth_dossier') return this.getSnapshot();
      this.activeEndingId = 'true_wake';
      this.phase = 'true_credits';
      return this.getSnapshot();
    }

    advanceWakeEpilogue() {
      if (this.phase !== 'wake_epilogue') return this.getSnapshot();
      const cinema = this.storyEvents && this.storyEvents.TRUE_END_CINEMA;
      const beats = cinema && Array.isArray(cinema.wakeEpilogueBeats) ? cinema.wakeEpilogueBeats : [];
      this.wakeEpilogueIndex++;
      if (this.wakeEpilogueIndex < beats.length) {
        const beat = normalizeBeat(beats[this.wakeEpilogueIndex], '旁白');
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      this.activeEndingId = 'true_wake';
      if (this.storyEvents && Array.isArray(this.storyEvents.TRUTH_DOSSIER) && this.storyEvents.TRUTH_DOSSIER.length > 0) {
        this.phase = 'truth_dossier';
        this.dossierPage = 0;
      } else {
        this.phase = 'true_credits';
      }
      return this.getSnapshot();
    }

    // =========================================================================
    // 快照與存讀檔序列化
    // =========================================================================
    getSnapshot() {
      const night = this.getCurrentNight();
      const day = this.getCurrentDay();
      const activeClue = this.getActiveClue();
      const activeDream = this.getActiveDream();
      const dossier = this.storyEvents ? this.storyEvents.TRUTH_DOSSIER : [];

      return {
        nightIndex: this.nightIndex,
        night,
        dayIndex: this.dayIndex,
        day,
        isPrologue: this.isPrologue,
        isBoss: this.isBoss,
        prologueRevealed: this.prologueRevealed,
        activeReq: this.getActiveReq(),
        heart: this.heart,
        affectionStage: this.storyData.getAffectionStage ? this.storyData.getAffectionStage(this.heart) : null,
        satisfaction: Math.round(this.satisfaction || 0),
        lastSatDelta: this.lastSatDelta || 0,
        satTier: this.storyData.getSatisfactionTier ? this.storyData.getSatisfactionTier(this.satisfaction) : 'sat0',
        defeatedKings: Array.isArray(this.defeatedKings) ? this.defeatedKings.slice() : [],
        serialProgress: { ...(this.serialProgress || { armel: 0, asha: 0, luca: 0, cindra: 0 }) },
        lastSerialEvent: this.lastSerialEvent ? { ...this.lastSerialEvent } : null,
        nightsWithout4StarWish: this.nightsWithout4StarWish || 0,
        theEndFullEligible: Boolean(this.heart >= 150 && Array.isArray(this.defeatedKings) && this.defeatedKings.length >= 4),
        hand: this.hand.map(c => ({ ...this.hydrateCard(c), legal: this.isCardLegal(c) })),
        deckCount: this.isBoss ? this.bossDeck.length : this.deck.length,
        playerDeckCount: this.deck.length,
        discardCount: this.discard.length,
        scoreCount: this.scorePile.length,
        statement: this.statement ? { ...this.hydrateCard(this.statement) } : null,
        lastPlayedCard: this.lastPlayedCard ? { ...this.lastPlayedCard } : null,
        pendingCheck: this.pendingCheck ? { ...this.pendingCheck } : null,
        lastBonusDraw: Boolean(this.lastBonusDraw),
        unlockedSkillIds: this.unlockedSkillIds.slice(),
        skills: this.skills.map(s => ({
          ...s,
          canUse: this.canUseSkill(s.id).ok,
          blockReason: this.canUseSkill(s.id).reason || null
        })),
        phase: this.phase,
        introIndex: this.introIndex,
        introTotal: this.introLines.length,
        prologueIntroIndex: this.prologueIntroIndex,
        prologueUnmaskIndex: this.prologueUnmaskIndex,
        bossIntroIndex: this.bossIntroIndex,
        activeClue,
        clueNum: this.clueNum,
        clueBeatIndex: this.clueBeatIndex,
        activeDream,
        dreamNum: this.dreamNum,
        dreamBeatIndex: this.dreamBeatIndex,
        dreamAfterBeatIndex: this.dreamAfterBeatIndex,
        dreamAfterTotal:
          this.dreamSelectedChoice && Array.isArray(this.dreamSelectedChoice.afterBeats)
            ? this.dreamSelectedChoice.afterBeats.length
            : 1,
        dreamSelectedChoice: this.dreamSelectedChoice,
        pendingNightEcho: this.pendingNightEcho,
        dreamHistory: this.dreamHistory.slice(),
        escapeStep: this.escapeStep,
        escapeMaxStep: this.storyEvents ? this.storyEvents.ESCAPE_SEQUENCE.runLoops.length - 1 : 2,
        metaInvitationUnlocked: this.metaInvitationUnlocked,
        metaTitleLockNight6: this.metaTitleLockNight6,
        fakeCreditsCrackCount: this.fakeCreditsCrackCount,
        fakeCreditsDialogueIndex: this.fakeCreditsDialogueIndex,
        fakeCreditsReadyToCrack:
          this.storyEvents && this.storyEvents.FAKE_CREDITS_EVENT
            ? this.fakeCreditsDialogueIndex >= this.storyEvents.FAKE_CREDITS_EVENT.freezeDialogue.length - 1
            : false,
        triggersFakeCredits: this.activeEndingId === 'end_darkness' && !this.metaInvitationUnlocked,
        dossierPage: this.dossierPage,
        dossierTotal: dossier.length,
        activeDossierEntry: dossier[this.dossierPage] || null,
        wakeEpilogueIndex: this.wakeEpilogueIndex,
        wakeSceneMode:
          this.phase === 'wake_epilogue' &&
          this.storyEvents &&
          this.storyEvents.TRUE_END_CINEMA &&
          this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex]
            ? this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex].scene || 'wake_full'
            : 'wake_full',
        wakeCamMode:
          this.phase === 'wake_epilogue' &&
          this.storyEvents &&
          this.storyEvents.TRUE_END_CINEMA &&
          this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex]
            ? this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex].cam || 'full'
            : 'full',
        stayPreIndex: this.stayPreIndex,
        activeCgFile: this.activeCgFile,
        activeCgFallback: this.activeCgFallback,
        log: this.log.slice(),
        allyUsed: this.allyUsed,
        discardNeed: this.discardNeed,
        mood: this.mood,
        outfit: this.getCurrentOutfit(),
        lilithStage: this.getCurrentStage(),
        streak: this.streak,
        expr: this.expr,
        currentLine: this.currentLine,
        currentSpeaker: this.currentSpeaker,
        inspectedHotspots: this.inspectedHotspots.slice(),
        discoveredMemories: this.discoveredMemories.slice(),
        playedStoryIds: this.playedStoryIds.slice(),
        activeEndingId: this.activeEndingId,
        activeBadEnd: this.activeBadEnd,
        lastNightResult: this.lastNightResult,
        trueWakeMinHeart: 44,
        forbiddenStayMinHeart: 54,
        canChooseForbiddenStay: this.heart >= 54,
        allSkillsMode: this.allSkillsMode,
        currentIntuition: this.currentIntuition || null,
        lastResonance: this.lastResonance ? { ...this.lastResonance } : null,
        lastMaskedWin: Boolean(this.lastMaskedWin),
        bossRebuttalTriedIds: this.bossRebuttalTriedIds.slice(),
        retryCountByNight: { ...this.retryCountByNight }
      };
    }

    serialize() {
      return {
        version: 2,
        nightIndex: this.nightIndex,
        heart: this.heart,
        satisfaction: this.satisfaction,
        defeatedKings: this.defeatedKings,
        serialProgress: this.serialProgress,
        nightsWithout4StarWish: this.nightsWithout4StarWish,
        saw4StarWishTonight: this.saw4StarWishTonight,
        hand: this.hand,
        deck: this.deck,
        bossDeck: this.bossDeck,
        discard: this.discard,
        scorePile: this.scorePile,
        statement: this.statement,
        unlockedSkillIds: this.unlockedSkillIds,
        skills: this.skills,
        phase: this.phase,
        isPrologue: this.isPrologue,
        isBoss: this.isBoss,
        prologueRevealed: this.prologueRevealed,
        prologueIntroIndex: this.prologueIntroIndex,
        prologueUnmaskIndex: this.prologueUnmaskIndex,
        introLines: this.introLines,
        introIndex: this.introIndex,
        bossIntroIndex: this.bossIntroIndex,
        clueNum: this.clueNum,
        clueBeatIndex: this.clueBeatIndex,
        dreamNum: this.dreamNum,
        dreamBeatIndex: this.dreamBeatIndex,
        dreamAfterBeatIndex: this.dreamAfterBeatIndex,
        dreamSelectedChoice: this.dreamSelectedChoice,
        pendingNightEcho: this.pendingNightEcho,
        dreamHistory: this.dreamHistory,
        escapeIntroIndex: this.escapeIntroIndex,
        escapeStep: this.escapeStep,
        metaInvitationUnlocked: this.metaInvitationUnlocked,
        metaTitleLockNight6: this.metaTitleLockNight6,
        fakeCreditsCrackCount: this.fakeCreditsCrackCount,
        fakeCreditsDialogueIndex: this.fakeCreditsDialogueIndex,
        dossierPage: this.dossierPage,
        wakeEpilogueIndex: this.wakeEpilogueIndex,
        wakeSceneMode:
          this.phase === 'wake_epilogue' &&
          this.storyEvents &&
          this.storyEvents.TRUE_END_CINEMA &&
          this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex]
            ? this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex].scene || 'wake_full'
            : 'wake_full',
        wakeCamMode:
          this.phase === 'wake_epilogue' &&
          this.storyEvents &&
          this.storyEvents.TRUE_END_CINEMA &&
          this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex]
            ? this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats[this.wakeEpilogueIndex].cam || 'full'
            : 'full',
        stayPreIndex: this.stayPreIndex,
        activeCgFile: this.activeCgFile,
        activeCgFallback: this.activeCgFallback,
        log: this.log,
        allyUsed: this.allyUsed,
        discardNeed: this.discardNeed,
        mood: this.mood,
        outfit: this.getCurrentOutfit(),
        lilithStage: this.getCurrentStage(),
        streak: this.streak,
        expr: this.expr,
        currentLine: this.currentLine,
        currentSpeaker: this.currentSpeaker,
        lastPlayedCard: this.lastPlayedCard,
        pendingCheck: this.pendingCheck,
        dayIndex: this.dayIndex,
        inspectedHotspots: this.inspectedHotspots,
        discoveredMemories: this.discoveredMemories,
        playedStoryIds: this.playedStoryIds,
        activeEndingId: this.activeEndingId,
        activeBadEnd: this.activeBadEnd,
        lastNightResult: this.lastNightResult,
        trueWakeMinHeart: 44,
        forbiddenStayMinHeart: 54,
        canChooseForbiddenStay: this.heart >= 54,
        allSkillsMode: this.allSkillsMode,
        retryCount: this.retryCount,
        retryCountByNight: this.retryCountByNight,
        bossRebuttalDone: this.bossRebuttalDone,
        bossRebuttalTriedIds: this.bossRebuttalTriedIds
      };
    }

    deserialize(data) {
      if (!data || (data.version !== 1 && data.version !== 2)) return false;
      this.resetState();
      const nightObj = this.worldData.NIGHTS[Math.min(data.nightIndex ?? 0, this.worldData.NIGHTS.length - 1)];
      Object.assign(this, {
        nightIndex: data.nightIndex ?? 0,
        heart: data.heart ?? 0,
        satisfaction: data.satisfaction ?? 0,
        defeatedKings: Array.isArray(data.defeatedKings) ? data.defeatedKings.slice() : [],
        serialProgress: data.serialProgress && typeof data.serialProgress === 'object'
          ? { armel: 0, asha: 0, luca: 0, cindra: 0, ...data.serialProgress }
          : { armel: 0, asha: 0, luca: 0, cindra: 0 },
        nightsWithout4StarWish: data.nightsWithout4StarWish ?? 0,
        saw4StarWishTonight: Boolean(data.saw4StarWishTonight),
        hand: Array.isArray(data.hand) ? data.hand : [],
        deck: Array.isArray(data.deck) ? data.deck : [],
        bossDeck: Array.isArray(data.bossDeck) ? data.bossDeck : [],
        discard: Array.isArray(data.discard) ? data.discard : [],
        scorePile: Array.isArray(data.scorePile) ? data.scorePile : [],
        statement: data.statement || null,
        unlockedSkillIds: Array.isArray(data.unlockedSkillIds) ? data.unlockedSkillIds : [],
        skills: Array.isArray(data.skills) ? data.skills : [],
        phase: data.phase || 'pre',
        isPrologue: Boolean(data.isPrologue),
        isBoss: Boolean(data.isBoss),
        prologueRevealed: data.prologueRevealed !== undefined ? Boolean(data.prologueRevealed) : !Boolean(data.isPrologue),
        prologueIntroIndex: data.prologueIntroIndex ?? 0,
        prologueUnmaskIndex: data.prologueUnmaskIndex ?? 0,
        introLines: Array.isArray(data.introLines) ? data.introLines : (nightObj.intro || []),
        introIndex: data.introIndex ?? 0,
        bossIntroIndex: data.bossIntroIndex ?? 0,
        clueNum: data.clueNum ?? null,
        clueBeatIndex: data.clueBeatIndex ?? 0,
        dreamNum: data.dreamNum ?? null,
        dreamBeatIndex: data.dreamBeatIndex ?? 0,
        dreamAfterBeatIndex: data.dreamAfterBeatIndex ?? 0,
        dreamSelectedChoice: data.dreamSelectedChoice || null,
        pendingNightEcho: data.pendingNightEcho || null,
        dreamHistory: Array.isArray(data.dreamHistory) ? data.dreamHistory : [],
        escapeIntroIndex: data.escapeIntroIndex ?? 0,
        escapeStep: data.escapeStep ?? -1,
        metaInvitationUnlocked: Boolean(data.metaInvitationUnlocked),
        metaTitleLockNight6: Boolean(data.metaTitleLockNight6),
        fakeCreditsCrackCount: data.fakeCreditsCrackCount ?? 0,
        fakeCreditsDialogueIndex: data.fakeCreditsDialogueIndex ?? 0,
        dossierPage: data.dossierPage ?? 0,
        wakeEpilogueIndex: data.wakeEpilogueIndex ?? 0,
        stayPreIndex: data.stayPreIndex ?? 0,
        activeCgFile: data.activeCgFile || null,
        activeCgFallback: data.activeCgFallback || null,
        log: Array.isArray(data.log) ? data.log : [],
        allyUsed: Boolean(data.allyUsed),
        discardNeed: data.discardNeed ?? 0,
        mood: data.mood || nightObj.mood,
        streak: data.streak ?? 0,
        expr: data.expr || 'neutral',
        currentLine: data.currentLine || '',
        currentSpeaker: data.currentSpeaker || '莉莉絲',
        lastPlayedCard: data.lastPlayedCard || null,
        pendingCheck: data.pendingCheck || null,
        dayIndex: data.dayIndex ?? 0,
        inspectedHotspots: Array.isArray(data.inspectedHotspots) ? data.inspectedHotspots : [],
        discoveredMemories: Array.isArray(data.discoveredMemories) ? data.discoveredMemories : [],
        playedStoryIds: Array.isArray(data.playedStoryIds) ? data.playedStoryIds : [],
        activeEndingId: data.activeEndingId || null,
        activeBadEnd: data.activeBadEnd || null,
        lastNightResult: data.lastNightResult || null,
        allSkillsMode: Boolean(data.allSkillsMode),
        retryCount: data.retryCount ?? 0,
        retryCountByNight: data.retryCountByNight && typeof data.retryCountByNight === 'object' ? { ...data.retryCountByNight } : {},
        bossRebuttalDone: Boolean(data.bossRebuttalDone),
        bossRebuttalTriedIds: Array.isArray(data.bossRebuttalTriedIds) ? data.bossRebuttalTriedIds.slice() : []
      });
      this.sortHand();
      return true;
    }

    // 開發者模式專用：於任何演出段落前後切句檢視（零跳戲、即時更新 CG 與表情）
    devStepBeat(delta) {
      const step = delta < 0 ? -1 : 1;
      if (this.phase === 'prologue_intro') {
        const list = this.storyEvents.PROLOGUE.intro;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.prologueIntroIndex + step));
        this.prologueIntroIndex = nextIdx;
        const beat = list[nextIdx];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'prologue_unmask') {
        const list = this.storyEvents.PROLOGUE.unmaskBeats;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.prologueUnmaskIndex + step));
        this.prologueUnmaskIndex = nextIdx;
        const beat = list[nextIdx];
        this.prologueRevealed = list.slice(0, nextIdx + 1).some(b => b.revealLilith);
        this.activeCgFile = beat.cgFile || null;
        this.activeCgFallback = beat.cgFallback || null;
        this.expr = beat.expr || (this.prologueRevealed ? 'neutral' : 'moved');
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'intro' && this.introLines.length) {
        const nextIdx = Math.max(0, Math.min(this.introLines.length - 1, this.introIndex + step));
        this.introIndex = nextIdx;
        const parsed = parseTaggedSpeakerLine(this.introLines[nextIdx], '莉莉絲');
        this.currentSpeaker = parsed.speaker;
        this.currentLine = parsed.text;
        return this.getSnapshot();
      }
      if (this.phase === 'clue') {
        const clue = this.getActiveClue();
        if (!clue) return this.getSnapshot();
        const nextIdx = Math.max(0, Math.min(clue.beats.length - 1, this.clueBeatIndex + step));
        this.clueBeatIndex = nextIdx;
        const beat = normalizeBeat(clue.beats[nextIdx], '莉莉絲');
        if (beat.expr) this.expr = beat.expr;
        this.activeCgFile = beat.cgFile;
        this.activeCgFallback = beat.cgFallback;
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'dream') {
        const dream = this.getActiveDream();
        if (!dream) return this.getSnapshot();
        const nextIdx = Math.max(0, Math.min(dream.beats.length - 1, this.dreamBeatIndex + step));
        this.dreamBeatIndex = nextIdx;
        const beat = normalizeBeat(dream.beats[nextIdx], dream.title);
        this.activeCgFile = beat.cgFile;
        this.activeCgFallback = beat.cgFallback;
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'dream_after' && this.dreamSelectedChoice && Array.isArray(this.dreamSelectedChoice.afterBeats)) {
        const list = this.dreamSelectedChoice.afterBeats;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.dreamAfterBeatIndex + step));
        this.dreamAfterBeatIndex = nextIdx;
        const beat = normalizeBeat(list[nextIdx], '旁白');
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'boss_intro') {
        const list = this.storyEvents.BOSS_DRACULA.intro;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.bossIntroIndex + step));
        this.bossIntroIndex = nextIdx;
        const beat = list[nextIdx];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'stay_pre') {
        const list = this.storyEvents.TRUE_END_CINEMA.stayPreBeats;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.stayPreIndex + step));
        this.stayPreIndex = nextIdx;
        const beat = list[nextIdx];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      if (this.phase === 'wake_epilogue') {
        const list = this.storyEvents.TRUE_END_CINEMA.wakeEpilogueBeats;
        const nextIdx = Math.max(0, Math.min(list.length - 1, this.wakeEpilogueIndex + step));
        this.wakeEpilogueIndex = nextIdx;
        const beat = list[nextIdx];
        this.currentSpeaker = beat.speaker;
        this.currentLine = beat.text;
        return this.getSnapshot();
      }
      return this.getSnapshot();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LilithEngine, shuffleArray };
  } else {
    global.LILITH = global.LILITH || {};
    global.LILITH.LilithEngine = LilithEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
