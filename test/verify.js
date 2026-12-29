const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');

const storyData = require(path.join(ROOT, 'src/data/stories.js'));
const storyEvents = require(path.join(ROOT, 'src/data/story_events.js'));
const worldData = require(path.join(ROOT, 'src/data/nights_and_days.js'));
const { LilithEngine } = require(path.join(ROOT, 'src/engine.js'));

function runLogicTests() {
  // 1. Validate 32 story cards, 4 suits, 4-tier literary labels, and clean in-character reactions
  assert.deepStrictEqual(storyData.SUITS, ['黑暗', '浪漫', '溫暖', '荒謬']);
  let totalCards = 0;
  for (const s of storyData.SUITS) {
    assert.strictEqual(storyData.STORIES[s].length, 8, `Suit ${s} must have 8 cards`);
    assert.strictEqual(storyData.HER_MOODS[s].length, 8, `Mood ${s} must have 8 lines`);
    storyData.STORIES[s].forEach((c, idx) => {
      assert.strictEqual(c.v, idx + 1);
      assert.strictEqual(c.tier, Math.ceil((idx + 1) / 2), `Card ${s} ${idx + 1} must map to tier 1..4`);
      assert.ok(c.title && c.line && c.summary && c.note && Array.isArray(c.altTitles) && c.altTitles.length >= 1);
      totalCards++;
    });
  }
  assert.strictEqual(totalCards, 32);
  assert.ok(storyData.getSuitIconHtml('溫暖').includes('ui-sun-emblem.webp'), 'Warmth suit must render new sun emblem image');
  assert.ok(!storyData.getTierPipsHtml('溫暖', 3).includes('☀'), 'Warmth tier pips HTML must NOT render old text ☀ icon');
  assert.strictEqual((storyData.getTierPipsHtml('溫暖', 3).match(/ui-sun-emblem\.webp/g) || []).length, 3, 'Warmth tier 3 must render 3 sun emblem images');
  assert.strictEqual(storyData.getTierLabel('荒謬', 1), '荒謬的故事');
  assert.strictEqual(storyData.getTierLabel('荒謬', 2), '挺荒謬的故事');
  assert.strictEqual(storyData.getTierLabel('荒謬', 3), '非常荒謬的故事');
  assert.strictEqual(storyData.getTierLabel('荒謬', 4), '史上最荒謬的故事');
  for (const group of Object.values(storyData.REACTIONS)) {
    for (const line of group) {
      assert.ok(!/猜中|調性|下一首/.test(line), `Reaction must stay natural in-character: ${line}`);
      assert.ok(!/[「」]/.test(line), `Dialogue must not use outer quotation marks: ${line}`);
    }
  }
  for (const s of storyData.SUITS) {
    for (const line of storyData.HER_MOODS[s]) {
      assert.ok(!/[「」]/.test(line), `HER_MOODS must not use outer quotation marks: ${line}`);
    }
    assert.strictEqual(storyData.HER_MOODS_CALM[s].length, 8, `HER_MOODS_CALM.${s} must have 8 lines`);
    assert.strictEqual(storyData.HER_MOODS_DEVOTED[s].length, 8, `HER_MOODS_DEVOTED.${s} must have 8 lines`);
    for (const line of [...storyData.HER_MOODS_CALM[s], ...storyData.HER_MOODS_DEVOTED[s]]) {
      assert.ok(!/[「」]/.test(line), `Stage moods must not use outer quotation marks: ${line}`);
    }
  }
  for (const table of [storyData.REACTIONS_CALM, storyData.REACTIONS_DEVOTED]) {
    for (const group of Object.values(table)) {
      for (const line of group) {
        assert.ok(!/[「」]/.test(line), `Stage reactions must not use outer quotation marks: ${line}`);
      }
    }
  }
  const allStoryText = JSON.stringify(storyEvents) + JSON.stringify(worldData);
  assert.ok(!/台灣|台北|騎樓|磨石子/.test(allStoryText), 'In-game script must not expose Taiwan/meta design labels');
  // Verify Night 3 and Night 7 intros include protagonist reaction to Lilith's outfit change
  assert.ok(worldData.NIGHTS[2].intro.join('').includes('換') && worldData.NIGHTS[2].intro.join('').includes('洋裝'), 'Night 3 intro must note Lilith changing out of cloak into dress');
  assert.ok(worldData.NIGHTS[6].intro.join('').includes('換') && worldData.NIGHTS[6].intro.join('').includes('白色'), 'Night 7 intro must note Lilith changing into white wedding gown');
  assert.strictEqual(worldData.JOURNAL_ENTRIES.length, 8, 'Daily Notebook must have 8 chronological pre-dream journal entries');
  // Verify single fireplace hall continuity across all 8 nights (never moving to dining room, rooftop, library, castle center, ballroom)
  worldData.NIGHTS.forEach((n, idx) => {
    assert.strictEqual(n.sceneName, '古堡大廳', `Night ${idx + 1} sceneName must stay 古堡大廳`);
  });
  const continuityBlob = JSON.stringify(worldData.NIGHTS) + JSON.stringify(worldData.JOURNAL_ENTRIES) + JSON.stringify(storyEvents.CLUES);
  assert.ok(!/城堡真正的中心|踏上塔頂露台|餐廳長桌|圖書室裡|寬闊的舞會廳/.test(continuityBlob), 'Storytelling nights/clues/journal must stay inside the same fireplace hall without moving rooms');
  // Verify Clue 1 uses black cloak encounter (NO white nightgown CG)
  const clue1Blob = JSON.stringify(storyEvents.CLUES[1]);
  assert.ok(clue1Blob.includes('黑色長袍') && clue1Blob.includes('巧遇'), 'Clue 1 must feature Lilith in her black cloak encountering protagonist');
  assert.ok(!/睡衣|clue-01-window/.test(clue1Blob), 'Clue 1 must NOT reference white nightgown or clue-01-window CG');
  // Verify expanded Dracula pre-boss buildup (Clue 6 omen + Clue 7 >= 15 beats)
  assert.ok(storyEvents.CLUES[6].beats.length >= 9, 'Clue 6 must include pre-Dracula crimson-eye window omen');
  assert.ok(storyEvents.CLUES[7].beats.length >= 15, 'Clue 7 must have expanded atmospheric Dracula pre-boss buildup (>= 15 beats)');
  assert.ok(storyEvents.CLUES[7].beats.some(b => b.cgFile === 'clue-07-dracula-past.webp'), 'Clue 7 must wire clue-07-dracula-past.webp');
  // Verify Fake Credits dialogue opens with two ellipses + 還沒有結束！ and ZERO fourth-wall words
  const fcDlg = storyEvents.FAKE_CREDITS_EVENT.freezeDialogue;
  assert.strictEqual(fcDlg[0].text, '……');
  assert.strictEqual(fcDlg[1].text, '……');
  assert.strictEqual(fcDlg[2].text, '還沒有結束！');
  const fcAllText = fcDlg.map(b => b.text).join('') + storyEvents.FAKE_CREDITS_EVENT.crackLines.join('');
  assert.ok(!/遊戲|片尾|製作名單|畫面|假結局/.test(fcAllText), `Fake credits protagonist dialogue must have zero meta words: ${fcAllText}`);
  // Verify Dreams 1-6 are non-interactive passive observation with unified '莉莉絲' speaker
  for (let i = 1; i <= 6; i++) {
    const dr = storyEvents.DREAMS[i];
    assert.strictEqual(dr.passive, true, `Dream ${i} must be passive non-interactive observation`);
    assert.strictEqual(dr.choices.length, 0, `Dream ${i} must have zero interactive intervention choices`);
    assert.ok(dr.beats.some(b => b.speaker === '莉莉絲'), `Dream ${i} must unify Lilith speaker label to 莉莉絲`);
    assert.ok(dr.beats.some(b => b.speaker === '你'), `Dream ${i} must include protagonist inner reflections`);
    dr.beats.forEach(b => {
      assert.ok(b.speaker !== '少女' && b.speaker !== '少女（內心）' && b.speaker !== '莉莉絲（內心）' && b.speaker !== '莉莉絲（現實）', `Dream ${i} must not split speaker header (${b.speaker})`);
    });
  }
  // Verify Prologue unmask beats 7..11 stay on cg-prologue-maskoff.webp (claw-grab never cuts to armchair)
  for (let bi = 7; bi < storyEvents.PROLOGUE.unmaskBeats.length; bi++) {
    assert.strictEqual(storyEvents.PROLOGUE.unmaskBeats[bi].cgFile, 'cg-prologue-maskoff.webp', `Prologue unmask beat ${bi} must stay on cg-prologue-maskoff.webp`);
  }

  // 2. Validate rebalanced 8-night table & 12-ending gallery & STORY_EVENTS integrity
  const expectedReqs = [2, 3, 3, 4, 4, 6, 6, 7];
  const expectedHands = [8, 8, 8, 9, 9, 7, 10, 10];
  const expectedMoods = ['荒謬', '黑暗', '溫暖', '浪漫', '黑暗', '溫暖', '浪漫', '溫暖'];
  assert.strictEqual(worldData.NIGHTS.length, 8);
  worldData.NIGHTS.forEach((n, i) => {
    assert.strictEqual(n.req, expectedReqs[i], `Night ${i + 1} req`);
    assert.strictEqual(n.hand, expectedHands[i], `Night ${i + 1} hand`);
    assert.strictEqual(n.mood, expectedMoods[i], `Night ${i + 1} mood`);
    assert.ok(n.badEnd && n.badEnd.id && n.badEnd.title);
  });
  assert.strictEqual(worldData.NIGHTS[5].firstAttemptHand, 5, 'Night 6 first attempt must deal 5 cards vs req 6');
  assert.ok(storyEvents.FAKE_CREDITS_EVENT && storyEvents.FAKE_CREDITS_EVENT.invitationReward.letterText.includes('救救我'));
  assert.strictEqual(worldData.GALLERY_ENDINGS.length, 12, 'Must have 12 canonical endings');
  assert.strictEqual(worldData.DAYS.length, 7, 'Must have 7 daytime chapters');
  worldData.DAYS.forEach(d => {
    assert.strictEqual(d.sceneKey, 'hall', `Day ${d.day} must be unified into single morning hall`);
    d.hotspots.forEach(h => {
      assert.ok(!h.label.includes('/'), `Day ${d.day} hotspot "${h.label}" must be pure Chinese without English suffix`);
    });
  });
  assert.strictEqual(storyEvents.PROLOGUE.hand.length, 4);
  assert.strictEqual(storyEvents.PROLOGUE.scriptedDeck.length, 2);
  for (let i = 1; i <= 8; i++) assert.ok(storyEvents.CLUES[i] && storyEvents.CLUES[i].beats.length >= 4);
  for (let i = 1; i <= 6; i++) {
    assert.ok(storyEvents.DREAMS[i] && storyEvents.DREAMS[i].beats.length >= 6 && storyEvents.DREAMS[i].memoryTitle);
  }
  assert.strictEqual(storyEvents.ESCAPE_SEQUENCE.runLoops.length, 3);
  assert.strictEqual(storyEvents.TRUTH_DOSSIER.length, 5);

  // 3. Prologue tutorial fail (bad_1) & retry & pass (unmasking -> Night 1)
  const pEng = new LilithEngine();
  pEng.startNewGame();
  assert.strictEqual(pEng.phase, 'prologue_intro');
  assert.strictEqual(pEng.isPrologue, true);
  assert.strictEqual(pEng.prologueRevealed, false);
  while (pEng.phase === 'prologue_intro') pEng.advancePrologueIntro();
  assert.strictEqual(pEng.phase, 'prologue_pre');

  // Fail path: Trick 1 (荒謬 Tier 2) play 荒謬 Tier 1 -> lose; Trick 2 (浪漫 Tier 3, void) play 黑暗 Tier 1 -> lose
  pEng.revealMood();
  assert.strictEqual(pEng.phase, 'prologue_respond');
  assert.strictEqual(pEng.statement.suit, '荒謬');
  assert.strictEqual(pEng.statement.tier, 2);
  assert.strictEqual(pEng.statement.tierLabel, '挺荒謬的故事');
  const idxAbsurd2 = pEng.hand.findIndex(c => c.id === '荒謬_2');
  const pr1 = pEng.playCard(idxAbsurd2);
  assert.strictEqual(pr1.ok, true);
  assert.strictEqual(pr1.win, false);
  pEng.revealMood();
  const idxDark1 = pEng.hand.findIndex(c => c.id === '黑暗_1');
  const pr2 = pEng.playCard(idxDark1);
  assert.strictEqual(pr2.ok, true);
  assert.strictEqual(pr2.win, false);
  assert.strictEqual(pEng.phase, 'failed');
  assert.strictEqual(pEng.activeBadEnd.id, 'bad_1');

  // Retry Prologue -> Pass path: Trick 1 play 荒謬 Tier 3 (win), Trick 2 play 溫暖 Tier 3 (trump win!)
  pEng.retryNight();
  assert.strictEqual(pEng.phase, 'prologue_pre');
  pEng.revealMood();
  const idxAbsurd6 = pEng.hand.findIndex(c => c.id === '荒謬_6');
  assert.strictEqual(pEng.playCard(idxAbsurd6).win, true);
  pEng.revealMood();
  const idxWarm5 = pEng.hand.findIndex(c => c.id === '溫暖_5');
  const pTrump = pEng.playCard(idxWarm5);
  assert.strictEqual(pTrump.win, true);
  assert.strictEqual(pTrump.viaTrump, true);
  assert.strictEqual(pEng.phase, 'prologue_unmask');
  assert.strictEqual(pEng.prologueRevealed, false);

  let revealedDuringUnmask = false;
  const seenPrologueCgs = new Set();
  while (pEng.phase === 'prologue_unmask') {
    if (pEng.prologueRevealed) revealedDuringUnmask = true;
    if (pEng.activeCgFile) seenPrologueCgs.add(pEng.activeCgFile);
    pEng.advancePrologueUnmask();
  }
  assert.strictEqual(revealedDuringUnmask, true, 'Unmasking must reveal Lilith before Night 1');
  assert.ok(seenPrologueCgs.has('cg-prologue-maskoff.webp'), 'Prologue unmask must show cg-prologue-maskoff.webp');
  assert.ok(seenPrologueCgs.has('cg-prologue-shy.webp'), 'Prologue unmask must show cg-prologue-shy.webp');
  assert.strictEqual(pEng.activeCgFile, null, 'activeCgFile must reset to null upon entering Night 1');
  assert.strictEqual(pEng.phase, 'intro');
  assert.strictEqual(pEng.nightIndex, 0);
  assert.strictEqual(pEng.isPrologue, false);
  assert.strictEqual(pEng.heart, 0, 'Tutorial wins must not inflate Night 1 starting heart');

  // 4. Deterministic unit test of 4-tier follow-suit, DBD circular skill check on exact tie, trump, streak & expressions
  const eng = new LilithEngine();
  eng.startNewGame({ skipPrologue: true });
  assert.strictEqual(eng.phase, 'intro');
  while (eng.phase === 'intro') eng.advanceIntro();
  assert.strictEqual(eng.phase, 'pre');
  assert.strictEqual(eng.hand.length, 8);
  assert.strictEqual(eng.deck.length, 24);
  assert.strictEqual(eng.mood, '荒謬');

  // Verify default auto-sorting of hand: suit order (黑暗->浪漫->溫暖->荒謬), then ascending tier & value
  const suitOrder = { 黑暗: 0, 浪漫: 1, 溫暖: 2, 荒謬: 3 };
  for (let i = 1; i < eng.hand.length; i++) {
    const prev = eng.hand[i - 1];
    const curr = eng.hand[i];
    const cmpSuit = suitOrder[prev.suit] - suitOrder[curr.suit];
    assert.ok(
      cmpSuit < 0 || (cmpSuit === 0 && prev.v <= curr.v),
      `Hand must be default-sorted by suit then ascending tier/value: ${prev.id} vs ${curr.id}`
    );
  }

  // Verify draw8 (被撕碎的舞會邀請函) NEVER aborts night when deck is near empty, reshuffles discard, refills to 8!
  const draw8Eng = new LilithEngine();
  draw8Eng.startNewGame({ skipPrologue: true, allSkillsMode: true });
  draw8Eng.skipIntro();
  draw8Eng.hand = draw8Eng.hand.slice(0, 2);
  draw8Eng.discard = draw8Eng.deck.splice(1); // leave only 1 card in deck, rest in discard!
  assert.strictEqual(draw8Eng.deck.length, 1);
  assert.ok(draw8Eng.discard.length >= 10);
  const draw8Res = draw8Eng.useSkill('draw8');
  assert.strictEqual(draw8Res.ok, true, 'draw8 must succeed with 2 cards in hand');
  assert.strictEqual(draw8Eng.hand.length, 8, 'draw8 must refill hand all the way to 8 cards via discard reshuffle');
  assert.strictEqual(draw8Eng.phase, 'pre', 'draw8 must NEVER forcibly end the night!');

  // Verify finishNightEarly works in both pre (unmet -> failed) and respond (met -> night_clear)
  const earlyEng = new LilithEngine();
  earlyEng.startNewGame({ skipPrologue: true });
  earlyEng.skipIntro();
  earlyEng.revealMood();
  earlyEng.scorePile = [{ suit: '荒謬', v: 8 }, { suit: '荒謬', v: 7 }];
  earlyEng.finishNightEarly();
  assert.strictEqual(earlyEng.phase, 'night_clear', 'finishNightEarly with satisfied goal must pass night immediately');
  earlyEng.startNight(0, { skipIntro: true });
  earlyEng.scorePile = [];
  earlyEng.finishNightEarly();
  assert.strictEqual(earlyEng.phase, 'failed', 'finishNightEarly without enough satisfaction must settle immediately to night bad end');

  // Verify Dream 1 opens with protagonist questioning 「這裡是……我的夢嗎？」
  assert.ok(
    storyEvents.DREAMS[1].beats.some(b => b.speaker === '你' && b.text.includes('我的夢嗎')),
    'Dream 1 must open with protagonist asking whether this is their dream'
  );

  eng.hand = [
    { id: '黑暗_5', suit: '黑暗', v: 5, tier: 3, title: '門後的人', line: '門後有我。', note: '' },
    { id: '黑暗_3', suit: '黑暗', v: 3, tier: 2, title: '開窗的人', line: '那就開窗，讓風進來。', note: '' },
    { id: '黑暗_2', suit: '黑暗', v: 2, tier: 1, title: '不逃走的人', line: '怕。但我不走。', note: '' },
    { id: '黑暗_1', suit: '黑暗', v: 1, tier: 1, title: '陪影子的人', line: '那我陪妳待在影子裡。', note: '' },
    { id: '荒謬_1', suit: '荒謬', v: 1, tier: 1, title: '垃圾桶的寶藏', line: '垃圾桶裡有寶藏喔。', note: '' },
    { id: '浪漫_7', suit: '浪漫', v: 7, tier: 4, title: '開牢籠的人', line: '牢籠的門，我陪妳開。', note: '' }
  ];
  // Higher tier (3 vs 2) -> direct win
  eng.deck.push({ id: '黑暗_4', suit: '黑暗', v: 4, tier: 2, title: '怪物的名字', line: '', note: '' });
  eng.revealMood();
  assert.strictEqual(eng.phase, 'respond');
  assert.strictEqual(eng.expr, 'neutral');
  assert.strictEqual(eng.isCardLegal(eng.hand[0]), true);
  assert.strictEqual(eng.isCardLegal(eng.hand[4]), false);
  const r1 = eng.playCard(0);
  assert.strictEqual(r1.ok, true);
  assert.strictEqual(r1.win, true);
  assert.strictEqual(eng.streak, 1);
  assert.strictEqual(eng.expr, 'moved');
  assert.strictEqual(eng.lastPlayedCard.line, '門後有我。');

  // Exact same tier (2 vs 2) -> triggers DBD skill_check! Pass -> win & streak 2 -> happy!
  eng.deck.push({ id: '黑暗_4', suit: '黑暗', v: 4, tier: 2, title: '怪物的名字', line: '', note: '' });
  eng.revealMood();
  const tie1 = eng.playCard(0); // 黑暗_3 (tier 2) vs 黑暗_4 (tier 2)
  assert.strictEqual(tie1.ok, true);
  assert.strictEqual(tie1.needsSkillCheck, true, 'Same suit + same tier MUST trigger circular skill check');
  assert.strictEqual(eng.phase, 'skill_check');
  const chkWin = eng.resolveSkillCheck(true);
  assert.strictEqual(chkWin.ok, true);
  assert.strictEqual(chkWin.win, true);
  assert.strictEqual(chkWin.fromSkillCheck, true);
  assert.strictEqual(eng.streak, 2);
  assert.strictEqual(eng.getCurrentOutfit(), 'cloak', 'Night 1 must wear cloak outfit');
  assert.strictEqual(eng.getCurrentStage(), 'calm', 'Night 1 must use calm dialogue stage');
  assert.strictEqual(eng.expr, 'moved', 'Nights 1–2 calm cloak stage must stay restrained (no happy smile yet)');

  // Verify 3-stage outfit & smile unlock progression across Nights 1-2, 3-4, 5-6, 7-8
  const progEng = new LilithEngine();
  progEng.startNewGame({ skipPrologue: true });
  // Night 2: cloak + calm + no happy on clear
  progEng.startNight(1, { skipIntro: true });
  assert.strictEqual(progEng.getCurrentOutfit(), 'cloak');
  assert.strictEqual(progEng.getCurrentStage(), 'calm');
  progEng.scorePile = new Array(3).fill({ suit: '黑暗', v: 8 });
  progEng.endNight();
  assert.strictEqual(progEng.expr, 'moved', 'Night 2 clear must remain restrained (no happy smile yet)');
  // Night 3-4: classic outfit, guarded stage, NO happy smile even when passing with full satisfaction
  progEng.startNight(2, { skipIntro: true });
  assert.strictEqual(progEng.getCurrentOutfit(), 'classic');
  assert.strictEqual(progEng.getCurrentStage(), 'guarded');
  progEng.scorePile = new Array(3).fill({ suit: '溫暖', v: 8 });
  progEng.endNight();
  assert.strictEqual(progEng.expr, 'moved', 'Night 3 clear must withhold happy smile until Nights 5-6');
  progEng.startNight(3, { skipIntro: true });
  progEng.scorePile = new Array(4).fill({ suit: '浪漫', v: 8 });
  progEng.endNight();
  assert.strictEqual(progEng.expr, 'moved', 'Night 4 clear must withhold happy smile until Nights 5-6');
  // Night 5: classic outfit, warming stage -> moved BEFORE full score, happy smile UNLOCKED AT full score (滿分)!
  progEng.startNight(4, { skipIntro: true });
  assert.strictEqual(progEng.getCurrentOutfit(), 'classic');
  assert.strictEqual(progEng.getCurrentStage(), 'warming');
  progEng.hand = [
    { id: '黑暗_8', suit: '黑暗', v: 8, tier: 4, title: '誰都不走', line: '好。', note: '' },
    { id: '黑暗_7', suit: '黑暗', v: 7, tier: 4, title: '看回去的人', line: '看回去。', note: '' },
    { id: '黑暗_6', suit: '黑暗', v: 6, tier: 3, title: '蓋棺材的人', line: '蓋好。', note: '' }
  ];
  progEng.scorePile = [{ suit: '黑暗', v: 5 }, { suit: '黑暗', v: 4 }]; // 2/4
  progEng.deck.push({ id: '黑暗_1', suit: '黑暗', v: 1, tier: 1, title: 'a', line: '', note: '' });
  progEng.revealMood();
  progEng.playCard(0); // now 3/4 (not yet full -> still moved!)
  assert.strictEqual(progEng.expr, 'moved', 'Night 5 before reaching full satisfaction stays moved');
  progEng.deck.push({ id: '黑暗_2', suit: '黑暗', v: 2, tier: 1, title: 'b', line: '', note: '' });
  progEng.revealMood();
  progEng.playCard(0); // now 4/4 (FULL SATISFACTION 滿分 -> unlocks happy smile!)
  assert.strictEqual(progEng.expr, 'happy', 'Night 5 reaching full satisfaction (滿分) must unlock happy smile!');
  // Night 7-8: wedding outfit slot + devoted stage + happy smile enabled
  progEng.startNight(6, { skipIntro: true });
  assert.strictEqual(progEng.getCurrentOutfit(), 'wedding');
  assert.strictEqual(progEng.getCurrentStage(), 'devoted');
  progEng.revealMood();
  assert.ok(
    storyData.HER_MOODS_DEVOTED[progEng.statement.suit].includes(progEng.currentLine),
    'Night 7 must pull devoted affectionate prompts'
  );

  // Exact same tier (1 vs 1) -> triggers DBD skill_check! Fail -> lose & streak 0 -> bored!
  eng.deck.push({ id: '黑暗_1', suit: '黑暗', v: 1, tier: 1, title: '陪影子的人', line: '', note: '' });
  eng.revealMood();
  const tie2 = eng.playCard(0); // 黑暗_2 (tier 1) vs 黑暗_1 (tier 1)
  assert.strictEqual(tie2.needsSkillCheck, true);
  assert.strictEqual(eng.phase, 'skill_check');
  const chkFail = eng.resolveSkillCheck(false);
  assert.strictEqual(chkFail.ok, true);
  assert.strictEqual(chkFail.win, false);
  assert.strictEqual(chkFail.fromSkillCheck, true);
  assert.strictEqual(eng.streak, 0);
  assert.strictEqual(eng.expr, 'bored');

  // Lower tier (1 vs 4) -> direct lose
  eng.deck.push({ id: '黑暗_8', suit: '黑暗', v: 8, tier: 4, title: '誰都不走', line: '', note: '' });
  eng.revealMood();
  const rLow = eng.playCard(0); // 黑暗_1 (tier 1) vs 黑暗_8 (tier 4)
  assert.strictEqual(rLow.win, false);
  assert.strictEqual(eng.expr, 'bored');

  // Void in 溫暖 -> play Tonight's Theme (荒謬_1) -> trump win!
  eng.deck.push({ id: '溫暖_8', suit: '溫暖', v: 8, tier: 4, title: '天亮之前', line: '', note: '' });
  eng.revealMood();
  assert.strictEqual(eng.isCardLegal(eng.hand[0]), true);
  const rTrump = eng.playCard(0);
  assert.strictEqual(rTrump.win, true);
  assert.strictEqual(rTrump.viaTrump, true);

  // Night 1 failure -> heart NOT deducted + bad_2 + retryNight preserves total heart
  eng.heart = 12;
  eng.scorePile = [];
  eng.endNight();
  assert.strictEqual(eng.phase, 'failed');
  assert.strictEqual(eng.heart, 12);
  assert.strictEqual(eng.activeBadEnd.id, 'bad_2');
  eng.retryNight();
  assert.strictEqual(eng.phase, 'pre');
  assert.strictEqual(eng.nightIndex, 0);
  assert.strictEqual(eng.heart, 12);

  // 5. Full 8-night, 8-clue, 6-dream (+nextNightEcho), 7-day, 4-skill, Night 6 Meta-Twist, Consort, BOSS Dracula, & Truth Dossier walkthrough!
  const fullEng = new LilithEngine();
  fullEng.startNewGame({ skipPrologue: true });
  const expectedDaySkillMap = { 1: 'draw2discard2', 2: 'discardMood', 3: 'swapMood' };
  let expectedEcho = null;

  for (let ni = 0; ni < 8; ni++) {
    if (expectedEcho) {
      assert.strictEqual(fullEng.phase, 'intro');
      assert.strictEqual(fullEng.currentSpeaker, '旁白', `Night ${ni + 1} dream reflection must be narrator/protagonist thought — Lilith MUST NOT know about the dreams!`);
      assert.strictEqual(fullEng.currentLine, expectedEcho, `Night ${ni + 1} must open with silent dream reflection`);
      // Advance once and confirm speaker switches cleanly away from 旁白 when Lilith speaks!
      fullEng.advanceIntro();
      if (ni === 1 || ni === 3 || ni === 4 || ni === 5 || ni === 7) {
        assert.strictEqual(fullEng.currentSpeaker, '莉莉絲', `Night ${ni + 1} Lilith intro line must NOT stay mislabeled as 旁白!`);
      }
      expectedEcho = null;
    }
    fullEng.skipIntro();
    const nCfg = worldData.NIGHTS[ni];

    // Test newly unlocked skills on Nights 3..5 (Day 2->draw2discard2, Day 3->buffed discardMood, Day 4->swapMood)
    if (ni === 2) {
      const before = fullEng.hand.length;
      const res = fullEng.useSkill('draw2discard2');
      assert.strictEqual(res.ok, true, 'draw2discard2 should execute');
      assert.strictEqual(fullEng.phase, 'discard');
      fullEng.pickDiscard(0);
      fullEng.pickDiscard(0);
      assert.strictEqual(fullEng.phase, 'pre');
      assert.strictEqual(fullEng.hand.length, before);
    } else if (ni === 3) {
      // Buffed discardMood: MUST KEEP all mood cards and replace non-mood cards!
      fullEng.hand[0].suit = fullEng.mood;
      fullEng.hand[1].suit = fullEng.mood === '黑暗' ? '荒謬' : '黑暗';
      const keptMoodIds = fullEng.hand.filter(c => c.suit === fullEng.mood).map(c => c.id);
      const before = fullEng.hand.length;
      assert.strictEqual(fullEng.useSkill('discardMood').ok, true, 'buffed discardMood should execute');
      assert.strictEqual(fullEng.hand.length, before);
      for (const kid of keptMoodIds) {
        assert.ok(fullEng.hand.some(c => c.id === kid), 'Buffed discardMood must KEEP every preferred-mood trump card!');
      }
    } else if (ni === 4) {
      const prevMood = fullEng.mood;
      assert.strictEqual(fullEng.useSkill('swapMood').ok, true, 'swapMood should execute');
      assert.notStrictEqual(fullEng.mood, prevMood);
    }

    // Test Night 6 Mandatory Meta-Twist:
    // Attempt #1 deals ONLY 5 cards (< req 6) -> Escape -> Darkness -> Fake Credits -> 5 clicks shatter -> unlock draw8 -> continueFromNight6Meta!
    if (ni === 5) {
      assert.strictEqual(fullEng.hand.length, 5, 'Night 6 Attempt #1 must deal only 5 cards so Ending 1 is guaranteed');
      const heartBeforeFail = fullEng.heart;
      fullEng.scorePile = [];
      fullEng.endNight();
      assert.strictEqual(fullEng.phase, 'escape_intro');
      assert.strictEqual(fullEng.currentSpeaker, '莉莉絲', 'Escape intro beat 0 (夠了。) must be spoken by 莉莉絲');
      fullEng.advanceEscapeIntro();
      assert.strictEqual(fullEng.currentSpeaker, '旁白', 'Escape intro beat 1 is narration');
      fullEng.advanceEscapeIntro();
      assert.strictEqual(fullEng.currentSpeaker, '莉莉絲', 'Escape intro beat 2 (你走吧...) must be spoken by 莉莉絲');
      while (fullEng.phase === 'escape_intro') fullEng.advanceEscapeIntro();
      assert.strictEqual(fullEng.phase, 'escape_run');
      assert.strictEqual(fullEng.escapeStep, 0);
      fullEng.continueEscape();
      fullEng.continueEscape();
      assert.strictEqual(fullEng.escapeStep, 2);
      fullEng.turnBackEscape();
      assert.strictEqual(fullEng.phase, 'ending');
      assert.strictEqual(fullEng.activeEndingId, 'end_darkness');
      assert.strictEqual(fullEng.getSnapshot().triggersFakeCredits, true);

      // Enter Fake Credits -> advance questioning dialogue -> click 5 times to shatter!
      fullEng.enterFakeCredits();
      assert.strictEqual(fullEng.phase, 'fake_credits');
      while (!fullEng.getSnapshot().fakeCreditsReadyToCrack) {
        fullEng.advanceFakeCreditsDialogue();
      }
      for (let click = 1; click <= 4; click++) {
        const cr = fullEng.clickCrackFakeCredits();
        assert.strictEqual(cr.shattered, false);
        assert.strictEqual(cr.crackCount, click);
      }
      const shatterRes = fullEng.clickCrackFakeCredits();
      assert.strictEqual(shatterRes.shattered, true);
      assert.strictEqual(fullEng.phase, 'meta_title_locked');
      assert.strictEqual(fullEng.metaInvitationUnlocked, true);
      assert.strictEqual(fullEng.metaTitleLockNight6, true);
      assert.ok(fullEng.unlockedSkillIds.includes('draw8'), 'Shattering Fake Credits must unlock draw8 (被撕碎的舞會邀請函)');

      // Continue from Night 6 Meta -> 7 cards + draw8 usable to refill to 8!
      fullEng.continueFromNight6Meta();
      assert.strictEqual(fullEng.phase, 'pre');
      assert.strictEqual(fullEng.nightIndex, 5);
      assert.strictEqual(fullEng.metaTitleLockNight6, false);
      assert.strictEqual(fullEng.heart, heartBeforeFail);
      assert.strictEqual(fullEng.hand.length, 7);
      const invRes = fullEng.useSkill('draw8');
      assert.strictEqual(invRes.ok, true, '被撕碎的舞會邀請函 (draw8) must refill Night 6 hand to 8!');
      assert.strictEqual(fullEng.hand.length, 8);
    }

    // Test Night 7 Special Fail -> end_consort -> retryNight preserves heart!
    if (ni === 6) {
      const heartBeforeFail = fullEng.heart;
      fullEng.scorePile = [];
      fullEng.endNight();
      assert.strictEqual(fullEng.phase, 'failed');
      assert.strictEqual(fullEng.activeBadEnd.id, 'end_consort');
      fullEng.retryNight();
      assert.strictEqual(fullEng.phase, 'pre');
      assert.strictEqual(fullEng.nightIndex, 6);
      assert.strictEqual(fullEng.heart, heartBeforeFail);
    }

    // Pass the night
    fullEng.scorePile = new Array(Math.max(nCfg.req, 6)).fill({ suit: '溫暖', v: 8 });
    fullEng.endNight();

    if (ni < 6) {
      // Nights 1..6: night_clear -> Clue 1..6 -> Dream 1..6 -> Daytime 1..6
      assert.strictEqual(fullEng.phase, 'night_clear');
      fullEng.advanceAfterNightClear();
      assert.strictEqual(fullEng.phase, 'clue');
      assert.strictEqual(fullEng.clueNum, ni + 1);
      while (fullEng.phase === 'clue') fullEng.advanceClue();

      // Should land in passive Dream 1..6 (no dream_choice intervention!)
      assert.strictEqual(fullEng.phase, 'dream');
      assert.strictEqual(fullEng.dreamNum, ni + 1);
      // Verify serialize/deserialize mid-dream
      const dCopy = new LilithEngine();
      assert.strictEqual(dCopy.deserialize(JSON.parse(JSON.stringify(fullEng.serialize()))), true);
      assert.strictEqual(dCopy.phase, 'dream');
      assert.strictEqual(dCopy.dreamNum, ni + 1);

      const heartBeforeDream = fullEng.heart;
      const drObj = storyEvents.DREAMS[ni + 1];
      while (fullEng.phase === 'dream') fullEng.advanceDream();
      assert.strictEqual(fullEng.phase, 'daytime', `Passive Dream ${ni + 1} must finish directly into daytime`);
      assert.strictEqual(fullEng.heart, heartBeforeDream + drObj.heartDelta);
      assert.ok(fullEng.discoveredMemories.includes(`dream_${ni + 1}`));
      expectedEcho = drObj.nextNightEcho;
      const day = fullEng.getCurrentDay();
      let unlockedHere = null;
      for (const spot of day.hotspots) {
        const res = fullEng.inspectHotspot(spot.id);
        assert.strictEqual(res.ok, true);
        if (res.newlyUnlockedSkill) unlockedHere = res.newlyUnlockedSkill.id;
      }
      if (expectedDaySkillMap[ni]) {
        assert.strictEqual(unlockedHere, expectedDaySkillMap[ni], `Day ${ni + 1} unlocks ${expectedDaySkillMap[ni]}`);
      }
      fullEng.finishDaytime();
    } else if (ni === 6) {
      // Night 7: night_clear -> Clue 7 -> BOSS Dracula -> Clue 8 -> Day 7 -> Night 8
      assert.strictEqual(fullEng.phase, 'night_clear');
      fullEng.advanceAfterNightClear();
      assert.strictEqual(fullEng.phase, 'clue');
      assert.strictEqual(fullEng.clueNum, 7);
      while (fullEng.phase === 'clue') fullEng.advanceClue();

      // BOSS Dracula starts!
      assert.strictEqual(fullEng.phase, 'boss_intro');
      assert.strictEqual(fullEng.isBoss, true);
      assert.strictEqual(fullEng.bossDeck.length, 20);
      assert.ok(fullEng.bossDeck.every(c => c.v >= 4 && c.v <= 8), 'Boss deck must contain ONLY 4..8 high cards');
      assert.strictEqual(fullEng.skills.length, 4, 'All 4 skills must be refreshed for Boss battle');
      fullEng.skipIntro();
      assert.strictEqual(fullEng.phase, 'boss_pre');

      // Verify serialize/deserialize mid-boss
      const bCopy = new LilithEngine();
      assert.strictEqual(bCopy.deserialize(JSON.parse(JSON.stringify(fullEng.serialize()))), true);
      assert.strictEqual(bCopy.phase, 'boss_pre');
      assert.strictEqual(bCopy.isBoss, true);
      assert.strictEqual(bCopy.bossDeck.length, 20);

      // Test Boss defeat -> end_wings -> retry restarts Boss!
      fullEng.scorePile = [];
      fullEng.endBossBattle();
      assert.strictEqual(fullEng.phase, 'boss_failed');
      assert.strictEqual(fullEng.activeBadEnd.id, 'end_wings');
      fullEng.retryNight();
      assert.strictEqual(fullEng.phase, 'boss_pre');
      assert.strictEqual(fullEng.isBoss, true);

      // Test Boss 2-streak Lilith bonus card draw!
      fullEng.hand = [
        { id: '黑暗_8', suit: '黑暗', v: 8, title: '誰都不走', line: '', note: '' },
        { id: '浪漫_8', suit: '浪漫', v: 8, title: '再講一頁', line: '', note: '' },
        { id: '荒謬_8', suit: '荒謬', v: 8, title: '今晚的故事', line: '', note: '' }
      ];
      fullEng.bossDeck.push({ id: 'boss_浪漫_4', suit: '浪漫', v: 4 });
      fullEng.bossDeck.push({ id: 'boss_黑暗_4', suit: '黑暗', v: 4 });
      fullEng.revealMood();
      const b1 = fullEng.playCard(0); // 黑暗 8 > 黑暗 4 -> streak 1
      assert.strictEqual(b1.win, true);
      assert.strictEqual(b1.bonusDraw, false);
      const handBeforeBonus = fullEng.hand.length;
      fullEng.revealMood();
      const b2 = fullEng.playCard(0); // 浪漫 8 > 浪漫 4 -> streak 2 -> Lilith draws +1!
      assert.strictEqual(b2.win, true);
      assert.strictEqual(b2.bonusDraw, true, '2-streak in Boss battle must trigger Lilith +1 bonus draw');
      assert.strictEqual(fullEng.hand.length, handBeforeBonus, 'Played 1 card + drew 1 bonus card = same hand count');

      // Reach 5 hits -> boss_clear -> Clue 8 -> Day 7 -> Night 8
      fullEng.scorePile = new Array(5).fill({ suit: '溫暖', v: 8 });
      fullEng.endBossBattle();
      assert.strictEqual(fullEng.phase, 'boss_clear');
      fullEng.advanceAfterBossClear();
      assert.strictEqual(fullEng.phase, 'clue');
      assert.strictEqual(fullEng.clueNum, 8);
      while (fullEng.phase === 'clue') fullEng.advanceClue();
      assert.strictEqual(fullEng.phase, 'daytime');
      assert.strictEqual(fullEng.dayIndex, 6);
      fullEng.finishDaytime();
    }
  }

  // Verify Clue 8 (night before Night 8) conveys understated premonition & longing
  const clue8Joined = storyEvents.CLUES[8].beats.map(b => b.text).join('');
  assert.ok(clue8Joined.includes('最後一晚') && clue8Joined.includes('不再醒來') || clue8Joined.includes('再也不必醒來'), 'Clue 8 must convey understated night-before premonition and sinking-into-darkness struggle');

  // Night 8 cleared with >= 44 -> true_choice; verify two-tier gating:
  //   44 <= heart < 54 -> ONLY true_wake allowed (true_stay locked!)
  //   heart >= 54 -> BOTH true_wake and forbidden true_stay unlocked!
  assert.strictEqual(fullEng.phase, 'true_choice');
  assert.ok(fullEng.heart >= 54, `Full empathetic walkthrough should reach >= 54 heart (got ${fullEng.heart})`);

  // Test mid-tier heart (48): true_stay must be rejected, true_wake allowed!
  const midTierEng = new LilithEngine();
  midTierEng.deserialize(JSON.parse(JSON.stringify(fullEng.serialize())));
  midTierEng.heart = 48;
  const blockedStay = midTierEng.chooseTrueEnding('true_stay');
  assert.strictEqual(blockedStay.ok, false, 'Heart 48 (< 54) must NOT allow forbidden true_stay choice');
  assert.strictEqual(blockedStay.reason, 'heart_too_low');
  assert.strictEqual(midTierEng.chooseTrueEnding('true_wake').ok, true, 'Heart 48 (>= 44) must allow true_wake');

  // Clone with heart >= 54 to test forbidden true_stay full cinema branch: stay_pre -> stay_video -> true_credits -> ending!
  const stayEng = new LilithEngine();
  stayEng.deserialize(JSON.parse(JSON.stringify(fullEng.serialize())));
  const stayRes = stayEng.chooseTrueEnding('true_stay');
  assert.strictEqual(stayRes.ok, true);
  assert.strictEqual(stayEng.phase, 'stay_pre');
  while (stayEng.phase === 'stay_pre') stayEng.advanceStayPre();
  assert.strictEqual(stayEng.phase, 'stay_video');
  stayEng.finishStayVideo();
  assert.strictEqual(stayEng.phase, 'true_credits');
  assert.strictEqual(stayEng.activeEndingId, 'true_stay');
  stayEng.finishTrueCredits();
  assert.strictEqual(stayEng.phase, 'ending');
  assert.strictEqual(stayEng.activeEndingId, 'true_stay');

  // Test true_wake -> Hospital Wake Epilogue (bedside cam -> eyes open full reveal!) -> Truth Dossier (5 files) -> true_credits (daylight) -> true_wake ending!
  const wakeRes = fullEng.chooseTrueEnding('true_wake');
  assert.strictEqual(wakeRes.ok, true);
  assert.strictEqual(wakeRes.entersWakeEpilogue, true);
  assert.strictEqual(fullEng.phase, 'wake_epilogue');
  assert.strictEqual(fullEng.wakeEpilogueIndex, 0);
  assert.strictEqual(fullEng.getSnapshot().wakeCamMode, 'bedside', 'Wake epilogue must start framed on hospital bedside (Lilith not yet visible)');

  let sawFullCam = false;
  let sawLilithWakeLine = false;
  while (fullEng.phase === 'wake_epilogue') {
    const ws = fullEng.getSnapshot();
    if (ws.wakeCamMode === 'full') sawFullCam = true;
    if (ws.currentSpeaker === '莉莉絲' && ws.currentLine.includes('謝謝你')) sawLilithWakeLine = true;
    fullEng.advanceWakeEpilogue();
  }
  assert.strictEqual(sawFullCam, true, 'Wake epilogue must expand to full-screen when protagonist opens eyes and sees Lilith');
  assert.strictEqual(sawLilithWakeLine, true, 'Wake epilogue must unify smiling girl speaker to 莉莉絲');
  assert.strictEqual(fullEng.phase, 'truth_dossier', 'Finishing wake epilogue must enter Dean office case dossier');
  assert.strictEqual(fullEng.dossierPage, 0);

  // Verify serialize/deserialize mid-dossier
  const dosCopy = new LilithEngine();
  assert.strictEqual(dosCopy.deserialize(JSON.parse(JSON.stringify(fullEng.serialize()))), true);
  assert.strictEqual(dosCopy.phase, 'truth_dossier');

  for (let p = 0; p < 5; p++) {
    assert.strictEqual(fullEng.dossierPage, p);
    fullEng.advanceDossier();
  }
  assert.strictEqual(fullEng.phase, 'true_credits', 'Finishing dossier must enter daylight true credits');
  assert.strictEqual(fullEng.activeEndingId, 'true_wake');
  fullEng.finishTrueCredits();
  assert.strictEqual(fullEng.phase, 'ending');
  assert.strictEqual(fullEng.activeEndingId, 'true_wake');

  // Verify Notebook data assembly across progression
  const nbData = fullEng.getNotebookData({ forUpcomingNightNum: 8 });
  assert.strictEqual(nbData.entries.length, 8, 'Notebook at Night 8 must show all 8 daily entries');
  assert.strictEqual(nbData.relics.filter(r => r.owned).length, 4, 'Notebook must list all 4 collected relics');
  assert.ok(nbData.keepsakes.some(k => k.owned), 'Notebook must include collected daytime clue keepsakes');

  // Also test Normal Ending (< 44)
  const normEng = new LilithEngine();
  normEng.startNewGame({ skipPrologue: true });
  normEng.nightIndex = 7;
  normEng.heart = 35;
  normEng.scorePile = new Array(7).fill({ suit: '溫暖', v: 8 });
  normEng.endNight();
  assert.strictEqual(normEng.phase, 'ending');
  assert.strictEqual(normEng.activeEndingId, 'normal');

  console.log('[PASS] Full narrative state machine verified (Prologue, 8 Nights, 8 Clues, 6 Dreams + Echo, Escape, Consort, BOSS Dracula, Dossier 1-5, and all 12 endings)!');
}

function runBrowserScriptParseAndDomCheck() {
  const scripts = [
    'src/data/stories.js',
    'src/data/story_events.js',
    'src/data/nights_and_days.js',
    'src/svg_art.js',
    'src/storage.js',
    'src/audio.js',
    'src/video_manager.js',
    'src/engine.js',
    'src/ui.js'
  ];

  // Extract all id="..." from index.html to verify ui.js cacheDom() has zero missing IDs
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const uiSrc = fs.readFileSync(path.join(ROOT, 'src/ui.js'), 'utf8');
  const referencedIds = [...uiSrc.matchAll(/\$\('([^']+)'\)/g)].map(m => m[1]);
  for (const id of referencedIds) {
    assert.ok(htmlIds.has(id), `Missing DOM id="${id}" in index.html referenced by src/ui.js!`);
  }

  const elMap = new Map();
  function makeStubEl(tag = 'div', id = '') {
    const classes = new Set();
    const listeners = {};
    const children = [];
    let _innerHTML = '';
    const el = {
      tagName: tag.toUpperCase(),
      id,
      className: '',
      textContent: '',
      get innerHTML() { return _innerHTML; },
      set innerHTML(v) { _innerHTML = String(v || ''); if (!_innerHTML) children.length = 0; },
      children,
      value: '50',
      checked: true,
      disabled: false,
      dataset: {},
      style: {
        setProperty() {}
      },
      classList: {
        add: (...c) => c.forEach(x => classes.add(x)),
        remove: (...c) => c.forEach(x => classes.delete(x)),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : force ? classes.add(c) : classes.delete(c)),
        contains: c => classes.has(c)
      },
      setAttribute(k, v) { el[k] = v; },
      getAttribute(k) { return el[k] || null; },
      addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
      removeEventListener: (ev, fn) => { if (listeners[ev]) listeners[ev] = listeners[ev].filter(x => x !== fn); },
      dispatch: ev => (listeners[ev] || []).forEach(fn => fn({ target: el })),
      appendChild: child => { children.push(child); return child; },
      querySelector: () => makeStubEl('button'),
      querySelectorAll: () => [],
      play: () => Promise.resolve(),
      pause: () => {},
      load: () => {},
      getContext: () => ({ clearRect() {}, drawImage() {} }),
      click: () => (listeners.click || []).forEach(fn => fn({ target: el }))
    };
    return el;
  }

  htmlIds.forEach(id => elMap.set(id, makeStubEl('div', id)));
  const docListeners = {};
  const lsStore = {};

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Promise,
    localStorage: {
      getItem: k => (k in lsStore ? lsStore[k] : null),
      setItem: (k, v) => { lsStore[k] = String(v); },
      removeItem: k => { delete lsStore[k]; }
    },
    document: {
      getElementById: id => elMap.get(id) || makeStubEl('div', id),
      createElement: tag => makeStubEl(tag),
      querySelectorAll: () => [],
      addEventListener: (ev, fn) => { (docListeners[ev] = docListeners[ev] || []).push(fn); }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const rel of scripts) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  assert.ok(docListeners.DOMContentLoaded && docListeners.DOMContentLoaded.length === 1);
  docListeners.DOMContentLoaded[0]();
  const app = sandbox.LILITH.app;
  assert.ok(app, 'LilithUI should instantiate on DOMContentLoaded');

  // Exercise Traditional 2D Canvas Lossless 2K SpriteAnimator (Classic + Cloak Outfits)!
  const vmgr = app.videoMgr;
  Object.values(vmgr.outfitSpriteImgs).forEach(map => {
    Object.values(map).forEach(img => img.dispatch('load'));
  });
  vmgr.transBgImg.dispatch('load');
  vmgr.applyVisibility();
  assert.strictEqual(vmgr.flameCanvas.style.visibility, 'visible', '2K lossless flame canvas must stay visible');
  assert.strictEqual(vmgr.spriteImgs.neutral.style.visibility, 'visible', '2K neutral sprite visible at start');

  // Verify switching to Cloak outfit (Nights 1-2) keeps live flame, skips classic transitions, and blinks on cloak!
  vmgr.setOutfit('cloak');
  assert.strictEqual(vmgr.getOutfit(), 'cloak');
  assert.strictEqual(vmgr.outfitSpriteImgs.cloak.neutral.style.visibility, 'visible', 'Cloak neutral sprite visible');
  assert.strictEqual(vmgr.outfitSpriteImgs.classic.neutral.style.visibility, 'hidden', 'Classic neutral hidden in cloak outfit');
  assert.strictEqual(vmgr.flameCanvas.style.visibility, 'visible', '2K fireplace flame must stay active in cloak outfit');
  vmgr.setExpression('moved');
  assert.strictEqual(vmgr.activeTransition, null, 'Cloak outfit must NOT play classic twin-tail transition frames');
  assert.strictEqual(vmgr.outfitSpriteImgs.cloak.moved.style.visibility, 'visible', 'Cloak moved sprite visible immediately');
  vmgr.setOutfit('wedding');
  assert.strictEqual(vmgr.getOutfit(), 'wedding', 'Wedding outfit must activate directly now that wedding assets are integrated');
  assert.strictEqual(vmgr.outfitSpriteImgs.wedding.moved.style.visibility, 'visible', 'Wedding moved sprite visible immediately');
  assert.strictEqual(vmgr.flameCanvas.style.visibility, 'visible', '2K fireplace flame must stay active in wedding outfit');
  vmgr.setOutfit('classic');
  vmgr.setExpression('neutral', { immediate: true });

  vmgr.triggerFastBlink(false);
  assert.strictEqual(vmgr.spriteImgs.blink.style.visibility, 'visible');
  vmgr.stopBlinkLoop();
  vmgr.applyVisibility();

  vmgr.setExpression('moved');
  assert.ok(vmgr.activeTransition && vmgr.activeTransition.bankKey === 'moved' && vmgr.activeTransition.dir === -1);
  vmgr.activeTransition.frame = 15;
  vmgr.setExpression('neutral');
  assert.strictEqual(vmgr.activeTransition.dir, 1);
  let simTs = 1000;
  for (let s = 0; s < 25 && vmgr.activeTransition; s++) {
    simTs += 75;
    vmgr.stepFrame(simTs);
  }
  assert.strictEqual(vmgr.activeTransition, null);
  vmgr.stopBlinkLoop();
  vmgr.cancelActiveTransition();

  // 0) Verify 4-stage dynamic Title Cover progression (pre-game empty -> Day 1-2 cloak -> Day 3-6 classic -> Day 7-8 gown -> reset empty)
  const Storage = sandbox.LILITH.Storage;
  assert.strictEqual(app.activeTitleCoverStage, 'empty', 'Fresh unstarted game must show empty moonlit staircase cover');
  assert.strictEqual(app.el.titleBackdrop.dataset.coverStage, 'empty');
  assert.ok(app.el.titleBackdrop._titleSlots[0].src.includes('cg-homepage-empty.webp'));

  // Stage 1: Prologue / Night 1-2 / Day 1-2 -> cloak
  app.engine.startNewGame({ skipPrologue: false });
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'cloak', 'Prologue progress must switch cover to cloak');
  app.engine.startNight(1, { skipIntro: true });
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'cloak', 'Night 2 must show cloak cover');
  app.engine.enterDaytime(); // Day 2 (dayIndex=1, nightIndex=1)
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'cloak', 'Day 2 must still show cloak cover');

  // Stage 2: Night 3-6 / Day 3-6 / Night 6 metaLocked -> classic
  app.engine.startNight(2, { skipIntro: true }); // Night 3
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'classic', 'Night 3 must switch cover to classic');
  app.engine.startNight(5, { skipIntro: true }); // Night 6
  Storage.saveAuto(app.engine);
  app.showTitle({ metaLocked: true });
  assert.strictEqual(app.activeTitleCoverStage, 'classic', 'Night 6 meta-locked title must show classic cover');

  // Stage 3: Night 7-8 / Boss / Day 7 -> gown
  app.engine.startNight(6, { skipIntro: true }); // Night 7
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'gown', 'Night 7 must switch cover to wedding gown');
  app.engine.startBossBattle({ skipIntro: true });
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'gown', 'Boss phase must show wedding gown cover');
  app.engine.startNight(7, { skipIntro: true }); // Night 8
  Storage.saveAuto(app.engine);
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'gown', 'Night 8 must show wedding gown cover');

  // Reset all data -> back to Stage 0 empty!
  Storage.clearAllData();
  app.engine.resetState();
  app.showTitle();
  assert.strictEqual(app.activeTitleCoverStage, 'empty', 'Clearing all data must restore pre-game empty cover');

  // Exercise EVERY UI screen & modal cleanly!
  // 1) Prologue masked + respond + unmasked
  app.engine.startNewGame();
  app.renderCurrentPhase(); // prologue_intro (masked)
  assert.strictEqual(app.el.nightPrologueMask.classList.contains('hidden'), false, 'Prologue mask must be visible before reveal');
  app.engine.skipIntro();
  app.engine.revealMood();
  app.renderCurrentPhase(); // prologue_respond with tip
  app.engine.scorePile = [{ suit: '溫暖', v: 5 }];
  app.engine.endPrologue();
  app.renderCurrentPhase(); // prologue_unmask
  app.engine.advancePrologueUnmask();
  app.engine.advancePrologueUnmask();
  app.renderCurrentPhase(); // revealLilith: true
  assert.strictEqual(app.el.nightPrologueMask.classList.contains('hidden'), true, 'Prologue mask must hide when Lilith is revealed');

  // 2) Night + Cue Card + DBD Skill Check UI + Clue + Dream + Daytime Auto-Hide Dialogue
  app.engine.skipPrologueToNight1();
  app.renderCurrentPhase();
  app.engine.skipIntro();
  app.engine.revealMood();
  app.renderCurrentPhase();
  assert.strictEqual(app.el.nightCueCard.classList.contains('hidden'), false, 'Cue card must display when Lilith prompts');
  // Exercise DBD Skill Check overlay UI cleanly
  app.engine.hand = [{ id: '黑暗_3', suit: '黑暗', v: 3, tier: 2, title: '開窗的人', line: '那就開窗，讓風進來。', note: '' }];
  app.engine.statement = { id: '黑暗_4', suit: '黑暗', v: 4, tier: 2, title: '怪物的名字', line: '', note: '' };
  app.engine.phase = 'respond';
  const uiTie = app.engine.playCard(0);
  assert.strictEqual(uiTie.needsSkillCheck, true);
  app.renderCurrentPhase();
  assert.strictEqual(app.el.overlaySkillCheck.classList.contains('hidden'), false, 'Skill check overlay must open on tie');
  app.cancelSkillCheckUI();
  app.engine.resolveSkillCheck(true);

  app.engine.scorePile = new Array(4).fill({ suit: '荒謬', v: 8, tier: 4 });
  app.engine.endNight();
  app.renderCurrentPhase(); // night_clear
  app.engine.advanceAfterNightClear();
  app.renderCurrentPhase(); // clue 1
  app.engine.skipClue();
  app.renderCurrentPhase(); // passive dream 1
  app.engine.finishPassiveDream();
  app.renderCurrentPhase(); // daytime (starts with dialogue open)
  assert.strictEqual(app.el.dayDialogue.classList.contains('hidden'), false, 'Daytime starts with intro dialogue open');
  app.dismissDayDialogue();
  assert.strictEqual(app.el.dayDialogue.classList.contains('hidden'), true, 'Daytime dialogue must auto-hide after dismissal');
  assert.strictEqual(app.el.btnDayNight.classList.contains('hidden'), false, 'Floating night button must appear once dialogue hides');

  // 3) Night 6 Escape -> Darkness End -> Fake Credits Shatter -> Meta Locked Title + Invitation Modal
  app.engine.startNight(5, { skipIntro: true });
  app.engine.scorePile = [];
  app.engine.endNight();
  app.renderCurrentPhase(); // escape_intro
  while (app.engine.phase === 'escape_intro') app.engine.advanceEscapeIntro();
  app.renderCurrentPhase(); // escape_run
  app.engine.turnBackEscape();
  app.renderCurrentPhase(); // end_darkness
  app.engine.enterFakeCredits();
  app.renderFakeCredits(app.engine.getSnapshot(), { startRoll: false });
  while (!app.engine.getSnapshot().fakeCreditsReadyToCrack) app.engine.advanceFakeCreditsDialogue();
  app.engine.clickCrackFakeCredits();
  app.renderFakeCredits(app.engine.getSnapshot());
  for (let k = 0; k < 4; k++) app.engine.clickCrackFakeCredits();
  app.showTitle({ metaLocked: true, showRewardPopup: true });
  assert.strictEqual(app.el.btnMetaNight6.classList.contains('hidden'), false, 'Locked title must show 從第六晚繼續遊玩');
  assert.strictEqual(app.el.btnStart.disabled, true, 'Locked title must disable START');
  app.engine.continueFromNight6Meta();

  // 4) BOSS Dracula battle (5-segment HP bar + 4 Dracula-on-throne differential sprites + Wings defeat)
  app.engine.startBossBattle({ skipIntro: true });
  app.renderCurrentPhase(); // boss_pre -> HP 5/5 + boss-dracula-tense.webp
  assert.strictEqual(app.el.hudSatLabel.textContent, '心魔血量', 'Boss HUD label must switch to 心魔血量');
  assert.strictEqual(app.el.hudProgress.classList.contains('is-boss-hp'), true, 'Boss progress bar must use HP bar mode');
  assert.ok(app.el.hudProgress.innerHTML.includes('aria-valuenow="5"') && app.el.hudProgress.innerHTML.includes('5 / 5'), 'Boss starts at full 5/5 HP');
  assert.strictEqual(app.lastBossCg, 'boss-dracula-tense.webp', 'Boss pre-turn must show boss-dracula-tense.webp');
  app.engine.scorePile = [{ suit: '溫暖', v: 8 }, { suit: '浪漫', v: 7 }]; // 2 winning stories -> 3/5 HP remaining!
  app.engine.expr = 'moved';
  app.renderCurrentPhase();
  assert.ok(app.el.hudProgress.innerHTML.includes('aria-valuenow="3"') && app.el.hudProgress.innerHTML.includes('3 / 5'), '2 winning stories must deduct 2 Boss HP segments (3 / 5 remaining)');
  assert.strictEqual(app.lastBossCg, 'boss-dracula-hit.webp', 'Boss winning hit must switch to boss-dracula-hit.webp');
  app.engine.revealMood();
  app.engine.expr = 'bored';
  app.renderCurrentPhase(); // boss_respond / pressure
  assert.strictEqual(app.lastBossCg, 'boss-dracula-pressure.webp', 'Boss defeat/high threat must switch to boss-dracula-pressure.webp');
  app.engine.phase = 'boss_clear';
  app.renderCurrentPhase();
  assert.strictEqual(app.lastBossCg, 'boss-dracula-break.webp', 'Boss clear must switch to boss-dracula-break.webp');
  app.engine.scorePile = [];
  app.engine.endBossBattle();
  app.renderBadEnd(app.engine.getSnapshot()); // end_wings

  // 5) Trailer overlay + Truth Dossier (5 files) -> Daylight Credits -> True Wake + Stay POV Video -> Moonlit Credits -> True Stay + Modals
  app.openTrailerOverlay();
  assert.strictEqual(app.el.overlayTrailer.classList.contains('hidden'), false, 'Trailer overlay must open');
  app.closeTrailerOverlay();

  app.engine.nightIndex = 7;
  app.engine.heart = 50;
  app.engine.phase = 'true_choice';
  app.renderCurrentPhase(); // true_choice overlay
  app.engine.chooseTrueEnding('true_wake');
  app.renderCurrentPhase(); // wake_epilogue (bedside cam -> full cam)
  assert.strictEqual(app.el.screenWakeEpilogue.classList.contains('hidden'), false, 'Hospital waking epilogue screen must show immediately after putting on ring');
  assert.strictEqual(app.el.wakeEpilogueBackdrop.classList.contains('cam-bedside'), true, 'Wake epilogue must open on bedside camera view');
  while (app.engine.phase === 'wake_epilogue') {
    app.engine.advanceWakeEpilogue();
    if (app.engine.phase === 'wake_epilogue') app.renderCurrentPhase();
  }
  assert.strictEqual(app.el.wakeEpilogueBackdrop.classList.contains('cam-full'), true, 'Wake epilogue must expand to full screen after noticing Lilith');
  app.renderCurrentPhase(); // truth_dossier
  app.engine.setDossierPage(4);
  app.renderCurrentPhase(); // page 5
  app.engine.finishDossier();
  app.renderCurrentPhase(); // true_credits (wake)
  app.showTrueCreditsClosing();
  app.engine.finishTrueCredits();
  app.renderCurrentPhase(); // true_wake ending

  // Also render True End 2 POV video & Moonlit Credits (requires heart >= 54!)
  app.engine.heart = 58;
  app.engine.phase = 'true_choice';
  app.engine.chooseTrueEnding('true_stay');
  app.renderCurrentPhase(); // stay_pre
  while (app.engine.phase === 'stay_pre') app.engine.advanceStayPre();
  app.renderCurrentPhase(); // stay_video (true-end2-pov.mp4)
  app.completeStayVideo(); // -> true_credits (stay)
  app.showTrueCreditsClosing();
  app.engine.finishTrueCredits();
  app.renderCurrentPhase(); // true_stay ending

  app.openModal('save');
  app.openModal('load');
  app.galleryTab = 'endings';
  app.openModal('gallery');
  app.galleryTab = 'memories';
  app.renderGalleryModalBody();
  app.galleryTab = 'stories';
  app.renderGalleryModalBody();
  app.openModal('config');
  // 6) Exercise Developer Mode (full gallery unlock + all 4 dev tabs + scene/ending direct jumps!)
  app.toggleDevMode(true);
  assert.strictEqual(app.config.devMode, true);
  assert.strictEqual(app.el.btnDevNight.classList.contains('hidden'), false, 'HUD DEV button must show when devMode is ON');
  const devMeta = app.getEffectiveMeta();
  assert.strictEqual(devMeta.unlockedEndings.length, 12, 'Dev mode must unlock all 12 endings in Gallery');
  assert.strictEqual(devMeta.discoveredMemories.length, 16, 'Dev mode must unlock all 16 memories in Gallery');
  assert.strictEqual(devMeta.playedStoryIds.length, 32, 'Dev mode must unlock all 32 stories in Gallery');
  app.openModal('gallery');
  app.openModal('dev');
  for (const t of ['endings', 'nights', 'scenes', 'tools']) {
    app.devTab = t;
    app.renderDevModalBody();
  }
  app.devJumpToClue(4);
  assert.strictEqual(app.engine.phase, 'clue');
  assert.strictEqual(app.engine.clueNum, 4);
  assert.strictEqual(app.el.devSceneBar.classList.contains('hidden'), false, 'DEV director scrubber bar must show during Clue inspection');
  app.engine.devStepBeat(1);
  assert.strictEqual(app.engine.clueBeatIndex, 1, 'devStepBeat(+1) must advance beat');
  app.engine.devStepBeat(-1);
  assert.strictEqual(app.engine.clueBeatIndex, 0, 'devStepBeat(-1) must rewind beat');
  app.devJumpToPrologueUnmask(4);
  assert.strictEqual(app.engine.phase, 'prologue_unmask');
  assert.strictEqual(app.engine.activeCgFile, 'cg-prologue-shy.webp');
  app.devJumpToDream(4);
  assert.strictEqual(app.engine.phase, 'dream');
  app.openNotebook({ mode: 'pre_dream', upcomingNightNum: 4 });
  assert.strictEqual(app.el.overlayNotebook.classList.contains('hidden'), false, 'Pre-dream 2-page notebook modal must open cleanly');
  assert.ok(app.el.notebookFooter.children.some(c => c.textContent.includes('沉入夢境')), 'Pre-dream notebook CTA must lead into dream');
  app.flipNotebookPage(0);
  assert.strictEqual(app.notebookPageIndex, 0, 'flipNotebookPage(0) must flip to Night 1 journal entry');
  app.flipNotebookPage(3);
  assert.strictEqual(app.notebookPageIndex, 3, 'flipNotebookPage(3) must flip back to Night 4 journal entry');
  app.notebookTab = 'items';
  app.renderNotebookBody();
  app.closeNotebook();
  assert.strictEqual(app.el.overlayNotebook.classList.contains('hidden'), true, 'Notebook modal must close cleanly');
  // Verify 4-stage BGM switcher runs safely WITH real HTMLAudioElement semantics (read-only dataset getter + unlocked audio!)
  sandbox.Audio = function MockHTMLAudioElement(src) {
    this.src = src;
    this.loop = false;
    this.preload = '';
    this.paused = true;
    this.volume = 1;
    Object.defineProperty(this, 'dataset', { get: () => ({}), configurable: true });
    this.addEventListener = () => {};
    this.play = () => { this.paused = false; return Promise.resolve(); };
    this.pause = () => { this.paused = true; };
  };
  app.audio.unlocked = true;
  ['title', 'stage1', 'stage2', 'stage3', 'stage4', 'silent'].forEach(st => app.audio.setBgmStage(st));
  app.audio.setBgmDuck(0.45);
  app.audio.setBgmDuck(1.0);
  app.audio.unlocked = false;
  // Verify clicking a usable relic on left #skill-rail opens confirmation modal with ability + flavor instead of firing immediately!
  app.engine.startNewGame({ skipPrologue: true, allSkillsMode: true });
  app.engine.startNight(3, { skipIntro: true });
  app.renderCurrentPhase({ immediateExpr: true });
  const relicBtn = app.el.skillRail.children.find(b => b.tagName === 'BUTTON' && !b.disabled);
  assert.ok(relicBtn, 'Usable relic button must exist in #skill-rail');
  const beforeSkillUsed = app.engine.skills.filter(s => s.used).length;
  relicBtn.click();
  assert.strictEqual(app.el.overlayConfirm.classList.contains('hidden'), false, 'Clicking relic must open confirmation dialog with ability description');
  assert.strictEqual(app.engine.skills.filter(s => s.used).length, beforeSkillUsed, 'Relic must NOT execute before player clicks confirm');
  assert.ok(app.el.confirmDesc.textContent.includes('每晚限用一次'), 'Relic confirm dialog must explain its ability');
  assert.strictEqual(app.el.confirmFlavor.classList.contains('hidden'), false, 'Relic confirm dialog must show flavor lore');
  app.el.btnConfirmCancel.click();
  assert.strictEqual(app.engine.skills.filter(s => s.used).length, beforeSkillUsed, 'Cancelling relic confirmation must leave relic unused');
  relicBtn.click();
  app.el.btnConfirmOk.click();
  assert.strictEqual(app.engine.skills.filter(s => s.used).length, beforeSkillUsed + 1, 'Confirming relic dialog must execute relic skill');
  // Verify narrator nameplate hides completely (NEVER displays '旁白'!)
  app.applySpeakerStyle(app.el.dialogueSpeaker, app.el.dialogueText, '旁白');
  assert.strictEqual(app.el.dialogueSpeaker.textContent, '', 'Narrator speaker text must be empty (never show 旁白)');
  assert.strictEqual(app.el.dialogueSpeaker.classList.contains('is-narrator-hidden'), true, 'Narrator nameplate must be hidden');
  app.applySpeakerStyle(app.el.dialogueSpeaker, app.el.dialogueText, '莉莉絲');
  assert.strictEqual(app.el.dialogueSpeaker.textContent, '莉莉絲');
  assert.strictEqual(app.el.dialogueSpeaker.classList.contains('is-narrator-hidden'), false);
  app.devJumpToDay(0);
  assert.strictEqual(app.engine.phase, 'daytime');
  app.devJumpToWakeEpilogue();
  assert.strictEqual(app.engine.phase, 'wake_epilogue');
  assert.strictEqual(app.el.devSceneBar.classList.contains('hidden'), false, 'DEV scrubber bar must show in hospital wake epilogue');
  app.devJumpToEnding('true_stay', { fullSequence: true });
  assert.strictEqual(app.engine.phase, 'stay_pre');
  app.devJumpToEnding('bad_3', { fullSequence: false });
  // Exercise interactive 7-step bite-sized Prologue tutorial + early-settle confirmation guard + speaker colors + double-buffer CG
  app.tutorialDismissed = false;
  app.engine.startNewGame({ skipPrologue: false });
  while (app.engine.phase === 'prologue_intro') app.engine.advancePrologueIntro();
  app.renderCurrentPhase({ immediateExpr: true });
  assert.strictEqual(app.el.tutorialCoach.classList.contains('hidden'), false, 'Step 1/7 prologue tutorial coach must show on prologue_pre');
  assert.strictEqual(app.el.tutStepBadge.textContent, '新手教學 1 / 7', 'First micro-step must be 1 / 7');
  assert.strictEqual(app.el.tutorialDimmer.classList.contains('hidden'), false, 'Dimmed backdrop must show during prologue tutorial');
  // Advance sub-step 1 -> 2
  const tutNext1 = app.el.tutActions.children[0];
  assert.ok(tutNext1, 'Step 1/7 must show Next button');
  tutNext1.click();
  assert.strictEqual(app.el.tutStepBadge.textContent, '新手教學 2 / 7', 'Clicking Next must advance to Step 2 / 7');
  app.engine.revealMood();
  app.renderCurrentPhase();
  assert.strictEqual(app.el.tutStepBadge.textContent, '新手教學 3 / 7', 'prologue_respond must open at Step 3 / 7');
  const tutNext3 = app.el.tutActions.children[0];
  assert.ok(tutNext3, 'Step 3/7 must show Next button');
  tutNext3.click();
  assert.strictEqual(app.el.tutStepBadge.textContent, '新手教學 4 / 7', 'Clicking Next must advance to Step 4 / 7');

  // Verify early-settle confirmation guard prevents accidental one-click forfeit
  app.tutorialDismissed = true;
  app.engine.startNight(0, { skipIntro: true });
  app.engine.scorePile = [];
  app.renderCurrentPhase({ immediateExpr: true });
  const settleBtn = app.makeEarlySettleBtn(app.engine.getSnapshot());
  settleBtn.click();
  assert.strictEqual(app.el.overlayConfirm.classList.contains('hidden'), false, 'Clicking early settle must open confirmation guard dialog');
  assert.strictEqual(app.engine.phase, 'pre', 'Early settle must NOT immediately end night before user confirms');
  assert.strictEqual(app.el.confirmCard.classList.contains('is-danger'), true, 'Unmet satisfaction warning must show danger style');
  app.el.btnConfirmCancel.click();
  assert.strictEqual(app.el.overlayConfirm.classList.contains('hidden'), true, 'Cancelling confirmation must close dialog');
  assert.strictEqual(app.engine.phase, 'pre', 'Cancelling confirmation must keep night active');
  settleBtn.click();
  app.el.btnConfirmOk.click();
  assert.strictEqual(app.el.overlayConfirm.classList.contains('hidden'), true, 'Confirming must close dialog');
  assert.strictEqual(app.engine.phase, 'failed', 'Confirming early settle with unmet satisfaction must settle night');

  // Verify traditional galgame centered protagonist response overlay appears when next beat is protagonist ('你')
  app.engine.startNight(0, { skipIntro: false }); // Night 1 intro beat 1 -> next beat 2 is '你：我明白了...'
  app.engine.advanceIntro();
  app.renderCurrentPhase({ immediateExpr: true });
  assert.strictEqual(app.el.overlayVnChoice.classList.contains('hidden'), false, 'Centered galgame choice overlay must appear when next line is protagonist');
  assert.strictEqual(app.el.vnChoiceStack.children.length, 1, 'Centered choice stack must render protagonist option button');
  app.el.vnChoiceStack.children[0].click();
  assert.strictEqual(app.el.overlayVnChoice.classList.contains('hidden'), true, 'Clicking centered protagonist choice must dismiss overlay cleanly');
  // Verify double-buffer CG survives double load event without black screen
  app.renderOptionalStoryCg(app.el.nightStoryCg, 'cg-prologue-maskoff.webp');
  const cgSlots = app.el.nightStoryCg._cgSlots;
  assert.strictEqual(cgSlots.length, 2, 'Double-buffer CG container must maintain 2 permanent img slots');
  if (typeof cgSlots[1].onload === 'function') {
    cgSlots[1].onload();
    cgSlots[1].onload(); // simulate cached + queued load double fire
  }
  assert.strictEqual(cgSlots[1].style.opacity, '1', 'Double-fired onload must NOT erase the active CG image');
  // Verify speaker role color differentiation
  assert.strictEqual(app.getSpeakerRole('莉莉絲'), 'lilith');
  assert.strictEqual(app.getSpeakerRole('你'), 'protagonist');
  assert.strictEqual(app.getSpeakerRole('少女（內心）'), 'girl_inner');
  assert.strictEqual(app.getSpeakerRole('醫生'), 'other');
  app.toggleDevMode(false);
  app.closeModal();

  // Clean up any timers created during rendering
  if (app.typingTimer) clearInterval(app.typingTimer);
  if (app.autoTimer) clearTimeout(app.autoTimer);
  if (app.pendingTransitionTimer) clearTimeout(app.pendingTransitionTimer);
  if (app.trueCreditsTimer) clearTimeout(app.trueCreditsTimer);
  app.clearDreamFadeTimers();
  app.clearWhiteFadeTimers();
  vmgr.stopBlinkLoop();
  vmgr.cancelActiveTransition();

  console.log(`[PASS] All ${scripts.length} browser scripts parsed, ${referencedIds.length} DOM IDs matched, and all 12 screens/modals rendered cleanly!`);
}

function runServerProbe() {
  return new Promise((resolve, reject) => {
    const { spawn } = require('child_process');
    const srv = spawn(process.execPath, [path.join(ROOT, 'start-server.js')], {
      env: { ...process.env, PORT: '4179' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    const probeUrl = (urlPath, headers = {}) =>
      new Promise((res, rej) => {
        const req = http.get({ host: '127.0.0.1', port: 4179, path: urlPath, headers }, r => {
          r.resume();
          r.on('end', () => res({ status: r.statusCode, type: r.headers['content-type'], len: r.headers['content-length'] }));
        });
        req.on('error', rej);
      });

    srv.stdout.once('data', async () => {
      try {
        const checks = [
          ['/', 200],
          ['/styles/main.css', 200],
          ['/src/data/story_events.js', 200],
          ['/src/data/nights_and_days.js', 200],
          ['/src/engine.js', 200],
          ['/src/ui.js', 200],
          ['/assets/lilith-master-neutral-nofang.webp', 200],
          ['/assets/lilith-master-blink-nofang.webp', 200],
          ['/assets/lilith-master-moved-nofang.webp', 200],
          ['/assets/lilith-master-happy-nofang.webp', 200],
          ['/assets/lilith-master-bored-nofang.webp', 200],
          ['/assets/lilith-cloak-stage-neutral.webp', 200],
          ['/assets/lilith-cloak-stage-blink.webp', 200],
          ['/assets/lilith-cloak-stage-moved.webp', 200],
          ['/assets/lilith-cloak-stage-happy.webp', 200],
          ['/assets/lilith-cloak-stage-bored.webp', 200],
          ['/assets/lilith-wedding-stage-neutral.webp', 200],
          ['/assets/lilith-wedding-stage-blink.webp', 200],
          ['/assets/lilith-wedding-stage-moved.webp', 200],
          ['/assets/lilith-wedding-stage-happy.webp', 200],
          ['/assets/lilith-wedding-stage-bored.webp', 200],
          ['/assets/lilith-bg-trans-base-2k.webp', 200],
          ['/assets/lilith-bg-nochair-v33.webp', 200],
          ['/assets/cg-homepage-empty.webp', 200],
          ['/assets/cg-homepage-cloak.webp', 200],
          ['/assets/cg-homepage-keyvisual.webp', 200],
          ['/assets/cg-homepage-gown.webp', 200],
          ['/assets/cg-prologue-beakmask.webp', 200],
          ['/assets/cg-prologue-maskoff.webp', 200],
          ['/assets/cg-prologue-shy.webp', 200],
          ['/assets/clue-01-window.webp', 200],
          ['/assets/clue-04-doctor.webp', 200],
          ['/assets/clue-05-doctor-end.webp', 200],
          ['/assets/clue-07-dracula-past.webp', 200],
          ['/assets/clue-08-waltz.webp', 200],
          ['/assets/dream-04-doctor-note.webp', 200],
          ['/assets/prop-torn-invitation-letter.png', 200],
          ['/assets/bg-escape-castle.webp', 200],
          ['/assets/overlay-boss-dracula.png', 200],
          ['/assets/boss-dracula-tense.webp', 200],
          ['/assets/boss-dracula-hit.webp', 200],
          ['/assets/boss-dracula-pressure.webp', 200],
          ['/assets/boss-dracula-break.webp', 200],
          ['/assets/dream-01.webp', 200],
          ['/assets/dream-02.webp', 200],
          ['/assets/dream-03.webp', 200],
          ['/assets/dream-04.webp', 200],
          ['/assets/dream-05.webp', 200],
          ['/assets/dream-06.webp', 200],
          ['/assets/end-bad_1.webp', 200],
          ['/assets/end-bad_2.webp', 200],
          ['/assets/end-bad_3.webp', 200],
          ['/assets/end-bad_4.webp', 200],
          ['/assets/end-bad_5.webp', 200],
          ['/assets/end-bad_6.webp', 200],
          ['/assets/end-bad_8.webp', 200],
          ['/assets/end-normal.webp', 200],
          ['/assets/end-end_darkness.webp', 200],
          ['/assets/end-end_consort.webp', 200],
          ['/assets/end-end_wings.webp', 200],
          ['/assets/end-true_wake.webp', 200],
          ['/assets/end-true_stay.webp', 200],
          ['/assets/true-end2-pov.mp4', 206, { Range: 'bytes=0-1023' }],
          ['/assets/lilith-trailer.mp4', 206, { Range: 'bytes=0-1023' }],
          ['/assets/bgm/bgm-title.mp3', 206, { Range: 'bytes=0-1023' }],
          ['/assets/bgm/bgm-stage1-danger.mp3', 206, { Range: 'bytes=0-1023' }],
          ['/assets/bgm/bgm-stage2-bond.mp3', 206, { Range: 'bytes=0-1023' }],
          ['/assets/bgm/bgm-stage3-boss.mp3', 206, { Range: 'bytes=0-1023' }],
          ['/assets/bgm/bgm-stage4-farewell.mp3', 206, { Range: 'bytes=0-1023' }],
          ['/sprites/flame/f_00.webp', 200],
          ['/sprites/flame/f_23.webp', 200],
          ['/sprites/moved/f_00.webp', 200],
          ['/sprites/moved/f_29.webp', 200],
          ['/sprites/happy/f_00.webp', 200],
          ['/sprites/happy/f_29.webp', 200],
          ['/sprites/bored/f_00.webp', 200],
          ['/sprites/bored/f_29.webp', 200],
          ['/assets/ui/ui-dialogue-night.webp', 200],
          ['/assets/ui/ui-dialogue-day.webp', 200],
          ['/assets/ui/ui-dialogue-dream.webp', 200],
          ['/assets/ui/ui-nameplate-frame.webp', 200],
          ['/assets/ui/ui-heart-empty.webp', 200],
          ['/assets/ui/ui-heart-filled.webp', 200],
          ['/assets/ui/ui-heart-total-pendant.webp', 200],
          ['/assets/ui/ui-menu-ribbon-idle.webp', 200],
          ['/assets/ui/ui-menu-ribbon-hover.webp', 200],
          ['/assets/ui/ui-card-dark.webp', 200],
          ['/assets/ui/ui-card-romance.webp', 200],
          ['/assets/ui/ui-card-warm.webp', 200],
          ['/assets/ui/ui-card-absurd.webp', 200],
          ['/assets/ui/ui-card-trump-overlay.webp', 200],
          ['/assets/ui/ui-cue-bookmark.webp', 200],
          ['/assets/ui/ui-theme-seal-frame.webp', 200],
          ['/assets/ui/ui-skillcheck-dial.webp', 200],
          ['/assets/ui/ui-skillcheck-needle.webp', 200],
          ['/assets/ui/ui-moon-frame.webp', 200],
          ['/assets/ui/ui-sun-emblem.webp', 200],
          ['/assets/ui/ui-hotspot-beacon.webp', 200],
          ['/assets/ui/ui-modal-grimoire-frame.webp', 200],
          ['/assets/ui/ui-stage-book-ornament.webp', 200],
          ['/assets/ui/ui-relic-bloodbag.webp', 200],
          ['/assets/ui/ui-relic-bookmark.webp', 200],
          ['/assets/ui/ui-relic-beakmask.webp', 200],
          ['/assets/ui/ui-relic-invitation.webp', 200]
        ];
        for (const [p, expectedStatus, hdrs] of checks) {
          const out = await probeUrl(p, hdrs || {});
          assert.strictEqual(out.status, expectedStatus, `GET ${p} expected ${expectedStatus}, got ${out.status}`);
        }
        console.log('[PASS] Local server HTTP 200 probes succeeded for HTML, CSS, JS (incl. story_events.js), 2K WebP assets, and lossless sprites!');
        srv.kill();
        resolve();
      } catch (err) {
        srv.kill();
        reject(err);
      }
    });

    srv.stderr.on('data', d => console.error('server stderr:', d.toString()));
    setTimeout(() => {
      srv.kill();
      reject(new Error('Server probe timed out'));
    }, 8000);
  });
}

(async () => {
  runLogicTests();
  runBrowserScriptParseAndDomCheck();
  await runServerProbe();
  console.log('=== ALL VERIFICATION CHECKS PASSED ===');
})().catch(err => {
  console.error('[FAIL]', err);
  process.exit(1);
});
