(function (global) {
  'use strict';

  // 純 Web Audio API 程式合成爐火氛圍音、晨光靜謐聲與哥德介面音效（免外部音檔）
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.ambientGain = null;
      this.sfxGain = null;
      this.bgmVolume = 0.45;
      this.sfxVolume = 0.65;
      this.voiceVolume = 0.85;
      this.mode = 'silent'; // silent | fireplace | morning | chamber
      this.noiseNode = null;
      this.filterNode = null;
      this.popTimer = null;
      this.monitorTimer = null;
      this.unlocked = false;
      this.bgmStage = 'silent';
      this.bgmDuck = 1.0;
      this.voiceBgmDuck = 1.0;
      this.bgmAudioMap = new Map();
      this.bgmMissing = new Set();
      this.activeBgmEl = null;
      this.bgmFadeTimers = new WeakMap();
      this.voiceAudioMap = new Map();
      this.voiceMissing = new Set();
      this.activeVoiceEl = null;
      this.activeVoiceId = null;
      this._lastVoicePick = '';
    }

    static get BGM_TRACKS() {
      return {
        title: './assets/bgm/bgm-title.mp3',
        stage1: './assets/bgm/bgm-stage1-danger.mp3',
        stage2: './assets/bgm/bgm-stage2-bond.mp3',
        stage3: './assets/bgm/bgm-stage3-boss.mp3',
        stage4: './assets/bgm/bgm-stage4-farewell.mp3',
        dream: './assets/bgm/bgm-dream.mp3',
        badEnd: './assets/bgm/bgm-badend.mp3',
        day6Abyss: './assets/bgm/bgm-day6-abyss.mp3'
      };
    }

    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = this.bgmVolume * 0.25;
        this.ambientGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume * 0.45;
        this.sfxGain.connect(this.ctx.destination);

        this.unlocked = true;
        if (this.mode !== 'silent') {
          this.startAmbient(this.mode);
        }
        if (this.bgmStage && this.bgmStage !== 'silent') {
          this.startBgmTrack(this.bgmStage);
        }
      } catch (e) {
        // 瀏覽器不支援 Web Audio 時靜默降級
      }
    }

    setVolumes({ bgmVolume, sfxVolume, voiceVolume }) {
      if (typeof bgmVolume === 'number') {
        this.bgmVolume = Math.max(0, Math.min(1, bgmVolume));
        if (this.ambientGain && this.ctx) {
          this.ambientGain.gain.setTargetAtTime(this.bgmVolume * 0.25, this.ctx.currentTime, 0.08);
        }
        if (this.activeBgmEl) {
          this.activeBgmEl.volume = this.getTargetBgmGain();
        }
      }
      if (typeof sfxVolume === 'number') {
        this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
        if (this.sfxGain && this.ctx) {
          this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.45, this.ctx.currentTime, 0.05);
        }
      }
      if (typeof voiceVolume === 'number') {
        this.voiceVolume = Math.max(0, Math.min(1, voiceVolume));
        if (this.activeVoiceEl && !this.activeVoiceEl.paused) {
          try {
            this.activeVoiceEl.volume = this.voiceVolume;
          } catch (e) {}
        }
      }
    }

    stopAmbient() {
      if (this.popTimer) {
        clearTimeout(this.popTimer);
        this.popTimer = null;
      }
      if (this.monitorTimer) {
        clearInterval(this.monitorTimer);
        this.monitorTimer = null;
      }
      if (this.noiseNode) {
        try {
          this.noiseNode.stop();
          this.noiseNode.disconnect();
        } catch (e) {}
        this.noiseNode = null;
      }
      if (this.filterNode) {
        try {
          this.filterNode.disconnect();
        } catch (e) {}
        this.filterNode = null;
      }
    }

    getTargetBgmGain() {
      return Math.max(0, Math.min(1, this.bgmVolume * 0.68 * (this.bgmDuck || 1) * (this.voiceBgmDuck || 1)));
    }

    isVoicePlaying() {
      return Boolean(this.activeVoiceEl && !this.activeVoiceEl.paused && !this.activeVoiceEl.ended);
    }

    stopVoice() {
      if (this.activeVoiceEl) {
        try {
          this.activeVoiceEl.pause();
          this.activeVoiceEl.currentTime = 0;
        } catch (e) {}
        this.activeVoiceEl = null;
        this.activeVoiceId = null;
      }
      if (this.voiceBgmDuck !== 1.0) {
        this.voiceBgmDuck = 1.0;
        if (this.activeBgmEl && !this.activeBgmEl.paused) {
          this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 320);
        }
      }
    }

    playVoice(voiceId, { duckBgm = true } = {}) {
      try {
        if (!voiceId || this.voiceVolume <= 0 || this.voiceMissing.has(voiceId)) return false;
        if (typeof global.Audio !== 'function') return false;
        this.stopVoice();

        let el = this.voiceAudioMap.get(voiceId);
        if (!el) {
          el = new global.Audio(`./assets/voice/${voiceId}.mp3`);
          el.preload = 'auto';
          el.addEventListener('error', () => {
            this.voiceMissing.add(voiceId);
            if (this.activeVoiceEl === el) {
              this.activeVoiceEl = null;
              this.activeVoiceId = null;
              this.restoreVoiceBgmDuck();
            }
          });
          el.addEventListener('ended', () => {
            if (this.activeVoiceEl === el) {
              this.activeVoiceEl = null;
              this.activeVoiceId = null;
              this.restoreVoiceBgmDuck();
            }
          });
          this.voiceAudioMap.set(voiceId, el);
        }

        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.voiceVolume));
        this.activeVoiceEl = el;
        this.activeVoiceId = voiceId;
        if (duckBgm) {
          this.voiceBgmDuck = 0.72;
          if (this.activeBgmEl && !this.activeBgmEl.paused) {
            this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 180);
          }
        }
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (this.activeVoiceEl === el) {
              this.activeVoiceEl = null;
              this.activeVoiceId = null;
              this.restoreVoiceBgmDuck();
            }
          });
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    restoreVoiceBgmDuck() {
      if (this.voiceBgmDuck === 1.0) return;
      this.voiceBgmDuck = 1.0;
      if (this.activeBgmEl && !this.activeBgmEl.paused) {
        this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 420);
      }
    }

    playVoiceRandom(ids = [], opts = {}) {
      if (!Array.isArray(ids) || !ids.length) return false;
      let pool = ids.filter(id => !this.voiceMissing.has(id));
      if (!pool.length) return false;
      if (pool.length > 1 && this._lastVoicePick) {
        const filtered = pool.filter(id => id !== this._lastVoicePick);
        if (filtered.length) pool = filtered;
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      this._lastVoicePick = chosen;
      return this.playVoice(chosen, opts);
    }

    setBgmDuck(factor = 1.0) {
      this.bgmDuck = Math.max(0.1, Math.min(1, Number(factor) || 1));
      if (this.activeBgmEl && !this.activeBgmEl.paused) {
        this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 380);
      }
    }

    fadeAudioElement(el, targetVol, durationMs = 520, onDone = null) {
      try {
        if (!el) return;
        const prevTimer = this.bgmFadeTimers.get(el);
        if (prevTimer) {
          clearInterval(prevTimer);
          this.bgmFadeTimers.delete(el);
        }
        const safeTarget = Math.max(0, Math.min(1, targetVol));
        const startVol = typeof el.volume === 'number' ? el.volume : safeTarget;
        if (durationMs <= 0 || Math.abs(safeTarget - startVol) < 0.008) {
          el.volume = safeTarget;
          if (onDone) onDone();
          return;
        }
        const steps = Math.max(4, Math.round(durationMs / 40));
        let step = 0;
        const timer = setInterval(() => {
          step++;
          const t = Math.min(1, step / steps);
          try {
            el.volume = Math.max(0, Math.min(1, startVol + (safeTarget - startVol) * t));
          } catch (e) {}
          if (step >= steps) {
            clearInterval(timer);
            this.bgmFadeTimers.delete(el);
            if (onDone) onDone();
          }
        }, 40);
        this.bgmFadeTimers.set(el, timer);
      } catch (e) {}
    }

    setBgmStage(stageKey) {
      const next = stageKey || 'silent';
      if (this.bgmStage === next) return;
      this.bgmStage = next;
      if (next === 'silent') {
        if (this.activeBgmEl) {
          const oldEl = this.activeBgmEl;
          this.activeBgmEl = null;
          this.fadeAudioElement(oldEl, 0, 360, () => {
            try { oldEl.pause(); } catch (e) {}
          });
        }
        return;
      }
      if (!this.unlocked) return;
      this.startBgmTrack(next);
    }

    startBgmTrack(stageKey) {
      try {
        const src = AudioEngine.BGM_TRACKS[stageKey];
        if (!src || this.bgmMissing.has(stageKey) || typeof global.Audio !== 'function') return;
        const targetGain = this.getTargetBgmGain();
        if (this.activeBgmEl && this.activeBgmEl._bgmStage === stageKey) {
          if (this.activeBgmEl.paused) {
            this.activeBgmEl.volume = 0;
            const p = this.activeBgmEl.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
          this.fadeAudioElement(this.activeBgmEl, targetGain, 550);
          return;
        }
        if (this.activeBgmEl) {
          const prevEl = this.activeBgmEl;
          this.activeBgmEl = null;
          this.fadeAudioElement(prevEl, 0, 480, () => {
            try { prevEl.pause(); } catch (e) {}
          });
        }
        let el = this.bgmAudioMap.get(stageKey);
        if (!el) {
          el = new global.Audio(src);
          el.loop = true;
          el.preload = 'auto';
          el._bgmStage = stageKey;
          el.addEventListener('error', () => {
            this.bgmMissing.add(stageKey);
            if (this.activeBgmEl === el) this.activeBgmEl = null;
          });
          this.bgmAudioMap.set(stageKey, el);
        }
        el.volume = 0;
        this.activeBgmEl = el;
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        this.fadeAudioElement(el, targetGain, 680);
      } catch (e) {
        // 外部 BGM 檔尚未放入或瀏覽器限制播放時靜默降級，絕不中斷主畫面渲染
      }
    }

    setAmbientMode(mode) {
      if (this.mode === mode && this.noiseNode) return;
      this.mode = mode;
      if (!this.unlocked) return;
      this.startAmbient(mode);
    }

    startAmbient(mode) {
      this.stopAmbient();
      if (!this.ctx || mode === 'silent') return;

      // 建立柔和棕噪聲基底（壁爐低鳴或晨風）
      const bufferSize = this.ctx.sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      if (mode === 'fireplace') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
      } else if (mode === 'chamber') {
        filter.type = 'bandpass';
        filter.frequency.value = 180;
        filter.Q.value = 1.8;
      } else if (mode === 'boss') {
        filter.type = 'lowpass';
        filter.frequency.value = 190;
      } else if (mode === 'dream') {
        filter.type = 'bandpass';
        filter.frequency.value = 310;
        filter.Q.value = 1.4;
      } else {
        // morning breeze
        filter.type = 'bandpass';
        filter.frequency.value = 460;
        filter.Q.value = 0.7;
      }

      source.connect(filter);
      filter.connect(this.ambientGain);
      source.start();
      this.noiseNode = source;
      this.filterNode = filter;

      if (mode === 'fireplace') {
        const schedulePop = () => {
          if (this.mode !== 'fireplace' || !this.ctx) return;
          this.playEmberCrackle();
          this.popTimer = setTimeout(schedulePop, 450 + Math.random() * 1400);
        };
        this.popTimer = setTimeout(schedulePop, 700);
      } else if (mode === 'chamber') {
        // 第七夜／織夢室極輕微的心電監測脈衝
        this.monitorTimer = setInterval(() => {
          if (this.mode !== 'chamber' || !this.ctx || this.bgmVolume <= 0) return;
          this.playSoftBeep(880, 0.06, 0.045);
        }, 2200);
      } else if (mode === 'boss') {
        // 心魔戰低沉心跳節拍
        this.monitorTimer = setInterval(() => {
          if (this.mode !== 'boss' || !this.ctx || this.bgmVolume <= 0) return;
          this.playSoftBeep(78, 0.14, 0.16);
        }, 1150);
      } else if (mode === 'dream') {
        // 現代入夢遠方微弱鐘鳴／監測音
        this.monitorTimer = setInterval(() => {
          if (this.mode !== 'dream' || !this.ctx || this.bgmVolume <= 0) return;
          this.playSoftBeep(660, 0.09, 0.032);
        }, 3200);
      }
    }

    playEmberCrackle() {
      if (!this.ctx || this.bgmVolume <= 0) return;
      const now = this.ctx.currentTime;
      const dur = 0.018 + Math.random() * 0.025;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.35));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1800 + Math.random() * 2200;
      const g = this.ctx.createGain();
      g.gain.value = (0.06 + Math.random() * 0.08) * this.bgmVolume;
      src.connect(hp);
      hp.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    }

    playSoftBeep(freq, dur, volScale) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(volScale * this.bgmVolume, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playTone(freq, { type = 'triangle', duration = 0.16, gain = 0.28, slideTo = null, delay = 0 } = {}) {
      if (!this.ctx || this.sfxVolume <= 0) return;
      const start = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      }
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(gain, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playCardHover() {
      this.playTone(420, { type: 'sine', duration: 0.055, gain: 0.08, slideTo: 520 });
    }

    playClick() {
      this.playTone(300, { type: 'triangle', duration: 0.065, gain: 0.14, slideTo: 220 });
    }

    playTypeTick(speakerRole = 'narrator', expr = 'neutral') {
      if (!this.ctx || this.sfxVolume <= 0 || this.isVoicePlaying()) return;
      if (speakerRole === 'lilith') {
        const exprShift = expr === 'happy' ? 48 : expr === 'moved' ? 18 : expr === 'bored' ? -68 : 0;
        const base = 610 + exprShift + (Math.random() * 52 - 26);
        this.playTone(base, { type: 'sine', duration: 0.032, gain: 0.028, slideTo: base * 1.03 });
        this.playTone(base * 1.5, { type: 'triangle', duration: 0.02, gain: 0.011 });
      } else if (speakerRole === 'shadow') {
        const base = 148 + Math.random() * 34;
        this.playTone(base, { type: 'triangle', duration: 0.044, gain: 0.036, slideTo: base * 0.9 });
      } else if (speakerRole === 'protagonist') {
        const base = 295 + Math.random() * 36;
        this.playTone(base, { type: 'triangle', duration: 0.026, gain: 0.026 });
      } else if (speakerRole === 'girl' || speakerRole === 'girl_inner') {
        const base = 710 + Math.random() * 64;
        this.playTone(base, { type: 'sine', duration: 0.034, gain: 0.022 });
      } else {
        this.playTone(465 + Math.random() * 55, { type: 'sine', duration: 0.02, gain: 0.02 });
      }
    }

    playResonanceChime() {
      // 專屬高星故事牌觸動心弦：清澈哥德豎琴共鳴和弦
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, { type: i < 2 ? 'triangle' : 'sine', duration: 0.42, gain: 0.16, delay: i * 0.055 });
      });
    }

    // 四大核彈高潮戲劇性音畫斷點（短暫壓低／驟停 BGM ＋ 心跳／碎裂／白金斬擊／晨光鋼琴單音）
    playDramaticDrop(kind) {
      const prevDuck = this.bgmDuck || 1.0;
      if (kind === 'boss_break') {
        if (this.activeBgmEl && !this.activeBgmEl.paused) {
          this.fadeAudioElement(this.activeBgmEl, 0.01, 90);
          setTimeout(() => {
            if (this.activeBgmEl && !this.activeBgmEl.paused) {
              this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 900);
            }
          }, 760);
        }
        // 銳利白金斬擊 → 玻璃徹底崩裂 → 黎明鐘響
        this.playTone(1320, { type: 'sawtooth', duration: 0.16, gain: 0.24, slideTo: 220 });
        this.playGlassShatter();
        this.playTone(587.33, { type: 'triangle', duration: 0.9, gain: 0.24, delay: 0.26 });
        this.playTone(880, { type: 'sine', duration: 1.05, gain: 0.22, delay: 0.34 });
        this.playTone(1174.66, { type: 'sine', duration: 1.15, gain: 0.18, delay: 0.42 });
      } else if (kind === 'unmask') {
        if (this.activeBgmEl && !this.activeBgmEl.paused) {
          this.fadeAudioElement(this.activeBgmEl, Math.max(0.02, this.getTargetBgmGain() * 0.18), 140);
          setTimeout(() => {
            if (this.activeBgmEl && !this.activeBgmEl.paused) {
              this.fadeAudioElement(this.activeBgmEl, this.getTargetBgmGain(), 750);
            }
          }, 680);
        }
        this.playTone(82, { type: 'sine', duration: 0.22, gain: 0.32, slideTo: 54 });
        this.playTone(74, { type: 'sine', duration: 0.26, gain: 0.24, delay: 0.24, slideTo: 48 });
        this.playTone(698.46, { type: 'sine', duration: 0.65, gain: 0.16, delay: 0.28, slideTo: 880 });
      } else if (kind === 'shatter') {
        this.playTone(92, { type: 'triangle', duration: 0.42, gain: 0.3, slideTo: 42 });
        this.playGlassShatter();
      } else if (kind === 'wake_reveal') {
        if (this.activeBgmEl && !this.activeBgmEl.paused) {
          this.fadeAudioElement(this.activeBgmEl, Math.max(0.03, this.getTargetBgmGain() * 0.35), 240);
          setTimeout(() => {
            if (this.activeBgmEl && !this.activeBgmEl.paused) {
              this.fadeAudioElement(this.activeBgmEl, prevDuck * this.bgmVolume * 0.68, 1200);
            }
          }, 900);
        }
        // 晨光清透鋼琴三音（C5 → E5 → G5 → C6）
        this.playTone(523.25, { type: 'sine', duration: 1.15, gain: 0.18, delay: 0.05 });
        this.playTone(659.25, { type: 'sine', duration: 1.25, gain: 0.15, delay: 0.26 });
        this.playTone(783.99, { type: 'triangle', duration: 1.35, gain: 0.13, delay: 0.48 });
        this.playTone(1046.5, { type: 'sine', duration: 1.6, gain: 0.14, delay: 0.72 });
      }
    }

    playCardPlay() {
      this.playTone(190, { type: 'triangle', duration: 0.11, gain: 0.22, slideTo: 110 });
    }

    playWin(streak = 1) {
      const base = 440 * Math.pow(1.06, Math.min(streak - 1, 5));
      this.playTone(base, { type: 'triangle', duration: 0.26, gain: 0.22 });
      this.playTone(base * 1.25, { type: 'sine', duration: 0.32, gain: 0.18, delay: 0.07 });
      if (streak >= 2) {
        this.playTone(base * 1.5, { type: 'sine', duration: 0.42, gain: 0.2, delay: 0.14 });
      }
    }

    playLose() {
      this.playTone(230, { type: 'sawtooth', duration: 0.18, gain: 0.11, slideTo: 175 });
      this.playTone(165, { type: 'triangle', duration: 0.26, gain: 0.14, delay: 0.09, slideTo: 135 });
    }

    playSkill() {
      this.playTone(330, { type: 'triangle', duration: 0.22, gain: 0.18, slideTo: 660 });
      this.playTone(495, { type: 'sine', duration: 0.28, gain: 0.15, delay: 0.08 });
    }

    playDiscovery() {
      this.playTone(587.33, { type: 'sine', duration: 0.24, gain: 0.18 });
      this.playTone(880, { type: 'sine', duration: 0.36, gain: 0.2, delay: 0.09 });
      this.playTone(1174.66, { type: 'triangle', duration: 0.45, gain: 0.16, delay: 0.18 });
    }

    playChapterBell() {
      this.playTone(146.83, { type: 'triangle', duration: 0.9, gain: 0.26 });
      this.playTone(293.66, { type: 'sine', duration: 0.75, gain: 0.14, delay: 0.04 });
    }

    playBadEnd() {
      this.playTone(130.81, { type: 'sawtooth', duration: 0.95, gain: 0.14, slideTo: 98 });
      this.playTone(155.56, { type: 'triangle', duration: 1.1, gain: 0.18, delay: 0.15, slideTo: 116.54 });
    }

    playPageFlip() {
      this.playTone(360, { type: 'triangle', duration: 0.08, gain: 0.12, slideTo: 580 });
      this.playTone(260, { type: 'sine', duration: 0.09, gain: 0.08, delay: 0.04, slideTo: 210 });
    }

    playGlassCrack(stage = 1) {
      const pitch = 920 + stage * 190;
      this.playTone(pitch, { type: 'sawtooth', duration: 0.06, gain: 0.18, slideTo: pitch * 0.45 });
      this.playTone(pitch * 1.65, { type: 'square', duration: 0.04, gain: 0.12, delay: 0.02, slideTo: 420 });
    }

    playGlassShatter() {
      const freqs = [1800, 1420, 1120, 860, 620, 290, 140];
      freqs.forEach((f, idx) => {
        this.playTone(f, {
          type: idx % 2 === 0 ? 'sawtooth' : 'triangle',
          duration: 0.22 + idx * 0.05,
          gain: 0.18,
          delay: idx * 0.025,
          slideTo: Math.max(65, f * 0.35)
        });
      });
    }

    // Dead by Daylight 風格圓形指針判定音效
    playCheckAppear() {
      this.playTone(698.46, { type: 'sine', duration: 0.09, gain: 0.22 });
      this.playTone(1046.5, { type: 'triangle', duration: 0.14, gain: 0.2, delay: 0.065 });
    }

    playCheckSuccess() {
      this.playTone(587.33, { type: 'triangle', duration: 0.18, gain: 0.26 });
      this.playTone(880, { type: 'sine', duration: 0.28, gain: 0.24, delay: 0.05 });
      this.playTone(1174.66, { type: 'sine', duration: 0.36, gain: 0.22, delay: 0.1 });
    }

    playCheckFail() {
      this.playTone(210, { type: 'sawtooth', duration: 0.16, gain: 0.18, slideTo: 120 });
      this.playTone(135, { type: 'triangle', duration: 0.28, gain: 0.2, delay: 0.07, slideTo: 85 });
    }

    // 夢境像素探索踏板音效（音階隨連續踩對逐階上升／踩錯悶聲／拍門重擊／像素崩解）
    playPadStep(stepIndex = 0) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      const freq = scale[Math.max(0, Math.min(scale.length - 1, Number(stepIndex) || 0))];
      this.playTone(freq, { type: 'triangle', duration: 0.16, gain: 0.24 });
      this.playTone(freq * 1.5, { type: 'sine', duration: 0.22, gain: 0.14, delay: 0.04 });
    }

    playPadWrong() {
      this.playTone(142, { type: 'triangle', duration: 0.15, gain: 0.2, slideTo: 92 });
    }

    playDoorBang() {
      this.playTone(76, { type: 'triangle', duration: 0.22, gain: 0.34, slideTo: 40 });
      this.playTone(118, { type: 'sawtooth', duration: 0.09, gain: 0.14, slideTo: 55 });
    }

    playPixelDeath() {
      const notes = [440, 349.23, 261.63, 185.0, 110.0];
      notes.forEach((f, i) => {
        this.playTone(f, { type: 'sawtooth', duration: 0.16, gain: 0.2, delay: i * 0.065, slideTo: f * 0.72 });
      });
    }

    playDreamClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.playTone(f, { type: 'triangle', duration: 0.34, gain: 0.2, delay: i * 0.08 });
      });
    }
  }

  global.LILITH = global.LILITH || {};
  global.LILITH.AudioEngine = AudioEngine;
})(typeof window !== 'undefined' ? window : globalThis);
