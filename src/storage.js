(function (global) {
  'use strict';

  const KEYS = {
    SLOTS: 'lilith_galgame_slots_v1',
    AUTO: 'lilith_galgame_auto_v1',
    META: 'lilith_galgame_meta_v1',
    CONFIG: 'lilith_galgame_config_v1'
  };

  const DEFAULT_CONFIG = {
    bgmVolume: 0.45,
    sfxVolume: 0.65,
    voiceVolume: 0.85,
    pixelRelaxedMode: false,
    fourStarWeight: 0.07,
    fourStarPityStep: 0.05,
    fourStarPityMax: 0.20,
    typeSpeed: 26, // ms per char
    autoDelay: 1800,
    videoBgEnabled: true,
    bgSyncEnabled: true,
    transitionsEnabled: true,
    crispSharpen: false,
    allSkillsMode: false,
    devMode: false
  };

  const DEFAULT_META = {
    unlockedEndings: [],
    discoveredMemories: [], // [{ id, day, isDream?, title, text }]
    playedStoryIds: [],
    dreamDeaths: [],
    dreamCleared: [false, false, false, false, false, false, false, false],
    defeatedKings: [], // ['armel', 'asha', 'luca', 'cindra']
    serialProgress: { armel: 0, asha: 0, luca: 0, cindra: 0 },
    theEndComplete: false,
    earnedTitles: ['說書人'],
    bestHeart: 0,
    clearedOnce: false
  };

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function formatSaveTitle(snap) {
    if (!snap) return '未知進度';
    if (snap.isPrologue || String(snap.phase).startsWith('prologue_')) {
      return '序章・監牢審判';
    }
    if (snap.phase === 'clue' && snap.activeClue) {
      return `深夜・${snap.activeClue.title}`;
    }
    if (String(snap.phase).startsWith('dream') && snap.activeDream) {
      return `入夢・${snap.activeDream.title}`;
    }
    if (String(snap.phase).startsWith('escape_')) {
      return '第六夜・離開古堡';
    }
    if (snap.phase === 'fake_credits') {
      return '謝謝遊玩……？';
    }
    if (snap.phase === 'meta_title_locked') {
      return '第六夜・破鏡重返';
    }
    if (snap.isBoss || String(snap.phase).startsWith('boss_')) {
      return '心魔決戰・德古拉';
    }
    if (snap.phase === 'truth_dossier') {
      return `真相檔案 (${(snap.dossierPage || 0) + 1}/${snap.dossierTotal || 5})`;
    }
    if (snap.phase === 'daytime' && snap.day) {
      return snap.day.title;
    }
    return snap.night ? snap.night.name : '第一夜・試探';
  }

  function resolveCoverStageFromRecord(rec) {
    if (!rec) return null;
    const phase = String(rec.phase || '');
    if (phase === 'title') return null;
    if (rec.isPrologue || phase.startsWith('prologue_')) return 'cloak';
    const ni = Number(rec.nightIndex ?? 0);
    if (
      rec.isBoss ||
      phase.startsWith('boss_') ||
      phase === 'true_choice' ||
      phase === 'truth_dossier' ||
      phase === 'wake_epilogue' ||
      phase === 'stay_pre' ||
      phase === 'stay_video' ||
      ni >= 6
    ) {
      return 'gown';
    }
    if (
      phase === 'meta_title_locked' ||
      phase === 'fake_credits' ||
      phase.startsWith('escape_') ||
      (ni >= 2 && ni <= 5)
    ) {
      return 'classic';
    }
    return 'cloak';
  }

  const Storage = {
    formatSaveTitle,
    resolveCoverStageFromRecord,

    getConfig() {
      return { ...DEFAULT_CONFIG, ...safeRead(KEYS.CONFIG, {}) };
    },

    saveConfig(cfg) {
      const merged = { ...DEFAULT_CONFIG, ...cfg };
      safeWrite(KEYS.CONFIG, merged);
      return merged;
    },

    getMeta() {
      const m = safeRead(KEYS.META, {});
      const sp = m.serialProgress && typeof m.serialProgress === 'object' ? m.serialProgress : {};
      return {
        unlockedEndings: Array.isArray(m.unlockedEndings) ? m.unlockedEndings : [],
        discoveredMemories: Array.isArray(m.discoveredMemories) ? m.discoveredMemories : [],
        playedStoryIds: Array.isArray(m.playedStoryIds) ? m.playedStoryIds : [],
        dreamDeaths: Array.isArray(m.dreamDeaths) ? m.dreamDeaths : [],
        dreamCleared:
          Array.isArray(m.dreamCleared) && m.dreamCleared.length === 8
            ? m.dreamCleared.slice()
            : [false, false, false, false, false, false, false, false],
        defeatedKings: Array.isArray(m.defeatedKings) ? m.defeatedKings.slice() : [],
        serialProgress: {
          armel: Number(sp.armel || 0),
          asha: Number(sp.asha || 0),
          luca: Number(sp.luca || 0),
          cindra: Number(sp.cindra || 0)
        },
        theEndComplete: Boolean(m.theEndComplete),
        earnedTitles: Array.isArray(m.earnedTitles) && m.earnedTitles.length ? m.earnedTitles.slice() : ['說書人'],
        bestHeart: typeof m.bestHeart === 'number' ? m.bestHeart : 0,
        clearedOnce: Boolean(m.clearedOnce)
      };
    },

    recordKingDefeated(kingId) {
      if (!kingId) return this.getMeta();
      const meta = this.getMeta();
      if (!meta.defeatedKings.includes(kingId)) {
        meta.defeatedKings.push(kingId);
        safeWrite(KEYS.META, meta);
      }
      return meta;
    },

    recordSerialProgress(serialMap = {}) {
      const meta = this.getMeta();
      let changed = false;
      for (const k of ['armel', 'asha', 'luca', 'cindra']) {
        const val = Math.min(8, Number(serialMap[k] || 0));
        if (val > (meta.serialProgress[k] || 0)) {
          meta.serialProgress[k] = val;
          changed = true;
        }
      }
      if (changed) safeWrite(KEYS.META, meta);
      return meta;
    },

    recordTheEnd({ endingId = 'true_wake', complete = false, heart = 0 } = {}) {
      const meta = this.getMeta();
      if (endingId && !meta.unlockedEndings.includes(endingId)) {
        meta.unlockedEndings.push(endingId);
      }
      if (heart > meta.bestHeart) meta.bestHeart = heart;
      meta.clearedOnce = true;
      if (complete) {
        meta.theEndComplete = true;
        const title = endingId === 'true_stay' ? '永夜的說書人' : '她選擇的人';
        if (!meta.earnedTitles.includes(title)) meta.earnedTitles.push(title);
      }
      safeWrite(KEYS.META, meta);
      return meta;
    },

    recordDreamDeath(deathObj) {
      if (!deathObj || !deathObj.id) return this.getMeta();
      const meta = this.getMeta();
      if (!meta.dreamDeaths.some(d => d.id === deathObj.id)) {
        meta.dreamDeaths.push({
          id: deathObj.id,
          dreamNum: deathObj.dreamNum,
          title: deathObj.title,
          line: deathObj.line
        });
        safeWrite(KEYS.META, meta);
      }
      return meta;
    },

    recordDreamCleared(dreamNum) {
      const idx = Number(dreamNum) - 1;
      if (idx < 0 || idx >= 8) return this.getMeta();
      const meta = this.getMeta();
      if (!meta.dreamCleared[idx]) {
        meta.dreamCleared[idx] = true;
        safeWrite(KEYS.META, meta);
      }
      return meta;
    },

    recordEnding(endingId, heart = 0) {
      const meta = this.getMeta();
      if (endingId && !meta.unlockedEndings.includes(endingId)) {
        meta.unlockedEndings.push(endingId);
      }
      if (heart > meta.bestHeart) meta.bestHeart = heart;
      if (endingId === 'normal' || endingId === 'true_wake' || endingId === 'true_stay') {
        meta.clearedOnce = true;
      }
      safeWrite(KEYS.META, meta);
      return meta;
    },

    recordMemory(memObj) {
      if (!memObj || !memObj.id) return this.getMeta();
      const meta = this.getMeta();
      const existingIdx = meta.discoveredMemories.findIndex(x => x.id === memObj.id);
      if (existingIdx === -1) {
        meta.discoveredMemories.push(memObj);
        safeWrite(KEYS.META, meta);
      } else if (memObj.isDream) {
        meta.discoveredMemories[existingIdx] = memObj;
        safeWrite(KEYS.META, meta);
      }
      return meta;
    },

    recordStoryIds(ids = []) {
      const meta = this.getMeta();
      let changed = false;
      for (const id of ids) {
        if (!meta.playedStoryIds.includes(id)) {
          meta.playedStoryIds.push(id);
          changed = true;
        }
      }
      if (changed) safeWrite(KEYS.META, meta);
      return meta;
    },

    getSlots() {
      const raw = safeRead(KEYS.SLOTS, []);
      const slots = [];
      for (let i = 0; i < 6; i++) {
        slots.push(raw[i] || null);
      }
      return slots;
    },

    saveSlot(slotIndex, engine) {
      if (slotIndex < 0 || slotIndex >= 6) return false;
      const slots = this.getSlots();
      const snap = engine.getSnapshot();
      slots[slotIndex] = {
        slotIndex,
        savedAt: new Date().toLocaleString('zh-TW', { hour12: false }),
        nightIndex: snap.nightIndex,
        nightName: formatSaveTitle(snap),
        isPrologue: Boolean(snap.isPrologue),
        isBoss: Boolean(snap.isBoss),
        isDay: snap.phase === 'daytime' || snap.phase === 'truth_dossier',
        moonPhase: snap.night ? snap.night.moonPhase : 1,
        heart: snap.heart,
        phase: snap.phase,
        state: engine.serialize()
      };
      return safeWrite(KEYS.SLOTS, slots);
    },

    loadSlot(slotIndex) {
      const slots = this.getSlots();
      return slots[slotIndex] || null;
    },

    deleteSlot(slotIndex) {
      const slots = this.getSlots();
      slots[slotIndex] = null;
      return safeWrite(KEYS.SLOTS, slots);
    },

    saveAuto(engine) {
      const snap = engine.getSnapshot();
      if (snap.phase === 'title') return false;
      return safeWrite(KEYS.AUTO, {
        savedAt: new Date().toLocaleString('zh-TW', { hour12: false }),
        nightIndex: snap.nightIndex,
        nightName: formatSaveTitle(snap),
        isPrologue: Boolean(snap.isPrologue),
        isBoss: Boolean(snap.isBoss),
        isDay: snap.phase === 'daytime' || snap.phase === 'truth_dossier',
        moonPhase: snap.night ? snap.night.moonPhase : 1,
        heart: snap.heart,
        phase: snap.phase,
        state: engine.serialize()
      });
    },

    getAuto() {
      return safeRead(KEYS.AUTO, null);
    },

    hasAnySave() {
      if (this.getAuto()) return true;
      return this.getSlots().some(Boolean);
    },

    getTitleCoverStage({ metaLocked = false, engine = null } = {}) {
      if (metaLocked) return 'classic';
      const auto = this.getAuto();
      if (auto) {
        const stage = resolveCoverStageFromRecord(auto);
        if (stage) return stage;
      }
      const slots = this.getSlots().filter(Boolean);
      if (slots.length > 0) {
        const rank = { empty: 0, cloak: 1, classic: 2, gown: 3 };
        let best = 'cloak';
        for (const s of slots) {
          const stage = resolveCoverStageFromRecord(s) || 'cloak';
          if (rank[stage] > rank[best]) best = stage;
        }
        return best;
      }
      if (engine && engine.phase && engine.phase !== 'title') {
        const snap = typeof engine.getSnapshot === 'function' ? engine.getSnapshot() : engine;
        const stage = resolveCoverStageFromRecord(snap);
        if (stage) return stage;
      }
      const meta = this.getMeta();
      if (meta.clearedOnce) return 'gown';
      return 'empty';
    },

    buildFullUnlockedMeta({ storyData, worldData, storyEvents }) {
      const unlockedEndings = worldData.GALLERY_ENDINGS.map(e => e.id);
      const discoveredMemories = [];
      for (const day of worldData.DAYS) {
        for (const h of day.hotspots) {
          if (h.memoryId) {
            discoveredMemories.push({
              id: h.memoryId,
              day: day.day,
              isDream: false,
              title: h.memoryTitle,
              text: h.text
            });
          }
        }
      }
      for (let d = 1; d <= 6; d++) {
        const dr = storyEvents.DREAMS[d];
        const src = dr && dr.memoryTitle ? dr : dr && dr.choices && dr.choices[0];
        if (src) {
          discoveredMemories.push({
            id: `dream_${d}`,
            day: d,
            isDream: true,
            title: src.memoryTitle,
            text: src.memoryText
          });
        }
      }
      const playedStoryIds = [];
      for (const suit of storyData.SUITS) {
        for (const st of storyData.STORIES[suit]) {
          playedStoryIds.push(`${suit}_${st.v}`);
        }
      }
      return {
        unlockedEndings,
        discoveredMemories,
        playedStoryIds,
        dreamDeaths: [],
        dreamCleared: [true, true, true, true, true, true, true, true],
        defeatedKings: ['armel', 'asha', 'luca', 'cindra'],
        serialProgress: { armel: 8, asha: 8, luca: 8, cindra: 8 },
        theEndComplete: true,
        earnedTitles: ['說書人', '她選擇的人', '永夜的說書人'],
        bestHeart: 160,
        clearedOnce: true
      };
    },

    unlockAllGallery(dataBundle) {
      const full = this.buildFullUnlockedMeta(dataBundle);
      safeWrite(KEYS.META, full);
      return full;
    },

    clearAllData() {
      try {
        global.localStorage.removeItem(KEYS.SLOTS);
        global.localStorage.removeItem(KEYS.AUTO);
        global.localStorage.removeItem(KEYS.META);
      } catch (e) {}
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
  } else {
    global.LILITH = global.LILITH || {};
    global.LILITH.Storage = Storage;
  }
})(typeof window !== 'undefined' ? window : globalThis);
