(function (global) {
  'use strict';

  const {
    STORY_DATA,
    WORLD_DATA,
    STORY_EVENTS,
    SVG,
    Storage,
    AudioEngine,
    ExpressionVideoManager,
    LilithEngine
  } = global.LILITH;

  const TITLE_COVERS = {
    empty: {
      src: './assets/cg-homepage-empty.webp',
      label: '尚未開始（空階梯）'
    },
    cloak: {
      src: './assets/cg-homepage-cloak.webp',
      label: '第 1–2 日（斗篷裝）'
    },
    classic: {
      src: './assets/cg-homepage-keyvisual.webp',
      label: '第 3–6 日（經典裝）'
    },
    gown: {
      src: './assets/cg-homepage-gown.webp',
      label: '第 7–8 日（白色晚禮服）'
    }
  };

  class LilithUI {
    constructor() {
      this.config = Storage.getConfig();
      this.engine = new LilithEngine({
        storyData: STORY_DATA,
        worldData: WORLD_DATA,
        storyEvents: STORY_EVENTS
      });
      this.audio = new AudioEngine();
      this.audio.setVolumes({
        bgmVolume: this.config.bgmVolume,
        sfxVolume: this.config.sfxVolume,
        voiceVolume: this.config.voiceVolume
      });
      this._lastVoiceCueKey = '';
      this.videoMgr = null;

      this.typingTimer = null;
      this.typingFullText = '';
      this.typingTargetEl = null;
      this.autoMode = false;
      this.autoTimer = null;
      this.prevScoreCount = 0;
      this.activeModal = null;
      this.galleryTab = 'endings';
      this.devTab = 'endings';
      this.pendingTransitionTimer = null;
      this.dayDialogueOpen = true;
      this.lastDayRendered = null;
      this.skillCheckState = null;
      this.tutorialDismissed = false;
      this.tutSubStep = 0;
      this.tutPhaseKey = '';
      this.confirmCallback = null;
      this.preloadedImages = new Map();
      this.missingCgFiles = new Set();
      this.lastPlayerChoiceEcho = null;
      this.dreamFadeTimer = null;
      this.dreamFadeTimer2 = null;
      this.whiteFadeTimer = null;
      this.whiteFadeTimer2 = null;
      this.notebookTab = 'journal';
      this.notebookPageIndex = 0;
      this.notebookFlipTimer = null;
      this.notebookSelectedItemId = null;
      this.notebookMode = 'browse';
      this.notebookUpcomingNight = null;
      this.notebookContinueCallback = null;
      this.titleCoverOverride = null;
      this.activeTitleCoverStage = null;

      this.cacheDom();
      if (this.engine && typeof this.engine.applyFourStarConfig === 'function') {
        this.engine.applyFourStarConfig(this.config);
      }
      this.initStaticArt();
      this.initVideoStage();
      this.bindEvents();
      this.showTitle();
    }

    cacheDom() {
      const $ = id => document.getElementById(id);
      this.el = {
        screenTitle: $('screen-title'),
        titleBackdrop: $('title-backdrop'),
        titleAmbient: $('title-ambient'),
        titleKickerRose: $('title-kicker-rose'),
        btnStart: $('btn-start'),
        btnMetaNight6: $('btn-meta-night6'),
        btnContinue: $('btn-continue'),
        continueSub: $('continue-sub'),
        btnGallery: $('btn-gallery'),
        gallerySub: $('gallery-sub'),
        btnTrailer: $('btn-trailer'),
        btnConfig: $('btn-config'),
        btnDevToggle: $('btn-dev-toggle'),
        titleBlushEaster: $('title-blush-easter'),
        btnTitleBlushPeek: $('btn-title-blush-peek'),
        titleBlushBubble: $('title-blush-bubble'),

        screenNight: $('screen-night'),
        nightStageWrap: $('night-stage-wrap'),
        videoStage: $('video-stage'),
        nightStoryCg: $('night-story-cg'),
        nightPrologueMask: $('night-prologue-mask'),
        nightBossOverlay: $('night-boss-overlay'),
        nightArchOverlay: $('night-arch-overlay'),
        nightClueBanner: $('night-clue-banner'),
        stageJuiceBanner: $('stage-juice-banner'),
        bossBreakFlash: $('boss-break-flash'),
        hudMoonSlot: $('hud-moon-slot'),
        hudDayFrame: $('hud-day-frame'),
        hudDayLabel: $('hud-day-label'),
        hudNightName: $('hud-night-name'),
        hudSceneSub: $('hud-scene-sub'),
        hudSatWrap: $('hud-sat-wrap'),
        hudSatPct: $('hud-sat-pct'),
        hudAffectionBtn: $('hud-affection-btn'),
        hudTotalRose: $('hud-total-rose'),
        hudHeartVal: $('hud-heart-val'),
        hudSatLabel: $('hud-sat-label'),
        hudProgress: $('hud-progress'),
        hudThemeBadge: $('hud-theme-badge'),
        hudThemeKicker: $('hud-theme-kicker'),
        hudThemeVal: $('hud-theme-val'),
        hudDeckCount: $('hud-deck-count'),
        btnDevNight: $('btn-dev-night'),
        btnNotebookNight: $('btn-notebook-night'),
        btnRules: $('btn-rules'),
        btnNightMenu: $('btn-night-menu'),
        btnToTitle: $('btn-to-title'),
        satBreakFx: $('sat-break-fx'),
        rulesDrawer: $('rules-drawer'),
        btnOpenVisualRules: $('btn-open-visual-rules'),
        rulesSkillsList: $('rules-skills-list'),
        rulesLogList: $('rules-log-list'),
        rulesVisualGuide: $('rules-visual-guide'),
        rvgSvg: $('rvg-svg'),
        rvgCardGoal: $('rvg-card-goal'),
        rvgCardTrump: $('rvg-card-trump'),
        rvgCardCue: $('rvg-card-cue'),
        rvgCardHand: $('rvg-card-hand'),
        rvgGoalTitle: $('rvg-goal-title'),
        rvgGoalDesc: $('rvg-goal-desc'),
        btnRvgClose: $('btn-rvg-close'),
        btnRvgOpenLog: $('btn-rvg-open-log'),
        skillRail: $('skill-rail'),
        nightCueCard: $('night-cue-card'),
        cueCardKicker: $('cue-card-kicker'),
        cueCardPips: $('cue-card-pips'),
        cueCardLabel: $('cue-card-label'),
        cueCardSub: $('cue-card-sub'),
        tutorialDimmer: $('tutorial-dimmer'),
        tutorialCoach: $('tutorial-coach'),
        tutStepBadge: $('tut-step-badge'),
        btnTutDismiss: $('btn-tut-dismiss'),
        tutTitle: $('tut-title'),
        tutBody: $('tut-body'),
        tutActions: $('tut-actions'),
        nightHud: $('night-hud'),
        dialoguePanel: $('dialogue-panel'),
        dialogueSpeaker: $('dialogue-speaker'),
        dialogueYourLine: $('dialogue-your-line'),
        dialogueText: $('dialogue-text'),
        dialogueNextCaret: $('dialogue-next-caret'),
        dialogueIntuition: $('dialogue-intuition'),
        dialogueActionArea: $('dialogue-action-area'),
        btnAuto: $('btn-auto'),
        handDock: $('hand-dock'),

        screenDay: $('screen-day'),
        daySunSlot: $('day-sun-slot'),
        dayTitleName: $('day-title-name'),
        daySceneSub: $('day-scene-sub'),
        dayProgressPill: $('day-progress-pill'),
        btnDevDay: $('btn-dev-day'),
        btnNotebookDay: $('btn-notebook-day'),
        btnDaySave: $('btn-day-save'),
        btnDayTitle: $('btn-day-title'),
        dayHotspots: $('day-hotspots'),
        btnDayNight: $('btn-day-night'),
        dayDialogue: $('day-dialogue'),
        daySpeaker: $('day-speaker'),
        dayText: $('day-text'),
        dayActionArea: $('day-action-area'),

        screenDream: $('screen-dream'),
        dreamBackdrop: $('dream-backdrop'),
        dreamStoryCg: $('dream-story-cg'),
        dreamBadge: $('dream-badge'),
        dreamTitle: $('dream-title'),
        dreamSceneSub: $('dream-scene-sub'),
        btnDevDream: $('btn-dev-dream'),
        btnDreamSave: $('btn-dream-save'),
        btnDreamTitle: $('btn-dream-title'),
        dreamSpeaker: $('dream-speaker'),
        dreamBeatProgress: $('dream-beat-progress'),
        dreamProse: $('dream-prose'),
        dreamChoiceList: $('dream-choice-list'),
        dreamAfterBox: $('dream-after-box'),
        dreamAfterBadge: $('dream-after-badge'),
        dreamAfterNote: $('dream-after-note'),
        dreamActionArea: $('dream-action-area'),

        screenPixelDream: $('screen-pixel-dream'),
        pixelDreamCanvas: $('pixel-dream-canvas'),
        btnPxRelaxed: $('btn-px-relaxed'),
        btnPxRestart: $('btn-px-restart'),
        btnPxDev: $('btn-px-dev'),
        btnPxTitle: $('btn-px-title'),
        pixelDpad: $('pixel-dpad'),
        pixelAmbientToast: $('pixel-ambient-toast'),
        pixelStoryBox: $('pixel-story-box'),
        pixelStorySpeaker: $('pixel-story-speaker'),
        pixelStoryBadge: $('pixel-story-badge'),
        pixelStoryText: $('pixel-story-text'),
        pixelStoryActions: $('pixel-story-actions'),

        overlayKingUnlock: $('overlay-king-unlock'),
        kingUnlockEmblem: $('king-unlock-emblem'),
        kingUnlockKicker: $('king-unlock-kicker'),
        kingUnlockTitle: $('king-unlock-title'),
        kingUnlockLine: $('king-unlock-line'),
        kingUnlockCards: $('king-unlock-cards'),
        btnKingUnlockClose: $('btn-king-unlock-close'),

        screenTheEnd: $('screen-the-end'),
        theEndPetals: $('the-end-petals'),
        theEndPortrait: $('the-end-portrait'),
        theEndHearts: $('the-end-hearts'),
        theEndTitle: $('the-end-title'),
        theEndStage: $('the-end-stage'),
        theEndQuote: $('the-end-quote'),
        theEndRewards: $('the-end-rewards'),
        theEndActions: $('the-end-actions'),
        theEndSkipHint: $('the-end-skip-hint'),

        overlayAffection: $('overlay-affection'),
        btnAffectionBack: $('btn-affection-back'),
        affOutfitTabs: $('aff-outfit-tabs'),
        affCutoutImg: $('aff-cutout-img'),
        affStageFloating: $('aff-stage-floating'),
        affRightScroll: $('aff-right-scroll'),

        screenEscape: $('screen-escape'),
        escapeBackdrop: $('escape-backdrop'),
        escapeKicker: $('escape-kicker'),
        escapeProse: $('escape-prose'),
        escapeActions: $('escape-actions'),

        screenDossier: $('screen-dossier'),
        dossierRoseSeal: $('dossier-rose-seal'),
        dossierCode: $('dossier-code'),
        dossierTabs: $('dossier-tabs'),
        dossierTag: $('dossier-tag'),
        dossierTitle: $('dossier-title'),
        dossierBody: $('dossier-body'),
        dossierPageIndicator: $('dossier-page-indicator'),
        dossierActions: $('dossier-actions'),

        overlayChoice: $('overlay-choice'),
        choiceHeading: $('choice-heading'),
        choiceList: $('choice-list'),
        overlayVnChoice: $('overlay-vn-choice'),
        vnChoiceStack: $('vn-choice-stack'),

        overlaySkillCheck: $('overlay-skill-check'),
        skillCheckKicker: $('skill-check-kicker'),
        skillCheckDial: $('skill-check-dial'),
        scZoneArc: $('sc-zone-arc'),
        scZoneCore: $('sc-zone-core'),
        scNeedleGroup: $('sc-needle-group'),
        scNeedleRotator: $('sc-needle-rotator'),
        scKeycap: $('sc-keycap'),
        scPrompt: $('sc-prompt'),
        skillCheckResult: $('skill-check-result'),

        overlaySkillUnlock: $('overlay-skill-unlock'),
        skillUnlockIcon: $('skill-unlock-icon'),
        skillUnlockTitle: $('skill-unlock-title'),
        skillUnlockDesc: $('skill-unlock-desc'),
        skillUnlockFlavor: $('skill-unlock-flavor'),
        btnCloseSkillUnlock: $('btn-close-skill-unlock'),

        overlayConfirm: $('overlay-confirm'),
        confirmCard: $('confirm-card'),
        confirmKicker: $('confirm-kicker'),
        confirmIcon: $('confirm-icon'),
        confirmTitle: $('confirm-title'),
        confirmDesc: $('confirm-desc'),
        confirmFlavor: $('confirm-flavor'),
        btnConfirmCancel: $('btn-confirm-cancel'),
        btnConfirmOk: $('btn-confirm-ok'),

        screenEnding: $('screen-ending'),
        endingBackdrop: $('ending-backdrop'),
        endingPetals: $('ending-petals'),
        endingEmblem: $('ending-emblem'),
        endingBadge: $('ending-badge'),
        endingTitle: $('ending-title'),
        endingSubtitle: $('ending-subtitle'),
        endingProse: $('ending-prose'),
        endingStats: $('ending-stats'),
        endingActions: $('ending-actions'),

        overlayTransition: $('overlay-transition'),
        transPetals: $('trans-petals'),
        transBadge: $('trans-badge'),
        transTitle: $('trans-title'),
        transSub: $('trans-sub'),

        screenFakeCredits: $('screen-fake-credits'),
        creditsRollStage: $('credits-roll-stage'),
        creditsRollList: $('credits-roll-list'),
        creditsThankyouStage: $('credits-thankyou-stage'),
        creditsCrackLayer: $('credits-crack-layer'),
        creditsThankyouTitle: $('credits-thankyou-title'),
        creditsThankyouSub: $('credits-thankyou-sub'),
        creditsCrackCounter: $('credits-crack-counter'),
        creditsDialogueBox: $('credits-dialogue-box'),
        creditsSpeaker: $('credits-speaker'),
        creditsDialogueText: $('credits-dialogue-text'),
        creditsActionArea: $('credits-action-area'),
        creditsShatterFlash: $('credits-shatter-flash'),

        overlayMetaReward: $('overlay-meta-reward'),
        metaRewardKicker: $('meta-reward-kicker'),
        metaRewardIcon: $('meta-reward-icon'),
        metaRewardTitle: $('meta-reward-title'),
        metaRewardAbility: $('meta-reward-ability'),
        metaRewardDesc: $('meta-reward-desc'),
        metaLetterPanel: $('meta-letter-panel'),
        metaLetterArt: $('meta-letter-art'),
        metaLetterQuote: $('meta-letter-quote'),
        metaLetterSub: $('meta-letter-sub'),
        metaRewardActions: $('meta-reward-actions'),

        screenStayVideo: $('screen-stay-video'),
        stayCinemaVideo: $('stay-cinema-video'),
        stayCinemaSubtitle: $('stay-cinema-subtitle'),

        screenWakeEpilogue: $('screen-wake-epilogue'),
        wakeEpilogueBackdrop: $('wake-epilogue-backdrop'),
        wakeSpeaker: $('wake-speaker'),
        wakeProgress: $('wake-progress'),
        wakeProse: $('wake-prose'),
        wakeActionArea: $('wake-action-area'),

        dreamFadeCurtain: $('dream-fade-curtain'),
        whiteFadeCurtain: $('white-fade-curtain'),

        overlayNotebook: $('overlay-notebook'),
        notebookKicker: $('notebook-kicker'),
        notebookTitle: $('notebook-title'),
        notebookTabJournal: $('notebook-tab-journal'),
        notebookTabItems: $('notebook-tab-items'),
        notebookBook: $('notebook-book'),
        notebookPageLeft: $('notebook-page-left'),
        notebookPageRight: $('notebook-page-right'),
        notebookFlipLeaf: $('notebook-flip-leaf'),
        notebookBody: $('notebook-body'),
        notebookFooter: $('notebook-footer'),
        btnNotebookClose: $('btn-notebook-close'),

        screenTrueCredits: $('screen-true-credits'),
        trueCreditsPetals: $('true-credits-petals'),
        trueCreditsRollStage: $('true-credits-roll-stage'),
        trueCreditsRollList: $('true-credits-roll-list'),
        trueCreditsClosing: $('true-credits-closing'),
        trueCreditsRose: $('true-credits-rose'),
        trueCreditsKicker: $('true-credits-kicker'),
        trueCreditsTitle: $('true-credits-title'),
        trueCreditsSub: $('true-credits-sub'),
        trueCreditsStinger: $('true-credits-stinger'),
        trueCreditsActions: $('true-credits-actions'),

        overlayTrailer: $('overlay-trailer'),
        trailerVideo: $('trailer-video'),
        btnCloseTrailer: $('btn-close-trailer'),

        devSceneBar: $('dev-scene-bar'),
        devSceneInfo: $('dev-scene-info'),
        btnDevPrev: $('btn-dev-prev'),
        btnDevNext: $('btn-dev-next'),
        btnDevCatalog: $('btn-dev-catalog'),

        modalBackdrop: $('modal-backdrop'),
        modalTitle: $('modal-title'),
        modalBody: $('modal-body'),
        btnModalClose: $('btn-modal-close')
      };
    }

    initStaticArt() {
      this.updateTitleCover(this.resolveTitleCoverStage({ metaLocked: false }), { immediate: true });
      this.initTitleAmbient();
      this.el.titleKickerRose.innerHTML = SVG.roseSVG('red', 18);
      this.el.hudTotalRose.innerHTML =
        '<img class="ui-heart-pendant-img" src="./assets/ui/ui-heart-total-pendant.webp" width="28" height="28" alt="" aria-hidden="true">';
      this.el.daySunSlot.innerHTML = SVG.sunBadgeSVG(48);
      this.el.dossierRoseSeal.innerHTML = SVG.roseSVG('blue', 42);
      this.mountImageWithFallback(
        this.el.nightPrologueMask,
        './assets/cg-prologue-beakmask.webp',
        'stage-cg-img prologue-v5-frame',
        SVG.prologueMaskSilhouetteSVG()
      );
      this.mountImageWithFallback(
        this.el.nightBossOverlay,
        './assets/overlay-boss-dracula.png',
        'stage-overlay-img',
        SVG.bossDraculaSilhouetteSVG()
      );
      document.querySelectorAll('.btn-rose-slot').forEach(slot => {
        slot.innerHTML = SVG.roseSVG('red', 24);
      });
      this.preloadCoreSceneAssets();
    }

    preloadCoreSceneAssets() {
      const files = [
        './assets/cg-homepage-empty.webp',
        './assets/cg-homepage-cloak.webp',
        './assets/cg-homepage-keyvisual.webp',
        './assets/cg-homepage-gown.webp',
        './assets/cg-prologue-beakmask.webp',
        './assets/cg-prologue-maskoff.webp',
        './assets/cg-prologue-shy.webp',
        './assets/clue-04-doctor.webp',
        './assets/clue-05-doctor-end.webp',
        './assets/clue-07-dracula-past.webp',
        './assets/clue-08-waltz.webp',
        './assets/cg-lilith-ring-moved.webp',
        './assets/cg-lilith-ring-smile.webp',
        './assets/end-true_wake.webp',
        './assets/dream-01.webp',
        './assets/dream-02.webp',
        './assets/dream-03.webp',
        './assets/dream-04.webp',
        './assets/dream-04-doctor-note.webp',
        './assets/dream-05.webp',
        './assets/dream-06.webp',
        './assets/bg-escape-castle.webp',
        './assets/prop-torn-invitation-letter.png',
        './assets/ui/ui-dialogue-night.webp',
        './assets/ui/ui-dialogue-day.webp',
        './assets/ui/ui-dialogue-dream.webp',
        './assets/ui/ui-nameplate-frame.webp',
        './assets/ui/ui-heart-empty.webp',
        './assets/ui/ui-heart-filled.webp',
        './assets/ui/ui-heart-total-pendant.webp',
        './assets/ui/ui-menu-ribbon-idle.webp',
        './assets/ui/ui-menu-ribbon-hover.webp',
        './assets/ui/ui-card-dark.webp',
        './assets/ui/ui-card-romance.webp',
        './assets/ui/ui-card-warm.webp',
        './assets/ui/ui-card-absurd.webp',
        './assets/ui/ui-card-trump-overlay.webp',
        './assets/ui/ui-cue-bookmark.webp',
        './assets/ui/ui-theme-seal-frame.webp',
        './assets/ui/ui-skillcheck-dial.webp',
        './assets/ui/ui-skillcheck-needle.webp',
        './assets/ui/ui-moon-frame.webp',
        './assets/ui/ui-sun-emblem.webp',
        './assets/ui/ui-hotspot-beacon.webp',
        './assets/ui/ui-modal-grimoire-frame.webp',
        './assets/ui/ui-stage-book-ornament.webp',
        './assets/ui/ui-relic-bloodbag.webp',
        './assets/ui/ui-relic-bookmark.webp',
        './assets/ui/ui-relic-beakmask.webp',
        './assets/ui/ui-relic-invitation.webp'
      ];
      files.forEach(src => {
        if (this.preloadedImages.has(src)) return;
        const img = document.createElement('img');
        img.decoding = 'async';
        img.src = src;
        this.preloadedImages.set(src, img);
      });
    }

    mountImageWithFallback(containerEl, src, imgClass, fallbackHtml) {
      if (containerEl.dataset.mountedSrc === src) return;
      containerEl.dataset.mountedSrc = src;

      // 單一固定圖片層：直接掛載不重複清空，徹底杜絕開頭黑屏與閃爍
      let img = containerEl._staticImg;
      if (!img) {
        containerEl.innerHTML = '';
        img = document.createElement('img');
        img.className = imgClass;
        img.alt = '';
        img.decoding = 'sync';
        img.addEventListener('error', () => {
          containerEl.dataset.mountedSrc = '';
          containerEl._staticImg = null;
          containerEl.innerHTML = fallbackHtml || '';
        });
        containerEl.appendChild(img);
        containerEl._staticImg = img;
      } else {
        img.className = imgClass;
      }
      img.src = src;
    }

    getSpeakerRole(speakerName) {
      const s = String(speakerName || '').trim();
      if (s === '莉莉絲') return 'lilith';
      if (s === '你') return 'protagonist';
      if (s === '旁白') return 'narrator';
      if (s === '少女（內心）') return 'girl_inner';
      if (s === '少女' || s === '黑髮少女') return 'girl';
      if (s === '？？？' || s === '心魔・德古拉' || s === '異常訊號') return 'shadow';
      return 'other';
    }

    applySpeakerStyle(speakerEl, textEl, speakerName) {
      const raw = String(speakerName || '').trim();
      const isNarrator = !raw || raw === '旁白';
      const role = isNarrator ? 'narrator' : this.getSpeakerRole(raw);
      if (speakerEl) {
        speakerEl.textContent = isNarrator ? '' : raw;
        speakerEl.dataset.speakerRole = role;
        speakerEl.classList.toggle('is-narrator-hidden', isNarrator);
      }
      if (textEl) {
        textEl.dataset.speakerRole = role;
      }
    }

    makePlayerChoiceBtn(text, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vn-choice-btn';
      btn.innerHTML = `<span class="vn-choice-tag">你</span><span class="vn-choice-text">${text}</span><span class="vn-choice-arrow">▸</span>`;
      btn.addEventListener('click', () => {
        this.clearCenterPlayerChoice();
        if (onClick) onClick();
      });
      return btn;
    }

    showCenterPlayerChoice(text, onClick, { theme = 'dark' } = {}) {
      if (!this.el.overlayVnChoice || !this.el.vnChoiceStack) return;
      this.el.vnChoiceStack.innerHTML = '';
      this.el.overlayVnChoice.classList.toggle('theme-wake', theme === 'wake');
      this.el.vnChoiceStack.appendChild(this.makePlayerChoiceBtn(text, onClick));
      this.el.overlayVnChoice.classList.remove('hidden');
    }

    clearCenterPlayerChoice() {
      if (this.el.vnChoiceStack) this.el.vnChoiceStack.innerHTML = '';
      if (this.el.overlayVnChoice) {
        this.el.overlayVnChoice.classList.add('hidden');
        this.el.overlayVnChoice.classList.remove('theme-wake', 'theme-rebuttal');
      }
    }

    triggerStageJuice(kind, label = null) {
      const scr = this.el.screenNight;
      if (scr) {
        scr.classList.remove('juice-win', 'juice-resonance', 'juice-lose', 'juice-break');
        void scr.offsetWidth;
        if (kind) scr.classList.add(`juice-${kind}`);
        if (this.stageJuiceClearTimer) clearTimeout(this.stageJuiceClearTimer);
        this.stageJuiceClearTimer = setTimeout(() => {
          scr.classList.remove('juice-win', 'juice-resonance', 'juice-lose', 'juice-break');
        }, 680);
      }
      const banner = this.el.stageJuiceBanner;
      if (banner && label) {
        banner.textContent = label;
        banner.className = `stage-juice-banner kind-${kind || 'win'}`;
        void banner.offsetWidth;
        banner.classList.add('is-popping');
        if (this.stageBannerTimer) clearTimeout(this.stageBannerTimer);
        this.stageBannerTimer = setTimeout(() => {
          banner.classList.add('hidden');
          banner.classList.remove('is-popping');
        }, 1680);
      }
    }

    triggerBossBreakFlash() {
      const fl = this.el.bossBreakFlash;
      if (!fl) return;
      fl.classList.remove('hidden', 'is-flashing');
      void fl.offsetWidth;
      fl.classList.add('is-flashing');
      if (this.bossFlashTimer) clearTimeout(this.bossFlashTimer);
      this.bossFlashTimer = setTimeout(() => {
        fl.classList.add('hidden');
        fl.classList.remove('is-flashing');
      }, 950);
    }

    applyCardPlayJuice(res) {
      if (!res || !res.ok || res.needsSkillCheck) return;
      if (res.serialEvent) {
        Storage.recordSerialProgress(this.engine.serialProgress);
        const ev = res.serialEvent;
        this.audio.playResonanceChime();
        this.triggerStageJuice(
          'resonance',
          `✦ ${ev.kingName} · 第 ${ev.chapterNum}/${ev.chapterTotal} 章《${ev.chapterTitle}》${ev.isKeyChapter ? '（好感 +5）' : ''}`
        );
      } else if (res.satTier === 'sat100' && res.crossedTier) {
        this.audio.playResonanceChime();
        this.triggerStageJuice('resonance', '✦ 滿足度 100% · 防線觸動');
      } else if (res.maskedWin) {
        this.audio.playResonanceChime();
        this.triggerStageJuice('resonance', '✦ 猜心識破 ＋2 好感');
      } else if (res.resonance) {
        this.audio.playResonanceChime();
        this.triggerStageJuice('resonance', '✦ 觸動心弦');
      } else if (res.win && res.streak >= 2) {
        this.triggerStageJuice('win', `✦ 連環共鳴 ×${res.streak}`);
      } else if (res.win) {
        this.triggerStageJuice('win', res.satDelta > 0 ? `+${res.satDelta}%` : '');
      } else if (res.satDelta > 0) {
        this.triggerStageJuice('win', `+${res.satDelta}%`);
      } else {
        this.triggerStageJuice('lose');
      }
      if (res.satTier === 'sat100' && res.crossedTier) {
        this.triggerSatBreakthroughFx();
      }
      this.playCardPlayVoice(res);
    }

    triggerSatBreakthroughFx() {
      const fx = this.el.satBreakFx;
      if (!fx) return;
      fx.innerHTML = '';
      for (let i = 0; i < 18; i++) {
        const p = document.createElement('span');
        p.className = 'sat-break-petal';
        p.style.left = `${10 + Math.random() * 80}%`;
        p.style.top = `${12 + Math.random() * 48}%`;
        p.style.setProperty('--dx', `${(Math.random() - 0.5) * 220}px`);
        p.style.setProperty('--dy', `${-40 - Math.random() * 140}px`);
        p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
        p.style.animationDelay = `${(Math.random() * 0.22).toFixed(2)}s`;
        fx.appendChild(p);
      }
      fx.classList.remove('hidden');
      if (this._satFxTimer) clearTimeout(this._satFxTimer);
      this._satFxTimer = setTimeout(() => {
        fx.classList.add('hidden');
        fx.innerHTML = '';
      }, 1500);
    }

    playVoiceOnce(cueKey, voiceIdOrList, opts = {}) {
      if (!cueKey || this._lastVoiceCueKey === cueKey) return false;
      this._lastVoiceCueKey = cueKey;
      if (Array.isArray(voiceIdOrList)) {
        return this.audio.playVoiceRandom(voiceIdOrList, opts);
      }
      return this.audio.playVoice(voiceIdOrList, opts);
    }

    playCardPlayVoice(res) {
      const snap = res && res.snapshot;
      if (!snap || snap.isPrologue) return;
      if (snap.isBoss) {
        if (res.win && res.streak >= 2 && snap.phase === 'boss_pre') {
          this.audio.playVoice('vo-lilith-gown-moved-01');
        }
        return;
      }
      if (snap.phase !== 'pre') return;

      if (res.resonance) {
        this.audio.playVoice('vo-resonance-gasp');
        return;
      }

      const outfit = snap.outfit || 'classic';
      if (outfit === 'cloak') {
        if (res.win) {
          this.audio.playVoiceRandom(['vo-lilith-calm-win-01', 'vo-lilith-calm-win-02']);
        } else {
          this.audio.playVoice('vo-lilith-calm-lose-01');
        }
      } else if (outfit === 'wedding') {
        if (res.win && (res.viaTrump || res.fromSkillCheck)) {
          this.audio.playVoice('vo-lilith-gown-moved-01');
        } else if (res.win && res.streak >= 2) {
          this.audio.playVoice('vo-lilith-gown-streak-01');
        } else if (res.win) {
          this.audio.playVoiceRandom(['vo-lilith-gown-win-01', 'vo-lilith-gown-win-02']);
        } else {
          this.audio.playVoice('vo-lilith-gown-lose-01');
        }
      } else {
        if (res.win && (res.viaTrump || res.fromSkillCheck)) {
          this.audio.playVoice('vo-lilith-classic-shy-01');
        } else if (res.win && res.streak >= 2) {
          this.audio.playVoice('vo-lilith-classic-streak-01');
        } else if (res.win) {
          this.audio.playVoiceRandom(['vo-lilith-classic-win-01', 'vo-lilith-classic-win-02']);
        } else {
          this.audio.playVoiceRandom(['vo-lilith-classic-lose-01', 'vo-lilith-classic-lose-02']);
        }
      }
    }

    syncNightVoiceCue(snap) {
      if (!snap) return;
      if (snap.phase === 'prologue_intro' && snap.prologueIntroIndex === 3) {
        this.playVoiceOnce('prologue_intro:3', 'vo-prologue-threat');
      } else if (snap.phase === 'prologue_unmask' && snap.prologueUnmaskIndex === 4) {
        this.playVoiceOnce('prologue_unmask:4', 'vo-prologue-unmask');
      } else if (snap.phase === 'pre' && snap.log.length === 0) {
        const retries = (snap.retryCountByNight && snap.retryCountByNight[snap.nightIndex]) || 0;
        const lockedN6 = snap.nightIndex === 5 && !snap.metaInvitationUnlocked && !snap.allSkillsMode;
        if (retries >= 1 && !lockedN6) {
          this.playVoiceOnce(`dejavu:${snap.nightIndex}:${retries}`, 'vo-retry-dejavu');
        }
      } else if (snap.phase === 'respond' && snap.statement) {
        const rKey = `respond:${snap.nightIndex}:${snap.log.length}:${snap.statement.id}`;
        if (snap.statement.maskedTier) {
          this.playVoiceOnce(rKey, 'vo-night4-masked');
        } else if (snap.statement.gentleYield) {
          this.playVoiceOnce(rKey, 'vo-night8-yield');
        } else if (snap.outfit === 'cloak' && snap.log.length % 2 === 0) {
          this.playVoiceOnce(rKey, 'vo-lilith-calm-prompt-01');
        } else if (snap.outfit === 'wedding' && snap.log.length % 2 === 0) {
          this.playVoiceOnce(rKey, 'vo-lilith-gown-sigh-01');
        }
      } else if (snap.phase === 'night_clear' && snap.outfit === 'wedding') {
        this.playVoiceOnce(`night_clear:${snap.nightIndex}`, 'vo-lilith-gown-moved-01');
      } else if (snap.phase === 'true_choice') {
        this.playVoiceOnce('true_choice', 'vo-lilith-gown-sigh-01');
      } else if (snap.phase === 'boss_intro' && snap.bossIntroIndex === 0) {
        this.playVoiceOnce('boss_intro:0', 'vo-boss-intro');
      } else if (snap.phase === 'boss_respond' && snap.statement) {
        this.playVoiceOnce(`boss_respond:${snap.log.length}:${snap.statement.id}`, 'vo-boss-attack');
      } else if (snap.phase === 'boss_rebuttal' && (!snap.bossRebuttalTriedIds || snap.bossRebuttalTriedIds.length === 0)) {
        this.playVoiceOnce('boss_rebuttal:start', 'vo-boss-rebuttal');
      } else if (snap.phase === 'stay_pre' && snap.stayPreIndex === 7) {
        this.playVoiceOnce('stay_pre:7', 'vo-true2-stay-sob');
      }
    }

    renderEndingArtwork(endingId, fallbackSvgHtml) {
      const container = this.el.endingEmblem;
      container.innerHTML = '';
      const frame = document.createElement('div');
      frame.className = 'ending-frame-box';
      const img = document.createElement('img');
      img.className = 'ending-frame-img';
      img.alt = '';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        container.innerHTML = fallbackSvgHtml || '';
      });
      img.src = `./assets/end-${endingId}.webp`;
      frame.appendChild(img);
      container.appendChild(frame);
    }

    initVideoStage() {
      this.videoMgr = new ExpressionVideoManager(this.el.videoStage);
      this.videoMgr.setEnabled(this.config.videoBgEnabled);
      this.videoMgr.setBgSyncEnabled(this.config.bgSyncEnabled !== false);
      this.videoMgr.setTransitionsEnabled(this.config.transitionsEnabled !== false);
      this.videoMgr.setCrispSharpen(Boolean(this.config.crispSharpen));
      this.videoMgr.init();
      this.videoMgr.onStatusChange = () => {
        if (this.activeModal === 'config') this.renderConfigModalBody();
      };
    }

    unlockMediaOnce() {
      this.audio.unlock();
      if (this.videoMgr) this.videoMgr.unlockPlayback();
      if (
        !this._orientationLockAttempted &&
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(pointer: coarse)').matches &&
        window.screen &&
        window.screen.orientation &&
        typeof window.screen.orientation.lock === 'function'
      ) {
        this._orientationLockAttempted = true;
        window.screen.orientation.lock('landscape').catch(() => {});
      }
    }

    bindEvents() {
      const unlockHandler = () => this.unlockMediaOnce();
      document.addEventListener('pointerdown', unlockHandler, { passive: true });
      document.addEventListener('keydown', unlockHandler, { passive: true });

      // 標題選單
      this.el.btnMetaNight6.addEventListener('click', () => {
        this.audio.playChapterBell();
        this.engine.continueFromNight6Meta();
        this.prevScoreCount = 0;
        const n = this.engine.getCurrentNight();
        this.playChapterTransition(
          {
            isDay: false,
            moonPhase: n.moonPhase,
            title: `NIGHT ${n.num} — 破鏡重返`,
            sub: `${n.sceneName} · 攜帶《被撕碎的舞會邀請函》`
          },
          () => {
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase({ immediateExpr: true });
          }
        );
      });
      this.el.btnStart.addEventListener('click', () => {
        this.audio.playClick();
        this.titleCoverOverride = null;
        this.startNewPlaythrough();
      });
      this.el.btnContinue.addEventListener('click', () => {
        this.audio.playClick();
        this.titleCoverOverride = null;
        const auto = Storage.getAuto();
        if (auto && auto.state) {
          this.loadSerializedState(auto.state);
        } else {
          this.openModal('load');
        }
      });
      this.el.btnGallery.addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('gallery');
      });
      this.el.btnTrailer.addEventListener('click', () => {
        this.audio.playClick();
        this.openTrailerOverlay();
      });
      this.el.btnCloseTrailer.addEventListener('click', () => {
        this.audio.playClick();
        this.closeTrailerOverlay();
      });
      this.el.trailerVideo.addEventListener('ended', () => {
        this.closeTrailerOverlay();
      });
      this.el.stayCinemaVideo.addEventListener('ended', () => {
        this.completeStayVideo();
      });
      this.el.stayCinemaVideo.addEventListener('error', () => {
        this.completeStayVideo();
      });
      this.el.stayCinemaVideo.addEventListener('timeupdate', () => {
        this.syncStayVideoSubtitle();
      });
      if (this.el.stayCinemaVideo) {
        this.el.stayCinemaVideo.addEventListener('click', () => {
          if (this.el.stayCinemaVideo.paused) {
            const p = this.el.stayCinemaVideo.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        });
      }
      if (this.el.overlayTransition) {
        this.el.overlayTransition.addEventListener('click', () => {
          if (this.pendingTransitionDone && Date.now() - (this.pendingTransitionStart || 0) >= 220) {
            const done = this.pendingTransitionDone;
            this.pendingTransitionDone = null;
            if (this.pendingTransitionTimer) {
              clearTimeout(this.pendingTransitionTimer);
              this.pendingTransitionTimer = null;
            }
            this.el.overlayTransition.classList.add('hidden');
            done();
          }
        });
      }
      this.el.btnConfig.addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('config');
      });
      this.bindTitleParallax();
      this.el.btnDevToggle.addEventListener('click', () => {
        this.audio.playClick();
        if (!this.config.devMode) {
          this.toggleDevMode(true);
        }
        this.openModal('dev');
      });
      [this.el.btnDevNight, this.el.btnDevDay, this.el.btnDevDream, this.el.btnPxDev].forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.openModal('dev');
        });
      });
      if (this.el.btnPxRelaxed) {
        this.el.btnPxRelaxed.addEventListener('click', () => {
          this.audio.playClick();
          const next = !this.config.pixelRelaxedMode;
          this.config = Storage.saveConfig({ ...this.config, pixelRelaxedMode: next });
          this.el.btnPxRelaxed.classList.toggle('active', next);
          if (this.pixelDream) this.pixelDream.setRelaxedMode(next);
        });
      }
      if (this.el.btnPxRestart) {
        this.el.btnPxRestart.addEventListener('click', () => {
          this.audio.playClick();
          this.hidePixelStoryBox();
          if (this.pixelDream) this.pixelDream.restartCurrentDream();
        });
      }
      if (this.el.pixelStoryText) {
        this.el.pixelStoryText.addEventListener('click', () => {
          if (this.typingTimer) this.finishTypingNow();
        });
      }
      if (this.el.btnPxTitle) {
        this.el.btnPxTitle.addEventListener('click', () => {
          this.audio.playClick();
          Storage.saveAuto(this.engine);
          this.showTitle();
        });
      }
      if (this.el.pixelDpad) {
        this.el.pixelDpad.querySelectorAll('.dpad-btn').forEach(btn => {
          const dx = Number(btn.dataset.dx || 0);
          const dy = Number(btn.dataset.dy || 0);
          const press = e => {
            e.preventDefault();
            if (this.pixelDream) this.pixelDream.setVirtualDpad(dx, dy);
          };
          const release = () => {
            if (this.pixelDream) this.pixelDream.setVirtualDpad(0, 0);
          };
          btn.addEventListener('pointerdown', press);
          btn.addEventListener('pointerup', release);
          btn.addEventListener('pointercancel', release);
          btn.addEventListener('pointerleave', release);
        });
      }
      this.el.btnTutDismiss.addEventListener('click', () => {
        this.audio.playClick();
        this.tutorialDismissed = true;
        this.clearTutorialSpotlights();
        this.el.tutorialCoach.classList.add('hidden');
      });
      if (this.el.btnTitleBlushPeek) {
        const shyLines = [
          '……別一直盯著我看啦。',
          '故事都講完了，你怎麼還站在這裡偷看……',
          '嗯？想再聽一次的話……也不是不行。',
          '臉沒有紅，是壁爐的火太旺了……！',
          '再多待一會兒……可以嗎？我的說書人。'
        ];
        this._blushQuoteIdx = 0;
        this.el.btnTitleBlushPeek.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playResonanceChime();
          this.audio.playVoiceRandom(['vo-react-moved-01', 'vo-react-moved-02', 'vo-react-happy-01']);
          if (this.el.titleBlushBubble) {
            this.el.titleBlushBubble.textContent = shyLines[this._blushQuoteIdx % shyLines.length];
            this._blushQuoteIdx++;
            this.el.titleBlushBubble.classList.remove('hidden');
            this.el.titleBlushEaster.classList.remove('is-blushing');
            void this.el.titleBlushEaster.offsetWidth;
            this.el.titleBlushEaster.classList.add('is-blushing');
          }
        });
      }
      if (this.el.btnKingUnlockClose) {
        this.el.btnKingUnlockClose.addEventListener('click', () => {
          this.audio.playClick();
          if (this.el.overlayKingUnlock) this.el.overlayKingUnlock.classList.add('hidden');
      if (this.el.overlayAffection) this.el.overlayAffection.classList.add('hidden');
          const done = this._kingUnlockOnDone;
          this._kingUnlockOnDone = null;
          if (done) done();
        });
      }
      if (this.el.screenTheEnd) {
        this.el.screenTheEnd.addEventListener('click', e => {
          if (e.target.closest('button')) return;
          if (this.el.theEndSkipHint && !this.el.theEndSkipHint.classList.contains('hidden')) {
            this.audio.playClick();
            this.showTitle();
          }
        });
      }
      this.el.btnDevPrev.addEventListener('click', () => {
        this.audio.playClick();
        this.engine.devStepBeat(-1);
        this.renderCurrentPhase({ immediateExpr: true });
      });
      this.el.btnDevNext.addEventListener('click', () => {
        this.audio.playClick();
        this.engine.devStepBeat(1);
        this.renderCurrentPhase({ immediateExpr: true });
      });
      this.el.btnDevCatalog.addEventListener('click', () => {
        this.audio.playClick();
        this.devTab = 'scenes';
        this.openModal('dev');
      });

      // HUD 按鈕
      if (this.el.btnNotebookNight) {
        this.el.btnNotebookNight.addEventListener('click', () => {
          this.audio.playPageFlip();
          this.openNotebook({ mode: 'browse' });
        });
      }
      if (this.el.btnNotebookDay) {
        this.el.btnNotebookDay.addEventListener('click', () => {
          this.audio.playPageFlip();
          this.openNotebook({ mode: 'browse' });
        });
      }
      if (this.el.btnNotebookClose) {
        this.el.btnNotebookClose.addEventListener('click', () => {
          this.audio.playClick();
          this.closeNotebook();
        });
      }
      if (this.el.notebookTabJournal) {
        this.el.notebookTabJournal.addEventListener('click', () => {
          if (this.notebookTab === 'journal') return;
          this.notebookTab = 'journal';
          this.triggerNotebookFlip('prev');
          this.renderNotebookBody();
        });
      }
      if (this.el.notebookTabItems) {
        this.el.notebookTabItems.addEventListener('click', () => {
          if (this.notebookTab === 'items') return;
          this.notebookTab = 'items';
          this.triggerNotebookFlip('next');
          this.renderNotebookBody();
        });
      }
      if (this.el.overlayNotebook) {
        this.el.overlayNotebook.addEventListener('click', e => {
          if (e.target === this.el.overlayNotebook && this.notebookMode === 'browse') {
            this.audio.playClick();
            this.closeNotebook();
          }
        });
      }
      this.el.btnRules.addEventListener('click', () => {
        this.audio.playClick();
        if (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden')) {
          this.closeRulesVisualGuide();
        } else {
          this.el.rulesDrawer.classList.add('hidden');
          this.openRulesVisualGuide();
        }
      });
      if (this.el.btnOpenVisualRules) {
        this.el.btnOpenVisualRules.addEventListener('click', () => {
          this.audio.playClick();
          this.el.rulesDrawer.classList.add('hidden');
          this.openRulesVisualGuide();
        });
      }
      if (this.el.btnRvgClose) {
        this.el.btnRvgClose.addEventListener('click', () => {
          this.audio.playClick();
          this.closeRulesVisualGuide();
        });
      }
      if (this.el.btnRvgOpenLog) {
        this.el.btnRvgOpenLog.addEventListener('click', () => {
          this.audio.playClick();
          this.closeRulesVisualGuide();
          this.el.rulesDrawer.classList.remove('hidden');
        });
      }
      if (this.el.rulesVisualGuide) {
        this.el.rulesVisualGuide.addEventListener('click', e => {
          if (e.target === this.el.rulesVisualGuide || e.target === this.el.rvgSvg) {
            this.audio.playClick();
            this.closeRulesVisualGuide();
          }
        });
      }
      global.addEventListener('resize', () => {
        if (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden')) {
          this.layoutRulesVisualGuide();
        }
      });
      if (this.el.btnNightMenu) {
        this.el.btnNightMenu.addEventListener('click', () => {
          this.audio.playClick();
          this.openModal('night_menu');
        });
      }
      if (this.el.hudAffectionBtn) {
        this.el.hudAffectionBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.openAffectionScreen();
        });
      }
      if (this.el.btnAffectionBack) {
        this.el.btnAffectionBack.addEventListener('click', () => {
          this.audio.playClick();
          this.closeAffectionScreen();
        });
      }
      if (this.el.hudSatWrap) {
        this.el.hudSatWrap.addEventListener('click', () => {
          const snap = this.engine.getSnapshot();
          if (snap.phase === 'pre' || snap.phase === 'respond' || snap.phase === 'boss_pre' || snap.phase === 'boss_respond') {
            this.audio.playClick();
            this.promptEarlySettle();
          }
        });
      }
      this.el.btnToTitle.addEventListener('click', () => {
        this.audio.playClick();
        Storage.saveAuto(this.engine);
        this.showTitle();
      });
      this.el.btnDaySave.addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('save');
      });
      this.el.btnDayTitle.addEventListener('click', () => {
        this.audio.playClick();
        Storage.saveAuto(this.engine);
        this.showTitle();
      });
      this.el.btnDayNight.addEventListener('click', () => {
        this.audio.playClick();
        this.enterNextNightFromDaytime();
      });
      this.el.dayHotspots.addEventListener('click', e => {
        if (e.target === this.el.dayHotspots && this.dayDialogueOpen) {
          this.dismissDayDialogue();
        }
      });
      this.el.btnDreamSave.addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('save');
      });
      this.el.btnDreamTitle.addEventListener('click', () => {
        this.audio.playClick();
        Storage.saveAuto(this.engine);
        this.showTitle();
      });

      // 無框對話區點擊：打字中立即補完全文；打字結束後點擊整個對話區即往下推進！
      if (this.el.dialoguePanel) {
        this.el.dialoguePanel.addEventListener('click', e => {
          if (e.target && e.target.closest && e.target.closest('button, a, input')) return;
          if (this.typingTimer) {
            this.finishTypingNow();
            return;
          }
          this.advanceDialogueAreaClick();
        });
      }
      this.el.dayText.addEventListener('click', () => {
        if (this.typingTimer) {
          this.finishTypingNow();
        } else if (this.dayDialogueOpen) {
          this.dismissDayDialogue();
        }
      });
      this.el.dreamProse.addEventListener('click', () => {
        if (this.typingTimer) this.finishTypingNow();
      });
      this.el.wakeProse.addEventListener('click', () => {
        if (this.typingTimer) this.finishTypingNow();
      });

      // 同階交鋒：Dead by Daylight 圓形指針判定點擊觸發
      this.el.overlaySkillCheck.addEventListener('pointerdown', e => {
        if (!this.skillCheckState || this.skillCheckState.locked) return;
        e.preventDefault();
        this.attemptSkillCheckHit();
      });

      // 假「謝謝遊玩」畫面點擊碎屏（點 5 下碎裂）
      this.el.screenFakeCredits.addEventListener('click', e => {
        if (this.el.screenFakeCredits.classList.contains('hidden')) return;
        if (e.target && e.target.closest && e.target.closest('#credits-dialogue-box')) return;
        const snap = this.engine.getSnapshot();
        if (snap.phase !== 'fake_credits' || !snap.fakeCreditsReadyToCrack) return;
        this.handleFakeCreditsCrackClick();
      });

      // 快捷系統列
      document.querySelectorAll('.quick-sys-bar button').forEach(btn => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          const act = btn.dataset.sys;
          if (act === 'save') this.openModal('save');
          else if (act === 'load') this.openModal('load');
          else if (act === 'config') this.openModal('config');
          else if (act === 'auto') this.toggleAuto();
          else if (act === 'skip') this.handleSkip();
        });
      });

      // 技能解鎖關閉
      this.el.btnCloseSkillUnlock.addEventListener('click', () => {
        this.audio.playClick();
        this.el.overlaySkillUnlock.classList.add('hidden');
      });

      // 防呆二次確認視窗
      if (this.el.btnConfirmCancel) {
        this.el.btnConfirmCancel.addEventListener('click', () => {
          this.audio.playClick();
          this.closeConfirmDialog();
        });
      }
      if (this.el.btnConfirmOk) {
        this.el.btnConfirmOk.addEventListener('click', () => {
          this.audio.playClick();
          const cb = this.confirmCallback;
          this.closeConfirmDialog();
          if (cb) cb();
        });
      }
      if (this.el.overlayConfirm) {
        this.el.overlayConfirm.addEventListener('click', e => {
          if (e.target === this.el.overlayConfirm) {
            this.audio.playClick();
            this.closeConfirmDialog();
          }
        });
      }

      // 彈窗關閉
      this.el.btnModalClose.addEventListener('click', () => {
        this.audio.playClick();
        this.closeModal();
      });
      this.el.modalBackdrop.addEventListener('click', e => {
        if (e.target === this.el.modalBackdrop) this.closeModal();
      });

      // 鍵盤操作（Space / Enter 推進或指針判定、1–0 快捷選牌、R 開規則、Esc 關視窗）
      document.addEventListener('keydown', e => {
        if (this.skillCheckState) {
          if (!this.skillCheckState.locked && !e.repeat && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            this.attemptSkillCheckHit();
          }
          return;
        }
        if (e.key === 'Escape') {
          if (this.el.overlayAffection && !this.el.overlayAffection.classList.contains('hidden')) {
            this.audio.playClick();
            this.closeAffectionScreen();
          } else if (this.el.overlayNotebook && !this.el.overlayNotebook.classList.contains('hidden')) {
            if (this.notebookMode === 'browse') this.closeNotebook();
          } else if (this.el.overlayConfirm && !this.el.overlayConfirm.classList.contains('hidden')) {
            this.closeConfirmDialog();
          } else if (!this.el.overlayTrailer.classList.contains('hidden')) {
            this.closeTrailerOverlay();
          } else if (this.activeModal) {
            this.closeModal();
          } else if (!this.el.overlaySkillUnlock.classList.contains('hidden')) {
            this.el.overlaySkillUnlock.classList.add('hidden');
          } else if (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden')) {
            this.closeRulesVisualGuide();
          } else if (!this.el.rulesDrawer.classList.contains('hidden')) {
            this.el.rulesDrawer.classList.add('hidden');
          } else if (!this.el.screenDay.classList.contains('hidden') && this.dayDialogueOpen) {
            this.dismissDayDialogue();
          }
          return;
        }
        if (this.activeModal || (this.el.overlayAffection && !this.el.overlayAffection.classList.contains('hidden')) || (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden')) || (this.el.overlayNotebook && !this.el.overlayNotebook.classList.contains('hidden')) || !this.el.overlaySkillUnlock.classList.contains('hidden') || (this.el.overlayConfirm && !this.el.overlayConfirm.classList.contains('hidden'))) {
          if (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden') && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            this.audio.playClick();
            this.closeRulesVisualGuide();
          }
          return;
        }
        if (!this.el.overlayTransition.classList.contains('hidden')) return;
        if (this.el.whiteFadeCurtain && !this.el.whiteFadeCurtain.classList.contains('hidden')) return;
        if (this.el.screenPixelDream && !this.el.screenPixelDream.classList.contains('hidden')) {
          if (this.el.pixelStoryBox && !this.el.pixelStoryBox.classList.contains('hidden') && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            if (this.typingTimer) {
              this.finishTypingNow();
              return;
            }
            const btn = this.el.pixelStoryActions && this.el.pixelStoryActions.querySelector('button');
            if (btn && !btn.disabled) btn.click();
          }
          return;
        }

        const snap = this.engine.getSnapshot();
        if (e.key === 'r' || e.key === 'R') {
          if (!this.el.screenNight.classList.contains('hidden')) {
            if (this.el.rulesVisualGuide && !this.el.rulesVisualGuide.classList.contains('hidden')) {
              this.closeRulesVisualGuide();
            } else {
              this.el.rulesDrawer.classList.add('hidden');
              this.openRulesVisualGuide();
            }
          }
          return;
        }

        if (e.key === ' ' || e.key === 'Enter') {
          if (snap.phase === 'title' || snap.phase === 'ending' || snap.phase === 'true_choice' || snap.phase === 'dream_choice' || snap.phase === 'boss_rebuttal') return;
          e.preventDefault();
          if (this.typingTimer) {
            this.finishTypingNow();
            return;
          }
          let primaryBtn = null;
          if (this.el.overlayVnChoice && !this.el.overlayVnChoice.classList.contains('hidden')) {
            primaryBtn = this.el.vnChoiceStack.querySelector('.vn-choice-btn');
          } else if (!this.el.screenNight.classList.contains('hidden')) {
            primaryBtn = this.el.dialogueActionArea.querySelector('.primary-action-btn, .vn-choice-btn');
            if (!primaryBtn) {
              this.advanceDialogueAreaClick();
              return;
            }
          } else if (!this.el.screenDay.classList.contains('hidden')) {
            if (this.dayDialogueOpen) {
              this.dismissDayDialogue();
              return;
            }
          } else if (!this.el.screenDream.classList.contains('hidden')) {
            primaryBtn = this.el.dreamActionArea.querySelector('button');
          } else if (!this.el.screenWakeEpilogue.classList.contains('hidden')) {
            primaryBtn =
              this.el.wakeActionArea.querySelector('.primary-action-btn') ||
              this.el.wakeActionArea.querySelector('button');
          } else if (!this.el.screenEscape.classList.contains('hidden')) {
            primaryBtn = this.el.escapeActions.querySelector('button');
          } else if (!this.el.screenDossier.classList.contains('hidden')) {
            primaryBtn = this.el.dossierActions.querySelector('.primary');
          }
          if (primaryBtn && !primaryBtn.disabled) primaryBtn.click();
          return;
        }

        // 數字鍵 1–9, 0 選第 1–10 張手牌
        const canPickCard =
          snap.phase === 'respond' ||
          snap.phase === 'prologue_respond' ||
          snap.phase === 'boss_respond' ||
          snap.phase === 'discard';
        if (!this.el.screenNight.classList.contains('hidden') && canPickCard) {
          const digit = e.key === '0' ? 9 : /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
          if (digit >= 0 && digit < snap.hand.length) {
            const cardBtn = this.el.handDock.querySelectorAll('.story-card')[digit];
            if (cardBtn && !cardBtn.disabled) cardBtn.click();
          }
        }
      });
    }

    // =========================================================================
    // 畫面切換與章節轉場
    // =========================================================================
    cancelPendingChapterTransition() {
      if (this.pendingTransitionTimer) {
        clearTimeout(this.pendingTransitionTimer);
        this.pendingTransitionTimer = null;
      }
      this.pendingTransitionDone = null;
      if (this.el.overlayTransition) {
        this.el.overlayTransition.classList.add('hidden');
      }
    }

    hideAllScreens(keepScreen = null) {
      this.cancelPendingChapterTransition();
      if (this.pixelDream && keepScreen !== this.el.screenPixelDream) {
        this.pixelDream.stop();
      }
      const screens = [
        this.el.screenTitle,
        this.el.screenNight,
        this.el.screenDay,
        this.el.screenDream,
        this.el.screenPixelDream,
        this.el.screenEscape,
        this.el.screenDossier,
        this.el.screenEnding,
        this.el.screenFakeCredits,
        this.el.screenStayVideo,
        this.el.screenWakeEpilogue,
        this.el.screenTrueCredits,
        this.el.screenTheEnd
      ];
      screens.forEach(s => {
        if (s && s !== keepScreen) s.classList.add('hidden');
      });
      if (keepScreen) keepScreen.classList.remove('hidden');
      if (this.el.screenPixelDream && keepScreen !== this.el.screenPixelDream) {
        this.el.screenPixelDream.classList.remove('is-pixel-ending');
      }
      if (this.el.overlayKingUnlock) this.el.overlayKingUnlock.classList.add('hidden');
      if (this.el.overlayAffection) this.el.overlayAffection.classList.add('hidden');
      if (Array.isArray(this._theEndTimers)) {
        this._theEndTimers.forEach(t => clearTimeout(t));
        this._theEndTimers = [];
      }

      this.el.overlayMetaReward.classList.add('hidden');
      this.el.overlayChoice.classList.add('hidden');
      this.closeNotebook();
      this.clearCenterPlayerChoice();
      this.closeConfirmDialog();
      if (keepScreen !== this.el.screenStayVideo) this.stopStayVideoPlayback();
      this.cancelSkillCheckUI();
      if (this.creditsRollTimer) {
        clearTimeout(this.creditsRollTimer);
        this.creditsRollTimer = null;
      }
      if (this.trueCreditsTimer) {
        clearTimeout(this.trueCreditsTimer);
        this.trueCreditsTimer = null;
      }
      this.el.rulesDrawer.classList.add('hidden');
      this.closeRulesVisualGuide({ markSeen: false });
      this.el.screenNight.classList.remove('boss-mode');
      const dlgPanel = document.getElementById('dialogue-panel');
      if (dlgPanel) dlgPanel.classList.remove('choice-active');
      if (keepScreen !== this.el.screenNight) {
        this.clearTutorialSpotlights();
        this.el.tutorialDimmer.classList.add('hidden');
        this.el.tutorialCoach.classList.add('hidden');
        this.lastPlayerChoiceEcho = null;
      }
      this.clearAutoTimer();
    }

    resolveTitleCoverStage({ metaLocked = false } = {}) {
      if (this.titleCoverOverride && TITLE_COVERS[this.titleCoverOverride]) {
        return this.titleCoverOverride;
      }
      return Storage.getTitleCoverStage({ metaLocked, engine: this.engine });
    }

    initTitleAmbient() {
      const host = this.el.titleAmbient;
      if (!host || host._ambientBuilt) return;
      host._ambientBuilt = true;

      const petalSvg =
        '<svg viewBox="0 0 28 22" aria-hidden="true"><path class="petal-fill" d="M3 13 C6 4 17 1 25 6 C24 15 16 20 8 18 C5 17 3 15 3 13 Z"/><path class="petal-highlight" d="M8 10 C12 6 18 5 22 7 C18 9 13 11 8 10 Z"/></svg>';
      const petals = [
        { x: '43%', sz: '28px', dur: '17s', delay: '-4.2s', dxm: '-44px', dxe: '-96px', r0: '15deg', r1: '130deg', r2: '260deg', op: '0.92', cls: '' },
        { x: '58%', sz: '33px', dur: '20s', delay: '-9.6s', dxm: '-62px', dxe: '-138px', r0: '-20deg', r1: '115deg', r2: '245deg', op: '0.94', cls: 'petal-pearl' },
        { x: '84%', sz: '26px', dur: '16s', delay: '-2.6s', dxm: '-54px', dxe: '-120px', r0: '40deg', r1: '185deg', r2: '320deg', op: '0.88', cls: '' },
        { x: '37%', sz: '24px', dur: '21s', delay: '-13.2s', dxm: '-34px', dxe: '-78px', r0: '-10deg', r1: '125deg', r2: '250deg', op: '0.86', cls: 'stage-extra petal-pearl' },
        { x: '68%', sz: '30px', dur: '18.5s', delay: '-6.8s', dxm: '-58px', dxe: '-132px', r0: '25deg', r1: '160deg', r2: '295deg', op: '0.92', cls: 'stage-extra' },
        { x: '76%', sz: '27px', dur: '19.5s', delay: '-14.4s', dxm: '-60px', dxe: '-136px', r0: '-35deg', r1: '105deg', r2: '235deg', op: '0.90', cls: 'stage-extra stage-late petal-pearl' },
        { x: '93%', sz: '25px', dur: '15.5s', delay: '-5.0s', dxm: '-68px', dxe: '-148px', r0: '12deg', r1: '150deg', r2: '285deg', op: '0.86', cls: 'stage-extra stage-late' }
      ];
      const motes = [
        { x: '50%', y0: '16%', sz: '4px', dur: '13s', delay: '-3s', dxm: '12px', dxe: '-8px', op: '0.58', cls: '' },
        { x: '59%', y0: '28%', sz: '3px', dur: '16s', delay: '-9s', dxm: '-14px', dxe: '10px', op: '0.52', cls: '' },
        { x: '67%', y0: '12%', sz: '4px', dur: '14.5s', delay: '-5s', dxm: '16px', dxe: '-12px', op: '0.62', cls: 'mote-crimson' },
        { x: '73%', y0: '36%', sz: '5px', dur: '18s', delay: '-12s', dxm: '-10px', dxe: '14px', op: '0.55', cls: '' },
        { x: '79%', y0: '10%', sz: '4px', dur: '12.5s', delay: '-2s', dxm: '10px', dxe: '-14px', op: '0.60', cls: 'mote-crimson' },
        { x: '85%', y0: '24%', sz: '3px', dur: '15s', delay: '-7.5s', dxm: '-16px', dxe: '8px', op: '0.50', cls: '' },
        { x: '91%', y0: '18%', sz: '4px', dur: '17s', delay: '-13s', dxm: '14px', dxe: '-10px', op: '0.54', cls: 'mote-crimson' },
        { x: '63%', y0: '42%', sz: '3px', dur: '15.5s', delay: '-1s', dxm: '12px', dxe: '-6px', op: '0.48', cls: '' },
        { x: '43%', y0: '22%', sz: '3px', dur: '19s', delay: '-10s', dxm: '-8px', dxe: '12px', op: '0.42', cls: '' }
      ];

      host.innerHTML = `
        <div class="title-moon-glow"></div>
        <div class="title-stair-glow"></div>
        <div class="title-ambient-particles">
          ${petals
            .map(
              p =>
                `<span class="title-petal ${p.cls}" style="--x:${p.x};--sz:${p.sz};--dur:${p.dur};--delay:${p.delay};--dx-mid:${p.dxm};--dx-end:${p.dxe};--r0:${p.r0};--r1:${p.r1};--r2:${p.r2};--max-op:${p.op}">${petalSvg}</span>`
            )
            .join('')}
          ${motes
            .map(
              m =>
                `<span class="title-mote ${m.cls}" style="--x:${m.x};--y0:${m.y0};--sz:${m.sz};--dur:${m.dur};--delay:${m.delay};--dx-mid:${m.dxm};--dx-end:${m.dxe};--max-op:${m.op}"></span>`
            )
            .join('')}
        </div>
      `;
    }

    bindTitleParallax() {
      const screen = this.el.screenTitle;
      if (!screen || typeof screen.addEventListener !== 'function') return;
      const setOffset = (nx, ny) => {
        const bgX = (-nx * 9).toFixed(1) + 'px';
        const bgY = (-ny * 5).toFixed(1) + 'px';
        const fgX = (-nx * 15).toFixed(1) + 'px';
        const fgY = (-ny * 9).toFixed(1) + 'px';
        if (this.el.titleBackdrop && this.el.titleBackdrop.style && typeof this.el.titleBackdrop.style.setProperty === 'function') {
          this.el.titleBackdrop.style.setProperty('--title-px', bgX);
          this.el.titleBackdrop.style.setProperty('--title-py', bgY);
        }
        if (this.el.titleAmbient && this.el.titleAmbient.style && typeof this.el.titleAmbient.style.setProperty === 'function') {
          this.el.titleAmbient.style.setProperty('--title-fg-px', fgX);
          this.el.titleAmbient.style.setProperty('--title-fg-py', fgY);
        }
      };
      screen.addEventListener('pointermove', e => {
        if (screen.classList.contains('hidden')) return;
        const w = window.innerWidth || 1920;
        const h = window.innerHeight || 1080;
        const nx = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
        setOffset(nx, ny);
      });
      screen.addEventListener('pointerleave', () => setOffset(0, 0));
    }

    ensureTitleCoverSlots() {
      const container = this.el.titleBackdrop;
      if (container._titleSlots) return container._titleSlots;
      container.innerHTML = '';
      const parallaxWrap = document.createElement('div');
      parallaxWrap.className = 'title-art-parallax';
      const breatheWrap = document.createElement('div');
      breatheWrap.className = 'title-art-breathe';
      const s0 = document.createElement('img');
      const s1 = document.createElement('img');
      [s0, s1].forEach(img => {
        img.className = 'title-art-img';
        img.alt = '';
        img.decoding = 'sync';
        img.style.opacity = '0';
        img.style.zIndex = '1';
        breatheWrap.appendChild(img);
      });
      parallaxWrap.appendChild(breatheWrap);
      container.appendChild(parallaxWrap);
      container._titleSlots = [s0, s1];
      container._titleFront = 0;
      container._titleCurrentSrc = '';
      return container._titleSlots;
    }

    updateTitleCover(stage, { immediate = false } = {}) {
      const key = TITLE_COVERS[stage] ? stage : 'empty';
      const info = TITLE_COVERS[key];
      const container = this.el.titleBackdrop;
      this.activeTitleCoverStage = key;
      container.dataset.coverStage = key;
      this.el.screenTitle.dataset.coverStage = key;

      const slots = this.ensureTitleCoverSlots();
      const reqId = (container._titleReqId || 0) + 1;
      container._titleReqId = reqId;

      if (container._titleCurrentSrc === info.src) return;

      const frontIdx = container._titleFront || 0;
      const backIdx = container._titleCurrentSrc ? 1 - frontIdx : 0;
      const frontImg = slots[frontIdx];
      const backImg = slots[backIdx];

      const applyImmediate = immediate || !container._titleCurrentSrc || typeof requestAnimationFrame !== 'function';
      backImg.style.transition = 'none';
      backImg.style.opacity = applyImmediate ? '1' : '0';
      backImg.style.zIndex = '2';
      if (frontImg !== backImg) {
        frontImg.style.zIndex = '1';
      }

      let settled = false;
      const reveal = () => {
        if (settled || container._titleReqId !== reqId) return;
        settled = true;
        container._titleCurrentSrc = info.src;
        container._titleFront = backIdx;
        if (applyImmediate) {
          backImg.style.transition = 'none';
          backImg.style.opacity = '1';
          if (frontImg !== backImg) {
            frontImg.style.transition = 'none';
            frontImg.style.opacity = '0';
          }
        } else {
          requestAnimationFrame(() => {
            if (container._titleReqId !== reqId) return;
            backImg.style.transition = 'opacity 0.42s ease-out';
            backImg.style.opacity = '1';
          });
          setTimeout(() => {
            if (container._titleReqId !== reqId) return;
            frontImg.style.transition = 'none';
            frontImg.style.opacity = '0';
          }, 460);
        }
      };

      const onReady = () => {
        if (settled || container._titleReqId !== reqId) return;
        if (typeof backImg.decode === 'function') {
          backImg.decode().then(reveal, reveal);
        } else {
          reveal();
        }
      };

      backImg.onload = onReady;
      backImg.onerror = () => {
        if (container._titleReqId !== reqId) return;
        container._titleSlots = null;
        container._titleCurrentSrc = '';
        container.innerHTML = SVG.titleBackdropSVG();
      };
      backImg.src = info.src;
      if (applyImmediate) {
        container._titleCurrentSrc = info.src;
        container._titleFront = backIdx;
        if (frontImg !== backImg) {
          frontImg.style.transition = 'none';
          frontImg.style.opacity = '0';
        }
      } else if (backImg.complete && backImg.naturalWidth > 0) {
        onReady();
      }
    }

    refreshTitleCover({ metaLocked = false, immediate = false } = {}) {
      const stage = this.resolveTitleCoverStage({ metaLocked });
      this.updateTitleCover(stage, { immediate });
    }

    showTitle({ metaLocked = false, showRewardPopup = false } = {}) {
      this.clearDreamFadeTimers();
      this.clearWhiteFadeTimers();
      if (this.el.dreamFadeCurtain) this.el.dreamFadeCurtain.classList.add('hidden');
      if (this.el.whiteFadeCurtain) this.el.whiteFadeCurtain.classList.add('hidden');
      this.hideAllScreens(this.el.screenTitle);
      this.audio.stopVoice();
      this._lastVoiceCueKey = '';
      this.el.devSceneBar.classList.add('hidden');
      const locked = Boolean(metaLocked || this.engine.metaTitleLockNight6);
      this.audio.setAmbientMode('silent');
      this.audio.setBgmDuck(1.0);
      this.audio.setBgmStage(locked ? 'silent' : 'title');

      this.refreshTitleCover({ metaLocked: locked });
      this.el.btnMetaNight6.classList.toggle('hidden', !locked);
      this.el.btnStart.disabled = locked;
      this.el.btnGallery.disabled = locked;
      this.el.btnTrailer.disabled = locked;
      this.el.btnConfig.disabled = locked;

      const auto = Storage.getAuto();
      const hasSave = Storage.hasAnySave();
      this.el.btnContinue.disabled = locked || !hasSave;
      this.el.continueSub.textContent = locked
        ? '請先從第六晚繼續'
        : auto
          ? `${auto.nightName} · 心動 ${auto.heart}`
          : hasSave
            ? '讀取存檔欄位'
            : '尚無存檔';

      const meta = this.getEffectiveMeta();
      const totalEnd = WORLD_DATA.GALLERY_ENDINGS.length;
      this.el.gallerySub.textContent = `結局 ${meta.unlockedEndings.length}/${totalEnd} · 記憶 ${meta.discoveredMemories.length}/16`;
      if (this.el.titleBlushEaster) {
        const showBlush = Boolean(meta.theEndComplete && !locked);
        this.el.titleBlushEaster.classList.toggle('hidden', !showBlush);
        if (this.el.titleBlushBubble) this.el.titleBlushBubble.classList.add('hidden');
      }
      this.syncDevModeUI();

      if (showRewardPopup) {
        this.showMetaInvitationRewardModal();
      }
    }

    getEffectiveMeta() {
      if (this.config.devMode) {
        return Storage.buildFullUnlockedMeta({
          storyData: STORY_DATA,
          worldData: WORLD_DATA,
          storyEvents: STORY_EVENTS
        });
      }
      return Storage.getMeta();
    }

    toggleDevMode(enabled) {
      this.config = Storage.saveConfig({ ...this.config, devMode: Boolean(enabled) });
      this.syncDevModeUI();
      if (!this.el.screenTitle.classList.contains('hidden')) {
        const meta = this.getEffectiveMeta();
        this.el.gallerySub.textContent = `結局 ${meta.unlockedEndings.length}/${WORLD_DATA.GALLERY_ENDINGS.length} · 記憶 ${meta.discoveredMemories.length}/16`;
      }
    }

    syncDevModeUI() {
      const on = Boolean(this.config.devMode);
      this.el.btnDevToggle.classList.toggle('active', on);
      this.el.btnDevToggle.textContent = on ? 'DEV ON · 開發者總控台' : 'DEV · 開發者模式';
      this.el.btnDevNight.classList.toggle('hidden', !on);
      this.el.btnDevDay.classList.toggle('hidden', !on);
      this.el.btnDevDream.classList.toggle('hidden', !on);
      if (this.el.btnPxDev) this.el.btnPxDev.classList.toggle('hidden', !on);
      if (!on) {
        this.el.devSceneBar.classList.add('hidden');
      } else {
        this.renderDevSceneBar(this.engine.getSnapshot());
      }
    }

    renderDevSceneBar(snap) {
      if (!this.config.devMode) {
        this.el.devSceneBar.classList.add('hidden');
        return;
      }
      let label = null;
      let idx = 0;
      let total = 0;
      if (snap.phase === 'prologue_intro') {
        label = '序章・鳥嘴面具審問';
        idx = snap.prologueIntroIndex || 0;
        total = STORY_EVENTS.PROLOGUE.intro.length;
      } else if (snap.phase === 'prologue_unmask') {
        label = '序章・揭下面具與害羞';
        idx = snap.prologueUnmaskIndex || 0;
        total = STORY_EVENTS.PROLOGUE.unmaskBeats.length;
      } else if (snap.phase === 'intro' && snap.introTotal > 0) {
        label = `${snap.night.name} 開場`;
        idx = snap.introIndex || 0;
        total = snap.introTotal;
      } else if (snap.phase === 'clue' && snap.activeClue) {
        label = snap.activeClue.title;
        idx = snap.clueBeatIndex || 0;
        total = snap.activeClue.beats.length;
      } else if (snap.phase === 'dream' && snap.activeDream) {
        label = snap.activeDream.title;
        idx = snap.dreamBeatIndex || 0;
        total = snap.activeDream.beats.length;
      } else if (snap.phase === 'dream_after' && snap.activeDream) {
        label = `${snap.activeDream.title} · 選項回饋`;
        idx = snap.dreamAfterBeatIndex || 0;
        total = snap.dreamAfterTotal || 1;
      } else if (snap.phase === 'boss_intro') {
        label = 'BOSS 心魔德古拉開場';
        idx = snap.bossIntroIndex || 0;
        total = STORY_EVENTS.BOSS_DRACULA.intro.length;
      } else if (snap.phase === 'stay_pre') {
        label = '真結局二・闔書對話';
        idx = snap.stayPreIndex || 0;
        total = STORY_EVENTS.TRUE_END_CINEMA.stayPreBeats.length;
      } else if (snap.phase === 'wake_epilogue') {
        label = '真結局一・醫院甦醒特別演出';
        idx = snap.wakeEpilogueIndex || 0;
        total = STORY_EVENTS.TRUE_END_CINEMA.wakeEpilogueBeats.length;
      }

      if (!label) {
        this.el.devSceneBar.classList.add('hidden');
        return;
      }
      const cgTag = snap.activeCgFile ? ` · ${snap.activeCgFile}` : '';
      this.el.devSceneInfo.textContent = `DEV｜${label}（${idx + 1}/${total}）${cgTag}`;
      this.el.btnDevPrev.disabled = idx <= 0;
      this.el.btnDevNext.disabled = idx >= total - 1;
      this.el.devSceneBar.classList.remove('hidden');
    }

    clearDreamFadeTimers() {
      if (this.dreamFadeTimer) {
        clearTimeout(this.dreamFadeTimer);
        this.dreamFadeTimer = null;
      }
      if (this.dreamFadeTimer2) {
        clearTimeout(this.dreamFadeTimer2);
        this.dreamFadeTimer2 = null;
      }
    }

    clearWhiteFadeTimers() {
      if (this.whiteFadeTimer) {
        clearTimeout(this.whiteFadeTimer);
        this.whiteFadeTimer = null;
      }
      if (this.whiteFadeTimer2) {
        clearTimeout(this.whiteFadeTimer2);
        this.whiteFadeTimer2 = null;
      }
    }

    // 真結局一緩慢白光過渡：全畫面柔和泛白 → 於白光中靜靜切換畫面 → 慢慢褪去露出下一幕
    playWhiteFadeTransition(onMidWhite, { slow = false } = {}) {
      this.clearWhiteFadeTimers();
      const curtain = this.el.whiteFadeCurtain;
      if (!curtain) {
        if (onMidWhite) onMidWhite();
        return;
      }
      const inMs = slow ? 1380 : 1050;
      const holdMs = slow ? 520 : 340;
      const outMs = slow ? 1850 : 1500;
      curtain.classList.remove('hidden', 'is-bright', 'is-revealing', 'is-slow');
      if (slow) curtain.classList.add('is-slow');
      void curtain.offsetWidth;
      curtain.classList.add('is-bright');

      this.whiteFadeTimer = setTimeout(() => {
        this.whiteFadeTimer = null;
        if (onMidWhite) onMidWhite();
        this.whiteFadeTimer2 = setTimeout(() => {
          curtain.classList.remove('is-bright');
          curtain.classList.add('is-revealing');
          this.whiteFadeTimer2 = setTimeout(() => {
            this.whiteFadeTimer2 = null;
            curtain.classList.remove('is-revealing', 'is-slow');
            curtain.classList.add('hidden');
          }, outMs);
        }, holdMs);
      }, inMs);
    }

    // 入夢轉場：畫面先緩緩暗成黑幕，於黑暗中切入夢境再緩緩亮起
    playDreamFadeTransition(onMidDark) {
      this.clearDreamFadeTimers();
      const curtain = this.el.dreamFadeCurtain;
      if (!curtain) {
        if (onMidDark) onMidDark();
        return;
      }
      curtain.classList.remove('hidden', 'is-waking', 'is-dark');
      void curtain.offsetWidth;
      curtain.classList.add('is-dark');

      this.dreamFadeTimer = setTimeout(() => {
        this.dreamFadeTimer = null;
        if (onMidDark) onMidDark();
        curtain.classList.remove('is-dark');
        curtain.classList.add('is-waking');
        this.dreamFadeTimer2 = setTimeout(() => {
          this.dreamFadeTimer2 = null;
          curtain.classList.remove('is-waking');
          curtain.classList.add('hidden');
        }, 1280);
      }, 540);
    }

    playChapterTransition({ isDay, moonPhase, title, sub }, onComplete) {
      if (this.pendingTransitionTimer) clearTimeout(this.pendingTransitionTimer);
      this.audio.playChapterBell();

      this.el.transBadge.innerHTML = isDay ? SVG.sunBadgeSVG(92) : SVG.moonBadgeSVG(moonPhase || 1, 92);
      this.el.transTitle.textContent = title;
      this.el.transSub.textContent = sub;

      // 依規劃：章節轉場花瓣掃過
      this.el.transPetals.innerHTML = '';
      for (let i = 0; i < 14; i++) {
        const p = document.createElement('div');
        p.className = 'sweep-petal';
        p.style.top = `${6 + Math.random() * 78}%`;
        p.style.left = `${-5 - Math.random() * 15}%`;
        p.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
        p.style.animationDuration = `${(0.95 + Math.random() * 0.45).toFixed(2)}s`;
        this.el.transPetals.appendChild(p);
      }

      this.el.overlayTransition.classList.remove('hidden');
      this.pendingTransitionStart = Date.now();
      this.pendingTransitionDone = onComplete || null;
      this.pendingTransitionTimer = setTimeout(() => {
        const done = this.pendingTransitionDone;
        this.pendingTransitionDone = null;
        this.pendingTransitionTimer = null;
        this.el.overlayTransition.classList.add('hidden');
        if (done) done();
      }, 1350);
    }

    startNewPlaythrough() {
      this.engine.startNewGame({ allSkillsMode: this.config.allSkillsMode, skipPrologue: false });
      this.prevScoreCount = 0;
      this.lastDayRendered = null;
      this.tutorialDismissed = false;
      this.playChapterTransition(
        {
          isDay: false,
          moonPhase: 1,
          title: 'PROLOGUE — 監牢審判',
          sub: '古堡地牢'
        },
        () => {
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase({ immediateExpr: true });
        }
      );
    }

    loadSerializedState(stateObj) {
      if (!this.engine.deserialize(stateObj)) return;
      this.prevScoreCount = this.engine.scorePile.length;
      this.closeModal();
      this.renderCurrentPhase({ immediateExpr: true });
    }

    renderCurrentPhase(opts = {}) {
      const snap = this.engine.getSnapshot();
      if (snap.phase === 'title') {
        this.showTitle();
      } else if (snap.phase === 'meta_title_locked') {
        this.showTitle({ metaLocked: true, showRewardPopup: Boolean(opts.showRewardPopup) });
      } else if (snap.phase === 'fake_credits') {
        this.renderFakeCredits(snap, opts);
      } else if (snap.phase === 'daytime') {
        this.renderDaytime(snap);
      } else if (snap.phase === 'dream' || snap.phase === 'dream_choice' || snap.phase === 'dream_after') {
        this.renderDream(snap);
      } else if (snap.phase === 'pixel_ending') {
        this.renderPixelEnding(snap);
      } else if (snap.phase === 'escape_intro' || snap.phase === 'escape_run') {
        this.renderEscape(snap);
      } else if (snap.phase === 'truth_dossier') {
        this.renderDossier(snap);
      } else if (snap.phase === 'wake_epilogue') {
        this.renderWakeEpilogue(snap);
      } else if (snap.phase === 'stay_video') {
        this.renderStayVideo(snap);
      } else if (snap.phase === 'true_credits') {
        this.renderTrueCredits(snap);
      } else if (snap.phase === 'ending') {
        this.renderEnding(snap);
      } else {
        this.renderNight(snap, opts);
      }
      this.renderDevSceneBar(this.engine.getSnapshot());
    }

    // =========================================================================
    // 夜晚爐火主畫面（共用：序章監牢 / 八夜牌局 / 深夜線索 / BOSS 心魔戰）
    // =========================================================================
    renderNight(snap, opts = {}) {
      this.hideAllScreens(this.el.screenNight);
      this.el.screenNight.classList.toggle('is-ending-cinema', snap.phase === 'stay_pre');

      const n = snap.night;
      const isPrologue = snap.isPrologue;
      const isBoss = snap.isBoss;
      const isClue = snap.phase === 'clue';
      const clue = snap.activeClue;
      let activeNightCg = (snap.phase === 'prologue_unmask' || snap.phase === 'clue') ? snap.activeCgFile : null;
      let activeNightCgFallback = (snap.phase === 'prologue_unmask' || snap.phase === 'clue') ? snap.activeCgFallback : null;
      let bossFxMode = null;
      if (isBoss) {
        this.preloadBossSprites();
        const highThreatAttack =
          snap.phase === 'boss_rebuttal' ||
          ((snap.phase === 'boss_respond' || snap.phase === 'skill_check') &&
            snap.statement &&
            snap.statement.v >= 7);
        if (snap.phase === 'boss_clear') {
          activeNightCg = 'boss-dracula-break.webp';
          activeNightCgFallback = 'boss-dracula-hit.webp';
          if (this.lastBossCg !== activeNightCg) bossFxMode = 'break';
        } else if (snap.expr === 'moved' || snap.expr === 'happy') {
          activeNightCg = 'boss-dracula-hit.webp';
          activeNightCgFallback = 'boss-dracula-tense.webp';
          if (snap.scoreCount > this.prevScoreCount) bossFxMode = 'hit';
        } else if (snap.expr === 'bored' || highThreatAttack) {
          activeNightCg = 'boss-dracula-pressure.webp';
          activeNightCgFallback = 'boss-dracula-tense.webp';
          if (this.lastBossCg !== activeNightCg) bossFxMode = 'pressure';
        } else {
          activeNightCg = 'boss-dracula-tense.webp';
          activeNightCgFallback = null;
        }
        this.lastBossCg = activeNightCg;
      } else {
        this.lastBossCg = null;
        this.el.screenNight.classList.remove('boss-mode');
      }
      const cgWillShow = Boolean(
        activeNightCg &&
          (!this.missingCgFiles.has(activeNightCg) ||
            (activeNightCgFallback && !this.missingCgFiles.has(activeNightCgFallback)))
      );

      // 四階段背景配樂分軌（1-2夜危險試探 / 3-6夜建立感情 / 魔王戰宿命決戰 / 第八夜輕鬆道別）
      this.audio.setBgmDuck(1.0);
      if (isBoss) {
        this.audio.setBgmStage('stage3');
      } else if (isPrologue || snap.nightIndex <= 1) {
        this.audio.setBgmStage('stage1');
      } else if (snap.nightIndex >= 7) {
        this.audio.setBgmStage('stage4');
      } else {
        this.audio.setBgmStage('stage2');
      }

      // 舞台背景濾鏡與遮罩（顯示專屬劇情 CG 時關閉濾鏡與前景框，並保留序章底層不閃過王座）
      if (isPrologue) {
        this.el.nightStageWrap.className = cgWillShow
          ? 'scene-prologue-cg has-story-cg'
          : snap.prologueRevealed
            ? 'scene-cell'
            : 'scene-prologue-cg';
        const hideMask = Boolean(snap.prologueRevealed);
        this.el.nightPrologueMask.classList.toggle('hidden', hideMask);
        this.el.nightBossOverlay.classList.add('hidden');
        this.el.nightArchOverlay.innerHTML = '';
        this.audio.setAmbientMode('fireplace');
      } else if (isBoss) {
        this.el.screenNight.classList.add('boss-mode');
        this.el.nightStageWrap.className = cgWillShow
          ? 'scene-chamber mode-boss has-story-cg'
          : 'scene-chamber mode-boss';
        this.el.nightPrologueMask.classList.add('hidden');
        this.el.nightBossOverlay.classList.toggle('hidden', cgWillShow);
        this.el.nightArchOverlay.innerHTML = cgWillShow ? '' : SVG.nightOverlaySVG('chamber');
        this.audio.setAmbientMode('boss');
      } else if (isClue) {
        this.el.nightStageWrap.className = cgWillShow
          ? `scene-${n.sceneKey} mode-clue has-story-cg`
          : `scene-${n.sceneKey} mode-clue`;
        this.el.nightPrologueMask.classList.add('hidden');
        this.el.nightBossOverlay.classList.add('hidden');
        this.el.nightArchOverlay.innerHTML = cgWillShow ? '' : SVG.nightOverlaySVG(n.sceneKey);
        this.audio.setAmbientMode(n.sceneKey === 'chamber' ? 'chamber' : 'fireplace');
      } else {
        this.el.nightStageWrap.className = `scene-${n.sceneKey}`;
        this.el.nightPrologueMask.classList.add('hidden');
        this.el.nightBossOverlay.classList.add('hidden');
        this.el.nightArchOverlay.innerHTML = SVG.nightOverlaySVG(n.sceneKey);
        this.audio.setAmbientMode(n.sceneKey === 'chamber' ? 'chamber' : 'fireplace');
      }

      // 上方橫幅（僅在深夜線索或最終戰顯示精煉標題，移除序章教學條）
      if (isBoss) {
        this.el.nightClueBanner.className = 'banner-boss';
        this.el.nightClueBanner.textContent = '最終戰 · 心魔・德古拉';
      } else if (isClue && clue) {
        this.el.nightClueBanner.className = '';
        this.el.nightClueBanner.textContent = `${clue.title} · ${clue.sceneLabel}`;
      } else {
        this.el.nightClueBanner.className = 'hidden';
      }

      // 依章節切換 2K 造型（1–2 夜斗篷裝 / 3–6 夜經典裝 / 7–8 夜白色晚禮服）與滿足度四檔位表情（交叉淡入）
      const aff = snap.affectionStage || STORY_DATA.getAffectionStage(snap.heart || 0);
      const useSatExpr =
        !isPrologue &&
        !isBoss &&
        !isClue &&
        snap.phase !== 'stay_pre' &&
        snap.phase !== 'failed' &&
        snap.phase !== 'true_choice';
      if (this.videoMgr) {
        this.videoMgr.setOutfit(snap.outfit);
        if (typeof this.videoMgr.setBlushCap === 'function') {
          this.videoMgr.setBlushCap(aff.blushCap);
        }
        const targetExpr = useSatExpr ? (snap.satTier || 'sat0') : snap.expr;
        this.videoMgr.setExpression(targetExpr, {
          immediate: Boolean(opts.immediateExpr),
          crossfade: useSatExpr
        });
      }

      // 頂部極簡圖示化 HUD：左上 月亮＋DAY N 同框置中（不重複顯示夜名副標）
      this.el.hudMoonSlot.innerHTML = SVG.moonBadgeSVG(isPrologue ? 1 : n.moonPhase, 38);
      if (this.el.hudDayLabel) {
        this.el.hudDayLabel.textContent = isPrologue
          ? 'PROLOGUE'
          : isBoss
            ? 'BOSS'
            : `DAY ${n.num}`;
      }
      if (this.el.hudDayFrame) {
        this.el.hudDayFrame.title = isPrologue
          ? STORY_EVENTS.PROLOGUE.title
          : isBoss
            ? STORY_EVENTS.BOSS_DRACULA.name
            : isClue && clue
              ? clue.title
              : n.name;
      }
      if (isPrologue) {
        this.el.hudNightName.textContent = STORY_EVENTS.PROLOGUE.title;
        this.el.hudSceneSub.textContent = STORY_EVENTS.PROLOGUE.sceneName;
      } else if (isBoss) {
        this.el.hudNightName.textContent = STORY_EVENTS.BOSS_DRACULA.name;
        this.el.hudSceneSub.textContent = STORY_EVENTS.BOSS_DRACULA.sceneName;
      } else if (isClue && clue) {
        this.el.hudNightName.textContent = clue.title;
        this.el.hudSceneSub.textContent = clue.sceneLabel;
      } else {
        this.el.hudNightName.textContent = n.name;
        this.el.hudSceneSub.textContent = `${n.sceneName} · DAY ${n.num}`;
      }

      // 好感度六階段開花玫瑰按鈕
      if (this.el.hudTotalRose) {
        this.el.hudTotalRose.innerHTML = SVG.bloomingRoseSVG(aff.index, 32);
      }
      if (this.el.hudAffectionBtn) {
        this.el.hudAffectionBtn.title = `好感度：${aff.name}（${snap.heart}）· 點擊查看`;
        this.el.hudAffectionBtn.classList.toggle('is-max', aff.isMax);
      }
      this.el.hudHeartVal.textContent = String(snap.heart);
      this.el.hudDeckCount.textContent = String(snap.deckCount);

      // 今晚偏愛情緒純 icon（無分類文字，hover 顯示提示）
      if (this.el.btnNotebookNight) {
        this.el.btnNotebookNight.classList.toggle('hidden', Boolean(isPrologue));
      }
      const showThemeBadge = !isClue && snap.phase !== 'prologue_unmask' && snap.phase !== 'true_choice';
      if (showThemeBadge && snap.mood) {
        this.el.hudThemeBadge.className = `hud-theme-badge suit-${snap.mood}`;
        this.el.hudThemeBadge.title = `${isBoss ? '守護情緒' : '今晚偏愛'}：${snap.mood}（${(STORY_DATA.SUIT_META[snap.mood] && STORY_DATA.SUIT_META[snap.mood].hint) || ''}）`;
        this.el.hudThemeVal.innerHTML = STORY_DATA.getSuitIconHtml(snap.mood, 'hud-mood-icon');
      } else {
        this.el.hudThemeBadge.className = 'hud-theme-badge hidden';
      }

      // 中央滿足度實際計量條（0–100%，50/75/100 刻度＋百分比；魔王戰保留 5 格扣血式血量條）
      const req = snap.activeReq || n.req;
      const scoredNewHit = snap.scoreCount > this.prevScoreCount;
      this.el.hudProgress.classList.toggle('is-boss-hp', Boolean(isBoss));
      this.el.hudProgress.setAttribute('aria-label', isBoss ? '心魔血量' : '今晚滿足度');

      if (isBoss) {
        const remainingHp = Math.max(0, req - snap.scoreCount);
        const justDrainedIndex = scoredNewHit ? remainingHp : -1;
        let hpHtml = `<div class="boss-hp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${req}" aria-valuenow="${remainingHp}">`;
        for (let i = 0; i < req; i++) {
          const alive = i < remainingHp;
          const justHit = i === justDrainedIndex;
          hpHtml += `<span class="boss-hp-seg ${alive ? 'alive' : 'drained'} ${justHit ? 'just-hit' : ''}" aria-hidden="true"></span>`;
        }
        hpHtml += `</div>`;
        this.el.hudProgress.innerHTML = hpHtml;
        if (this.el.hudSatPct) this.el.hudSatPct.textContent = `${remainingHp}/${req}`;
        if (this.el.hudSatWrap) this.el.hudSatWrap.classList.remove('is-full');
      } else {
        const satPct = isPrologue
          ? Math.min(100, Math.round((snap.scoreCount / Math.max(1, req)) * 100))
          : Math.max(0, Math.min(100, Math.round(snap.satisfaction || 0)));
        const tierCls = satPct >= 100 ? 'tier-100' : satPct >= 75 ? 'tier-75' : satPct >= 50 ? 'tier-50' : 'tier-0';
        this.el.hudProgress.innerHTML = `
          <div class="sat-meter-track ${tierCls}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${satPct}">
            <div class="sat-meter-fill" style="width:${satPct}%"></div>
            <span class="sat-tick tick-50" title="50%"></span>
            <span class="sat-tick tick-75" title="75%"></span>
            <span class="sat-tick tick-100" title="100%"></span>
          </div>
        `;
        if (this.el.hudSatPct) this.el.hudSatPct.textContent = `${satPct}%`;
        if (this.el.hudSatWrap) {
          this.el.hudSatWrap.classList.toggle('is-full', satPct >= 100);
          this.el.hudSatWrap.title = satPct >= 100
            ? '滿足度已達 100%！點擊此計量條直接結算今夜'
            : `今晚滿足度 ${satPct}%（50 / 75 / 100 跨檔變換表情；點擊可提前結算）`;
        }
      }
      this.prevScoreCount = snap.scoreCount;

      // 左側遺留物列（序章、深夜線索或尚未取得任何遺留物時完全隱藏）
      if (isPrologue || isClue || !snap.skills.length) {
        this.el.skillRail.classList.add('hidden');
        this.el.skillRail.innerHTML = '';
      } else {
        this.el.skillRail.classList.remove('hidden');
        this.renderSkillRail(snap);
      }

      // 右側顯眼「當下話題焦點牌」（僅在對方開口拋出話題時浮現）
      this.renderCueCard(snap);

      // 規則與紀錄抽屜
      this.renderRulesDrawer(snap);

      // 關鍵劇情、序章揭面與魔王戰四差分專屬插圖槽（雙緩衝零閃爍＋支援差分圖自動退回母圖）
      this.renderOptionalStoryCg(this.el.nightStoryCg, activeNightCg, activeNightCgFallback);
      if (bossFxMode) {
        this.triggerBossStageFx(bossFxMode);
      }

      // 對話框名字牌（依角色分色）與你剛說出的引言（無上下引號）
      this.applySpeakerStyle(this.el.dialogueSpeaker, this.el.dialogueText, snap.currentSpeaker || '莉莉絲');
      const showCardEcho =
        snap.lastPlayedCard &&
        (snap.phase === 'pre' || snap.phase === 'prologue_pre' || snap.phase === 'boss_pre' || snap.phase === 'night_clear' || snap.phase === 'boss_clear');
      const showChoiceEcho =
        this.lastPlayerChoiceEcho &&
        (snap.phase === 'clue' || snap.phase === 'intro' || snap.phase === 'stay_pre' || snap.phase === 'prologue_unmask');
      if (showCardEcho) {
        this.el.dialogueYourLine.classList.remove('hidden');
        this.el.dialogueYourLine.textContent = `你（《${snap.lastPlayedCard.title}》）：${snap.lastPlayedCard.line}`;
      } else if (showChoiceEcho) {
        this.el.dialogueYourLine.classList.remove('hidden');
        this.el.dialogueYourLine.textContent = `你：${this.lastPlayerChoiceEcho}`;
      } else {
        this.el.dialogueYourLine.classList.add('hidden');
        this.el.dialogueYourLine.textContent = '';
      }

      // 打字機顯示台詞＋極克制的潛意識直覺低語（零劇透）＋ 情感語音觸發
      this.syncNightVoiceCue(snap);
      this.typeText(this.el.dialogueText, snap.currentLine, () => {
        this.scheduleAutoIfNeeded(snap);
      });
      if (this.el.dialogueIntuition) {
        if (snap.currentIntuition) {
          this.el.dialogueIntuition.textContent = snap.currentIntuition;
          this.el.dialogueIntuition.classList.remove('hidden');
        } else {
          this.el.dialogueIntuition.textContent = '';
          this.el.dialogueIntuition.classList.add('hidden');
        }
      }

      // 主要操作按鈕
      this.renderNightAction(snap);

      // 扇形手牌
      this.renderHand(snap);

      // 序章一步一腳印互動新手教學引導（僅在序章牌局階段亮起目標框）
      this.renderPrologueTutorial(snap);

      // 正式第一夜首次進入出牌畫面時，一次性自動彈出全畫面標示圖解（看一次即懂，之後不再重複打擾）
      if (
        !snap.isPrologue &&
        !snap.isBoss &&
        snap.night &&
        snap.night.num === 1 &&
        snap.phase === 'respond' &&
        !this.hasSeenVisualRules()
      ) {
        this.openRulesVisualGuide();
      }

      // 同階交鋒：Dead by Daylight 風格圓形指針判定
      if (snap.phase === 'skill_check' && snap.pendingCheck) {
        this.openSkillCheckOverlay(snap.pendingCheck);
      }

      // 第八夜真結局分歧選項
      if (snap.phase === 'true_choice') {
        this.renderTrueChoiceOverlay();
      }
    }

    renderCueCard(snap) {
      const responding =
        snap.phase === 'respond' ||
        snap.phase === 'prologue_respond' ||
        snap.phase === 'boss_respond' ||
        snap.phase === 'skill_check';
      if (!responding || !snap.statement) {
        this.el.nightCueCard.className = 'night-cue-card hidden';
        return;
      }

      const stmt = snap.statement;
      const hasFollow = snap.hand.some(c => c.suit === stmt.suit);
      const isMasked = Boolean(stmt.maskedTier);
      const isGentle = Boolean(stmt.gentleYield);
      const isLowHandAlert =
        !snap.isBoss &&
        !snap.isPrologue &&
        snap.nightIndex === 5 &&
        snap.hand.length <= 2 &&
        snap.scoreCount < snap.activeReq;

      this.el.nightCueCard.className = `night-cue-card suit-${stmt.suit}${isMasked ? ' is-masked-cue' : ''}${isGentle ? ' is-gentle-yield' : ''}${isLowHandAlert ? ' is-low-hand-alert' : ''}`;
      this.el.cueCardKicker.textContent = snap.isBoss
        ? '心魔低語'
        : snap.isPrologue
          ? '對方的話'
          : isGentle
            ? '她輕聲遞出的最後一頁'
            : isMasked
              ? '猜心試探 · 紅霧掩星'
              : '她此刻想聽';

      if (isMasked) {
        this.el.cueCardPips.innerHTML = `${STORY_DATA.getSuitIconHtml(stmt.suit, 'cue-sun')}<span class="cue-mystery-mark">？</span>`;
        this.el.cueCardLabel.textContent = `${stmt.suit} · 猜猜深淺`;
        this.el.cueCardSub.classList.remove('hidden');
        this.el.cueCardSub.textContent = '從她的語氣聽出星數 · 猜中額外 +1 ♥';
        return;
      }

      this.el.cueCardPips.innerHTML = STORY_DATA.getTierPipsHtml(stmt.suit, stmt.tier, 'cue-sun');
      this.el.cueCardLabel.textContent = isGentle
        ? `${stmt.suit} · 只要是你說的就好`
        : stmt.tierLabel || STORY_DATA.getTierLabel(stmt.suit, stmt.tier);

      if (isLowHandAlert && snap.phase !== 'skill_check') {
        this.el.cueCardSub.classList.remove('hidden');
        this.el.cueCardSub.textContent = '她的呼吸發顫 · 只剩最後幾句機會';
      } else if (!hasFollow && snap.phase !== 'skill_check') {
        this.el.cueCardSub.classList.remove('hidden');
        this.el.cueCardSub.innerHTML = `無同主題 · 可出 ${STORY_DATA.getSuitIconHtml(snap.mood, 'inline-sun')} ${snap.mood}`;
      } else {
        this.el.cueCardSub.classList.add('hidden');
        this.el.cueCardSub.textContent = '';
      }
    }

    renderSkillRail(snap) {
      if (!snap.skills.length) {
        this.el.skillRail.classList.add('hidden');
        this.el.skillRail.innerHTML = '';
        return;
      }

      this.el.skillRail.innerHTML = '';
      const railLabel = document.createElement('span');
      railLabel.className = 'skill-rail-label';
      railLabel.textContent = '遺留物';
      this.el.skillRail.appendChild(railLabel);

      snap.skills.forEach(sk => {
        const disabled = !sk.canUse;
        const stateText = sk.used ? '已使用' : sk.canUse ? '可使用' : '待下一回';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `skill-btn ${sk.used ? 'used' : ''}`;
        btn.dataset.skillId = sk.id;
        btn.disabled = disabled;
        btn.innerHTML = `
          ${SVG.skillIconSVG(sk.icon, 26)}
          <div>
            <span class="skill-name">${sk.name}</span>
            <span class="skill-state">${stateText}</span>
          </div>
          <div class="skill-tooltip">
            <b>${sk.name}</b>
            ${sk.desc}
            <span class="tip-flavor">${sk.flavor}</span>
          </div>`;
        btn.addEventListener('click', () => {
          if (!sk.canUse) return;
          this.audio.playClick();
          this.openConfirmDialog({
            danger: false,
            kicker: 'RELIC · 遺留物能力確認',
            iconHtml: SVG.skillIconSVG(sk.icon, 46),
            title: `使用《${sk.name}》？`,
            desc: `${sk.desc}（每晚限用一次）`,
            flavor: sk.flavor || '',
            cancelLabel: '先不用',
            okLabel: '確認使用 ▸',
            onConfirm: () => {
              const res = this.engine.useSkill(sk.id);
              if (res.ok) {
                this.audio.playSkill();
                Storage.saveAuto(this.engine);
                this.renderCurrentPhase();
                if (sk.id === 'swapMood') {
                  this.el.hudThemeBadge.classList.remove('pulse-swap');
                  void this.el.hudThemeBadge.offsetWidth;
                  this.el.hudThemeBadge.classList.add('pulse-swap');
                }
              }
            }
          });
        });
        this.el.skillRail.appendChild(btn);
      });
    }

    renderRulesDrawer(snap) {
      if (!snap.skills.length) {
        this.el.rulesSkillsList.innerHTML = '<p style="opacity:.7">尚未拾得任何遺留物。</p>';
      } else {
        this.el.rulesSkillsList.innerHTML = snap.skills
          .map(s => `<p><b>${s.name}</b>：${s.desc}</p>`)
          .join('');
      }

      if (!snap.log.length) {
        this.el.rulesLogList.innerHTML = '<p style="opacity:.7">今晚還沒開始聊天。</p>';
      } else {
        this.el.rulesLogList.innerHTML = snap.log
          .slice()
          .reverse()
          .map(item => `
            <div class="log-item ${item.win ? 'win' : ''}">
              <div>[${item.stmtTierLabel || item.stmtSuit}] ${item.her}</div>
              <div>→ <b>《${item.title}》</b> [${item.cardTierLabel || item.cardSuit}] ${item.win ? '🌹 打動' : '· 未打動'}</div>
            </div>`)
          .join('');
      }
    }

    hasSeenVisualRules() {
      if (this.visualRulesSeen) return true;
      try {
        return global.localStorage && global.localStorage.getItem('lilith_visual_rules_seen_v1') === '1';
      } catch (e) {
        return false;
      }
    }

    markVisualRulesSeen() {
      this.visualRulesSeen = true;
      try {
        if (global.localStorage) global.localStorage.setItem('lilith_visual_rules_seen_v1', '1');
      } catch (e) {}
    }

    openRulesVisualGuide() {
      const ov = this.el.rulesVisualGuide;
      if (!ov) return;
      const snap = this.engine.getSnapshot();
      const isBoss = Boolean(snap && snap.isBoss);
      if (this.el.rvgGoalTitle) {
        this.el.rvgGoalTitle.textContent = isBoss ? '心魔血量條' : '今晚滿意度';
      }
      if (this.el.rvgGoalDesc) {
        this.el.rvgGoalDesc.innerHTML = isBoss
          ? '每講進心坎就扣 <b>1 格血量</b>，歸零即擊潰心魔！'
          : '打動她就亮 <b>♥</b>，集滿過關；未滿則進結局。';
      }
      ov.classList.remove('hidden');
      requestAnimationFrame(() => this.layoutRulesVisualGuide());
    }

    closeRulesVisualGuide({ markSeen = true } = {}) {
      const ov = this.el.rulesVisualGuide;
      if (!ov || ov.classList.contains('hidden')) return;
      ov.classList.add('hidden');
      if (markSeen) this.markVisualRulesSeen();
    }

    layoutRulesVisualGuide() {
      const ov = this.el.rulesVisualGuide;
      const svg = this.el.rvgSvg;
      if (!ov || !svg || ov.classList.contains('hidden')) return;

      const vw = Math.max(320, global.innerWidth || 1280);
      const vh = Math.max(240, global.innerHeight || 720);
      svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
      svg.setAttribute('width', String(vw));
      svg.setAttribute('height', String(vh));

      const padRect = (r, p = 8) => ({
        x: Math.max(4, r.left - p),
        y: Math.max(4, r.top - p),
        w: Math.min(vw - 8, r.width + p * 2),
        h: Math.min(vh - 8, r.height + p * 2)
      });

      const isVisibleRect = el => {
        if (!el || el.classList.contains('hidden')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 12 && r.height > 12;
      };

      const goalRect = isVisibleRect(this.el.hudProgress)
        ? padRect(this.el.hudProgress.getBoundingClientRect(), 8)
        : { x: vw * 0.14, y: 12, w: Math.min(200, vw * 0.2), h: 48 };

      const trumpRect = isVisibleRect(this.el.hudThemeBadge)
        ? padRect(this.el.hudThemeBadge.getBoundingClientRect(), 8)
        : { x: vw * 0.36, y: 10, w: Math.min(220, vw * 0.22), h: 52 };

      const cueVisible = isVisibleRect(this.el.nightCueCard);
      const cueRect = cueVisible
        ? padRect(this.el.nightCueCard.getBoundingClientRect(), 8)
        : { x: vw - Math.min(238, vw * 0.26) - 18, y: vh * 0.22, w: Math.min(230, vw * 0.25), h: Math.min(132, vh * 0.24), ghost: true };

      const handVisible = isVisibleRect(this.el.handDock);
      const handRect = handVisible
        ? padRect(this.el.handDock.getBoundingClientRect(), 6)
        : { x: vw * 0.14, y: vh - Math.min(168, vh * 0.28), w: vw * 0.72, h: Math.min(150, vh * 0.25), ghost: true };

      const targets = [
        { rect: goalRect, card: this.el.rvgCardGoal, color: '#ff4d6d', side: 'bottom' },
        { rect: trumpRect, card: this.el.rvgCardTrump, color: '#f5c249', side: 'bottom' },
        { rect: cueRect, card: this.el.rvgCardCue, color: '#ff4d6d', side: 'left' },
        { rect: handRect, card: this.el.rvgCardHand, color: '#38e8ff', side: 'top' }
      ];

      // Build SVG spotlight mask (darkens screen while leaving 4 live UI targets bright & clear!)
      let maskHoles = '';
      let overlays = '';
      targets.forEach(item => {
        const { x, y, w, h, ghost } = item.rect;
        maskHoles += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="10" fill="black"/>`;
        overlays += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="10" fill="none" stroke="${item.color}" stroke-width="2.5" ${ghost ? 'stroke-dasharray="7 5"' : ''} opacity="0.95"/>`;
        if (ghost) {
          overlays += `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 4).toFixed(1)}" fill="rgba(242,239,233,0.72)" font-size="12" font-weight="700" text-anchor="middle">${item.side === 'left' ? '出題時顯示於此' : '出牌手牌區'}</text>`;
        }
      });

      // Connect each callout card to its target box with clean orthogonal/angled leader line + dot
      targets.forEach(item => {
        if (!item.card) return;
        const cr = item.card.getBoundingClientRect();
        if (cr.width < 10) return;
        const t = item.rect;
        let x1, y1, x2, y2;
        if (item.side === 'bottom') {
          x1 = t.x + t.w * 0.5;
          y1 = t.y + t.h;
          x2 = Math.max(cr.left + 16, Math.min(cr.right - 16, x1));
          y2 = cr.top;
        } else if (item.side === 'left') {
          x1 = t.x;
          y1 = t.y + t.h * 0.5;
          x2 = cr.right;
          y2 = Math.max(cr.top + 16, Math.min(cr.bottom - 16, y1));
        } else {
          x1 = t.x + t.w * 0.5;
          y1 = t.y;
          x2 = cr.left + cr.width * 0.5;
          y2 = cr.bottom;
        }
        const mx = item.side === 'left' ? (x1 + x2) * 0.5 : x1;
        const my = item.side === 'left' ? y1 : (y1 + y2) * 0.5;
        const pathD = item.side === 'left'
          ? `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${mx.toFixed(1)} ${y2.toFixed(1)} L ${mx.toFixed(1)} ${y1.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`
          : `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${my.toFixed(1)} L ${x1.toFixed(1)} ${my.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`;
        overlays += `<path d="${pathD}" fill="none" stroke="${item.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>`;
        overlays += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5" fill="${item.color}" stroke="#0a080c" stroke-width="1.5"/>`;
      });

      svg.innerHTML = `
        <defs>
          <mask id="rvg-cutout-mask">
            <rect x="0" y="0" width="${vw}" height="${vh}" fill="white"/>
            ${maskHoles}
          </mask>
        </defs>
        <rect x="0" y="0" width="${vw}" height="${vh}" fill="rgba(7, 5, 14, 0.78)" mask="url(#rvg-cutout-mask)"/>
        ${overlays}
      `;
    }

    renderNightAction(snap) {
      const area = this.el.dialogueActionArea;
      area.innerHTML = '';
      this.clearCenterPlayerChoice();

      if (snap.phase === 'prologue_intro') {
        area.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.advancePrologueIntro();
            this.renderCurrentPhase();
          })
        );
      } else if (snap.phase === 'prologue_pre') {
        area.appendChild(
          this.makeActionBtn(snap.log.length ? '聽他下一句 ▸' : '開始聊天 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.revealMood();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          })
        );
      } else if (snap.phase === 'prologue_respond') {
        // 互動新手引導由 spotlight 與手牌發光呈現
      } else if (snap.phase === 'prologue_unmask') {
        const p = STORY_EVENTS.PROLOGUE;
        const isLast = this.engine.prologueUnmaskIndex >= p.unmaskBeats.length - 1;
        area.appendChild(
          this.makeActionBtn(isLast ? '踏入第一夜 ▸' : '繼續 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            if (isLast) {
              this.transitionToNight1FromPrologue();
            } else {
              const wasRevealed = this.engine.prologueRevealed;
              this.engine.advancePrologueUnmask();
              if (!wasRevealed && this.engine.prologueRevealed) {
                this.audio.playDramaticDrop('unmask');
              }
              this.renderCurrentPhase({ immediateExpr: true });
            }
          })
        );
      } else if (snap.phase === 'intro') {
        const nextIdx = (snap.introIndex || 0) + 1;
        const nextRaw = this.engine.introLines && this.engine.introLines[nextIdx];
        const nextIsPlayer = typeof nextRaw === 'string' && nextRaw.startsWith('你：');
        if (nextIsPlayer) {
          const choiceText = nextRaw.slice(2).trim();
          const hasAfter = nextIdx + 1 < this.engine.introLines.length;
          this.showCenterPlayerChoice(choiceText, () => {
            this.audio.playClick();
            this.engine.advanceIntro();
            if (hasAfter && this.engine.phase === 'intro') {
              this.lastPlayerChoiceEcho = choiceText;
              this.engine.advanceIntro();
            } else {
              this.lastPlayerChoiceEcho = null;
            }
            this.renderCurrentPhase();
          });
        } else {
          area.appendChild(
            this.makeActionBtn('繼續 ▸', () => {
              this.audio.playClick();
              this.lastPlayerChoiceEcho = null;
              this.engine.advanceIntro();
              this.renderCurrentPhase();
            })
          );
        }
      } else if (snap.phase === 'pre') {
        if ((snap.satisfaction || 0) >= 100) {
          area.appendChild(this.makeEarlySettleBtn(snap));
        }
      } else if (snap.phase === 'respond' || snap.phase === 'boss_respond') {
        if ((snap.satisfaction || 0) >= 100) {
          area.appendChild(this.makeEarlySettleBtn(snap));
        }
      } else if (snap.phase === 'skill_check') {
        // 同階判定環啟動中，不顯示其他干擾鈕
      } else if (snap.phase === 'discard') {
        const hint = document.createElement('span');
        hint.className = 'dialogue-hint';
        hint.textContent = `請點選 ${snap.discardNeed} 本故事收起來`;
        area.appendChild(hint);
      } else if (snap.phase === 'night_clear') {
        const clue = snap.night.clueNum ? STORY_EVENTS.CLUES[snap.night.clueNum] : null;
        const label = clue ? '步入深夜 ▸' : '迎來清晨 ▸';
        area.appendChild(
          this.makeActionBtn(label, () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.advanceAfterNightClear();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase({ immediateExpr: true });
          })
        );
      } else if (snap.phase === 'clue') {
        const clue = snap.activeClue;
        const isLast = clue && snap.clueBeatIndex >= clue.beats.length - 1;
        const nextBeat = !isLast && clue ? clue.beats[snap.clueBeatIndex + 1] : null;
        if (nextBeat && nextBeat.speaker === '你') {
          const hasAfter = snap.clueBeatIndex + 2 < clue.beats.length;
          this.showCenterPlayerChoice(nextBeat.text, () => {
            this.audio.playClick();
            this.engine.advanceClue();
            if (hasAfter && this.engine.phase === 'clue') {
              this.lastPlayerChoiceEcho = nextBeat.text;
              this.engine.advanceClue();
            } else {
              this.lastPlayerChoiceEcho = null;
            }
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          });
          return;
        }
        let label = '繼續 ▸';
        if (isLast) {
          if (snap.clueNum === 7) label = '直面心魔 ▸';
          else label = '寫下今夜紀錄・準備入睡 ▸';
        }
        area.appendChild(
          this.makeActionBtn(label, () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            if (isLast && snap.clueNum === 7) {
              this.engine.advanceClue();
              this.prevScoreCount = 0;
              this.playChapterTransition(
                {
                  isDay: false,
                  moonPhase: 7,
                  title: '心魔・德古拉',
                  sub: '崩裂的古堡大廳'
                },
                () => {
                  Storage.saveAuto(this.engine);
                  this.renderCurrentPhase({ immediateExpr: true });
                }
              );
            } else if (isLast && snap.clueNum === 8) {
              this.audio.playPageFlip();
              this.openNotebook({
                mode: 'pre_dream_day7',
                upcomingNightNum: 7,
                onContinue: () => {
                  this.engine.advanceClue();
                  const day = this.engine.getCurrentDay();
                  this.playChapterTransition(
                    { isDay: true, moonPhase: 1, title: `DAY ${day.day} — ${day.sceneName}`, sub: '晨光大廳' },
                    () => {
                      Storage.saveAuto(this.engine);
                      this.renderCurrentPhase();
                    }
                  );
                }
              });
            } else if (isLast && snap.clueNum !== 7 && snap.clueNum !== 8) {
              const tonightNum = snap.clueNum;
              this.audio.playPageFlip();
              this.openNotebook({
                mode: 'pre_dream',
                upcomingNightNum: tonightNum,
                onContinue: () => {
                  this.playDreamFadeTransition(() => {
                    this.engine.advanceClue();
                    Storage.saveAuto(this.engine);
                    this.renderCurrentPhase();
                  });
                }
              });
            } else {
              this.engine.advanceClue();
              Storage.saveAuto(this.engine);
              this.renderCurrentPhase();
            }
          })
        );
      } else if (snap.phase === 'boss_intro') {
        area.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.advanceBossIntro();
            this.renderCurrentPhase();
          })
        );
      } else if (snap.phase === 'boss_pre') {
        area.appendChild(
          this.makeActionBtn('繼續對峙 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.revealMood();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          })
        );
        area.appendChild(this.makeEarlySettleBtn(snap));
      } else if (snap.phase === 'boss_rebuttal') {
        this.renderBossRebuttalChoices(snap);
      } else if (snap.phase === 'boss_clear') {
        area.appendChild(
          this.makeActionBtn('黑霧散去 ▸', () => {
            this.audio.playDiscovery();
            this.lastPlayerChoiceEcho = null;
            this.engine.advanceAfterBossClear();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase({ immediateExpr: true });
          })
        );
      } else if (snap.phase === 'boss_failed') {
        if (snap.activeBadEnd) {
          Storage.recordEnding(snap.activeBadEnd.id, snap.heart);
        }
        area.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playBadEnd();
            this.renderBadEnd(snap);
          })
        );
      } else if (snap.phase === 'failed') {
        if (snap.activeBadEnd) {
          Storage.recordEnding(snap.activeBadEnd.id, snap.heart);
        }
        area.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playBadEnd();
            this.renderBadEnd(snap);
          })
        );
      } else if (snap.phase === 'stay_pre') {
        const cinema = STORY_EVENTS.TRUE_END_CINEMA;
        const isLast = cinema && snap.stayPreIndex >= cinema.stayPreBeats.length - 1;
        const nextBeat = !isLast && cinema ? cinema.stayPreBeats[snap.stayPreIndex + 1] : null;
        if (nextBeat && nextBeat.speaker === '你') {
          const hasAfter = snap.stayPreIndex + 2 < cinema.stayPreBeats.length;
          this.showCenterPlayerChoice(nextBeat.text, () => {
            this.audio.playClick();
            this.engine.advanceStayPre();
            if (hasAfter && this.engine.phase === 'stay_pre') {
              this.lastPlayerChoiceEcho = nextBeat.text;
              this.engine.advanceStayPre();
            } else {
              this.lastPlayerChoiceEcho = null;
            }
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          });
          return;
        }
        area.appendChild(
          this.makeActionBtn(isLast ? '闔上書頁 ▸' : '繼續 ▸', () => {
            this.audio.playClick();
            this.lastPlayerChoiceEcho = null;
            this.engine.advanceStayPre();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          })
        );
      }
    }

    transitionToNight1FromPrologue() {
      this.engine.skipPrologueToNight1();
      this.prevScoreCount = 0;
      const n = this.engine.getCurrentNight();
      this.playChapterTransition(
        {
          isDay: false,
          moonPhase: n.moonPhase,
          title: `NIGHT ${n.num} — ${n.shortTitle}`,
          sub: n.sceneName
        },
        () => {
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase({ immediateExpr: true });
        }
      );
      // 同步無框對話區點擊狀態與句尾呼吸閃爍小三角
      const clickablePhases = ['prologue_intro', 'prologue_pre', 'prologue_unmask', 'intro', 'pre', 'night_clear', 'clue', 'boss_intro', 'boss_pre', 'boss_clear', 'failed', 'boss_failed', 'stay_pre'];
      const hasVnChoice = Boolean(this.el.overlayVnChoice && !this.el.overlayVnChoice.classList.contains('hidden'));
      const isClickableAdvance = clickablePhases.includes(snap.phase) && !hasVnChoice;
      if (this.el.dialoguePanel) {
        this.el.dialoguePanel.classList.toggle('is-clickable-advance', isClickableAdvance);
      }
      if (this.el.dialogueNextCaret) {
        this.el.dialogueNextCaret.classList.toggle('hidden', !isClickableAdvance);
      }
    }

    // 無框對話區點擊統一往下推進（不再依賴「繼續聊天」按鈕）
    advanceDialogueAreaClick() {
      if (this.el.overlayVnChoice && !this.el.overlayVnChoice.classList.contains('hidden')) return;
      const snap = this.engine.getSnapshot();
      if (snap.phase === 'pre') {
        this.audio.playClick();
        this.lastPlayerChoiceEcho = null;
        this.engine.revealMood();
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
        return;
      }
      if (snap.phase === 'respond' && (snap.satisfaction || 0) >= 100) {
        this.audio.playClick();
        this.promptEarlySettle();
        return;
      }
      const primaryBtn = this.el.dialogueActionArea && this.el.dialogueActionArea.querySelector('.primary-action-btn');
      if (primaryBtn && !primaryBtn.disabled) {
        primaryBtn.click();
      }
    }

    renderHand(snap) {
      const dock = this.el.handDock;
      const showHand =
        snap.phase === 'pre' ||
        snap.phase === 'respond' ||
        snap.phase === 'discard' ||
        snap.phase === 'prologue_pre' ||
        snap.phase === 'prologue_respond' ||
        snap.phase === 'boss_pre' ||
        snap.phase === 'boss_respond';
      const hasCards = Boolean(showHand && snap.hand.length);
      this.el.screenNight.classList.toggle('has-hand', hasCards);
      dock.classList.toggle('has-cards', hasCards);
      if (!hasCards) {
        dock.innerHTML = '';
        return;
      }

      const isResponding =
        snap.phase === 'respond' ||
        snap.phase === 'prologue_respond' ||
        snap.phase === 'boss_respond';
      const isVoidInLead = isResponding && snap.statement && !snap.hand.some(c => c.suit === snap.statement.suit);
      const n = snap.hand.length;
      const mid = (n - 1) / 2;
      const maxAngle = Math.min(16, n * 2.0);
      const overlap = n <= 6 ? -8 : n <= 8 ? -18 : n <= 10 ? -32 : -44;

      dock.innerHTML = '';
      dock.scrollLeft = 0;
      snap.hand.forEach((card, i) => {
        const norm = mid === 0 ? 0 : (i - mid) / mid;
        const rot = (norm * maxAngle).toFixed(2);
        const yDrop = Math.round(Math.pow(Math.abs(i - mid), 1.45) * (n > 8 ? 1.1 : 1.5));
        const isPlayable = snap.phase === 'discard' || (isResponding && card.legal);
        const canInspectInPre = snap.phase === 'pre' || snap.phase === 'prologue_pre' || snap.phase === 'boss_pre';
        const isFav = card.suit === snap.mood;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `story-card tarot-card suit-${card.suit}`;
        if (isResponding && card.legal) btn.classList.add('legal');
        if (isFav) btn.classList.add('card-fav-glow');
        if (isVoidInLead && isFav) btn.classList.add('trump-glow');
        if (snap.phase === 'discard') btn.classList.add('discardable');
        if (card.tier === 4) btn.classList.add('is-four-star');
        if (!isPlayable && !canInspectInPre) btn.classList.add('is-dimmed');
        btn.disabled = isResponding && !card.legal;
        btn.style.setProperty('--fan-rot', `${rot}deg`);
        btn.style.setProperty('--fan-y', `${yDrop}px`);
        btn.style.setProperty('--fan-overlap', `${overlap}px`);
        btn.style.setProperty('--fan-z', String(i + 1));

        const suitIcon = STORY_DATA.getSuitIconHtml(card.suit, 'card-suit-mini');
        const shownTitle = card.displayTitle || card.title;
        const hoverIntro = card.hoverIntro || card.line || '';
        const serialBadge =
          card.tier === 4 && card.serialTotal
            ? `<span class="card-serial-pip">${SVG.kingIconSVG(card.kingId, 16, true)}<span>${card.serialRead || 0}/${card.serialTotal}</span></span>`
            : '';

        let tutPill = '';
        if (snap.phase === 'prologue_respond' && !this.tutorialDismissed) {
          const isTarget1 = snap.log.length === 0 && card.id === '荒謬_6';
          const isTarget2 = snap.log.length >= 1 && card.id === '溫暖_5';
          if (isTarget1) {
            btn.classList.add('tut-card-target');
            tutPill = '<span class="tut-card-pill">點這張 ▾</span>';
          } else if (isTarget2) {
            btn.classList.add('tut-card-target');
            tutPill = '<span class="tut-card-pill">出王牌 ▾</span>';
          } else {
            btn.classList.add('tut-card-dimmed');
          }
        }

        const customArtPath =
          card.tier === 4 && card.kingId && ['armel', 'asha', 'luca', 'cindra'].includes(card.kingId)
            ? `./assets/cards/card-${card.kingId}-4.webp`
            : null;
        if (customArtPath) btn.classList.add('has-custom-art');

        btn.innerHTML = `
          ${tutPill}
          <div class="card-art-layer">${
            customArtPath
              ? `<img class="card-custom-art" src="${customArtPath}" alt="" decoding="async">`
              : SVG.cardSilhouetteSVG(card)
          }</div>
          <span class="card-point-badge" aria-label="${card.tier} 分">${card.tier}</span>
          ${card.tier === 4 && card.kingId ? `<span class="card-king-seal">${SVG.kingIconSVG(card.kingId, 20, true)}</span>` : ''}
          <div class="card-title-strip">${shownTitle}</div>
          <div class="card-hover-sheet">
            <div class="card-hover-title">${shownTitle}</div>
            <div class="card-hover-intro">${hoverIntro}</div>
            <div class="card-hover-icons">
              <span class="card-hover-suit">${suitIcon}</span>
              <span class="card-hover-pts">${card.tier}</span>
              ${serialBadge}
            </div>
          </div>
        `;

        btn.addEventListener('mouseenter', () => {
          if (!btn.disabled) this.audio.playCardHover();
        });

        btn.addEventListener('click', () => {
          if (snap.phase === 'discard') {
            this.audio.playCardPlay();
            this.engine.pickDiscard(i);
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          } else if (isResponding) {
            this.audio.playCardPlay();
            const res = this.engine.playCard(i);
            if (!res.ok) return;
            Storage.recordStoryIds(this.engine.playedStoryIds);
            if (res.needsSkillCheck) {
              Storage.saveAuto(this.engine);
              this.renderCurrentPhase();
              return;
            }
            if (res.win) this.audio.playWin(res.streak);
            else this.audio.playLose();
            this.applyCardPlayJuice(res);
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          } else if (canInspectInPre) {
            this.audio.playPageFlip();
            this.previewCardObj = card;
            this.openModal('card_preview');
          }
        });

        dock.appendChild(btn);
      });
    }

    // =========================================================================
    // 序章全畫面暗幕聚光新手教學（字大簡短、只亮起該點擊的區塊與卡片）
    // =========================================================================
    clearTutorialSpotlights() {
      [this.el.hudProgress, this.el.hudThemeBadge, this.el.nightCueCard, this.el.dialogueActionArea].forEach(el => {
        if (el) el.classList.remove('tut-spotlight');
      });
      [this.el.nightHud, this.el.nightCueCard, this.el.dialoguePanel, this.el.handDock].forEach(el => {
        if (el) el.classList.remove('tut-elevate');
      });
      if (this.el.tutorialDimmer) this.el.tutorialDimmer.classList.add('hidden');
    }

    renderPrologueTutorial(snap) {
      this.clearTutorialSpotlights();
      const coach = this.el.tutorialCoach;
      if (this.tutorialDismissed || !snap.isPrologue || (snap.phase !== 'prologue_pre' && snap.phase !== 'prologue_respond')) {
        coach.classList.add('hidden');
        this.tutPhaseKey = '';
        this.tutSubStep = 0;
        return;
      }

      const phaseKey = `${snap.phase}:${snap.log.length > 0 ? 1 : 0}`;
      if (this.tutPhaseKey !== phaseKey) {
        this.tutPhaseKey = phaseKey;
        this.tutSubStep = 0;
      }

      this.el.tutorialDimmer.classList.remove('hidden');

      let stepNum = 1;
      const totalSteps = 7;
      let title = '';
      let body = '';
      let nextLabel = null;
      const posClass = 'pos-center';

      if (snap.phase === 'prologue_pre' && snap.log.length === 0) {
        if (this.tutSubStep === 0) {
          stepNum = 1;
          title = '目標：集滿上方 ♥';
          body = '每讓對方滿意一次就亮一顆 <b>♥</b>，集滿即過關。';
          nextLabel = '下一步 ▸';
          this.el.nightHud.classList.add('tut-elevate');
          this.el.hudProgress.classList.add('tut-spotlight');
        } else {
          stepNum = 2;
          title = '先聽對方開口';
          body = '點下方 <b>開始聊天 ▸</b>，看他此刻想聽什麼。';
          this.el.dialoguePanel.classList.add('tut-elevate');
          this.el.dialogueActionArea.classList.add('tut-spotlight');
        }
      } else if (snap.phase === 'prologue_respond' && snap.log.length === 0) {
        if (this.tutSubStep === 0) {
          stepNum = 3;
          title = '右側：他此刻想聽的';
          body = '右邊標示了對方現在想要的 <b>主題</b> 與 <b>星數</b>。';
          nextLabel = '知道了 ▸';
          this.el.nightCueCard.classList.add('tut-elevate', 'tut-spotlight');
        } else {
          stepNum = 4;
          title = '選星數更多的同主題牌';
          body = '點下方發光的 <b>《吞了太多秘密打嗝的橡木大門》</b> 打動他。';
          this.el.nightCueCard.classList.add('tut-elevate');
          this.el.handDock.classList.add('tut-elevate');
        }
      } else if (snap.phase === 'prologue_pre' && snap.log.length >= 1) {
        stepNum = 5;
        title = snap.scoreCount >= 1 ? '滿意度亮起來了！' : '沒關係，再試下一句';
        body = '點下方 <b>聽他下一句 ▸</b>，再學最後一招。';
        this.el.nightHud.classList.add('tut-elevate');
        this.el.dialoguePanel.classList.add('tut-elevate');
        this.el.hudProgress.classList.add('tut-spotlight');
        this.el.dialogueActionArea.classList.add('tut-spotlight');
      } else {
        if (this.tutSubStep === 0) {
          stepNum = 6;
          title = '沒同主題？看「今晚偏愛」';
          body = '手裡沒 <b>浪漫</b> 牌時，上方 <b>今晚偏愛（溫暖）</b> 可直接壓場。';
          nextLabel = '知道了 ▸';
          this.el.nightHud.classList.add('tut-elevate');
          this.el.hudThemeBadge.classList.add('tut-spotlight');
        } else {
          stepNum = 7;
          title = '打出王牌過關';
          body = '點下方發光的 <b>《準時赴約的高窗月光》</b> 完成審判！';
          this.el.nightCueCard.classList.add('tut-elevate');
          this.el.handDock.classList.add('tut-elevate');
        }
      }

      coach.className = `tutorial-coach ${posClass}`;
      coach.classList.remove('hidden');
      this.el.tutStepBadge.textContent = `新手教學 ${stepNum} / ${totalSteps}`;
      this.el.tutTitle.textContent = title;
      this.el.tutBody.innerHTML = body;

      if (this.el.tutActions) {
        this.el.tutActions.innerHTML = '';
        if (nextLabel) {
          this.el.tutActions.classList.remove('hidden');
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'tut-next-btn';
          nextBtn.textContent = nextLabel;
          nextBtn.addEventListener('click', () => {
            this.audio.playClick();
            this.tutSubStep++;
            this.renderPrologueTutorial(this.engine.getSnapshot());
          });
          this.el.tutActions.appendChild(nextBtn);
        } else {
          this.el.tutActions.classList.add('hidden');
        }
      }
    }

    // =========================================================================
    // Dead by Daylight 風格圓形指針判定環（同階交鋒決勝負）
    // =========================================================================
    describeCircleArc(cx, cy, r, startDeg, endDeg) {
      const toRad = deg => ((deg - 90) * Math.PI) / 180;
      const sx = cx + r * Math.cos(toRad(startDeg));
      const sy = cy + r * Math.sin(toRad(startDeg));
      const ex = cx + r * Math.cos(toRad(endDeg));
      const ey = cy + r * Math.sin(toRad(endDeg));
      const largeArc = endDeg - startDeg > 180 ? 1 : 0;
      return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
    }

    cancelSkillCheckUI() {
      if (this.skillCheckState) {
        if (this.skillCheckState.rafId && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(this.skillCheckState.rafId);
        }
        if (this.skillCheckState.finishTimer) {
          clearTimeout(this.skillCheckState.finishTimer);
        }
        this.skillCheckState = null;
      }
      this.el.overlaySkillCheck.classList.add('hidden');
      this.el.skillCheckDial.classList.remove('hit-success', 'hit-fail');
      this.el.skillCheckResult.classList.add('hidden');
    }

    openSkillCheckOverlay(check) {
      this.cancelSkillCheckUI();
      this.audio.playCheckAppear();

      const startDeg = check.zoneStartDeg;
      const endDeg = check.zoneStartDeg + check.zoneWidthDeg;
      const corePad = Math.min(8, check.zoneWidthDeg * 0.22);

      this.el.skillCheckKicker.textContent = `勢均力敵 · ${check.card.tierLabel}`;
      this.el.scZoneArc.setAttribute('d', this.describeCircleArc(120, 120, 80.5, startDeg, endDeg));
      this.el.scZoneCore.setAttribute('d', this.describeCircleArc(120, 120, 80.5, startDeg + corePad, endDeg - corePad));
      this.el.scNeedleGroup.setAttribute('transform', 'rotate(0 120 120)');
      if (this.el.scNeedleRotator) this.el.scNeedleRotator.style.transform = 'rotate(0deg)';
      this.el.skillCheckResult.classList.add('hidden');
      this.el.skillCheckResult.textContent = '';
      this.el.skillCheckDial.classList.remove('hit-success', 'hit-fail');
      this.el.overlaySkillCheck.classList.remove('hidden');

      const nowFn = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
      const state = {
        check,
        startTime: nowFn(),
        holdMs: 300,
        angle: 0,
        locked: false,
        rafId: null,
        finishTimer: null
      };
      this.skillCheckState = state;

      const step = () => {
        if (this.skillCheckState !== state || state.locked) return;
        const elapsed = nowFn() - state.startTime;
        if (elapsed >= state.holdMs) {
          state.angle = ((elapsed - state.holdMs) / 1000) * check.speedDegPerSec;
          const degStr = Math.min(360, state.angle).toFixed(2);
          this.el.scNeedleGroup.setAttribute('transform', `rotate(${degStr} 120 120)`);
          if (this.el.scNeedleRotator) this.el.scNeedleRotator.style.transform = `rotate(${degStr}deg)`;
          if (state.angle >= 360) {
            this.finishSkillCheck(false, true);
            return;
          }
        }
        if (typeof requestAnimationFrame === 'function') {
          state.rafId = requestAnimationFrame(step);
        }
      };

      if (typeof requestAnimationFrame === 'function') {
        state.rafId = requestAnimationFrame(step);
      }
    }

    attemptSkillCheckHit() {
      const state = this.skillCheckState;
      if (!state || state.locked) return;
      const { zoneStartDeg, zoneWidthDeg } = state.check;
      const forgive = 3.5;
      const passed = state.angle >= zoneStartDeg - forgive && state.angle <= zoneStartDeg + zoneWidthDeg + forgive;
      this.finishSkillCheck(passed, false);
    }

    finishSkillCheck(passed, timedOut) {
      const state = this.skillCheckState;
      if (!state || state.locked) return;
      state.locked = true;
      if (state.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }

      this.el.skillCheckResult.classList.remove('hidden', 'success', 'fail');
      if (passed) {
        this.audio.playCheckSuccess();
        this.el.skillCheckDial.classList.add('hit-success');
        this.el.skillCheckResult.classList.add('success');
        this.el.skillCheckResult.textContent = '打動了！';
      } else {
        this.audio.playCheckFail();
        this.el.skillCheckDial.classList.add('hit-fail');
        this.el.skillCheckResult.classList.add('fail');
        this.el.skillCheckResult.textContent = timedOut ? '錯過時機……' : '差一點……';
      }

      state.finishTimer = setTimeout(() => {
        if (this.skillCheckState !== state) return;
        this.cancelSkillCheckUI();
        const res = this.engine.resolveSkillCheck(passed);
        this.applyCardPlayJuice(res);
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
      }, 460);
    }

    renderBossRebuttalChoices(snap) {
      const boss = STORY_EVENTS.BOSS_DRACULA;
      const reb = boss && boss.finalRebuttal;
      if (!reb || !this.el.overlayVnChoice || !this.el.vnChoiceStack) return;

      this.el.vnChoiceStack.innerHTML = '';
      this.el.overlayVnChoice.classList.remove('theme-wake');
      this.el.overlayVnChoice.classList.add('theme-rebuttal');

      const header = document.createElement('div');
      header.className = 'rebuttal-header';
      header.textContent = reb.kicker || 'FINAL REBUTTAL · 以記憶擊碎謊言';
      this.el.vnChoiceStack.appendChild(header);

      const tried = new Set(snap.bossRebuttalTriedIds || []);
      reb.choices.forEach(ch => {
        const isTried = tried.has(ch.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `vn-choice-btn rebuttal-choice-btn${isTried ? ' is-rejected' : ''}`;
        btn.disabled = isTried;
        btn.innerHTML = `<span class="vn-choice-tag">${isTried ? '已反駁' : '指證'}</span><span class="vn-choice-text">${ch.text}</span><span class="vn-choice-arrow">▸</span>`;
        if (!isTried) {
          btn.addEventListener('click', () => {
            const res = this.engine.answerBossRebuttal(ch.id);
            if (!res || !res.ok) return;
            if (res.correct) {
              this.clearCenterPlayerChoice();
              this.audio.playDramaticDrop('boss_break');
              this.audio.playVoice('vo-boss-break', { duckBgm: false });
              this.triggerBossBreakFlash();
              this.triggerStageJuice('break', 'BREAK · 心魔破防！');
            } else {
              this.audio.playLose();
              this.audio.playVoice('vo-boss-taunt');
              this.triggerStageJuice('lose', '謊言未被戳破');
            }
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase({ immediateExpr: true });
          });
        }
        this.el.vnChoiceStack.appendChild(btn);
      });
      this.el.overlayVnChoice.classList.remove('hidden');
    }

    // =========================================================================
    // 入夢系統（夢境一～六：純觀察與主角心境描繪，不干涉莉莉絲）
    // =========================================================================
    renderDream(snap) {
      const dream = snap.activeDream;
      if (!dream) {
        this.engine.enterDaytime();
        this.renderCurrentPhase();
        return;
      }

      // 夢 1–8 全數升級為「上帝視角像素探索」（夢 1–3 記憶教學、夢 4–7 四王戰、夢 8 惡意醫生真魔王戰）
      if (dream.day >= 1 && dream.day <= 8 && global.LILITH.PixelDreamGame && this.el.pixelDreamCanvas) {
        this.renderPixelDream(snap, dream.day);
        return;
      }

      this.hideAllScreens(this.el.screenDream);

      this.audio.setAmbientMode('dream');
      this.audio.setBgmDuck(0.84);
      this.audio.setBgmStage('dream');
      this.mountImageWithFallback(
        this.el.dreamBackdrop,
        `./assets/dream-0${dream.day}.webp`,
        'dream-bg-img',
        SVG.dreamBackdropSVG(dream.day)
      );
      this.renderOptionalStoryCg(
        this.el.dreamStoryCg,
        snap.phase === 'dream' ? snap.activeCgFile : null,
        snap.phase === 'dream' ? snap.activeCgFallback : null
      );
      this.el.dreamBadge.textContent = `DREAM ${dream.day}`;
      this.el.dreamTitle.textContent = dream.title;
      this.el.dreamSceneSub.textContent = dream.sceneSub;
      this.applySpeakerStyle(this.el.dreamSpeaker, this.el.dreamProse, snap.currentSpeaker || '旁白');
      if (this.el.dreamBeatProgress) {
        this.el.dreamBeatProgress.textContent = '';
        this.el.dreamBeatProgress.classList.add('hidden');
      }

      this.el.dreamActionArea.innerHTML = '';
      this.clearCenterPlayerChoice();
      this.el.dreamChoiceList.classList.add('hidden');
      this.el.dreamAfterBox.classList.add('hidden');

      const isLast = (snap.dreamBeatIndex || 0) >= dream.beats.length - 1;
      if (dream.day === 3 && snap.dreamBeatIndex === 3) {
        this.playVoiceOnce('dream:3:3', 'vo-dream-03-quiet');
      } else if (dream.day === 5 && snap.dreamBeatIndex === 11) {
        this.playVoiceOnce('dream:5:11', 'vo-dream-05-goodbye');
      } else if (dream.day === 6 && snap.dreamBeatIndex === 8) {
        this.playVoiceOnce('dream:6:8', 'vo-dream-06-help');
      }
      this.typeText(this.el.dreamProse, snap.currentLine);

      if (!isLast) {
        this.el.dreamActionArea.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.engine.advanceDream();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          })
        );
      } else {
        this.el.dreamActionArea.appendChild(
          this.makeActionBtn('醒來・迎來清晨 ▸', () => {
            this.audio.playClick();
            const res = this.engine.finishPassiveDream();
            if (res && res.newlyDiscoveredMemory) {
              Storage.recordMemory(res.newlyDiscoveredMemory);
            }
            const day = this.engine.getCurrentDay();
            this.playChapterTransition(
              { isDay: true, moonPhase: 1, title: `DAY ${day.day} — ${day.sceneName}`, sub: '晨光大廳' },
              () => {
                Storage.saveAuto(this.engine);
                this.renderCurrentPhase();
              }
            );
          })
        );
      }
    }

    hidePixelStoryBox() {
      this.pixelStoryQueue = null;
      this.pixelStoryIndex = 0;
      this.pixelStoryOnDone = null;
      if (this.el.pixelStoryBox) this.el.pixelStoryBox.classList.add('hidden');
      if (this.el.pixelAmbientToast) this.el.pixelAmbientToast.classList.add('hidden');
    }

    showPixelAmbientToast(text) {
      const el = this.el.pixelAmbientToast;
      if (!el || !text) return;
      el.textContent = text;
      el.classList.remove('hidden', 'is-showing');
      void el.offsetWidth;
      el.classList.add('is-showing');
      if (this.pixelToastTimer) clearTimeout(this.pixelToastTimer);
      this.pixelToastTimer = setTimeout(() => {
        el.classList.add('hidden');
        el.classList.remove('is-showing');
      }, 3400);
    }

    startPixelStorySequence({ badge = '', beats = [], finalLabel = '繼續 ▸', onDone = null } = {}) {
      if (!Array.isArray(beats) || !beats.length || !this.el.pixelStoryBox) {
        if (onDone) onDone();
        return;
      }
      this.pixelStoryBadgeText = badge;
      this.pixelStoryQueue = beats;
      this.pixelStoryIndex = 0;
      this.pixelStoryFinalLabel = finalLabel;
      this.pixelStoryOnDone = onDone;
      this.renderPixelStoryBeat();
    }

    renderPixelStoryBeat() {
      if (!this.pixelStoryQueue || !this.el.pixelStoryBox) return;
      const beat = this.pixelStoryQueue[this.pixelStoryIndex];
      if (!beat) {
        const done = this.pixelStoryOnDone;
        this.hidePixelStoryBox();
        if (done) done();
        return;
      }
      const isLast = this.pixelStoryIndex >= this.pixelStoryQueue.length - 1;
      if (this.el.pixelStoryBadge) {
        this.el.pixelStoryBadge.textContent = this.pixelStoryBadgeText || '';
      }
      this.applySpeakerStyle(this.el.pixelStorySpeaker, this.el.pixelStoryText, beat.speaker || '旁白');
      if (beat.voiceId) {
        this.playVoiceOnce(`px_story:${this.pixelStoryBadgeText}:${this.pixelStoryIndex}:${beat.voiceId}`, beat.voiceId);
      }
      this.typeText(this.el.pixelStoryText, beat.text || '');

      this.el.pixelStoryActions.innerHTML = '';
      const actBtn = this.makeActionBtn(isLast ? this.pixelStoryFinalLabel : '繼續 ▸', () => {
        this.audio.playClick();
        if (this.typingTimer) {
          this.finishTypingNow();
          return;
        }
        if (isLast) {
          actBtn.disabled = true;
          const done = this.pixelStoryOnDone;
          this.hidePixelStoryBox();
          if (done) done();
        } else {
          this.pixelStoryIndex++;
          this.renderPixelStoryBeat();
        }
      });
      this.el.pixelStoryActions.appendChild(actBtn);
      this.el.pixelStoryBox.classList.remove('hidden');
    }

    ensurePixelDreamInstance() {
      if (this.pixelDream) return this.pixelDream;
      const PixelDreamGame = global.LILITH.PixelDreamGame;
      this.pixelDream = new PixelDreamGame(this.el.pixelDreamCanvas, {
        audio: this.audio,
        relaxedMode: Boolean(this.config.pixelRelaxedMode),
        onDeathRecorded: deathMeta => {
          Storage.recordDreamDeath(deathMeta);
        },
        onVoiceTrigger: voiceId => {
          this.audio.playVoice(voiceId);
        },
        onMidCue: num => {
          if (num === 'dream8_stage3') {
            this.showPixelAmbientToast('惡意散去了。用雙腳踩住左側「敲醒她」或右側「留在夢裡」三秒，寫下你的選擇。');
            return;
          }
          const ds = STORY_EVENTS && STORY_EVENTS.DREAMS && STORY_EVENTS.DREAMS[num];
          if (ds && ds.midCue) this.showPixelAmbientToast(ds.midCue);
        },
        onDream8Choice: choiceId => {
          Storage.recordDreamCleared(8);
          const mem8 = global.LILITH.PIXEL_DREAM_MEMORIES && global.LILITH.PIXEL_DREAM_MEMORIES[8];
          const res = this.engine.finishPixelDream(8, mem8);
          if (res && res.newlyDiscoveredMemory) Storage.recordMemory(res.newlyDiscoveredMemory);
          this.engine.enterPixelTrueEnding(choiceId);
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase();
        },
        onEndingComplete: endingId => {
          this.renderTheEndScreen({ endingId });
        },
        onSuccess: ({ dreamNum: clearedNum, memory, extra }) => {
          Storage.recordDreamCleared(clearedNum);
          const ds = STORY_EVENTS && STORY_EVENTS.DREAMS && STORY_EVENTS.DREAMS[clearedNum];
          const rawBeats = ds && Array.isArray(ds.beats) ? ds.beats.slice() : [];
          if (clearedNum === 6 && extra && typeof extra.dream6Removed === 'number') {
            rawBeats.unshift({
              speaker: '旁白',
              text:
                extra.dream6Removed >= (extra.dream6Worn || 0)
                  ? '你一次次把鳥嘴面具從臉上摘了下來——不再躲藏，也不再害怕被人看見真正的模樣。'
                  : '在長廊盡頭，你終究留下了幾張冰冷的面具。有時躲在面具後面，確實比較不會受傷。'
            });
          }
          let finished = false;
          const finishToDaytime = () => {
            if (finished) return;
            finished = true;
            if (this.pixelDream) this.pixelDream.stop();
            const res = this.engine.finishPixelDream(clearedNum, memory);
            if (res && res.newlyDiscoveredMemory) {
              Storage.recordMemory(res.newlyDiscoveredMemory);
            }
            const day = this.engine.getCurrentDay();
            this.playChapterTransition(
              { isDay: true, moonPhase: 1, title: `DAY ${day.day} — ${day.sceneName}`, sub: '晨光大廳 · 夢境保護成功 ＋3 好感' },
              () => {
                Storage.saveAuto(this.engine);
                this.renderCurrentPhase();
              }
            );
          };

          const runPostBeats = () => {
            if (rawBeats.length) {
              this.startPixelStorySequence({
                badge: ds.title || `夢境 ${clearedNum}`,
                beats: rawBeats,
                finalLabel: '醒來・迎來清晨 ▸',
                onDone: finishToDaytime
              });
            } else {
              finishToDaytime();
            }
          };

          // 夢 4–7 擊敗四王：先播放全屏四星原創連載卡浮現演出，再接原版夢境劇情文本！
          if (ds && ds.kingId) {
            const unlockRes = this.engine.unlockDreamKing(ds.kingId);
            Storage.recordKingDefeated(ds.kingId);
            if (unlockRes && unlockRes.king) {
              this.showKingCardUnlockCinema(unlockRes, runPostBeats);
              return;
            }
          }
          runPostBeats();
        }
      });
      return this.pixelDream;
    }

    renderPixelDream(snap, dreamNum) {
      this.hideAllScreens(this.el.screenPixelDream);
      this.el.screenPixelDream.classList.remove('is-pixel-ending');
      this.hidePixelStoryBox();
      this.audio.setAmbientMode('dream');
      this.audio.setBgmDuck(0.84);
      this.audio.setBgmStage(dreamNum === 8 ? 'stage3' : 'dream');

      if (this.el.btnPxRelaxed) {
        this.el.btnPxRelaxed.classList.toggle('active', Boolean(this.config.pixelRelaxedMode));
      }
      const dreamSpec = (STORY_EVENTS && STORY_EVENTS.DREAMS && STORY_EVENTS.DREAMS[dreamNum]) || null;
      this.ensurePixelDreamInstance();

      const enterBeats = dreamSpec && Array.isArray(dreamSpec.enterBeats) ? dreamSpec.enterBeats : [];
      this.pixelDream.start(dreamNum, {
        heart: snap.heart || 0,
        relaxedMode: Boolean(this.config.pixelRelaxedMode),
        holdForStory: enterBeats.length > 0
      });

      if (enterBeats.length > 0) {
        this.startPixelStorySequence({
          badge: `${dreamSpec.title || `夢境 ${dreamNum}`} · 未知空間`,
          beats: enterBeats,
          finalLabel: '踏入夢境 ▸',
          onDone: () => {
            if (this.pixelDream) this.pixelDream.releaseStoryHold();
          }
        });
      }
    }

    renderPixelEnding(snap) {
      this.hideAllScreens(this.el.screenPixelDream);
      this.el.screenPixelDream.classList.add('is-pixel-ending');
      this.hidePixelStoryBox();
      const isWake = (snap.activeEndingId || 'true_wake') !== 'true_stay';
      this.audio.setAmbientMode(isWake ? 'morning' : 'fireplace');
      this.audio.setBgmDuck(0.88);
      this.audio.setBgmStage('stage4');
      this.ensurePixelDreamInstance();
      this.pixelDream.startEnding(isWake ? 'true_wake' : 'true_stay', { heart: snap.heart || 0 });
    }

    showKingCardUnlockCinema({ firstTime, king }, onDone = null) {
      if (!this.el.overlayKingUnlock || !king) {
        if (onDone) onDone();
        return;
      }
      this._kingUnlockOnDone = onDone;
      this.audio.playResonanceChime();
      this.audio.playDiscovery();

      const VICTORY_LINES = {
        armel: '星星王子阿梅爾微笑著舉起掌心，兩道溫暖星光落入你的故事書，化作全新的四星連載。',
        asha: '冰雪女王雅莎以冰杖輕敲三下，冰面裂開柔和春霧，兩張浪漫四星故事卡浮出水面。',
        luca: '殺手路卡緩緩摘下白色面具單膝跪地，手中名單化為微光，凝成兩張黑暗四星故事卡。',
        cindra: '偵探辛德拉俐落蓋下結案印章，紅線交織的線索牆拼出了兩張荒謬四星故事卡。'
      };

      this.el.overlayKingUnlock.dataset.suit = king.suit;
      this.el.kingUnlockEmblem.innerHTML = SVG.kingIconSVG ? SVG.kingIconSVG(king.id, 56) : '';
      this.el.kingUnlockKicker.textContent = firstTime
        ? `FOUR-STAR SERIAL UNLOCKED · ${king.suit}四星牌庫解禁`
        : 'GOLDEN SEAL REPLAY · 金邊重溫獎勵';
      this.el.kingUnlockTitle.textContent = `${king.name} · 考驗通過`;
      this.el.kingUnlockLine.textContent = firstTime
        ? VICTORY_LINES[king.id] || '兩張四星原創連載故事卡已收進你的牌庫。'
        : `你再次通過了${king.name}的考驗，金邊印記微亮——好感度額外 ＋1。`;

      const cards = ((STORY_DATA.STORIES && STORY_DATA.STORIES[king.suit]) || []).filter(c => (c.tier || STORY_DATA.getTierFromValue(c.v)) === 4);
      this.el.kingUnlockCards.innerHTML = '';
      if (firstTime) {
        const hasKingArt = ['armel', 'asha', 'luca', 'cindra'].includes(king.id);
        cards.forEach((c, idx) => {
          const cardEl = document.createElement('div');
          cardEl.className = `king-cinema-card suit-${c.suit}${hasKingArt ? ' has-custom-art' : ''}`;
          cardEl.style.animationDelay = `${0.06 + idx * 0.14}s`;
          const artHtml = hasKingArt
            ? `<img class="card-custom-art" src="./assets/cards/card-${king.id}-4.webp" alt="" decoding="async">`
            : SVG.cardSilhouetteSVG
              ? SVG.cardSilhouetteSVG({ ...c, serialRead: idx === 0 ? 1 : 8 })
              : '';
          cardEl.innerHTML = `
            <span class="king-card-pt">4</span>
            <div class="king-card-art">${artHtml}</div>
            <div class="king-card-meta">
              <div class="king-card-role">${idx === 0 ? '起始章 · 第 1 章' : '最終章 · 第 8 章'}</div>
              <div class="king-card-title">${c.title}</div>
            </div>
          `;
          this.el.kingUnlockCards.appendChild(cardEl);
        });
      } else {
        this.el.kingUnlockCards.innerHTML = `<div class="king-replay-seal">✦ 已收集四王金印 · 好感度 ＋1 ✦</div>`;
      }

      this.el.btnKingUnlockClose.textContent = firstTime ? '收進故事牌庫 ▸' : '繼續夢境尾聲 ▸';
      this.el.overlayKingUnlock.classList.remove('hidden');
    }

    renderTheEndScreen({ endingId = 'true_wake', forceComplete = null, heartOverride = null } = {}) {
      this.hideAllScreens(this.el.screenTheEnd);
      const isWake = endingId !== 'true_stay';
      const metaPrev = Storage.getMeta();
      const effectiveHeart = heartOverride !== null ? heartOverride : Math.max(this.engine.heart || 0, metaPrev.bestHeart || 0);
      const kingsSet = new Set([...(this.engine.defeatedKings || []), ...(metaPrev.defeatedKings || [])]);
      const complete = forceComplete !== null ? Boolean(forceComplete) : effectiveHeart >= 150 && kingsSet.size >= 4;

      Storage.recordTheEnd({ endingId: isWake ? 'true_wake' : 'true_stay', complete, heart: effectiveHeart });
      this.audio.setAmbientMode(isWake ? 'morning' : 'fireplace');
      this.audio.setBgmDuck(0.86);
      this.audio.setBgmStage('stage4');

      this.el.screenTheEnd.className = `screen ${isWake ? 'theme-wake' : 'theme-stay'} ${complete ? 'is-complete' : 'is-partial'}`;

      // 含淚微笑特寫縮圖（使用實際存在於 assets/ 的含淚微笑差分圖）
      this.el.theEndPortrait.innerHTML = `<img src="./assets/${isWake ? 'cg-lilith-ring-smile.webp' : 'cg-lilith-ring-moved.webp'}" alt="" class="the-end-portrait-img">`;

      // 6 顆愛心逐顆點亮（對應六階段好感度，傾心全滿 6 顆爆發花瓣）
      const stageObj = STORY_DATA.getAffectionStage ? STORY_DATA.getAffectionStage(effectiveHeart) : { index: 0, name: '警戒' };
      const litHearts = complete ? 6 : Math.min(5, (stageObj.index || 0) + 1);
      this.el.theEndHearts.innerHTML = '';
      for (let i = 0; i < 6; i++) {
        const span = document.createElement('span');
        span.className = 'the-end-heart-slot';
        span.innerHTML = '♥';
        this.el.theEndHearts.appendChild(span);
      }

      this._theEndTimers = [];
      const heartEls = this.el.theEndHearts.querySelectorAll('.the-end-heart-slot');
      for (let i = 0; i < litHearts; i++) {
        const t = setTimeout(() => {
          if (heartEls[i]) heartEls[i].classList.add('is-lit');
          if (this.audio && this.audio.playPadStep) this.audio.playPadStep(i);
          if (i === 5 && complete) {
            this.spawnTheEndPetals(isWake ? 26 : 32);
          }
        }, 380 + i * 320);
        this._theEndTimers.push(t);
      }

      this.el.theEndTitle.textContent = 'The End';
      this.el.theEndStage.textContent = complete ? '傾心' : `${stageObj.name}（好感 ${effectiveHeart} / 150）`;
      this.el.theEndQuote.textContent = isWake
        ? '謝謝你，我的說書人。'
        : '今晚的故事，就永遠不要講到最後一頁吧。';

      const earnedTitle = isWake ? '她選擇的人' : '永夜的說書人';
      if (complete) {
        this.el.theEndRewards.innerHTML = `
          <div class="the-end-reward-badge">✦ 完整版 The End · 金色愛心達成 ✦</div>
          <div class="the-end-reward-grid">
            <div class="ter-chip"><span>解鎖稱號</span><b>說書人 → ${earnedTitle}</b></div>
            <div class="ter-chip"><span>四王故事集</span><b>${Math.max(4, kingsSet.size)} / 4 集齊</b></div>
            <div class="ter-chip"><span>隱藏小劇場</span><b>主畫面已解鎖臉紅偷看互動</b></div>
          </div>
        `;
      } else {
        const missingKings = 4 - kingsSet.size;
        const missingHeart = Math.max(0, 150 - effectiveHeart);
        this.el.theEndRewards.innerHTML = `
          <div class="the-end-partial-note">
            <b>還差一點</b> —— 距離完整版 The End（傾心 150 ＋ 集齊夢境四王）尚差：
            ${missingHeart > 0 ? `<span class="gap-pill">♥ 好感 ＋${missingHeart}</span>` : ''}
            ${missingKings > 0 ? `<span class="gap-pill">♛ 夢境之王 ${missingKings} 位</span>` : ''}
          </div>
        `;
      }

      this.el.theEndActions.innerHTML = '';
      this.el.theEndActions.appendChild(
        this.makeActionBtn('GALLERY · 開啟全解鎖圖鑑', () => {
          this.audio.playClick();
          this.openModal('gallery');
        })
      );
      this.el.theEndActions.appendChild(
        this.makeActionBtn('TITLE · 回到標題畫面', () => {
          this.audio.playClick();
          this.showTitle();
        })
      );

      // 停留 3 秒後開放點任意處跳過
      if (this.el.theEndSkipHint) {
        this.el.theEndSkipHint.classList.add('hidden');
        const skipReady = setTimeout(() => {
          if (this.el.theEndSkipHint) this.el.theEndSkipHint.classList.remove('hidden');
        }, 3000);
        this._theEndTimers.push(skipReady);
      }
    }

    spawnTheEndPetals(count = 24) {
      if (!this.el.theEndPetals) return;
      this.el.theEndPetals.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'fall-petal';
        p.style.left = `${Math.random() * 100}%`;
        p.style.animationDuration = `${4.2 + Math.random() * 4.5}s`;
        p.style.animationDelay = `${(-Math.random() * 3).toFixed(2)}s`;
        this.el.theEndPetals.appendChild(p);
      }
    }

    // =========================================================================
    // 第六夜失敗特殊互動：「離開古堡」黑暗奔跑 → 結局一：淵面黑暗
    // =========================================================================
    renderEscape(snap) {
      this.hideAllScreens(this.el.screenEscape);
      this.audio.setAmbientMode('silent');
      this.audio.setBgmDuck(0.92);
      this.audio.setBgmStage('day6Abyss');
      if (snap.phase === 'escape_intro' && this.engine.escapeIntroIndex === 2) {
        this.playVoiceOnce('escape_intro:2', 'vo-clue-06-push');
      }

      const step = Math.max(0, snap.escapeStep);
      const isIntro = snap.phase === 'escape_intro';
      const scale = isIntro ? 1.16 : Math.max(0.8, 1.06 - step * 0.12);
      const bright = isIntro ? 1.06 : Math.max(0.62, 0.94 - step * 0.14);

      if (this.el.escapeBackdrop.dataset.bgMode !== 'img') {
        this.el.escapeBackdrop.innerHTML = '';
        const img = document.createElement('img');
        img.className = 'escape-bg-img';
        img.alt = '';
        img.decoding = 'async';
        img.addEventListener('error', () => {
          this.el.escapeBackdrop.dataset.bgMode = 'svg';
          this.el.escapeBackdrop.innerHTML = SVG.escapeCastleGlowSVG(step);
        });
        img.src = './assets/bg-escape-castle.webp';
        const vig = document.createElement('div');
        vig.className = 'escape-bg-vignette';
        this.el.escapeBackdrop.appendChild(img);
        this.el.escapeBackdrop.appendChild(vig);
        this.el.escapeBackdrop.dataset.bgMode = 'img';
      }
      const escImg = this.el.escapeBackdrop.querySelector('.escape-bg-img');
      if (escImg) {
        escImg.style.transform = `scale(${scale.toFixed(2)})`;
        escImg.style.filter = `brightness(${bright.toFixed(2)})`;
      } else {
        this.el.escapeBackdrop.innerHTML = SVG.escapeCastleGlowSVG(step);
      }
      this.el.escapeKicker.textContent =
        isIntro
          ? snap.currentSpeaker && snap.currentSpeaker !== '旁白'
            ? `NIGHT 6 · ${snap.currentSpeaker}`
            : 'NIGHT 6 · 崩斷的門鎖'
          : `ESCAPE · 無盡黑暗（距離古堡越來越遠 ${step + 1} / ${snap.escapeMaxStep + 1}）`;
      this.el.escapeProse.dataset.speakerRole = this.getSpeakerRole(snap.currentSpeaker || '旁白');

      this.typeText(this.el.escapeProse, snap.currentLine);
      this.el.escapeActions.innerHTML = '';

      if (snap.phase === 'escape_intro') {
        this.el.escapeActions.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.engine.advanceEscapeIntro();
            this.renderCurrentPhase();
          })
        );
      } else {
        if (snap.escapeStep < snap.escapeMaxStep) {
          this.el.escapeActions.appendChild(
            this.makeActionBtn('繼續找尋出路 ▸', () => {
              this.audio.playClick();
              this.engine.continueEscape();
              this.renderCurrentPhase();
            })
          );
        }
        this.el.escapeActions.appendChild(
          this.makeActionBtn('回頭望向那座微小的古堡 ▸', () => {
            this.audio.playBadEnd();
            this.engine.turnBackEscape();
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          })
        );
      }
    }

    // =========================================================================
    // 現實層真相檔案檢視器（資料一～資料五：白紙黑字藍玫瑰）
    // =========================================================================
    renderDossier(snap) {
      this.hideAllScreens(this.el.screenDossier);
      this.audio.setAmbientMode('morning');

      const files = STORY_EVENTS.TRUTH_DOSSIER;
      const idx = snap.dossierPage || 0;
      const entry = files[idx] || files[0];

      this.el.dossierCode.textContent = entry.code;
      this.el.dossierTag.textContent = entry.tag;
      this.el.dossierTitle.textContent = entry.title;
      this.el.dossierBody.innerHTML = entry.paragraphs.map(p => `<p>${p}</p>`).join('');
      this.el.dossierPageIndicator.textContent = `FILE ${idx + 1} / ${files.length}`;

      this.el.dossierTabs.innerHTML = '';
      files.forEach((f, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `dossier-tab ${i === idx ? 'active' : ''}`;
        btn.textContent = `資料${['一', '二', '三', '四', '五'][i] || i + 1}`;
        btn.addEventListener('click', () => {
          this.audio.playPageFlip();
          this.engine.setDossierPage(i);
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase();
        });
        this.el.dossierTabs.appendChild(btn);
      });

      this.el.dossierActions.innerHTML = '';
      if (idx > 0) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'dossier-btn';
        prevBtn.textContent = '◂ 上一份資料';
        prevBtn.addEventListener('click', () => {
          this.audio.playPageFlip();
          this.engine.setDossierPage(idx - 1);
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase();
        });
        this.el.dossierActions.appendChild(prevBtn);
      }

      const isLast = idx >= files.length - 1;
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'dossier-btn primary';
      nextBtn.textContent = isLast ? '迎向白晝片尾 ▸' : '下一份資料 ▸';
      nextBtn.addEventListener('click', () => {
        if (isLast) {
          this.audio.playChapterBell();
          this.engine.finishDossier();
        } else {
          this.audio.playPageFlip();
          this.engine.advanceDossier();
        }
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
      });
      this.el.dossierActions.appendChild(nextBtn);
    }

    // =========================================================================
    // 真結局一特別演出：
    //   戴上戒指含淚差分 → 含淚閉眼微笑道別 → 緩慢白光過渡 → 醫院床前甦醒 → 再一次緩慢白光過渡 → 黑髮黑瞳的她
    // =========================================================================
    renderWakeEpilogue(snap) {
      this.hideAllScreens(this.el.screenWakeEpilogue);
      const sceneMode = snap.wakeSceneMode || 'wake_full';
      const isCastleRing = sceneMode === 'ring_moved' || sceneMode === 'ring_smile';
      const isBedside = sceneMode === 'wake_bedside';

      this.el.screenWakeEpilogue.classList.toggle('theme-castle-farewell', isCastleRing);
      this.audio.setAmbientMode(isCastleRing ? 'fireplace' : 'morning');
      this.audio.setBgmDuck(0.85);
      this.audio.setBgmStage('stage4');

      const imgSrc =
        sceneMode === 'ring_moved'
          ? './assets/cg-lilith-ring-moved.webp'
          : sceneMode === 'ring_smile'
            ? './assets/cg-lilith-ring-smile.webp'
            : './assets/end-true_wake.webp';

      this.mountImageWithFallback(
        this.el.wakeEpilogueBackdrop,
        imgSrc,
        'wake-bg-img',
        SVG.endingBackdropSVG('wake')
      );

      // 不對鏡頭做突兀縮放：床前與全屏視角切換一律隱藏於緩慢白光過渡幕之後
      this.el.wakeEpilogueBackdrop.classList.toggle('cam-bedside', isBedside);
      this.el.wakeEpilogueBackdrop.classList.toggle('cam-full', !isBedside);
      this.el.wakeEpilogueBackdrop.classList.toggle('is-ring-cg', isCastleRing);

      const beats = (STORY_EVENTS.TRUE_END_CINEMA && STORY_EVENTS.TRUE_END_CINEMA.wakeEpilogueBeats) || [];
      const idx = snap.wakeEpilogueIndex || 0;
      const isLast = idx >= beats.length - 1;
      const nextBeat = !isLast ? beats[idx + 1] : null;

      this.applySpeakerStyle(this.el.wakeSpeaker, this.el.wakeProse, snap.currentSpeaker || '旁白');
      if (idx === 2) {
        this.playVoiceOnce('wake_epilogue:2', 'vo-true1-ring-cry');
      } else if (idx === 7) {
        this.playVoiceOnce('wake_epilogue:7', 'vo-true1-ring-farewell');
      } else if (idx === 17) {
        this.playVoiceOnce('wake_epilogue:17', 'vo-true1-wake-thanks');
      }
      if (this.el.wakeProgress) {
        this.el.wakeProgress.textContent = '';
        this.el.wakeProgress.classList.add('hidden');
      }
      this.typeText(this.el.wakeProse, snap.currentLine);

      const doAdvance = () => {
        if (this.el.whiteFadeCurtain && !this.el.whiteFadeCurtain.classList.contains('hidden')) return;
        if (nextBeat && nextBeat.whiteFade) {
          this.audio.playChapterBell();
          const isWakeReveal = nextBeat.scene === 'wake_full';
          this.playWhiteFadeTransition(
            () => {
              this.engine.advanceWakeEpilogue();
              Storage.saveAuto(this.engine);
              this.renderCurrentPhase();
              if (isWakeReveal) {
                this.audio.playDramaticDrop('wake_reveal');
              }
            },
            { slow: true }
          );
          return;
        }
        this.audio.playClick();
        this.engine.advanceWakeEpilogue();
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
      };

      this.el.wakeActionArea.innerHTML = '';
      this.clearCenterPlayerChoice();
      if (nextBeat && nextBeat.speaker === '你') {
        this.showCenterPlayerChoice(nextBeat.text, doAdvance, { theme: isCastleRing ? 'dark' : 'wake' });
      } else {
        this.el.wakeActionArea.appendChild(
          this.makeActionBtn(isLast ? '前往院長室・檢視結案檔案 ▸' : '繼續 ▸', doAdvance)
        );
      }
    }

    // =========================================================================
    // 白天晨光探索畫面（講完話自動收起對話框，露出 100% 乾淨探索空間）
    // =========================================================================
    dismissDayDialogue() {
      this.dayDialogueOpen = false;
      this.el.dayDialogue.classList.add('hidden');
      this.el.btnDayNight.classList.remove('hidden');
    }

    enterNextNightFromDaytime() {
      this.lastDayRendered = null;
      this.engine.finishDaytime();
      this.prevScoreCount = 0;
      const nn = this.engine.getCurrentNight();
      this.playChapterTransition(
        { isDay: false, moonPhase: nn.moonPhase, title: `NIGHT ${nn.num} — ${nn.shortTitle}`, sub: nn.sceneName },
        () => {
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase({ immediateExpr: true });
        }
      );
    }

    renderDaytime(snap, { showDialogue } = {}) {
      this.hideAllScreens(this.el.screenDay);

      const day = snap.day;
      this.audio.setAmbientMode('morning');
      const dayStage = snap.nightIndex <= 1 ? 'stage1' : snap.nightIndex >= 7 ? 'stage4' : 'stage2';
      this.audio.setBgmDuck(0.42);
      this.audio.setBgmStage(dayStage);

      // 剛進入新的一天時先顯示主角晨間開場白，讀完後收起對話框進入純探索
      if (this.lastDayRendered !== day.day) {
        this.lastDayRendered = day.day;
        this.dayDialogueOpen = true;
      }
      if (typeof showDialogue === 'boolean') {
        this.dayDialogueOpen = showDialogue;
      }

      this.el.dayTitleName.textContent = day.title;
      this.el.daySceneSub.textContent = `DAY ${day.day}`;
      this.el.dayProgressPill.textContent = `已調查 ${snap.inspectedHotspots.length} / ${day.hotspots.length}`;

      // 渲染顯眼高對比哥德互動標記（純中文標籤、脈動光圈）
      this.el.dayHotspots.innerHTML = '';
      day.hotspots.forEach(spot => {
        const inspected = snap.inspectedHotspots.includes(spot.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hotspot-pin ${inspected ? 'inspected' : ''}`;
        btn.style.left = `${spot.x}%`;
        btn.style.top = `${spot.y}%`;
        btn.innerHTML = `
          <span class="hotspot-beacon" aria-hidden="true">
            <img class="hotspot-beacon-img" src="./assets/ui/ui-hotspot-beacon.webp" alt="">
          </span>
          <span class="hotspot-label">${spot.label}${inspected ? ' ✓' : ''}</span>
        `;

        btn.addEventListener('click', () => {
          const res = this.engine.inspectHotspot(spot.id);
          if (!res.ok) return;
          this.audio.playDiscovery();
          if (res.newlyDiscoveredMemory) {
            Storage.recordMemory(res.newlyDiscoveredMemory);
          }
          Storage.saveAuto(this.engine);
          this.renderDaytime(res.snapshot, { showDialogue: true });
          if (res.newlyUnlockedSkill) {
            this.showSkillUnlockModal(res.newlyUnlockedSkill);
          }
        });

        this.el.dayHotspots.appendChild(btn);
      });

      // 右下獨立「迎接夜晚」浮動鈕（對話框收起時常駐顯示）
      const nextNight = WORLD_DATA.NIGHTS[snap.nightIndex + 1];
      this.el.btnDayNight.textContent = nextNight ? `迎接${nextNight.name.split('・')[0]} ▸` : '迎接夜晚 ▸';
      this.el.btnDayNight.classList.toggle('hidden', this.dayDialogueOpen);

      // 對話框狀態：有話要講時彈出，點完自動收起，絕不擋住探索物件
      this.el.dayDialogue.classList.toggle('hidden', !this.dayDialogueOpen);
      if (this.dayDialogueOpen) {
        this.applySpeakerStyle(this.el.daySpeaker, this.el.dayText, snap.currentSpeaker || '你');
        this.typeText(this.el.dayText, snap.currentLine);

        this.el.dayActionArea.innerHTML = '';
        const closeLabel = snap.inspectedHotspots.length === 0 ? '開始探索 ▸' : '繼續探索 ▸';
        this.el.dayActionArea.appendChild(
          this.makeActionBtn(closeLabel, () => {
            this.audio.playClick();
            this.dismissDayDialogue();
          })
        );
      }
    }

    showSkillUnlockModal(skill) {
      this.el.skillUnlockIcon.innerHTML = SVG.skillIconSVG(skill.icon, 48);
      this.el.skillUnlockTitle.textContent = skill.name;
      this.el.skillUnlockDesc.textContent = skill.desc;
      this.el.skillUnlockFlavor.textContent = skill.flavor;
      this.el.overlaySkillUnlock.classList.remove('hidden');
    }

    // =========================================================================
    // 真結局分歧選擇覆蓋層（唯一真結局 ≥ 44；背德共沉淪需更高心動值 ≥ 54 方解鎖）
    // =========================================================================
    renderTrueChoiceOverlay() {
      const heart = this.engine.heart;
      this.el.choiceHeading.textContent = `HEART ${heart} · FINAL CHOICE`;
      this.el.choiceList.innerHTML = '';

      WORLD_DATA.TRUE_END_CHOICES.forEach(ch => {
        const minHeart = ch.minHeart || 44;
        const locked = ch.id === 'true_stay' && heart < minHeart;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ribbon-btn choice-ribbon${locked ? ' locked-choice' : ch.risky ? ' forbidden-choice' : ''}`;
        btn.disabled = locked;
        const shownLabel = locked ? '……' : ch.label;
        const shownSub = locked
          ? ch.lockedSub || '此刻的你，仍想帶她迎向天亮'
          : ch.sub;
        btn.innerHTML = `
          <div class="choice-ribbon-top">
            ${SVG.roseSVG(locked ? 'withered' : ch.id === 'true_wake' ? 'blue' : 'red', 24)}
            <span>${shownLabel}</span>
          </div>
          <div class="choice-ribbon-sub">${shownSub}</div>
        `;
        if (!locked) {
          btn.addEventListener('click', () => {
            this.audio.playChapterBell();
            if (ch.id === 'true_wake') {
              this.el.overlayChoice.classList.add('hidden');
              const res = this.engine.chooseTrueEnding('true_wake');
              if (!res || !res.ok) return;
              Storage.saveAuto(this.engine);
              this.renderCurrentPhase();
              return;
            }
            const res = this.engine.chooseTrueEnding(ch.id);
            if (!res || !res.ok) return;
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase();
          });
        }
        this.el.choiceList.appendChild(btn);
      });

      this.el.overlayChoice.classList.remove('hidden');
      const dlgPanel = document.getElementById('dialogue-panel');
      if (dlgPanel) dlgPanel.classList.add('choice-active');
    }

    // =========================================================================
    // 結局畫面（壞結局 / 特殊結局一二三 / 一般結局 / 真結局一二）
    // =========================================================================
    renderBadEnd(snap) {
      this.hideAllScreens(this.el.screenEnding);
      const bad = snap.activeBadEnd || snap.night.badEnd;
      Storage.recordEnding(bad.id, snap.heart);
      this.audio.setAmbientMode('silent');
      this.audio.setBgmDuck(0.88);
      this.audio.setBgmStage(bad.id === 'end_darkness' ? 'day6Abyss' : 'badEnd');

      const theme = bad.theme || 'bad';
      this.el.screenEnding.className = `screen theme-${theme}`;
      this.el.endingBackdrop.innerHTML = theme === 'stay' ? SVG.endingBackdropSVG('stay') : '';
      this.renderEndingArtwork(
        bad.id,
        bad.rose ? SVG.roseSVG(bad.rose, 76) : SVG.badEndEmblemSVG()
      );
      this.el.endingBadge.textContent = bad.badge || (snap.isPrologue ? 'BAD END' : 'BAD END');
      this.el.endingTitle.textContent = bad.title;
      this.el.endingSubtitle.textContent = bad.subtitle;
      this.el.endingProse.innerHTML = bad.lines.map(l => `<p>${l}</p>`).join('');
      this.el.endingStats.textContent = '';

      this.spawnEndingPetals(bad.petals || 16);

      const retryLabel = snap.isPrologue
        ? '重返地牢 ▸'
        : bad.id === 'end_wings'
          ? '再次直面心魔 ▸'
          : '重返今夜 ▸';

      this.el.endingActions.innerHTML = '';
      this.el.endingActions.appendChild(
        this.makeActionBtn(retryLabel, () => {
          this.audio.playClick();
          this.engine.retryNight();
          this.prevScoreCount = 0;
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase({ immediateExpr: true });
        })
      );
      this.el.endingActions.appendChild(
        this.makeActionBtn('GALLERY · 查看結局圖鑑', () => {
          this.audio.playClick();
          this.openModal('gallery');
        })
      );
      if (this.config.devMode) {
        this.el.endingActions.appendChild(
          this.makeSecondaryBtn('DEV · 開發者總控台', () => {
            this.audio.playClick();
            this.openModal('dev');
          })
        );
      }
      this.el.endingActions.appendChild(
        this.makeActionBtn('TITLE · 回到標題', () => {
          this.audio.playClick();
          this.showTitle();
        })
      );
    }

    renderEnding(snap) {
      this.hideAllScreens(this.el.screenEnding);
      let end = WORLD_DATA.ENDINGS[snap.activeEndingId];
      if (!end && snap.activeEndingId === 'end_darkness') {
        end = STORY_EVENTS.ESCAPE_SEQUENCE.darknessEnd;
      }
      if (!end) end = WORLD_DATA.ENDINGS.normal;

      Storage.recordEnding(end.id, snap.heart);
      this.audio.setAmbientMode(end.theme === 'wake' ? 'morning' : 'silent');
      if (end.id === 'end_darkness') {
        this.audio.setBgmDuck(0.92);
        this.audio.setBgmStage('day6Abyss');
      } else if (end.kind === 'bad') {
        this.audio.setBgmDuck(0.88);
        this.audio.setBgmStage('badEnd');
      } else {
        this.audio.setBgmDuck(0.85);
        this.audio.setBgmStage('stage4');
      }

      this.el.screenEnding.className = `screen theme-${end.theme}`;
      this.el.endingBackdrop.innerHTML = SVG.endingBackdropSVG(end.theme);
      this.el.endingPetals.innerHTML = '';
      if (end.petals) {
        this.spawnEndingPetals(end.petals);
      }
      this.renderEndingArtwork(end.id, SVG.roseSVG(end.rose, 76));
      this.el.endingBadge.textContent = end.badge;
      this.el.endingTitle.textContent = end.title;
      this.el.endingSubtitle.textContent = end.subtitle;
      this.el.endingProse.innerHTML = end.lines.map(l => `<p>${l}</p>`).join('');
      this.el.endingStats.textContent =
        end.id === 'end_darkness'
          ? ''
          : `總心動值：${snap.heart} · 記憶碎片：${snap.discoveredMemories.length} / 16`;

      this.el.endingActions.innerHTML = '';
      if (end.id === 'end_darkness' && snap.triggersFakeCredits) {
        this.el.endingActions.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.engine.enterFakeCredits();
            Storage.saveAuto(this.engine);
            this.renderFakeCredits(this.engine.getSnapshot(), { startRoll: true });
          })
        );
        return;
      }
      if (end.id === 'end_darkness') {
        this.el.endingActions.appendChild(
          this.makeActionBtn('RETRY NIGHT 6 · 重新講第六夜 ▸', () => {
            this.audio.playClick();
            this.engine.retryNight();
            this.prevScoreCount = 0;
            Storage.saveAuto(this.engine);
            this.renderCurrentPhase({ immediateExpr: true });
          })
        );
      } else if (end.id === 'normal') {
        this.el.endingActions.appendChild(
          this.makeActionBtn('RETRY NIGHT 8 · 重講第八夜', () => {
            this.audio.playClick();
            this.engine.retryNight();
            this.prevScoreCount = 0;
            this.renderCurrentPhase({ immediateExpr: true });
          })
        );
      }
      this.el.endingActions.appendChild(
        this.makeActionBtn('GALLERY · 查看結局圖鑑', () => {
          this.audio.playClick();
          this.openModal('gallery');
        })
      );
      if (this.config.devMode) {
        this.el.endingActions.appendChild(
          this.makeSecondaryBtn('DEV · 開發者總控台', () => {
            this.audio.playClick();
            this.openModal('dev');
          })
        );
      }
      this.el.endingActions.appendChild(
        this.makeActionBtn('TITLE · 回到標題', () => {
          this.audio.playClick();
          this.showTitle();
        })
      );
    }

    // =========================================================================
    // 第六夜元敘事：假製作名單 → 停在「謝謝遊玩」→ 點擊 5 下碎屏 → 舞會邀請函「救救我……」
    // =========================================================================
    skipFakeCreditsRoll() {
      if (!this.el.creditsRollStage || this.el.creditsRollStage.classList.contains('hidden')) return;
      if (this.creditsRollTimer) {
        clearTimeout(this.creditsRollTimer);
        this.creditsRollTimer = null;
      }
      this.audio.playClick();
      this.renderFakeCredits(this.engine.getSnapshot(), { startRoll: false });
    }

    renderFakeCredits(snap, opts = {}) {
      this.hideAllScreens(this.el.screenFakeCredits);
      this.audio.setAmbientMode('silent');
      this.audio.setBgmStage('silent');

      const ev = STORY_EVENTS.FAKE_CREDITS_EVENT;
      this.el.creditsThankyouTitle.textContent = ev.thankYouTitle;
      this.el.creditsThankyouSub.textContent = ev.thankYouSub;

      if (opts.startRoll) {
        this.el.creditsRollStage.classList.remove('hidden');
        this.el.creditsThankyouStage.classList.add('hidden');
        this.el.creditsDialogueBox.classList.add('hidden');
        this.el.screenFakeCredits.classList.remove('crack-ready');
        this.el.creditsRollList.innerHTML = ev.staffRoll
          .map(
            item => `
            <div>
              <div class="credits-role">${item.role}</div>
              <div class="credits-name">${item.name}</div>
            </div>`
          )
          .join('');
        this.creditsRollTimer = setTimeout(() => {
          this.creditsRollTimer = null;
          this.renderFakeCredits(this.engine.getSnapshot(), { startRoll: false });
        }, 5600);
        return;
      }

      // 製作名單結束：停在「謝謝遊玩」不動，跳出主角質疑對話與點擊裂痕提示
      this.el.creditsRollStage.classList.add('hidden');
      this.el.creditsThankyouStage.classList.remove('hidden');
      this.el.creditsDialogueBox.classList.remove('hidden');

      const cracks = snap.fakeCreditsCrackCount || 0;
      this.el.creditsCrackLayer.innerHTML = SVG.creditsCrackSVG(cracks);
      this.el.creditsThankyouTitle.classList.toggle('glitch-hint', cracks >= 3);
      if (cracks >= 4) {
        this.el.creditsThankyouTitle.textContent = '救 救 我 ……';
      }

      this.applySpeakerStyle(this.el.creditsSpeaker, this.el.creditsDialogueText, snap.currentSpeaker || '你');
      this.typeText(this.el.creditsDialogueText, snap.currentLine);

      this.el.creditsActionArea.innerHTML = '';
      if (!snap.fakeCreditsReadyToCrack) {
        this.el.screenFakeCredits.classList.remove('crack-ready');
        this.el.creditsCrackCounter.classList.add('hidden');
        this.el.creditsActionArea.appendChild(
          this.makeActionBtn('繼續 ▸', () => {
            this.audio.playClick();
            this.engine.advanceFakeCreditsDialogue();
            Storage.saveAuto(this.engine);
            this.renderFakeCredits(this.engine.getSnapshot());
          })
        );
      } else {
        this.el.screenFakeCredits.classList.add('crack-ready');
        this.el.creditsCrackCounter.classList.remove('hidden');
        this.el.creditsCrackCounter.textContent = `點擊眼前阻礙，打破這道牆（${cracks} / 5）`;
        this.el.creditsActionArea.appendChild(
          this.makeActionBtn(`打破阻礙（${cracks} / 5）▸`, () => {
            this.handleFakeCreditsCrackClick();
          })
        );
      }
    }

    handleFakeCreditsCrackClick() {
      const res = this.engine.clickCrackFakeCredits();
      if (!res.ok) return;

      if (!res.shattered) {
        this.audio.playGlassCrack(res.crackCount);
        this.el.creditsThankyouStage.classList.remove('shake');
        void this.el.creditsThankyouStage.offsetWidth;
        this.el.creditsThankyouStage.classList.add('shake');
        Storage.saveAuto(this.engine);
        this.renderFakeCredits(res.snapshot);
        return;
      }

      // 第 5 下：畫面徹底碎裂閃白 → 掉回主畫面並彈出《被撕碎的舞會邀請函》
      this.audio.playDramaticDrop('shatter');
      this.el.creditsShatterFlash.classList.remove('hidden');
      Storage.saveAuto(this.engine);
      setTimeout(() => {
        this.el.creditsShatterFlash.classList.add('hidden');
        this.renderCurrentPhase({ showRewardPopup: true });
      }, 420);
    }

    showMetaInvitationRewardModal() {
      const rew = STORY_EVENTS.FAKE_CREDITS_EVENT.invitationReward;
      this.el.metaRewardKicker.textContent = rew.kicker;
      this.el.metaRewardIcon.innerHTML = SVG.skillIconSVG('invitation', 52);
      this.el.metaRewardTitle.textContent = rew.title;
      this.el.metaRewardAbility.textContent = rew.ability;
      this.el.metaRewardDesc.textContent = rew.sealedDesc;
      this.el.metaLetterPanel.classList.add('hidden');
      this.el.metaLetterArt.classList.add('hidden');
      this.el.metaLetterArt.innerHTML = '';
      this.el.metaLetterQuote.textContent = rew.letterText;
      this.el.metaLetterSub.textContent = rew.letterSub;

      this.el.metaRewardActions.innerHTML = '';
      this.el.metaRewardActions.appendChild(
        this.makeActionBtn('打開信封 ▸', () => {
          this.audio.playPageFlip();
          this.el.metaLetterArt.innerHTML = '';
          const propImg = document.createElement('img');
          propImg.className = 'meta-letter-img';
          propImg.alt = rew.title;
          propImg.decoding = 'async';
          propImg.addEventListener('error', () => {
            this.el.metaLetterArt.classList.add('hidden');
            this.el.metaLetterArt.innerHTML = '';
          });
          propImg.src = './assets/prop-torn-invitation-letter.png';
          this.el.metaLetterArt.appendChild(propImg);
          this.el.metaLetterArt.classList.remove('hidden');
          this.el.metaLetterPanel.classList.remove('hidden');
          this.el.metaRewardActions.innerHTML = '';
          this.el.metaRewardActions.appendChild(
            this.makeActionBtn('收下《被撕碎的舞會邀請函》並關閉 ▸', () => {
              this.audio.playDiscovery();
              this.el.overlayMetaReward.classList.add('hidden');
            })
          );
        })
      );
      this.el.metaRewardActions.appendChild(
        this.makeSecondaryBtn('先直接收下', () => {
          this.audio.playClick();
          this.el.overlayMetaReward.classList.add('hidden');
        })
      );
      this.el.overlayMetaReward.classList.remove('hidden');
    }

    // 雙槽位靜態雙緩衝 CG 切換器（永不銷毀 <img>、永不雙重觸發、解碼完成後才疊入，徹底零閃爍零黑屏）
    ensureCgSlots(containerEl) {
      if (containerEl._cgSlots) return containerEl._cgSlots;
      containerEl.innerHTML = '';
      const s0 = document.createElement('img');
      const s1 = document.createElement('img');
      [s0, s1].forEach(img => {
        img.className = 'story-cg-img';
        img.alt = '';
        img.decoding = 'sync';
        img.style.opacity = '0';
        img.style.zIndex = '1';
        containerEl.appendChild(img);
      });
      containerEl._cgSlots = [s0, s1];
      containerEl._cgFront = 0;
      containerEl._cgCurrent = '';
      return containerEl._cgSlots;
    }

    preloadBossSprites() {
      if (this._bossPreloaded || typeof Image !== 'function') return;
      this._bossPreloaded = true;
      ['boss-dracula-tense.webp', 'boss-dracula-hit.webp', 'boss-dracula-pressure.webp', 'boss-dracula-break.webp'].forEach(f => {
        const im = new Image();
        im.decoding = 'async';
        im.src = `./assets/${f}`;
      });
    }

    triggerBossStageFx(mode) {
      const wrap = this.el.nightStoryCg;
      if (!wrap) return;
      wrap.classList.remove('boss-fx-hit', 'boss-fx-pressure', 'boss-fx-break');
      void wrap.offsetWidth;
      if (mode === 'hit') wrap.classList.add('boss-fx-hit');
      else if (mode === 'pressure') wrap.classList.add('boss-fx-pressure');
      else if (mode === 'break') wrap.classList.add('boss-fx-break');
    }

    renderOptionalStoryCg(containerEl, cgFile, fallbackCgFile = null) {
      const slots = this.ensureCgSlots(containerEl);
      const reqId = (containerEl._cgReqId || 0) + 1;
      containerEl._cgReqId = reqId;

      if (!cgFile) {
        containerEl._cgCurrent = '';
        slots[0].style.transition = 'none';
        slots[1].style.transition = 'none';
        slots[0].style.opacity = '0';
        slots[1].style.opacity = '0';
        containerEl.classList.add('hidden');
        return;
      }

      let targetFile = cgFile;
      if (this.missingCgFiles.has(targetFile)) {
        if (fallbackCgFile && !this.missingCgFiles.has(fallbackCgFile)) {
          targetFile = fallbackCgFile;
        } else {
          containerEl._cgCurrent = '';
          containerEl.classList.add('hidden');
          if (containerEl === this.el.nightStoryCg) {
            this.el.nightStageWrap.classList.remove('has-story-cg');
            if (this.engine && this.engine.isBoss && this.el.nightBossOverlay) {
              this.el.nightBossOverlay.classList.remove('hidden');
            }
          }
          return;
        }
      }

      if (containerEl._cgCurrent === targetFile && !containerEl.classList.contains('hidden')) {
        return;
      }

      const PROLOGUE_V5_CGS = new Set([
        'cg-prologue-beakmask.webp',
        'cg-prologue-maskoff.webp',
        'cg-prologue-shy.webp'
      ]);
      const TRIM_BOTTOM_CGS = new Set([
        'clue-04-doctor.webp',
        'clue-08-waltz.webp'
      ]);
      const PIXEL_ALIGNED_PAIRS = new Set([
        'cg-prologue-beakmask.webp|cg-prologue-maskoff.webp',
        'cg-prologue-maskoff.webp|cg-prologue-beakmask.webp',
        'cg-prologue-maskoff.webp|cg-prologue-shy.webp',
        'cg-prologue-shy.webp|cg-prologue-maskoff.webp'
      ]);

      const loadIntoBackSlot = (fileName, allowFb) => {
        const frontIdx = containerEl._cgFront || 0;
        const backIdx = 1 - frontIdx;
        const frontImg = slots[frontIdx];
        const backImg = slots[backIdx];

        const frameMod = PROLOGUE_V5_CGS.has(fileName)
          ? ' prologue-v5-frame'
          : TRIM_BOTTOM_CGS.has(fileName)
            ? ' trim-bottom-bar'
            : '';
        backImg.className = 'story-cg-img' + frameMod;
        backImg.dataset.cg = fileName;
        backImg.style.transition = 'none';
        backImg.style.opacity = '0';
        backImg.style.zIndex = '2';
        frontImg.style.zIndex = '1';
        containerEl.classList.remove('hidden');

        let settled = false;
        const reveal = () => {
          if (settled || containerEl._cgReqId !== reqId) return;
          settled = true;

          const prevFile = containerEl._cgCurrent || '';
          const instantSwap =
            PIXEL_ALIGNED_PAIRS.has(`${prevFile}|${fileName}`) ||
            (prevFile.startsWith('boss-dracula-') && fileName.startsWith('boss-dracula-'));
          containerEl._cgCurrent = fileName;
          containerEl._cgFront = backIdx;
          containerEl.classList.remove('hidden');

          if (instantSwap || typeof requestAnimationFrame !== 'function') {
            backImg.style.transition = 'none';
            backImg.style.opacity = '1';
            frontImg.style.transition = 'none';
            frontImg.style.opacity = '0';
          } else {
            requestAnimationFrame(() => {
              if (containerEl._cgReqId !== reqId) return;
              backImg.style.transition = 'opacity 0.24s ease-out';
              backImg.style.opacity = '1';
            });
            setTimeout(() => {
              if (containerEl._cgReqId !== reqId) return;
              frontImg.style.transition = 'none';
              frontImg.style.opacity = '0';
            }, 270);
          }
        };

        const onLoadOrDecode = () => {
          if (settled || containerEl._cgReqId !== reqId) return;
          if (typeof backImg.decode === 'function') {
            backImg.decode().then(reveal, reveal);
          } else {
            reveal();
          }
        };

        backImg.onload = onLoadOrDecode;
        backImg.onerror = () => {
          if (settled || containerEl._cgReqId !== reqId) return;
          settled = true;
          this.missingCgFiles.add(fileName);
          if (allowFb && fallbackCgFile && fallbackCgFile !== fileName && !this.missingCgFiles.has(fallbackCgFile)) {
            loadIntoBackSlot(fallbackCgFile, false);
            return;
          }
          containerEl._cgCurrent = '';
          containerEl.classList.add('hidden');
          if (containerEl === this.el.nightStoryCg) {
            this.el.nightStageWrap.classList.remove('has-story-cg');
            if (this.engine && this.engine.isBoss && this.el.nightBossOverlay) {
              this.el.nightBossOverlay.classList.remove('hidden');
            }
          }
        };

        backImg.src = `./assets/${fileName}`;
        if (backImg.complete && backImg.naturalWidth > 0) {
          onLoadOrDecode();
        }
      };

      loadIntoBackSlot(targetFile, Boolean(fallbackCgFile && fallbackCgFile !== targetFile));
    }

    // =========================================================================
    // 遊戲鋼琴預告片播放（#overlay-trailer）
    // =========================================================================
    openTrailerOverlay() {
      this.audio.stopVoice();
      this.audio.setAmbientMode('silent');
      this.audio.setBgmStage('silent');
      const v = this.el.trailerVideo;
      if (!v.getAttribute('src')) {
        v.setAttribute('src', './assets/lilith-trailer.mp4');
      }
      v.currentTime = 0;
      this.el.overlayTrailer.classList.remove('hidden');
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    closeTrailerOverlay() {
      const v = this.el.trailerVideo;
      v.pause();
      this.el.overlayTrailer.classList.add('hidden');
      if (this.el.screenTitle && !this.el.screenTitle.classList.contains('hidden') && !this.engine.metaTitleLockNight6) {
        this.audio.setBgmStage('title');
      }
    }

    // =========================================================================
    // 真結局二 15 秒 POV 電影過場（true-end2-pov.mp4 ＋ 時間軸字幕）
    // =========================================================================
    stopStayVideoPlayback() {
      const v = this.el.stayCinemaVideo;
      if (v) v.pause();
      this.el.stayCinemaSubtitle.classList.add('hidden');
      this.el.stayCinemaSubtitle.textContent = '';
    }

    renderStayVideo() {
      this.hideAllScreens(this.el.screenStayVideo);
      this.audio.setAmbientMode('fireplace');
      this.audio.setBgmStage('silent');

      const v = this.el.stayCinemaVideo;
      if (!v.getAttribute('src')) {
        v.setAttribute('src', './assets/true-end2-pov.mp4');
      }
      v.muted = false;
      v.currentTime = 0;
      this.syncStayVideoSubtitle();
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // 手機自動播放權限限制時改以靜音自動起播，避免黑畫面卡住
          v.muted = true;
          const p2 = v.play();
          if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
        });
      }
    }

    syncStayVideoSubtitle() {
      const cinema = STORY_EVENTS.TRUE_END_CINEMA;
      const cues = (cinema && cinema.stayVideoCues) || [];
      const t = this.el.stayCinemaVideo ? this.el.stayCinemaVideo.currentTime || 0 : 0;
      const hit = cues.find(c => t >= c.start && t <= c.end);
      if (hit) {
        this.el.stayCinemaSubtitle.textContent = hit.text;
        this.el.stayCinemaSubtitle.classList.remove('hidden');
      } else {
        this.el.stayCinemaSubtitle.classList.add('hidden');
      }
    }

    completeStayVideo() {
      if (this.engine.phase !== 'stay_video') return;
      this.stopStayVideoPlayback();
      this.engine.finishStayVideo();
      Storage.saveAuto(this.engine);
      this.renderCurrentPhase();
    }

    // =========================================================================
    // 雙真結局正式片尾 Staff Roll（白晝藍玫瑰／月夜雙紅玫瑰）
    // =========================================================================
    renderTrueCredits(snap) {
      this.hideAllScreens(this.el.screenTrueCredits);
      const isWake = snap.activeEndingId === 'true_wake';
      this.el.screenTrueCredits.className = `screen ${isWake ? 'theme-wake' : 'theme-stay'}`;
      this.audio.setAmbientMode(isWake ? 'morning' : 'fireplace');
      this.audio.setBgmDuck(0.9);
      this.audio.setBgmStage('stage4');

      // 飄落花瓣（白晝為藍瓣，月夜為紅瓣）
      this.el.trueCreditsPetals.innerHTML = '';
      for (let i = 0; i < 18; i++) {
        const p = document.createElement('div');
        p.className = 'fall-petal';
        p.style.left = `${Math.random() * 100}%`;
        p.style.animationDuration = `${5 + Math.random() * 5.5}s`;
        p.style.animationDelay = `${(-Math.random() * 6).toFixed(2)}s`;
        this.el.trueCreditsPetals.appendChild(p);
      }

      const cinema = STORY_EVENTS.TRUE_END_CINEMA;
      this.el.trueCreditsRollStage.classList.remove('hidden');
      this.el.trueCreditsClosing.classList.add('hidden');
      this.el.trueCreditsRollList.innerHTML = cinema.staffRoll
        .map(item => `<div><div class="credits-role">${item.role}</div><div class="credits-name">${item.name}</div></div>`)
        .join('');

      if (this.trueCreditsTimer) clearTimeout(this.trueCreditsTimer);
      this.trueCreditsTimer = setTimeout(() => {
        this.trueCreditsTimer = null;
        this.showTrueCreditsClosing();
      }, 9500);
    }

    showTrueCreditsClosing() {
      if (this.trueCreditsTimer) {
        clearTimeout(this.trueCreditsTimer);
        this.trueCreditsTimer = null;
      }
      const snap = this.engine.getSnapshot();
      const isWake = snap.activeEndingId === 'true_wake';
      const cinema = STORY_EVENTS.TRUE_END_CINEMA;
      const meta = isWake ? cinema.trueWakeClosing : cinema.trueStayClosing;

      this.el.trueCreditsRollStage.classList.add('hidden');
      this.el.trueCreditsClosing.classList.remove('hidden');
      this.el.trueCreditsRose.innerHTML = SVG.roseSVG(isWake ? 'blue' : 'twin', 64);
      this.el.trueCreditsKicker.textContent = meta.kicker;
      this.el.trueCreditsTitle.textContent = meta.title;
      this.el.trueCreditsSub.textContent = meta.sub;

      if (!isWake && cinema.stayPostStinger && cinema.stayPostStinger.length) {
        this.el.trueCreditsStinger.classList.remove('hidden');
        this.el.trueCreditsStinger.innerHTML = cinema.stayPostStinger
          .map(b => (!b.speaker || b.speaker === '旁白' ? `<p>${b.text}</p>` : `<p><b>${b.speaker}：</b>${b.text}</p>`))
          .join('');
        this.playVoiceOnce('true_credits:stay_stinger', 'vo-true2-stay-stinger');
      } else {
        this.el.trueCreditsStinger.classList.add('hidden');
        this.el.trueCreditsStinger.innerHTML = '';
      }

      this.el.trueCreditsActions.innerHTML = '';
      this.el.trueCreditsActions.appendChild(
        this.makeActionBtn('翻開最後一頁 · The End ▸', () => {
          this.audio.playChapterBell();
          this.engine.finishTrueCredits();
          Storage.saveAuto(this.engine);
          this.renderTheEndScreen({ endingId: snap.activeEndingId || 'true_wake' });
        })
      );
    }

    spawnEndingPetals(count) {
      this.el.endingPetals.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'fall-petal';
        p.style.left = `${Math.random() * 100}%`;
        p.style.animationDuration = `${4.5 + Math.random() * 5.5}s`;
        p.style.animationDelay = `${(-Math.random() * 6).toFixed(2)}s`;
        p.style.transform = `scale(${(0.75 + Math.random() * 0.7).toFixed(2)})`;
        this.el.endingPetals.appendChild(p);
      }
    }

    // =========================================================================
    // 說書人的每日筆記本（每晚入夢前親手記錄＋實體雙頁 3D 翻頁＋隨時翻閱日誌與拾獲物品）
    // =========================================================================
    openNotebook({ mode = 'browse', upcomingNightNum = null, onContinue = null, defaultTab = 'journal' } = {}) {
      if (!this.el.overlayNotebook) {
        if (onContinue) onContinue();
        return;
      }
      this.notebookMode = mode;
      this.notebookUpcomingNight = upcomingNightNum;
      this.notebookContinueCallback = onContinue;
      this.notebookTab = defaultTab;
      this.notebookSelectedItemId = null;

      const data = this.engine.getNotebookData({ forUpcomingNightNum: upcomingNightNum });
      this.notebookPageIndex = Math.max(0, data.entries.length - 1);

      const isPreSleep = mode === 'pre_dream' || mode === 'pre_dream_day7';
      if (this.el.btnNotebookClose) {
        this.el.btnNotebookClose.classList.toggle('hidden', isPreSleep);
      }
      if (mode === 'pre_dream' && upcomingNightNum) {
        this.el.notebookKicker.textContent = `BEFORE SLEEP · 第 ${upcomingNightNum} 夜入夢前手記`;
        this.el.notebookTitle.textContent = '說書人的筆記本 — 寫下今夜紀錄';
      } else if (mode === 'pre_dream_day7') {
        this.el.notebookKicker.textContent = 'BEFORE DAWN · 第七夜入睡前手記';
        this.el.notebookTitle.textContent = '說書人的筆記本 — 寫下今夜紀錄';
      } else {
        this.el.notebookKicker.textContent = 'NOTEBOOK · 說書人的手記';
        this.el.notebookTitle.textContent = '古堡每日經歷與拾獲物品';
      }

      this.renderNotebookBody();
      this.el.overlayNotebook.classList.remove('hidden');
    }

    closeNotebook() {
      if (this.notebookFlipTimer) {
        clearTimeout(this.notebookFlipTimer);
        this.notebookFlipTimer = null;
      }
      this.notebookContinueCallback = null;
      this.notebookUpcomingNight = null;
      this.notebookMode = 'browse';
      if (this.el.overlayNotebook) {
        this.el.overlayNotebook.classList.add('hidden');
      }
    }

    triggerNotebookFlip(direction = 'next') {
      this.audio.playPageFlip();
      const leaf = this.el.notebookFlipLeaf;
      if (!leaf) return;
      if (this.notebookFlipTimer) {
        clearTimeout(this.notebookFlipTimer);
        this.notebookFlipTimer = null;
      }
      leaf.classList.remove('flip-next', 'flip-prev');
      void leaf.offsetWidth;
      leaf.classList.add(direction === 'prev' ? 'flip-prev' : 'flip-next');
      this.notebookFlipTimer = setTimeout(() => {
        leaf.classList.remove('flip-next', 'flip-prev');
        this.notebookFlipTimer = null;
      }, 460);
    }

    flipNotebookPage(targetIndex) {
      const data = this.engine.getNotebookData({ forUpcomingNightNum: this.notebookUpcomingNight });
      if (!data.entries.length) return;
      const clamped = Math.max(0, Math.min(data.entries.length - 1, targetIndex));
      if (clamped === this.notebookPageIndex) return;
      const dir = clamped > this.notebookPageIndex ? 'next' : 'prev';
      this.notebookPageIndex = clamped;
      this.triggerNotebookFlip(dir);
      this.renderNotebookBody();
    }

    renderNotebookBody() {
      const leftPage = this.el.notebookPageLeft;
      const rightPage = this.el.notebookPageRight;
      if (!leftPage || !rightPage) return;

      const data = this.engine.getNotebookData({ forUpcomingNightNum: this.notebookUpcomingNight });
      if (this.el.notebookTabJournal) {
        this.el.notebookTabJournal.classList.toggle('active', this.notebookTab === 'journal');
        this.el.notebookTabJournal.textContent = `每日紀錄（${data.entries.length} / 8）`;
      }
      const ownedRelics = data.relics.filter(r => r.owned).length;
      const ownedKeepsakes = data.keepsakes.filter(k => k.owned).length;
      if (this.el.notebookTabItems) {
        this.el.notebookTabItems.classList.toggle('active', this.notebookTab === 'items');
        this.el.notebookTabItems.textContent = `遺留物與物品（${ownedRelics + ownedKeepsakes}）`;
      }

      leftPage.innerHTML = '';
      rightPage.innerHTML = '';

      if (this.notebookTab === 'journal') {
        if (!data.entries.length) {
          leftPage.innerHTML = `
            <div class="nb-page-kicker">INDEX · 手記目錄</div>
            <div class="nb-page-empty">尚無任何篇章。</div>
            <div class="nb-page-num">INDEX</div>
          `;
          rightPage.innerHTML = `
            <div class="nb-page-kicker">PAGE 00</div>
            <div class="nb-page-empty">尚未寫下第一頁紀錄。通過第一夜與深夜交談、準備入睡前，便會在這裡記下古堡裡的經歷。</div>
            <div class="nb-page-num">P. 00</div>
          `;
        } else {
          this.notebookPageIndex = Math.max(0, Math.min(data.entries.length - 1, this.notebookPageIndex));
          const activeEntry = data.entries[this.notebookPageIndex];
          const isLatest = this.notebookPageIndex === data.entries.length - 1;

          // 左頁：手記章節目錄（點任意一天立即翻頁過去）
          const leftHead = document.createElement('div');
          leftHead.className = 'nb-page-kicker';
          leftHead.textContent = 'INDEX · 每日手記目錄';
          leftPage.appendChild(leftHead);

          const toc = document.createElement('div');
          toc.className = 'nb-toc-list';
          data.entries.forEach((entry, idx) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = `nb-toc-row ${idx === this.notebookPageIndex ? 'active' : ''}`;
            row.innerHTML = `
              <span class="nb-toc-num">P.${String(idx + 1).padStart(2, '0')}</span>
              <span class="nb-toc-text">
                <b>${entry.title}</b>
                <span>${entry.dayLabel}</span>
              </span>
              ${idx === data.entries.length - 1 ? '<span class="nb-stamp-mini">NEW</span>' : ''}
            `;
            row.addEventListener('click', () => this.flipNotebookPage(idx));
            toc.appendChild(row);
          });
          leftPage.appendChild(toc);

          const leftFoot = document.createElement('div');
          leftFoot.className = 'nb-page-num';
          leftFoot.textContent = `已記錄 ${data.entries.length} / 8 夜`;
          leftPage.appendChild(leftFoot);

          // 右頁：手寫質感筆記頁＋翻頁控制鈕
          const rightTop = document.createElement('div');
          rightTop.className = 'nb-entry-top';
          rightTop.innerHTML = `
            <span class="nb-page-kicker">${activeEntry.dayLabel}</span>
            ${isLatest ? '<span class="nb-wax-seal">今夜新寫</span>' : ''}
          `;
          rightPage.appendChild(rightTop);

          const h3 = document.createElement('h3');
          h3.className = 'nb-entry-heading';
          h3.textContent = activeEntry.title;
          rightPage.appendChild(h3);

          const prose = document.createElement('p');
          prose.className = 'nb-entry-prose';
          prose.textContent = activeEntry.summary;
          rightPage.appendChild(prose);

          const nav = document.createElement('div');
          nav.className = 'nb-page-nav';
          const prevBtn = document.createElement('button');
          prevBtn.type = 'button';
          prevBtn.className = 'nb-flip-btn';
          prevBtn.textContent = '◂ 上一頁';
          prevBtn.disabled = this.notebookPageIndex <= 0;
          prevBtn.addEventListener('click', () => this.flipNotebookPage(this.notebookPageIndex - 1));

          const pageTag = document.createElement('span');
          pageTag.className = 'nb-page-num-inline';
          pageTag.textContent = `P. ${String(this.notebookPageIndex + 1).padStart(2, '0')} / ${String(data.entries.length).padStart(2, '0')}`;

          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'nb-flip-btn';
          nextBtn.textContent = '下一頁 ▸';
          nextBtn.disabled = this.notebookPageIndex >= data.entries.length - 1;
          nextBtn.addEventListener('click', () => this.flipNotebookPage(this.notebookPageIndex + 1));

          nav.appendChild(prevBtn);
          nav.appendChild(pageTag);
          nav.appendChild(nextBtn);
          rightPage.appendChild(nav);
        }
      } else {
        // 遺留物、拾獲線索與四王印記分頁：左頁清單、右頁詳細圖文考據頁
        const metaCur = this.getEffectiveMeta();
        const kingsList = Object.values(STORY_DATA.DREAM_KINGS || {}).map(k => {
          const owned = (this.engine.defeatedKings || []).includes(k.id) || (metaCur.defeatedKings || []).includes(k.id);
          const readCh = Math.max(
            Number((this.engine.serialProgress && this.engine.serialProgress[k.id]) || 0),
            Number((metaCur.serialProgress && metaCur.serialProgress[k.id]) || 0)
          );
          return {
            id: `king_${k.id}`,
            kingId: k.id,
            category: 'king',
            owned,
            day: k.dreamNum,
            name: k.name,
            subtitle: `${k.suit}四星連載 · 已讀 ${readCh} / 8 章`,
            ability: owned
              ? `已解禁${k.suit}色 4★ 原創連載卡（《${k.chapters[0].title}》／《${k.chapters[k.chapters.length - 1].title}》）`
              : `於夢境 ${k.dreamNum} 通過考驗解鎖`,
            detail: owned
              ? k.chapters
                  .map((ch, idx) => (idx < readCh ? `第 ${ch.num} 章《${ch.title}》：${ch.line || ''}` : `第 ${ch.num} 章：尚未講到這一章`))
                  .join('\n')
              : '尚未在夢境中與這位角色交會。'
          };
        });
        const allItems = [...data.relics, ...data.keepsakes, ...kingsList];
        const ownedItems = allItems.filter(it => it.owned);
        if (!this.notebookSelectedItemId || !allItems.some(it => it.id === this.notebookSelectedItemId && it.owned)) {
          this.notebookSelectedItemId = ownedItems.length ? ownedItems[0].id : null;
        }

        const listWrap = document.createElement('div');
        listWrap.className = 'nb-item-scroll';

        const addGroup = (groupLabel, list) => {
          const heading = document.createElement('div');
          heading.className = 'nb-group-heading';
          heading.textContent = groupLabel;
          listWrap.appendChild(heading);

          list.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `nb-item-row ${item.owned ? 'owned' : 'locked'} ${item.id === this.notebookSelectedItemId ? 'active' : ''}`;
            btn.disabled = !item.owned;
            const iconHtml =
              item.category === 'relic'
                ? SVG.skillIconSVG(item.icon, 24)
                : item.category === 'king' && SVG.kingIconSVG
                  ? SVG.kingIconSVG(item.kingId, 22)
                  : `<span class="nb-day-tag">D${item.day}</span>`;
            btn.innerHTML = `
              <span class="nb-item-icon">${item.owned ? iconHtml : '<span class="nb-lock-mark">？</span>'}</span>
              <span class="nb-item-meta">
                <b>${item.owned ? item.name : '尚未拾獲'}</b>
                <span>${item.owned ? (item.category === 'relic' ? '遺留物' : item.subtitle) : `第 ${item.category === 'relic' ? item.unlockDay : item.day} 日線索`}</span>
              </span>
            `;
            if (item.owned) {
              btn.addEventListener('click', () => {
                if (this.notebookSelectedItemId === item.id) return;
                this.notebookSelectedItemId = item.id;
                this.triggerNotebookFlip('next');
                this.renderNotebookBody();
              });
            }
            listWrap.appendChild(btn);
          });
        };

        const ownedKingsCount = kingsList.filter(k => k.owned).length;
        addGroup(`核心遺留物（${ownedRelics} / ${data.relics.length}）`, data.relics);
        addGroup(`夢境四王與四星連載（${ownedKingsCount} / 4）`, kingsList);
        addGroup(`白天拾獲線索（${ownedKeepsakes} / ${data.keepsakes.length}）`, data.keepsakes);
        leftPage.appendChild(listWrap);

        const selected = allItems.find(it => it.id === this.notebookSelectedItemId && it.owned);
        if (selected) {
          const detailIcon =
            selected.category === 'relic'
              ? SVG.skillIconSVG(selected.icon, 44)
              : selected.category === 'king' && SVG.kingIconSVG
                ? SVG.kingIconSVG(selected.kingId, 42)
                : `<span class="nb-day-tag lg">DAY ${selected.day}</span>`;
          const detailKicker =
            selected.category === 'relic'
              ? 'RELIC · 遺留物詳情'
              : selected.category === 'king'
                ? 'DREAM KING · 四星原創連載'
                : 'CLUE ITEM · 拾獲紀錄';
          rightPage.innerHTML = `
            <div class="nb-detail-head">
              <div class="nb-detail-icon-box">${detailIcon}</div>
              <div>
                <div class="nb-page-kicker">${detailKicker}</div>
                <h3 class="nb-entry-heading nb-detail-name">${selected.name}</h3>
              </div>
            </div>
            ${selected.ability ? `<div class="nb-detail-ability"><b>${selected.category === 'king' ? '收錄狀態：' : '能力效果：'}</b>${selected.ability}</div>` : ''}
            ${selected.subtitle && selected.category !== 'relic' ? `<div class="nb-detail-ability"><b>紀錄標題：</b>${selected.subtitle}</div>` : ''}
            <p class="nb-entry-prose" style="white-space:pre-line;">${selected.detail}</p>
            ${selected.flavor && selected.flavor !== selected.detail ? `<p class="nb-detail-flavor">${selected.flavor}</p>` : ''}
            <div class="nb-page-num">ARCHIVE</div>
          `;
        } else {
          rightPage.innerHTML = `
            <div class="nb-page-kicker">ARCHIVE · 拾獲物件紀錄</div>
            <div class="nb-page-empty">尚未拾獲任何遺留物或線索物品。於白天晨光探索中調查大廳物件後，即可在此翻閱詳細介紹。</div>
            <div class="nb-page-num">ARCHIVE</div>
          `;
        }
      }

      if (this.el.notebookFooter) {
        this.el.notebookFooter.innerHTML = '';
        if (this.notebookMode === 'pre_dream') {
          this.el.notebookFooter.appendChild(
            this.makeActionBtn('闔上筆記本・沉入夢境 ▸', () => {
              this.audio.playClick();
              const cb = this.notebookContinueCallback;
              this.closeNotebook();
              if (cb) cb();
            })
          );
        } else if (this.notebookMode === 'pre_dream_day7') {
          this.el.notebookFooter.appendChild(
            this.makeActionBtn('闔上筆記本・迎來最後清晨 ▸', () => {
              this.audio.playClick();
              const cb = this.notebookContinueCallback;
              this.closeNotebook();
              if (cb) cb();
            })
          );
        } else {
          this.el.notebookFooter.appendChild(
            this.makeSecondaryBtn('闔上筆記本', () => {
              this.audio.playClick();
              this.closeNotebook();
            })
          );
        }
      }
    }

    // =========================================================================
    // 系統彈窗：SAVE / LOAD / GALLERY / CONFIG
    // =========================================================================
    openModal(kind) {
      this.activeModal = kind;
      this.el.modalBackdrop.classList.remove('hidden');

      if (kind === 'save' || kind === 'load') {
        this.el.modalTitle.innerHTML = `${SVG.roseSVG('red', 24)} <span>${kind === 'save' ? 'SAVE · 儲存進度' : 'LOAD · 讀取進度'}</span>`;
        this.renderSaveLoadModalBody(kind);
      } else if (kind === 'gallery') {
        this.el.modalTitle.innerHTML = `${SVG.roseSVG('red', 24)} <span>GALLERY · 玫瑰圖鑑與記憶</span>`;
        this.renderGalleryModalBody();
      } else if (kind === 'config') {
        this.el.modalTitle.innerHTML = `${SVG.roseSVG('red', 24)} <span>CONFIG · 系統設定</span>`;
        this.renderConfigModalBody();
      } else if (kind === 'dev') {
        this.el.modalTitle.innerHTML = `${SVG.roseSVG('blue', 24)} <span>DEV · 開發者全劇情與結局總控台</span>`;
        this.renderDevModalBody();
      } else if (kind === 'affection') {
        this.closeModal();
        this.openAffectionScreen();
        return;
      } else if (kind === 'night_menu') {
        this.el.modalTitle.innerHTML = `${SVG.roseSVG('red', 24)} <span>選單 · SYSTEM MENU</span>`;
        this.renderNightMenuModalBody();
      } else if (kind === 'card_preview') {
        const c = this.previewCardObj;
        this.el.modalTitle.innerHTML = `${STORY_DATA.getSuitIconHtml(c ? c.suit : '黑暗', 'modal-suit-svg')} <span>${c ? `《${c.displayTitle || c.title}》` : '故事全文'}</span>`;
        this.renderCardPreviewModalBody();
      }
    }

    openAffectionScreen({ outfitOverride = null } = {}) {
      if (!this.el.overlayAffection) return;
      this.affectionQuoteOffset = 0;
      this.affectionOutfitSelected = outfitOverride || null;
      this.renderAffectionScreen();
      this.el.overlayAffection.classList.remove('hidden');
      if (this.el.affRightScroll) this.el.affRightScroll.scrollTop = 0;
    }

    closeAffectionScreen() {
      if (this.el.overlayAffection) {
        this.el.overlayAffection.classList.add('hidden');
      }
    }

    renderAffectionScreen() {
      const snap = this.engine.getSnapshot();
      const heart = Number(snap.heart || 0);
      const aff = STORY_DATA.getAffectionStage(heart);
      const meta = this.getEffectiveMeta();
      const defeated = Array.from(new Set([...(meta.defeatedKings || []), ...(snap.defeatedKings || [])]));

      // 服裝去背立繪解鎖判定（隨進度／好感度自動切換，並可自由切換已解鎖服裝欣賞）
      const defaultOutfit = snap.outfit === 'wedding' ? 'gown' : snap.outfit === 'classic' ? 'classic' : 'cloak';
      const unlockedOutfits = {
        cloak: true,
        classic: Boolean(this.config.devMode || snap.nightIndex >= 2 || heart >= 45 || meta.bestHeart >= 45 || meta.clearedOnce),
        gown: Boolean(this.config.devMode || snap.nightIndex >= 6 || heart >= 110 || meta.bestHeart >= 110 || meta.clearedOnce)
      };
      let activeOutfit = this.affectionOutfitSelected || defaultOutfit;
      if (!unlockedOutfits[activeOutfit]) activeOutfit = defaultOutfit;

      const OUTFIT_MAP = {
        cloak: { label: '斗篷裝', src: './assets/profile/lilith-cutout-cloak.webp', req: '初始解鎖' },
        classic: { label: '經典裝', src: './assets/profile/lilith-cutout-classic.webp', req: '第 3 夜或好感 45 解鎖' },
        gown: { label: '白色晚禮服', src: './assets/profile/lilith-cutout-gown.webp', req: '第 7 夜或好感 110 解鎖' }
      };

      if (this.el.affCutoutImg) {
        const chosen = OUTFIT_MAP[activeOutfit] || OUTFIT_MAP.cloak;
        this.el.affCutoutImg.src = chosen.src;
        this.el.affCutoutImg.dataset.outfit = activeOutfit;
      }

      if (this.el.affOutfitTabs) {
        this.el.affOutfitTabs.innerHTML = '';
        ['cloak', 'classic', 'gown'].forEach(key => {
          const info = OUTFIT_MAP[key];
          const ok = unlockedOutfits[key];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `aff-outfit-tab ${key === activeOutfit ? 'active' : ''} ${ok ? '' : 'locked'}`;
          btn.disabled = !ok;
          btn.title = ok ? `檢視${info.label}去背立繪` : info.req;
          btn.textContent = ok ? info.label : `🔒 ${info.label}`;
          if (ok) {
            btn.addEventListener('click', () => {
              if (this.affectionOutfitSelected === key) return;
              this.audio.playPageFlip();
              this.affectionOutfitSelected = key;
              this.renderAffectionScreen();
            });
          }
          this.el.affOutfitTabs.appendChild(btn);
        });
      }

      if (this.el.affStageFloating) {
        this.el.affStageFloating.innerHTML = `
          <div class="aff-float-rose">${SVG.bloomingRoseSVG(aff.index, 46)}</div>
          <div class="aff-float-text">
            <div class="aff-float-stage">${aff.name}</div>
            <div class="aff-float-heart">♥ ${heart} <span>/ 150</span></div>
          </div>
        `;
      }

      const unlockedStages = STORY_DATA.AFFECTION_STAGES.filter(s => heart >= s.min).length;
      const pct = Math.max(0, Math.min(100, Math.round((heart / 150) * 100)));
      const qList = Array.isArray(aff.quotes) && aff.quotes.length ? aff.quotes : [''];
      const quoteIdx = Math.abs((snap.nightIndex + snap.log.length + (this.affectionQuoteOffset || 0)) % qList.length);
      const viewQuote = qList[quoteIdx] || qList[0];

      const stageHearts = STORY_DATA.AFFECTION_STAGES.map(s => {
        const reached = heart >= s.min;
        const isCurrent = s.index === aff.index;
        return `<div class="aff-stage-pip ${reached ? 'is-on' : ''} ${isCurrent ? 'is-cur' : ''}">
          <span class="aff-pip-heart">${reached ? '♥' : '♡'}</span>
          <span class="aff-pip-name">${s.name}</span>
          <span class="aff-pip-min">${s.min}</span>
        </div>`;
      }).join('');

      // 隨好感度逐階解鎖的莉莉絲角色檔案條目（共 6 階）
      const dossierCards = STORY_DATA.AFFECTION_STAGES.map(s => {
        const unlocked = heart >= s.min;
        const isCurrent = s.index === aff.index;
        const idxCode = String(s.index + 1).padStart(2, '0');
        if (unlocked) {
          const tagsHtml = (s.profileTags || []).map(t => `<span class="aff-entry-tag">${t}</span>`).join('');
          return `
            <article class="aff-dossier-entry is-unlocked ${isCurrent ? 'is-current' : ''}">
              <div class="aff-entry-head">
                <span class="aff-entry-code">FILE ${idxCode} · ${s.name}</span>
                <span class="aff-entry-state">${isCurrent ? '✦ 目前階段' : `♥ ${s.min}+ 已解鎖`}</span>
              </div>
              <h3 class="aff-entry-title">${s.profileTitle || s.name}</h3>
              ${tagsHtml ? `<div class="aff-entry-tags">${tagsHtml}</div>` : ''}
              <p class="aff-entry-text">${s.profileDetail || s.viewSummary}</p>
            </article>
          `;
        }
        const need = Math.max(1, s.min - heart);
        return `
          <article class="aff-dossier-entry is-locked">
            <div class="aff-entry-head">
              <span class="aff-entry-code">FILE ${idxCode} · ${s.name}</span>
              <span class="aff-entry-lock-badge">🔒 還差 ${need} 好感</span>
            </div>
            <h3 class="aff-entry-title">？？？？？？</h3>
            <p class="aff-entry-locked-hint">好感度達到 <b>${s.min}（${s.name}）</b> 時，將解鎖更多關於莉莉絲的資訊。</p>
          </article>
        `;
      }).join('');

      const kingsRow = STORY_DATA.DREAM_KING_ORDER.map(kid => {
        const k = STORY_DATA.DREAM_KINGS[kid];
        const on = defeated.includes(kid);
        const ch = Math.max(
          Number((meta.serialProgress && meta.serialProgress[kid]) || 0),
          Number((snap.serialProgress && snap.serialProgress[kid]) || 0)
        );
        return `<div class="aff-king-pill ${on ? 'is-on' : 'is-off'}">
          ${SVG.kingIconSVG(kid, 24, on)}
          <div>
            <b>${on ? k.name : `夢境 ${k.dreamNum} · ？？？`}</b>
            <span>${on ? `四星連載 ${ch}/8 章` : '擊敗夢境之王解鎖 4★'}</span>
          </div>
        </div>`;
      }).join('');

      if (this.el.affRightScroll) {
        this.el.affRightScroll.innerHTML = `
          <div class="aff-hero-head">
            <div class="aff-hero-name-wrap">
              <h2 class="aff-hero-name">莉莉絲 <span>LILITH</span></h2>
              <span class="aff-unlocked-pill">已解鎖檔案 ${unlockedStages} / ${STORY_DATA.AFFECTION_STAGES.length}</span>
            </div>
            <div class="aff-quick-facts">
              <div class="aff-fact-box"><span>對你的稱呼</span><b>${aff.address}</b></div>
              <div class="aff-fact-box"><span>此刻對你的看法</span><b>${aff.viewSummary}</b></div>
            </div>
          </div>

          <div class="aff-progress-panel">
            <div class="aff-meter-track"><div class="aff-meter-fill" style="width:${pct}%"></div></div>
            <div class="aff-stage-bar">${stageHearts}</div>
            <div class="aff-next-hint">${
              aff.isMax
                ? '✦ 已達最高階段「傾心」· 全部角色檔案已解鎖，完成真結局與四王收集即可迎接完整版 The End。'
                : `距離下一階段「${aff.nextStage.name}（解鎖 FILE 0${aff.nextStage.index + 1}）」還需 <b>${aff.nextStage.min - heart}</b> 好感度`
            }</div>
          </div>

          <div class="aff-quote-card">
            <div class="aff-quote-top">
              <span class="aff-quote-kicker">LILITH'S THOUGHT · 她現在的心聲</span>
              <button id="btn-aff-next-quote" class="aff-quote-cycle" type="button">↻ 換一句</button>
            </div>
            <blockquote class="aff-quote-box">${viewQuote}</blockquote>
          </div>

          <section class="aff-dossier-section">
            <div class="aff-section-heading">
              <span>角色資訊檔案</span>
              <small>隨好感度階段逐步解鎖</small>
            </div>
            <div class="aff-dossier-list">${dossierCards}</div>
          </section>

          <section class="aff-dossier-section">
            <div class="aff-section-heading">
              <span>夢境四王共鳴</span>
              <small>已擊敗 ${defeated.length} / 4</small>
            </div>
            <div class="aff-kings-grid">${kingsRow}</div>
          </section>
        `;

        const cycleBtn = this.el.affRightScroll.querySelector('#btn-aff-next-quote');
        if (cycleBtn) {
          cycleBtn.addEventListener('click', () => {
            this.audio.playClick();
            this.affectionQuoteOffset = (this.affectionQuoteOffset || 0) + 1;
            this.renderAffectionScreen();
          });
        }
      }
    }

    renderAffectionModalBody() {
      this.openAffectionScreen();
    }

    renderNightMenuModalBody() {
      const body = this.el.modalBody;
      const snap = this.engine.getSnapshot();
      const canSettle = snap.phase === 'pre' || snap.phase === 'respond' || snap.phase === 'boss_pre' || snap.phase === 'boss_respond';
      body.innerHTML = `
        <div class="night-menu-grid">
          <button type="button" class="dev-jump-btn accent" id="nm-affection">AFFECTION · 角色好感度檔案<span>檢視莉莉絲立繪與已解鎖角色資訊</span></button>
          <button type="button" class="dev-jump-btn" id="nm-save">SAVE · 儲存進度<span>寫入 6 組存檔欄位</span></button>
          <button type="button" class="dev-jump-btn" id="nm-load">LOAD · 讀取進度<span>從存檔恢復</span></button>
          <button type="button" class="dev-jump-btn ${this.autoMode ? 'accent' : ''}" id="nm-auto">AUTO · 自動播放<span>目前：${this.autoMode ? '開啟中' : '關閉'}</span></button>
          <button type="button" class="dev-jump-btn" id="nm-skip">SKIP · 略過本段<span>跳過目前開場／獨白</span></button>
          <button type="button" class="dev-jump-btn" id="nm-config">CONFIG · 系統設定<span>音量、語音、四星機率與立繪預覽</span></button>
          ${canSettle ? '<button type="button" class="dev-jump-btn accent" id="nm-settle">提前結算今晚<span>依目前滿足度直接結算</span></button>' : ''}
          <button type="button" class="dev-jump-btn" id="nm-title">返回標題畫面<span>自動儲存目前進度後離開</span></button>
        </div>
      `;
      body.querySelector('#nm-affection').addEventListener('click', () => { this.audio.playClick(); this.closeModal(); this.openAffectionScreen(); });
      body.querySelector('#nm-save').addEventListener('click', () => { this.audio.playClick(); this.openModal('save'); });
      body.querySelector('#nm-load').addEventListener('click', () => { this.audio.playClick(); this.openModal('load'); });
      body.querySelector('#nm-auto').addEventListener('click', () => { this.audio.playClick(); this.toggleAuto(); this.renderNightMenuModalBody(); });
      body.querySelector('#nm-skip').addEventListener('click', () => { this.audio.playClick(); this.closeModal(); this.handleSkip(); });
      body.querySelector('#nm-config').addEventListener('click', () => { this.audio.playClick(); this.openModal('config'); });
      const settleBtn = body.querySelector('#nm-settle');
      if (settleBtn) {
        settleBtn.addEventListener('click', () => { this.audio.playClick(); this.closeModal(); this.promptEarlySettle(); });
      }
      body.querySelector('#nm-title').addEventListener('click', () => {
        this.audio.playClick();
        this.closeModal();
        Storage.saveAuto(this.engine);
        this.showTitle();
      });
    }

    renderCardPreviewModalBody() {
      const card = this.previewCardObj;
      const body = this.el.modalBody;
      if (!card) return;
      let serialHtml = '';
      if (card.tier === 4 && card.kingId && STORY_DATA.DREAM_KINGS[card.kingId]) {
        const king = STORY_DATA.DREAM_KINGS[card.kingId];
        const readCount = Number((this.engine.serialProgress && this.engine.serialProgress[card.kingId]) || 0);
        serialHtml = `
          <div class="card-preview-serial">
            <h4>${SVG.kingIconSVG(card.kingId, 20, true)} ${king.name} · 8 章原創連載（已讀 ${readCount} / 8 章）</h4>
            <ol class="serial-ch-list">
              ${king.chapters.map(ch => {
                const unlocked = ch.num <= readCount;
                return `<li class="${unlocked ? 'is-read' : 'is-unread'}"><b>第 ${ch.num} 章・${unlocked ? ch.title : '？？？'}</b><span>${unlocked ? ch.line : '於牌局打出此四星連載卡即可往下推進章節'}</span></li>`;
              }).join('')}
            </ol>
          </div>
        `;
      }
      const previewArtHtml =
        card.tier === 4 && card.kingId && ['armel', 'asha', 'luca', 'cindra'].includes(card.kingId)
          ? `<div class="card-preview-art-col"><img class="card-preview-tarot-img" src="./assets/cards/card-${card.kingId}-4.webp" alt="${card.displayTitle || card.title}"></div>`
          : '';
      body.innerHTML = `
        <div class="card-preview-layout${previewArtHtml ? ' has-art' : ''}">
          ${previewArtHtml}
          <div class="card-preview-body">
            <div class="card-preview-meta">
              <span>${STORY_DATA.getSuitIconHtml(card.suit, 'modal-suit-svg')} ${card.suit}</span>
              <span class="card-preview-pts">${card.tier} 分故事</span>
              <span>${card.note || ''}</span>
            </div>
            <p class="card-preview-hover">${card.hoverIntro || ''}</p>
            <div class="card-preview-story">${card.summary || card.line || ''}</div>
            ${serialHtml}
          </div>
        </div>
      `;
    }

    closeModal() {
      this.activeModal = null;
      this.el.modalBackdrop.classList.add('hidden');
    }

    renderSaveLoadModalBody(mode) {
      const slots = Storage.getSlots();
      const auto = Storage.getAuto();
      const body = this.el.modalBody;
      body.innerHTML = '';

      if (mode === 'load' && auto) {
        const autoRow = document.createElement('div');
        autoRow.className = 'save-slot-card filled';
        autoRow.innerHTML = `
          <div class="slot-top">
            ${auto.isDay ? SVG.sunBadgeSVG(36) : SVG.moonBadgeSVG(auto.moonPhase || 1, 36)}
            <div>
              <b>AUTO SAVE · 自動存檔</b>
              <div class="slot-meta">${auto.nightName} · 心動值 ${auto.heart} · ${auto.savedAt}</div>
            </div>
          </div>
          <div class="slot-actions">
            <button type="button" class="mini-btn" id="btn-load-auto">讀取自動存檔</button>
          </div>
        `;
        autoRow.querySelector('#btn-load-auto').addEventListener('click', () => {
          this.audio.playClick();
          this.loadSerializedState(auto.state);
        });
        body.appendChild(autoRow);
      }

      const grid = document.createElement('div');
      grid.className = 'slots-grid';
      slots.forEach((slot, idx) => {
        const card = document.createElement('div');
        card.className = `save-slot-card ${slot ? 'filled' : ''}`;
        if (slot) {
          card.innerHTML = `
            <div class="slot-top">
              ${SVG.roseSVG('red', 28)}
              ${slot.isDay ? SVG.sunBadgeSVG(30) : SVG.moonBadgeSVG(slot.moonPhase || 1, 30)}
              <b>SLOT ${idx + 1}</b>
            </div>
            <div class="slot-meta">
              <div>${slot.nightName}</div>
              <div>總心動值：${slot.heart}</div>
              <div>${slot.savedAt}</div>
            </div>
            <div class="slot-actions">
              <button type="button" class="mini-btn" data-act="main">${mode === 'save' ? '覆寫存檔' : '讀取'}</button>
              <button type="button" class="mini-btn" data-act="del">清除</button>
            </div>
          `;
        } else {
          card.innerHTML = `
            <div class="slot-top">
              ${SVG.roseSVG('withered', 28)}
              <b>SLOT ${idx + 1} · 空欄位</b>
            </div>
            <div class="slot-meta">尚未寫入進度（枯萎玫瑰）</div>
            <div class="slot-actions">
              ${mode === 'save' ? '<button type="button" class="mini-btn" data-act="main">儲存至此</button>' : '<span class="slot-meta">—</span>'}
            </div>
          `;
        }

        const mainBtn = card.querySelector('[data-act="main"]');
        if (mainBtn) {
          mainBtn.addEventListener('click', () => {
            this.audio.playClick();
            if (mode === 'save') {
              Storage.saveSlot(idx, this.engine);
              this.renderSaveLoadModalBody('save');
            } else if (slot && slot.state) {
              this.loadSerializedState(slot.state);
            }
          });
        }
        const delBtn = card.querySelector('[data-act="del"]');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            this.audio.playClick();
            Storage.deleteSlot(idx);
            this.renderSaveLoadModalBody(mode);
            if (!this.el.screenTitle.classList.contains('hidden')) {
              this.refreshTitleCover();
              const autoNow = Storage.getAuto();
              const hasSaveNow = Storage.hasAnySave();
              this.el.btnContinue.disabled = Boolean(this.engine.metaTitleLockNight6) || !hasSaveNow;
              this.el.continueSub.textContent = autoNow
                ? `${autoNow.nightName} · 心動 ${autoNow.heart}`
                : hasSaveNow
                  ? '讀取存檔欄位'
                  : '尚無存檔';
            }
          });
        }
        grid.appendChild(card);
      });

      body.appendChild(grid);
    }

    renderGalleryModalBody() {
      const meta = this.getEffectiveMeta();
      const isDev = Boolean(this.config.devMode);
      const body = this.el.modalBody;
      body.innerHTML = `
        <div class="tabs-row">
          <button type="button" class="tab-btn ${this.galleryTab === 'endings' ? 'active' : ''}" data-tab="endings">結局花苞 (${meta.unlockedEndings.length}/${WORLD_DATA.GALLERY_ENDINGS.length})</button>
          <button type="button" class="tab-btn ${this.galleryTab === 'memories' ? 'active' : ''}" data-tab="memories">記憶與夢境片段 (${meta.discoveredMemories.length}/16)</button>
          <button type="button" class="tab-btn ${this.galleryTab === 'stories' ? 'active' : ''}" data-tab="stories">故事牌圖鑑 (${meta.playedStoryIds.length}/32)</button>
        </div>
        <div id="gallery-content"></div>
      `;

      body.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.galleryTab = btn.dataset.tab;
          this.renderGalleryModalBody();
        });
      });

      const box = body.querySelector('#gallery-content');
      const grid = document.createElement('div');
      grid.className = 'gallery-grid';

      if (this.galleryTab === 'endings') {
        WORLD_DATA.GALLERY_ENDINGS.forEach(item => {
          const unlocked = meta.unlockedEndings.includes(item.id);
          const roseType =
            item.kind === 'true_wake' ? 'blue' : item.kind === 'true_stay' ? 'twin' : item.kind === 'normal' ? 'white' : 'red';
          const el = document.createElement('div');
          el.className = `gallery-item ${unlocked ? 'unlocked' : 'locked'}`;
          if (unlocked) {
            const thumbWrap = document.createElement('div');
            thumbWrap.className = 'gallery-thumb-wrap';
            const thumbImg = document.createElement('img');
            thumbImg.className = 'gallery-thumb-img';
            thumbImg.alt = item.title;
            thumbImg.decoding = 'async';
            thumbImg.addEventListener('error', () => {
              if (thumbWrap.parentNode) thumbWrap.parentNode.removeChild(thumbWrap);
            });
            thumbImg.src = `./assets/end-${item.id}.webp`;
            thumbWrap.appendChild(thumbImg);
            el.appendChild(thumbWrap);
          }
          const infoRow = document.createElement('div');
          infoRow.className = 'slot-top';
          infoRow.innerHTML = `
            ${SVG.roseBudSVG(unlocked, roseType, 32)}
            <div>
              <b>${unlocked ? item.title : '未盛開的花苞'}</b>
              <div class="slot-meta">${unlocked ? item.subtitle : item.hint}</div>
            </div>
          `;
          el.appendChild(infoRow);
          if (isDev && unlocked) {
            const playBtn = document.createElement('button');
            playBtn.type = 'button';
            playBtn.className = 'gallery-play-btn';
            playBtn.textContent = '▶ 立即檢視演出';
            playBtn.addEventListener('click', () => {
              this.audio.playClick();
              this.devJumpToEnding(item.id, { fullSequence: true });
            });
            el.appendChild(playBtn);
          }
          grid.appendChild(el);
        });
      } else if (this.galleryTab === 'memories') {
        if (!meta.discoveredMemories.length) {
          box.innerHTML = '<p class="slot-meta">尚無記憶碎片與夢境片段。通過第一夜後，於入夢與白天晨光探索中即可收集。</p>';
          return;
        }
        meta.discoveredMemories.forEach(mem => {
          const el = document.createElement('div');
          el.className = 'gallery-item unlocked';
          const tag = mem.isDream ? `DREAM ${mem.day}` : `DAY ${mem.day}`;
          el.innerHTML = `
            <b>${tag} · ${mem.title}</b>
            <div class="slot-meta">${mem.text}</div>
          `;
          grid.appendChild(el);
        });
      } else {
        // 四王印記橫列（灰剪影＝未擊敗；亮色＝已擊敗解鎖該色兩張四星連載卡）
        const defeated = Array.from(new Set([...(meta.defeatedKings || []), ...(this.engine.defeatedKings || [])]));
        const kingsStrip = document.createElement('div');
        kingsStrip.className = 'gallery-kings-strip';
        STORY_DATA.DREAM_KING_ORDER.forEach(kid => {
          const k = STORY_DATA.DREAM_KINGS[kid];
          const on = defeated.includes(kid);
          const ch = Number((meta.serialProgress && meta.serialProgress[kid]) || 0);
          const pill = document.createElement('div');
          pill.className = `gallery-king-card ${on ? 'unlocked' : 'locked'}`;
          pill.innerHTML = `
            ${SVG.kingIconSVG(kid, 28, on)}
            <div>
              <b>${on ? k.name : `夢境 ${k.dreamNum} 之王`}</b>
              <span>${on ? `${k.suit} 4★ 已解鎖 · 連載 ${ch}/8 章` : `前往夢境 ${k.dreamNum} 擊敗解鎖`}</span>
            </div>
          `;
          kingsStrip.appendChild(pill);
        });
        box.appendChild(kingsStrip);

        for (const suit of STORY_DATA.SUITS) {
          STORY_DATA.STORIES[suit].forEach(st => {
            const id = `${suit}_${st.v}`;
            const tier = st.tier || STORY_DATA.getTierFromValue(st.v);
            const is4StarLocked = tier === 4 && st.kingId && !defeated.includes(st.kingId);
            const seen = !is4StarLocked && meta.playedStoryIds.includes(id);
            const kingObj = st.kingId ? STORY_DATA.DREAM_KINGS[st.kingId] : null;
            const el = document.createElement('div');
            el.className = `gallery-item ${is4StarLocked ? 'locked king-locked' : seen ? 'unlocked' : 'locked'}`;
            if (is4StarLocked && kingObj) {
              el.innerHTML = `
                <b>${SVG.kingIconSVG(st.kingId, 20, false)} 4 分 · 未解鎖四星卡背</b>
                <div class="slot-meta">前往 <b>夢境 ${kingObj.dreamNum}</b> 擊敗對應之王後收入牌庫</div>
              `;
            } else {
              el.innerHTML = `
                <b>${STORY_DATA.getSuitIconHtml(suit, 'inline-sun')} ${tier} 分 · ${seen ? `《${st.title}》` : '？？？'}</b>
                <div class="slot-meta">${seen ? `${st.hoverIntro ? `<b>${st.hoverIntro}</b><br>` : ''}${st.summary || st.line}` : '在夜晚交談中講過此故事後收錄'}</div>
              `;
            }
            grid.appendChild(el);
          });
        }
      }

      box.appendChild(grid);
    }

    renderConfigModalBody() {
      const cfg = this.config;
      const body = this.el.modalBody;
      const slots = this.videoMgr ? this.videoMgr.getSlotStatuses() : [];

      body.innerHTML = `
        <div class="config-row">
          <label for="cfg-bgm">背景音樂與環境音音量（${Math.round(cfg.bgmVolume * 100)}%）</label>
          <input id="cfg-bgm" type="range" min="0" max="100" value="${Math.round(cfg.bgmVolume * 100)}">
        </div>
        <div class="config-row">
          <label for="cfg-sfx">介面與翻牌音效音量（${Math.round(cfg.sfxVolume * 100)}%）</label>
          <input id="cfg-sfx" type="range" min="0" max="100" value="${Math.round(cfg.sfxVolume * 100)}">
        </div>
        <div class="config-row">
          <label for="cfg-voice">角色配音音量（${Math.round((cfg.voiceVolume ?? 0.85) * 100)}%）</label>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="cfg-voice" type="range" min="0" max="100" value="${Math.round((cfg.voiceVolume ?? 0.85) * 100)}">
            <button type="button" class="mini-btn" id="btn-test-voice">試聽語音</button>
          </div>
        </div>
        <div class="config-row">
          <label for="cfg-speed">對話打字速度（${cfg.typeSpeed === 0 ? '瞬間' : cfg.typeSpeed + 'ms/字'}）</label>
          <input id="cfg-speed" type="range" min="0" max="55" value="${cfg.typeSpeed}">
        </div>
        <div class="config-row">
          <label for="cfg-video">啟用 2K 原畫快眨眼與動態壁爐（待機永遠為 2048×1152 真原畫）</label>
          <input id="cfg-video" type="checkbox" ${cfg.videoBgEnabled ? 'checked' : ''}>
        </div>
        <div class="config-row">
          <label for="cfg-trans">表情切換時播放過渡動畫（關閉則改為純 2K 原畫逐格瞬切）</label>
          <input id="cfg-trans" type="checkbox" ${cfg.transitionsEnabled !== false ? 'checked' : ''}>
        </div>
        <div class="config-row">
          <label for="cfg-bgsync">2K 銳化壁爐火焰持續動態層（全表情背景皆保持連貫動態）</label>
          <input id="cfg-bgsync" type="checkbox" ${cfg.bgSyncEnabled !== false ? 'checked' : ''}>
        </div>
        <div class="config-row">
          <label for="cfg-crisp">額外線條微銳化（已升級真 2K 超分，通常保持關閉即可）</label>
          <input id="cfg-crisp" type="checkbox" ${cfg.crispSharpen ? 'checked' : ''}>
        </div>
        <div class="config-row">
          <label for="cfg-allskills">新遊戲預設四件遺留物全解鎖</label>
          <input id="cfg-allskills" type="checkbox" ${cfg.allSkillsMode ? 'checked' : ''}>
        </div>
        <div class="config-row">
          <label for="cfg-4star">四星故事希望機率（${Math.round((cfg.fourStarWeight ?? 0.07) * 100)}%，連兩夜未出每夜保底 +5%）</label>
          <input id="cfg-4star" type="range" min="3" max="20" value="${Math.round((cfg.fourStarWeight ?? 0.07) * 100)}">
        </div>
        <div class="config-row">
          <label for="cfg-devmode">開發者模式（解鎖全圖鑑、開啟各結局與劇情一鍵跳轉）</label>
          <input id="cfg-devmode" type="checkbox" ${cfg.devMode ? 'checked' : ''}>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
            <b>2K 原畫與四檔位滿足度差分（目前：${this.videoMgr && this.videoMgr.getOutfit() === 'cloak' ? '斗篷裝 1–2夜' : this.videoMgr && this.videoMgr.getOutfit() === 'wedding' ? '白色晚禮服 7–8夜' : '經典裝 3–6夜'}）</b>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="mini-btn" data-preview-outfit="cloak">切斗篷裝</button>
              <button type="button" class="mini-btn" data-preview-outfit="classic">切經典裝</button>
              <button type="button" class="mini-btn" data-preview-outfit="wedding">切晚禮服</button>
              <button type="button" class="mini-btn" data-preview-expr="sat0">滿足 0%</button>
              <button type="button" class="mini-btn" data-preview-expr="sat50">滿足 50%</button>
              <button type="button" class="mini-btn" data-preview-expr="sat75">滿足 75%</button>
              <button type="button" class="mini-btn" data-preview-expr="sat100">滿足 100%</button>
              <button type="button" class="mini-btn" id="btn-reprobe">重新偵測</button>
            </div>
          </div>
          <div class="video-slots-table">
            ${slots
              .map(
                s => `
              <div class="vslot-pill ${s.ready ? 'ready' : ''}">
                <b>${s.label}</b>
                <div style="opacity:.75;word-break:break-all">${s.file}</div>
                <span class="vslot-state">${s.ready ? (s.active ? '播放中' : '已載入就緒') : '載入中 / 缺檔'}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
        <div class="config-credits-box">
          <div class="config-credits-title">音樂與角色配音授權聲明 · AUDIO &amp; VOICE CREDITS</div>
          <p class="config-credits-list">
            角色配音：<b>AivisSpeech: まい</b>（莉莉絲／少女 · ACML 1.0） · <b>VOICEVOX:剣崎雌雄</b>（心魔・德古拉）
          </p>
          <p class="config-credits-list">
            背景配樂（CC BY 4.0）："Darkest Child"、"Dark Hallway"、"Midnight Tale"、"Halls of the Undead"、"Bittersweet"、"Calmant"、"Oppressive Gloom"、"The Dread"
          </p>
          <p class="config-credits-meta">
            Composer: <b>Kevin MacLeod</b> (<a href="https://incompetech.com/" target="_blank" rel="noopener noreferrer">incompetech.com</a>)<br>
            Licensed under Creative Commons: By Attribution 4.0 License —
            <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">creativecommons.org/licenses/by/4.0/</a><br>
            遊戲內介面音效與壁爐／晨風氛圍音均由程式即時合成（Web Audio API）。
          </p>
        </div>
      `;

      body.querySelector('#cfg-bgm').addEventListener('input', e => {
        this.config = Storage.saveConfig({ ...this.config, bgmVolume: Number(e.target.value) / 100 });
        this.audio.setVolumes({ bgmVolume: this.config.bgmVolume });
        body.querySelector('label[for="cfg-bgm"]').textContent = `背景音樂與環境音音量（${e.target.value}%）`;
      });
      body.querySelector('#cfg-sfx').addEventListener('input', e => {
        this.config = Storage.saveConfig({ ...this.config, sfxVolume: Number(e.target.value) / 100 });
        this.audio.setVolumes({ sfxVolume: this.config.sfxVolume });
        body.querySelector('label[for="cfg-sfx"]').textContent = `介面與翻牌音效音量（${e.target.value}%）`;
      });
      body.querySelector('#cfg-voice').addEventListener('input', e => {
        this.config = Storage.saveConfig({ ...this.config, voiceVolume: Number(e.target.value) / 100 });
        this.audio.setVolumes({ voiceVolume: this.config.voiceVolume });
        body.querySelector('label[for="cfg-voice"]').textContent = `角色配音音量（${e.target.value}%）`;
      });
      body.querySelector('#btn-test-voice').addEventListener('click', () => {
        this.audio.playVoiceRandom([
          'vo-lilith-classic-win-01',
          'vo-lilith-gown-win-01',
          'vo-true1-wake-thanks'
        ]);
      });
      body.querySelector('#cfg-speed').addEventListener('input', e => {
        const ms = Number(e.target.value);
        this.config = Storage.saveConfig({ ...this.config, typeSpeed: ms });
        body.querySelector('label[for="cfg-speed"]').textContent = `對話打字速度（${ms === 0 ? '瞬間' : ms + 'ms/字'}）`;
      });
      body.querySelector('#cfg-video').addEventListener('change', e => {
        this.config = Storage.saveConfig({ ...this.config, videoBgEnabled: e.target.checked });
        if (this.videoMgr) this.videoMgr.setEnabled(e.target.checked);
      });
      body.querySelector('#cfg-trans').addEventListener('change', e => {
        this.config = Storage.saveConfig({ ...this.config, transitionsEnabled: e.target.checked });
        if (this.videoMgr) this.videoMgr.setTransitionsEnabled(e.target.checked);
      });
      body.querySelector('#cfg-bgsync').addEventListener('change', e => {
        this.config = Storage.saveConfig({ ...this.config, bgSyncEnabled: e.target.checked });
        if (this.videoMgr) this.videoMgr.setBgSyncEnabled(e.target.checked);
      });
      body.querySelector('#cfg-crisp').addEventListener('change', e => {
        this.config = Storage.saveConfig({ ...this.config, crispSharpen: e.target.checked });
        if (this.videoMgr) this.videoMgr.setCrispSharpen(e.target.checked);
      });
      body.querySelector('#cfg-allskills').addEventListener('change', e => {
        this.config = Storage.saveConfig({ ...this.config, allSkillsMode: e.target.checked });
      });
      body.querySelector('#cfg-4star').addEventListener('input', e => {
        const w = Number(e.target.value) / 100;
        this.config = Storage.saveConfig({ ...this.config, fourStarWeight: w });
        if (this.engine && typeof this.engine.applyFourStarConfig === 'function') {
          this.engine.applyFourStarConfig(this.config);
        }
        body.querySelector('label[for="cfg-4star"]').textContent = `四星故事希望機率（${e.target.value}%，連兩夜未出每夜保底 +5%）`;
      });
      body.querySelector('#cfg-devmode').addEventListener('change', e => {
        this.toggleDevMode(e.target.checked);
      });
      body.querySelectorAll('[data-preview-outfit]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          if (this.videoMgr) {
            this.videoMgr.setOutfit(btn.dataset.previewOutfit);
            this.renderConfigModalBody();
          }
        });
      });
      body.querySelectorAll('[data-preview-expr]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          if (this.videoMgr) {
            this.videoMgr.setExpression(btn.dataset.previewExpr);
            this.renderConfigModalBody();
          }
        });
      });
      body.querySelector('#btn-reprobe').addEventListener('click', () => {
        this.audio.playClick();
        if (this.videoMgr) this.videoMgr.reprobeMissingSlots();
      });
    }

    // =========================================================================
    // 開發者模式總控台（全圖鑑解鎖＋全結局／全劇情／影片／判定小遊戲一鍵直達）
    // =========================================================================
    renderDevModalBody() {
      const body = this.el.modalBody;
      body.innerHTML = `
        <div class="dev-banner">
          <span><b>開發者模式已啟用</b> — 全圖鑑已解鎖，可從圖鑑或下方直接跳轉任意結局與劇情。</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="mini-btn" id="dev-open-gallery">開全解鎖圖鑑</button>
            <button type="button" class="mini-btn" id="dev-turn-off">關閉開發者模式</button>
          </div>
        </div>
        <div class="tabs-row">
          <button type="button" class="tab-btn ${this.devTab === 'endings' ? 'active' : ''}" data-dtab="endings">全 12 結局與影片</button>
          <button type="button" class="tab-btn ${this.devTab === 'scenes' ? 'active' : ''}" data-dtab="scenes">劇情演出全目錄</button>
          <button type="button" class="tab-btn ${this.devTab === 'nights' ? 'active' : ''}" data-dtab="nights">序章・八夜・BOSS</button>
          <button type="button" class="tab-btn ${this.devTab === 'tools' ? 'active' : ''}" data-dtab="tools">數值與測試工具</button>
        </div>
        <div id="dev-content" style="display:flex;flex-direction:column;gap:12px;"></div>
      `;

      body.querySelector('#dev-open-gallery').addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('gallery');
      });
      body.querySelector('#dev-turn-off').addEventListener('click', () => {
        this.audio.playClick();
        this.toggleDevMode(false);
        this.closeModal();
      });
      body.querySelectorAll('[data-dtab]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.devTab = btn.dataset.dtab;
          this.renderDevModalBody();
        });
      });

      const box = body.querySelector('#dev-content');
      const addSection = (title, items) => {
        const h = document.createElement('div');
        h.className = 'dev-section-title';
        h.textContent = title;
        box.appendChild(h);
        const grid = document.createElement('div');
        grid.className = 'dev-btn-grid';
        items.forEach(item => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `dev-jump-btn ${item.accent ? 'accent' : ''}`;
          b.innerHTML = `${item.label}<span>${item.sub || ''}</span>`;
          b.addEventListener('click', () => {
            this.audio.playClick();
            item.onClick();
          });
          grid.appendChild(b);
        });
        box.appendChild(grid);
      };

      if (this.devTab === 'endings') {
        addSection('新版像素真結局與 The End 終章直達', [
          {
            label: '像素真結局一：醫院病房甦醒',
            sub: '黑屏心電圖 → 拖點滴架下床走近簾子 → 拉開簾子對視 → 醫護衝入 → The End',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.engine.heart = Math.max(this.engine.heart, 155);
              this.engine.defeatedKings = ['armel', 'asha', 'luca', 'cindra'];
              this.engine.enterPixelTrueEnding('true_wake');
              this.renderCurrentPhase();
            }
          },
          {
            label: '像素真結局二：永夜古堡壁爐',
            sub: '像素古堡壁爐並肩翻書 → 花瓣飄落 → The End',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.engine.heart = Math.max(this.engine.heart, 155);
              this.engine.defeatedKings = ['armel', 'asha', 'luca', 'cindra'];
              this.engine.enterPixelTrueEnding('true_stay');
              this.renderCurrentPhase();
            }
          },
          {
            label: 'The End 終章（完整版・傾心＋四王）',
            sub: '6 顆愛心逐亮＋花瓣爆發＋解鎖主頁臉紅彩蛋',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.renderTheEndScreen({ endingId: 'true_wake', forceComplete: true, heartOverride: 160 });
            }
          },
          {
            label: 'The End 終章（未滿階「還差一點」）',
            sub: '檢視未滿傾心／缺王時的缺口提示',
            onClick: () => {
              this.closeModal();
              this.renderTheEndScreen({ endingId: 'true_wake', forceComplete: false, heartOverride: 88 });
            }
          }
        ]);
        addSection('原版 CG 真結局與隱藏背德結局演出', [
          {
            label: '唯一真結局：完整流程',
            sub: '戴上戒指白光轉場 → 醫院床前甦醒全屏 → 5 份結案檔案 → 白晝片尾',
            accent: true,
            onClick: () => this.devJumpToEnding('true_wake', { fullSequence: true })
          },
          {
            label: '唯一真結局：醫院甦醒揭曉',
            sub: '床前視角不見莉莉絲 → 睜眼展開全屏 → 謝謝你說書人',
            accent: true,
            onClick: () => this.devJumpToWakeEpilogue()
          },
          {
            label: '隱藏・背德結局：完整流程（心動≥54）',
            sub: '自私共沉淪對話 → 15 秒 POV 影片 → 永夜片尾',
            accent: true,
            onClick: () => this.devJumpToEnding('true_stay', { fullSequence: true })
          },
          {
            label: '隱藏・背德結局：直播 15 秒 POV 影片',
            sub: 'true-end2-pov.mp4 ＋ 共沉淪字幕',
            accent: true,
            onClick: () => this.devJumpToStayVideoOnly()
          },
          {
            label: '第六夜：離開古堡＋5 擊碎屏',
            sub: '黑暗奔跑 → 假名單 → 破鏡邀請函',
            accent: true,
            onClick: () => this.devJumpToEscapeAndMeta()
          },
          {
            label: '第八夜：真結局最終二選一',
            sub: '直接跳至最後一頁分歧抉擇',
            onClick: () => this.devJumpToTrueChoice()
          },
          {
            label: '播放 15 秒鋼琴預告片',
            sub: 'lilith-trailer.mp4',
            onClick: () => {
              this.closeModal();
              this.openTrailerOverlay();
            }
          }
        ]);

        addSection(
          '全 12 結局單獨畫面直看',
          WORLD_DATA.GALLERY_ENDINGS.map(e => ({
            label: e.title,
            sub: e.subtitle,
            onClick: () => this.devJumpToEnding(e.id, { fullSequence: false })
          }))
        );
      } else if (this.devTab === 'nights') {
        addSection('像素夢境探索全 8 夢（上帝視角踏板・四王戰・惡意醫生真魔王）', [
          {
            label: '像素夢 1 · 反鎖的房門',
            sub: '無形體漆黑聲音：頂門踏板（hold）→ 推書桌壓踏板（push）',
            accent: true,
            onClick: () => this.devJumpToDream(1)
          },
          {
            label: '像素夢 2 · 深夜便利商店',
            sub: '超商制服的她：搬貨踩亮 4 貨架踏板、防影子客人搗亂',
            onClick: () => this.devJumpToDream(2)
          },
          {
            label: '像素夢 3 · 飯店走廊與暗街',
            sub: '含蓄逃出走廊 → 追逐並點亮 4 盞岔路路燈踏板',
            onClick: () => this.devJumpToDream(3)
          },
          {
            label: '像素夢 4 · 雨街護送（阿梅爾王戰）',
            sub: '撐傘避雨同時踏板 → 車站 4 顆星星依序點亮 → 獲溫暖四星',
            accent: true,
            onClick: () => this.devJumpToDream(4)
          },
          {
            label: '像素夢 5 · 冰封融冰（雅莎王戰）',
            sub: '冰面滑行取火融冰 → 閃避冰錐融 4 冰柱 → 獲浪漫四星',
            accent: true,
            onClick: () => this.devJumpToDream(5)
          },
          {
            label: '像素夢 6A · 面具工坊（路卡王戰）',
            sub: '摘/戴面具長廊 → 撿拾 5 張名字紙頁 → 獲黑暗四星',
            accent: true,
            onClick: () => this.devJumpToDream(6)
          },
          {
            label: '像素夢 7A · 最後的診療室（辛德拉王戰）',
            sub: '暖光話題踏板 → 4 步線索牆邏輯推理＋熱茶延時 → 獲荒謬四星',
            accent: true,
            onClick: () => this.devJumpToDream(7)
          },
          {
            label: '像素夢 8 · 惡意醫生真魔王戰',
            sub: '言語泡泡反駁 → 流淚面具迷宮 → 雙腳踩 3 秒決定雙真結局',
            accent: true,
            onClick: () => this.devJumpToDream(8)
          }
        ]);
        addSection('四王全屏獲卡演出預覽', Object.values(STORY_DATA.DREAM_KINGS || {}).map(k => ({
          label: `預覽獲卡 · ${k.name}`,
          sub: `${k.suit}四星雙卡 3D 翻卡演出`,
          onClick: () => {
            this.closeModal();
            this.showKingCardUnlockCinema({ firstTime: true, king: k }, null);
          }
        })));
        addSection('序章、八夜牌局與 BOSS 戰（自動補滿 4 遺留物＆心動 50）', [
          {
            label: '序章・監牢審判',
            sub: '鳥嘴面具登場與揭面',
            onClick: () => {
              this.closeModal();
              this.engine.startNewGame({ allSkillsMode: false, skipPrologue: false });
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          {
            label: '序章・揭下面具與害羞演出',
            sub: '直看揭面 CG → 害羞 CG 切換',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.engine.startNewGame({ allSkillsMode: false, skipPrologue: false });
              this.engine.scorePile = [{ suit: '溫暖', v: 5, tier: 3 }];
              this.engine.endPrologue();
              this.engine.advancePrologueUnmask();
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          ...WORLD_DATA.NIGHTS.map((n, idx) => {
            const outfitTag =
              n.outfit === 'cloak'
                ? '斗篷裝・淡定'
                : n.outfit === 'wedding'
                  ? '白色晚禮服・依賴喜歡'
                  : idx >= 4
                    ? '經典裝・滿分實裝微笑'
                    : '經典裝・未解鎖微笑';
            return {
              label: n.name,
              sub: `${n.sceneName} · ${outfitTag}`,
              onClick: () => this.devJumpToNight(idx)
            };
          }),
          {
            label: '第六夜（初見 5 張牌強制碎屏）',
            sub: '重溫未拿邀請函的必敗元敘事',
            accent: true,
            onClick: () => this.devJumpToNight(5, { forceFirstAttempt: true })
          },
          {
            label: 'BOSS 戰・心魔德古拉',
            sub: '崩裂的織夢室 · 透明壓迫疊層',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.engine.nightIndex = 6;
              this.engine.heart = Math.max(this.engine.heart, 42);
              this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
              this.engine.startBossBattle({ skipIntro: false });
              this.renderCurrentPhase({ immediateExpr: true });
            }
          }
        ]);
      } else if (this.devTab === 'scenes') {
        addSection('序章演出分段檢視（進畫面後可用上方 DEV 條上下句切換）', [
          {
            label: '序章・鳥嘴面具開場',
            sub: 'cg-prologue-beakmask.webp（4 句）',
            onClick: () => {
              this.closeModal();
              this.tutorialDismissed = false;
              this.engine.startNewGame({ allSkillsMode: false, skipPrologue: false });
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          {
            label: '序章・揭下面具',
            sub: 'cg-prologue-maskoff.webp（第 2–4 句）',
            accent: true,
            onClick: () => this.devJumpToPrologueUnmask(1)
          },
          {
            label: '序章・揭面害羞',
            sub: 'cg-prologue-shy.webp（第 5–7 句）',
            accent: true,
            onClick: () => this.devJumpToPrologueUnmask(4)
          },
          {
            label: '序章・亮指爪與出牢門',
            sub: '第 8–12 句（切回活體舞台）',
            onClick: () => this.devJumpToPrologueUnmask(7)
          }
        ]);
        addSection(
          '第 1–8 夜開場對話（直檢各夜氣氛與進場演出）',
          WORLD_DATA.NIGHTS.map((n, idx) => ({
            label: `${n.name} 開場`,
            sub: `${n.sceneName} · ${n.intro.length} 句`,
            onClick: () => this.devJumpToNight(idx)
          }))
        );
        addSection(
          '深夜線索獨白（線索一～八，全句逐格檢視）',
          Object.keys(STORY_EVENTS.CLUES).map(k => {
            const num = Number(k);
            const c = STORY_EVENTS.CLUES[num];
            return {
              label: c.title,
              sub: `${c.sceneLabel} · ${c.beats.length} 句`,
              accent: [1, 4, 5, 7, 8].includes(num),
              onClick: () => this.devJumpToClue(num)
            };
          })
        );
        addSection(
          '入夢現代閃回（夢境一～六：純觀察與主角心境）',
          Object.keys(STORY_EVENTS.DREAMS).map(k => {
            const num = Number(k);
            const d = STORY_EVENTS.DREAMS[num];
            return {
              label: d.title,
              sub: `${d.sceneSub} · ${d.beats.length} 句`,
              onClick: () => this.devJumpToDream(num)
            };
          })
        );
        addSection(
          '白天晨光探索（Day 1–7）',
          WORLD_DATA.DAYS.map((d, idx) => ({
            label: d.title,
            sub: d.hotspots.map(h => h.label).join(' · '),
            onClick: () => this.devJumpToDay(idx)
          }))
        );
        addSection('關鍵高潮、破鏡與真結局分段演出', [
          {
            label: '第六夜・離開古堡虛空',
            sub: 'bg-escape-castle.webp 漸遠縮放',
            accent: true,
            onClick: () => this.devJumpToEscapeAndMeta()
          },
          {
            label: '第六夜・假製作名單 5 擊碎屏',
            sub: '直跳停住的「謝謝遊玩」與破鏡',
            accent: true,
            onClick: () => this.devJumpToFakeCredits()
          },
          {
            label: '第六夜・打開撕碎邀請函特寫',
            sub: '直看 prop-torn-invitation-letter.png',
            accent: true,
            onClick: () => this.devJumpToMetaReward()
          },
          {
            label: '心魔德古拉 BOSS 戰開場',
            sub: 'overlay-boss-dracula.png 透明壓迫層',
            onClick: () => {
              this.closeModal();
              this.engine.nightIndex = 6;
              this.engine.heart = 50;
              this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
              this.engine.startBossBattle({ skipIntro: false });
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          {
            label: '第八夜・最終二選一',
            sub: '真結局一 / 真結局二分歧點',
            onClick: () => this.devJumpToTrueChoice()
          },
          {
            label: '真結局一・5 份真相檔案',
            sub: '資料一～五 → 醫院甦醒演出 → 白晝片尾',
            onClick: () => this.devJumpToEnding('true_wake', { fullSequence: true })
          },
          {
            label: '真結局一・醫院甦醒特別演出',
            sub: '實習醫師醒來・謝謝你說書人・不同世界（14 句）',
            accent: true,
            onClick: () => this.devJumpToWakeEpilogue()
          },
          {
            label: '真結局二・闔書對話＋POV 影片',
            sub: '7 句對話 → 15 秒影片 → 月夜片尾',
            accent: true,
            onClick: () => this.devJumpToEnding('true_stay', { fullSequence: true })
          }
        ]);
      } else {
        const activeCoverInfo = TITLE_COVERS[this.activeTitleCoverStage || 'empty'];
        const coverModeText = this.titleCoverOverride
          ? `手動鎖定：${activeCoverInfo.label}`
          : `依進度自動：${activeCoverInfo.label}`;
        addSection(`主畫面四階段封面預覽（目前：${coverModeText}）`, [
          {
            label: '依進度自動切換',
            sub: '恢復跟隨存檔階段自動變化',
            accent: !this.titleCoverOverride,
            onClick: () => {
              this.titleCoverOverride = null;
              this.closeModal();
              this.showTitle();
            }
          },
          {
            label: '尚未開始（空階梯）',
            sub: 'cg-homepage-empty.webp',
            accent: this.titleCoverOverride === 'empty',
            onClick: () => {
              this.titleCoverOverride = 'empty';
              this.closeModal();
              this.showTitle();
            }
          },
          {
            label: '第 1–2 日（斗篷裝）',
            sub: 'cg-homepage-cloak.webp',
            accent: this.titleCoverOverride === 'cloak',
            onClick: () => {
              this.titleCoverOverride = 'cloak';
              this.closeModal();
              this.showTitle();
            }
          },
          {
            label: '第 3–6 日（經典裝）',
            sub: 'cg-homepage-keyvisual.webp',
            accent: this.titleCoverOverride === 'classic',
            onClick: () => {
              this.titleCoverOverride = 'classic';
              this.closeModal();
              this.showTitle();
            }
          },
          {
            label: '第 7–8 日（白色晚禮服）',
            sub: 'cg-homepage-gown.webp',
            accent: this.titleCoverOverride === 'gown',
            onClick: () => {
              this.titleCoverOverride = 'gown';
              this.closeModal();
              this.showTitle();
            }
          }
        ]);

        addSection('即時測試與數值工具', [
          {
            label: '預覽《角色好感度檔案》（目前進度）',
            sub: '左去背立繪大圖 ＋ 右側漸進解鎖檔案 ＋ 回到上一頁',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.openAffectionScreen();
            }
          },
          {
            label: '好感度升至「傾心 155」（全 6 檔解鎖）',
            sub: '解鎖全 6 階段角色檔案與三套去背立繪並直接檢視',
            accent: true,
            onClick: () => {
              this.engine.heart = 155;
              this.closeModal();
              this.openAffectionScreen();
            }
          },
          {
            label: '預覽《說書人的筆記本》全內容',
            sub: '檢視全部 8 篇每日經歷＋4 遺留物與白天線索物品',
            accent: true,
            onClick: () => {
              this.closeModal();
              this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
              this.engine.metaInvitationUnlocked = true;
              this.engine.discoveredMemories = WORLD_DATA.DAYS.flatMap(d => d.hotspots.filter(h => h.memoryId).map(h => h.memoryId));
              this.openNotebook({ mode: 'browse', upcomingNightNum: 8 });
            }
          },
          {
            label: '本場直接達標過關',
            sub: '立即滿足今夜／BOSS 需求進下一幕',
            accent: true,
            onClick: () => {
              this.closeModal();
              const snap = this.engine.getSnapshot();
              if (snap.isPrologue) {
                this.engine.scorePile = [{ suit: '溫暖', v: 5, tier: 3 }];
                this.engine.endPrologue();
              } else if (snap.isBoss) {
                this.engine.scorePile = new Array(5).fill({ suit: '溫暖', v: 8, tier: 4 });
                this.engine.endBossBattle();
              } else {
                const req = this.engine.getCurrentNight().req;
                this.engine.satisfaction = 100;
                this.engine.scorePile = new Array(req).fill({ suit: '溫暖', v: 8, tier: 4 });
                this.engine.endNight();
              }
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          {
            label: '測試圓形指針判定環',
            sub: '立即觸發一次 Dead by Daylight 同階判定',
            accent: true,
            onClick: () => {
              this.closeModal();
              if (this.engine.phase === 'title') {
                this.engine.startNight(0, { skipIntro: true });
              }
              this.engine.hand = [
                this.engine.hydrateCard({ id: '黑暗_3', suit: '黑暗', v: 3, tier: 2, title: '開窗的人', line: '那就開窗，讓風進來。', note: '' }),
                ...this.engine.hand.slice(0, 7)
              ];
              this.engine.statement = this.engine.hydrateCard({ id: '黑暗_4', suit: '黑暗', v: 4, tier: 2, title: '怪物的名字', line: '', note: '' });
              this.engine.phase = 'respond';
              this.engine.playCard(0);
              this.renderCurrentPhase({ immediateExpr: true });
            }
          },
          {
            label: '解鎖 4 件遺留物＆心動值 58',
            sub: '隨時可觸發唯一真結局與背德隱藏分歧（≥54）',
            onClick: () => {
              this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
              this.engine.metaInvitationUnlocked = true;
              this.engine.heart = 58;
              this.engine.skills = STORY_DATA.SKILLS.map(s => ({ ...s, used: false }));
              this.closeModal();
              this.renderCurrentPhase();
            }
          },
          {
            label: '永久寫入全解鎖圖鑑存檔',
            sub: '關閉開發者模式後圖鑑依然保持 100%',
            onClick: () => {
              Storage.unlockAllGallery({
                storyData: STORY_DATA,
                worldData: WORLD_DATA,
                storyEvents: STORY_EVENTS
              });
              this.audio.playDiscovery();
              this.renderDevModalBody();
            }
          },
          {
            label: '清除全部存檔與圖鑑',
            sub: '恢復全新未遊玩狀態（保留開發者開關）',
            onClick: () => {
              Storage.clearAllData();
              this.titleCoverOverride = null;
              this.engine.resetState();
              this.closeModal();
              this.showTitle();
            }
          }
        ]);
      }
    }

    devJumpToNight(nightIndex, { forceFirstAttempt = false } = {}) {
      this.closeModal();
      this.engine.resetState();
      this.engine.heart = 50;
      if (forceFirstAttempt) {
        this.engine.metaInvitationUnlocked = false;
        this.engine.unlockedSkillIds = ['draw2discard2', 'discardMood', 'swapMood'];
      } else {
        this.engine.metaInvitationUnlocked = true;
        this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
      }
      this.prevScoreCount = 0;
      this.engine.startNight(nightIndex, { skipIntro: false });
      this.renderCurrentPhase({ immediateExpr: true });
    }

    devJumpToClue(clueNum) {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = Math.min(7, Math.max(0, clueNum - 1));
      this.engine.heart = 50;
      this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
      this.engine.enterClue(clueNum);
      this.renderCurrentPhase({ immediateExpr: true });
    }

    devJumpToDream(dreamNum) {
      this.closeModal();
      this.hidePixelStoryBox();
      if (this.pixelDream) this.pixelDream.stop();
      this.engine.resetState();
      this.engine.nightIndex = Math.min(7, Math.max(0, dreamNum - 1));
      this.engine.heart = dreamNum >= 8 ? 155 : 48;
      if (dreamNum >= 8) this.engine.defeatedKings = ['armel', 'asha', 'luca', 'cindra'];
      this.engine.enterDream(dreamNum);
      this.playDreamFadeTransition(() => {
        this.renderCurrentPhase();
      });
    }

    devJumpToDreamChoice(dreamNum) {
      this.clearDreamFadeTimers();
      if (this.el.dreamFadeCurtain) this.el.dreamFadeCurtain.classList.add('hidden');
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = Math.min(5, Math.max(0, dreamNum - 1));
      this.engine.heart = 30;
      this.engine.enterDream(dreamNum);
      this.engine.skipDreamToChoice();
      this.renderCurrentPhase();
    }

    devJumpToWakeEpilogue() {
      this.clearDreamFadeTimers();
      this.clearWhiteFadeTimers();
      if (this.el.dreamFadeCurtain) this.el.dreamFadeCurtain.classList.add('hidden');
      if (this.el.whiteFadeCurtain) this.el.whiteFadeCurtain.classList.add('hidden');
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = 7;
      this.engine.heart = 52;
      this.engine.phase = 'true_choice';
      this.engine.chooseTrueEnding('true_wake');
      this.renderCurrentPhase();
    }

    devJumpToPrologueUnmask(beatIndex = 1) {
      this.closeModal();
      this.engine.startNewGame({ allSkillsMode: false, skipPrologue: false });
      this.engine.scorePile = [{ suit: '溫暖', v: 5, tier: 3 }];
      this.engine.endPrologue();
      const target = Math.max(0, Math.min(STORY_EVENTS.PROLOGUE.unmaskBeats.length - 1, beatIndex));
      while (this.engine.prologueUnmaskIndex < target && this.engine.phase === 'prologue_unmask') {
        this.engine.advancePrologueUnmask();
      }
      this.renderCurrentPhase({ immediateExpr: true });
    }

    devJumpToFakeCredits() {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = 5;
      this.engine.heart = 34;
      this.engine.metaInvitationUnlocked = false;
      this.engine.activeEndingId = 'end_darkness';
      this.engine.enterFakeCredits();
      this.renderFakeCredits(this.engine.getSnapshot(), { startRoll: false });
    }

    devJumpToMetaReward() {
      this.closeModal();
      this.engine.resetState();
      this.engine.metaInvitationUnlocked = true;
      this.engine.metaTitleLockNight6 = true;
      this.engine.phase = 'meta_title_locked';
      this.showTitle({ metaLocked: true, showRewardPopup: true });
    }

    devJumpToDay(dayIndex) {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = dayIndex;
      this.lastDayRendered = null;
      this.engine.enterDaytime();
      this.renderCurrentPhase();
    }

    devJumpToTrueChoice() {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = 7;
      this.engine.heart = 58;
      this.engine.unlockedSkillIds = STORY_DATA.SKILLS.map(s => s.id);
      this.engine.phase = 'true_choice';
      this.engine.expr = 'moved';
      this.engine.currentSpeaker = '莉莉絲';
      this.engine.currentLine = '……最後一頁了。王子正要替公主戴上戒指——說書人，你打算怎麼寫下去？';
      this.renderCurrentPhase({ immediateExpr: true });
    }

    devJumpToStayVideoOnly() {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = 7;
      this.engine.heart = 58;
      this.engine.activeEndingId = 'true_stay';
      this.engine.phase = 'stay_video';
      this.renderCurrentPhase();
    }

    devJumpToEscapeAndMeta() {
      this.closeModal();
      this.engine.resetState();
      this.engine.nightIndex = 5;
      this.engine.heart = 32;
      this.engine.metaInvitationUnlocked = false;
      this.engine.startNight(5, { skipIntro: true });
      this.engine.scorePile = [];
      this.engine.endNight();
      this.renderCurrentPhase();
    }

    devJumpToEnding(endingId, { fullSequence = false } = {}) {
      this.closeModal();
      this.engine.resetState();
      this.engine.heart = 58;
      this.engine.metaInvitationUnlocked = true;

      if (endingId === 'true_wake') {
        this.engine.nightIndex = 7;
        this.engine.activeEndingId = 'true_wake';
        if (fullSequence) {
          this.engine.phase = 'true_choice';
          this.engine.chooseTrueEnding('true_wake');
          this.renderCurrentPhase();
          return;
        }
        this.engine.phase = 'ending';
        this.renderCurrentPhase();
        return;
      }

      if (endingId === 'true_stay') {
        this.engine.nightIndex = 7;
        this.engine.activeEndingId = 'true_stay';
        if (fullSequence) {
          this.engine.phase = 'true_choice';
          this.engine.chooseTrueEnding('true_stay');
        } else {
          this.engine.phase = 'ending';
        }
        this.renderCurrentPhase({ immediateExpr: true });
        return;
      }

      if (endingId === 'normal') {
        this.engine.nightIndex = 7;
        this.engine.heart = 38;
        this.engine.activeEndingId = 'normal';
        this.engine.phase = 'ending';
        this.renderCurrentPhase();
        return;
      }

      if (endingId === 'end_darkness') {
        if (fullSequence) {
          this.devJumpToEscapeAndMeta();
          return;
        }
        this.engine.nightIndex = 5;
        this.engine.activeEndingId = 'end_darkness';
        this.engine.phase = 'ending';
        this.renderCurrentPhase();
        return;
      }

      if (endingId === 'bad_1') {
        this.engine.isPrologue = true;
        this.engine.activeBadEnd = STORY_EVENTS.PROLOGUE.badEnd;
        this.engine.phase = 'failed';
        this.renderBadEnd(this.engine.getSnapshot());
        return;
      }

      if (endingId === 'end_wings') {
        this.engine.nightIndex = 6;
        this.engine.isBoss = true;
        this.engine.activeBadEnd = STORY_EVENTS.BOSS_DRACULA.defeatEnd;
        this.engine.phase = 'boss_failed';
        this.renderBadEnd(this.engine.getSnapshot());
        return;
      }

      const nightMatch = WORLD_DATA.NIGHTS.find(n => n.badEnd && n.badEnd.id === endingId);
      if (nightMatch) {
        this.engine.nightIndex = nightMatch.index;
        this.engine.activeBadEnd = nightMatch.badEnd;
        this.engine.phase = 'failed';
        this.renderBadEnd(this.engine.getSnapshot());
      }
    }

    // =========================================================================
    // 打字機、AUTO、SKIP 輔助
    // =========================================================================
    typeText(targetEl, fullText, onDone) {
      if (this.typingTimer) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
      }
      this.clearAutoTimer();
      this.typingTargetEl = targetEl;
      this.typingFullText = fullText || '';

      if (this.config.typeSpeed <= 0) {
        targetEl.textContent = this.typingFullText;
        if (onDone) onDone();
        return;
      }

      let idx = 0;
      targetEl.textContent = '';
      const voiceRole = (targetEl && targetEl.dataset && targetEl.dataset.speakerRole) || 'narrator';
      const voiceExpr = (this.engine && this.engine.expr) || 'neutral';
      this.typingTimer = setInterval(() => {
        idx++;
        targetEl.textContent = this.typingFullText.slice(0, idx);
        if (idx % 3 === 0) this.audio.playTypeTick(voiceRole, voiceExpr);
        if (idx >= this.typingFullText.length) {
          clearInterval(this.typingTimer);
          this.typingTimer = null;
          if (onDone) onDone();
        }
      }, this.config.typeSpeed);
    }

    finishTypingNow() {
      if (!this.typingTimer) return;
      clearInterval(this.typingTimer);
      this.typingTimer = null;
      if (this.typingTargetEl) this.typingTargetEl.textContent = this.typingFullText;
      this.scheduleAutoIfNeeded(this.engine.getSnapshot());
    }

    toggleAuto() {
      this.autoMode = !this.autoMode;
      this.el.btnAuto.classList.toggle('active', this.autoMode);
      if (this.autoMode && !this.typingTimer) {
        this.scheduleAutoIfNeeded(this.engine.getSnapshot());
      } else if (!this.autoMode) {
        this.clearAutoTimer();
      }
    }

    clearAutoTimer() {
      if (this.autoTimer) {
        clearTimeout(this.autoTimer);
        this.autoTimer = null;
      }
    }

    scheduleAutoIfNeeded(snap) {
      this.clearAutoTimer();
      if (!this.autoMode || this.activeModal) return;

      if (snap.phase === 'intro') {
        this.autoTimer = setTimeout(() => {
          this.engine.advanceIntro();
          this.renderCurrentPhase();
        }, this.config.autoDelay);
      } else if (snap.phase === 'prologue_intro') {
        this.autoTimer = setTimeout(() => {
          this.engine.advancePrologueIntro();
          this.renderCurrentPhase();
        }, this.config.autoDelay);
      } else if (snap.phase === 'prologue_unmask') {
        this.autoTimer = setTimeout(() => {
          const p = STORY_EVENTS.PROLOGUE;
          if (this.engine.prologueUnmaskIndex >= p.unmaskBeats.length - 1) {
            this.transitionToNight1FromPrologue();
          } else {
            this.engine.advancePrologueUnmask();
            this.renderCurrentPhase({ immediateExpr: true });
          }
        }, this.config.autoDelay);
      } else if (snap.phase === 'clue') {
        this.autoTimer = setTimeout(() => {
          const clue = snap.activeClue;
          if (!clue || snap.clueBeatIndex < clue.beats.length - 1) {
            this.engine.advanceClue();
            this.renderCurrentPhase();
          }
        }, this.config.autoDelay);
      } else if (snap.phase === 'boss_intro') {
        this.autoTimer = setTimeout(() => {
          this.engine.advanceBossIntro();
          this.renderCurrentPhase();
        }, this.config.autoDelay);
      } else if ((snap.phase === 'pre' || snap.phase === 'boss_pre') && !snap.skills.some(s => s.canUse)) {
        this.autoTimer = setTimeout(() => {
          this.engine.revealMood();
          this.renderCurrentPhase();
        }, this.config.autoDelay);
      }
    }

    handleSkip() {
      if (this.typingTimer) this.finishTypingNow();
      const snap = this.engine.getSnapshot();
      if (snap.phase === 'intro' || snap.phase === 'prologue_intro' || snap.phase === 'boss_intro') {
        this.engine.skipIntro();
        this.renderCurrentPhase();
      } else if (snap.phase === 'prologue_unmask') {
        this.transitionToNight1FromPrologue();
      } else if (snap.phase === 'clue') {
        const clueNum = snap.clueNum;
        this.engine.skipClue();
        if (clueNum === 7) {
          this.prevScoreCount = 0;
        }
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase({ immediateExpr: true });
      } else if (snap.phase === 'dream') {
        const res = this.engine.finishPassiveDream();
        if (res && res.newlyDiscoveredMemory) {
          Storage.recordMemory(res.newlyDiscoveredMemory);
        }
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
      } else if (snap.phase === 'dream_after') {
        this.engine.finishDream();
        Storage.saveAuto(this.engine);
        this.renderCurrentPhase();
      }
    }

    openConfirmDialog({ danger = false, iconHtml = '', kicker, title, desc, flavor = '', cancelLabel, okLabel, onConfirm }) {
      if (!this.el.overlayConfirm) {
        if (onConfirm) onConfirm();
        return;
      }
      this.confirmCallback = onConfirm || null;
      this.el.confirmCard.classList.toggle('is-danger', Boolean(danger));
      this.el.confirmKicker.textContent = kicker || 'CONFIRM · 確認操作';
      if (this.el.confirmIcon) {
        if (iconHtml) {
          this.el.confirmIcon.innerHTML = iconHtml;
          this.el.confirmIcon.classList.remove('hidden');
        } else {
          this.el.confirmIcon.innerHTML = '';
          this.el.confirmIcon.classList.add('hidden');
        }
      }
      this.el.confirmTitle.textContent = title || '確定執行此操作嗎？';
      this.el.confirmDesc.textContent = desc || '';
      if (this.el.confirmFlavor) {
        if (flavor) {
          this.el.confirmFlavor.textContent = flavor;
          this.el.confirmFlavor.classList.remove('hidden');
        } else {
          this.el.confirmFlavor.textContent = '';
          this.el.confirmFlavor.classList.add('hidden');
        }
      }
      this.el.btnConfirmCancel.textContent = cancelLabel || '取消';
      this.el.btnConfirmOk.textContent = okLabel || '確定';
      this.el.overlayConfirm.classList.remove('hidden');
    }

    closeConfirmDialog() {
      this.confirmCallback = null;
      if (this.el.overlayConfirm) {
        this.el.overlayConfirm.classList.add('hidden');
      }
    }

    promptEarlySettle() {
      const curSnap = this.engine.getSnapshot();
      const isBoss = curSnap.isBoss;
      const curReq = curSnap.activeReq || (curSnap.night && curSnap.night.req) || 1;
      const satPct = Math.round(curSnap.satisfaction || 0);
      const isMet = isBoss ? curSnap.scoreCount >= curReq : satPct >= 100;
      this.openConfirmDialog({
        danger: !isMet,
        kicker: isMet ? 'SETTLE · 結束今晚' : 'WARNING · 滿足度尚未達 100%',
        title: isMet ? '確定要結束今晚的講述嗎？' : '確定要提前結束講述嗎？',
        desc: isBoss
          ? isMet
            ? `心魔血量已清空。確定立即進入下一幕？`
            : `心魔尚未擊破，現在結束將直接落敗。`
          : isMet
            ? `今晚滿足度已達 100%！現在結算將直接過關並迎向深夜，剩餘手牌不再累積額外好感。`
            : `目前滿足度僅有 ${satPct}%，還沒讓她聽夠。現在停下來將直接失敗並進入今晚結局。`,
        cancelLabel: isMet ? '繼續多聊幾段' : '先繼續講故事',
        okLabel: isMet ? '確定結束並過關 ▸' : '確定結束結算',
        onConfirm: () => {
          this.lastPlayerChoiceEcho = null;
          this.engine.finishNightEarly();
          Storage.saveAuto(this.engine);
          this.renderCurrentPhase({ immediateExpr: true });
        }
      });
    }

    makeEarlySettleBtn(snap) {
      const isBoss = snap.isBoss;
      const req = snap.activeReq || (snap.night && snap.night.req) || 1;
      const satPct = Math.round(snap.satisfaction || 0);
      const satisfied = isBoss ? snap.scoreCount >= req : satPct >= 100;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `early-settle-btn${satisfied ? ' satisfied' : ''}`;
      btn.textContent = satisfied ? '滿足度 100%・直接結算 ▸' : '結束講述（直接結算）';
      btn.title = satisfied
        ? '今晚滿足度已達 100%，可提前結束聊天直接過關'
        : '提前結束今晚講述並直接結算（滿足度未達 100% 將進入今晚結局）';
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.promptEarlySettle();
      });
      return btn;
    }

    makeActionBtn(label, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'primary-action-btn';
      btn.textContent = label;
      btn.addEventListener('click', onClick);
      return btn;
    }

    makeSecondaryBtn(label, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary-action-btn';
      btn.textContent = label;
      btn.addEventListener('click', onClick);
      return btn;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    global.LILITH.app = new LilithUI();
  });
})(typeof window !== 'undefined' ? window : globalThis);
