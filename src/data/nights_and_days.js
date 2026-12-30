(function (global) {
  'use strict';

  // 八夜定案（完全承襲 v10 順序、最想聽調性、要求次數、手牌張數，並融入 lilith.html 遞進死法與結局分支）
  const NIGHTS = [
    {
      index: 0,
      num: 1,
      name: '第一夜・試探',
      shortTitle: '試探',
      mood: '荒謬',
      req: 2,
      hand: 8,
      sceneKey: 'hall',
      sceneName: '古堡大廳',
      outfit: 'cloak',
      stage: 'calm',
      moonPhase: 1,
      clueNum: 1,
      dreamNum: 1,
      atmosphere: '爐火剛點起，四根蠟燭靜靜燃燒。她披著寬大的黑斗篷坐在對面，兜帽陰影下神色淡定冷靜。',
      intro: [
        '……坐吧。壁爐前面那張椅子，以後就是你的位置。',
        '別以為過了地牢那一關就沒事了。今晚我想聽點荒謬、出人意料的怪事。',
        '你：我明白了。讓我翻開書，說幾個荒唐的故事給妳聽吧。',
        '莉莉絲：嗯。那就開始吧，我聽著。'
      ],
      clearLine: '……還算有點意思。今晚就到這裡，回房休息吧。',
      badEnd: {
        id: 'bad_2',
        title: '飛刀奪命',
        subtitle: '死法二 · 第一夜試探失敗',
        petals: 10,
        lines: [
          '壁爐的火矮了下去。她連起身都懶得做，只冷冷垂下眼睫。',
          '才第一晚就講不下去？無聊透頂。',
          '銀光一閃，飛刀精準貫穿喉間——她甚至連碰都不想碰你。'
        ]
      }
    },
    {
      index: 1,
      num: 2,
      name: '第二夜・飢餓',
      shortTitle: '飢餓',
      mood: '黑暗',
      req: 3,
      hand: 8,
      sceneKey: 'dining',
      sceneName: '古堡大廳',
      outfit: 'cloak',
      stage: 'calm',
      moonPhase: 2,
      clueNum: 2,
      dreamNum: 2,
      atmosphere: '大廳一側的銀器映著暗紅火光。她依舊裹著黑斗篷坐在壁爐前，語氣平靜淡漠，眼底壓著空洞的倦意。',
      intro: [
        '你倒是準時坐回來了。……白天在城堡裡四處看過了嗎？',
        '別講那些粉飾太平的童話。今晚沒什麼耐心，講些直視傷口的黑暗故事吧。'
      ],
      clearLine: '……嗯，這幾段聽完，胸口倒沒那麼空了。明晚一樣準時過來。',
      badEnd: {
        id: 'bad_3',
        title: '刺進胸膛',
        subtitle: '死法三 · 第二夜飢餓失控',
        petals: 16,
        lines: [
          '她盯著你看了很久，最後輕嘆一聲，緩步走到你的椅前。',
          '冰冷的刀刃筆直刺進胸膛，沒有多餘折磨。',
          '永別了，糟糕的說書人。'
        ]
      }
    },
    {
      index: 2,
      num: 3,
      name: '第三夜・寂寞',
      shortTitle: '寂寞',
      mood: '溫暖',
      req: 3,
      hand: 8,
      sceneKey: 'tower',
      sceneName: '古堡大廳',
      outfit: 'classic',
      stage: 'guarded',
      moonPhase: 3,
      clueNum: 3,
      dreamNum: 3,
      atmosphere: '未關緊的高窗透進微冷夜風，吹晃壁爐火光。她已卸下前兩晚的黑斗篷，換上深紫鑲紅的哥德洋裝。',
      intro: [
        '旁白：來到壁爐前時，你微微一怔——前兩晚始終裹著厚重黑斗篷的莉莉絲，今晚已經把斗篷收了起來，換上一襲深紫鑲紅的哥德洋裝，領口繫著醒目的紫色大蝴蝶結。',
        '你：妳換了一身衣服呢。……這件洋裝很適合妳。',
        '莉莉絲：……少多管閒事。只是整晚在壁爐前坐著，披著那件厚斗篷太悶了而已。',
        '莉莉絲：聽見外頭的風聲了嗎？整座城堡靜得像沒人記得的空殼。今晚我想聽溫暖一點的故事，小聲講就好。'
      ],
      clearLine: '你的聲音比壁爐還安穩……唔，我什麼都沒說。陪我在窗邊坐一下吧。',
      badEnd: {
        id: 'bad_4',
        title: '利爪奪命',
        subtitle: '死法四 · 第三夜寂寞失溫',
        petals: 22,
        lines: [
          '高窗灌進大廳的夜風冷得像刀。她第一次在你面前亮出真正屬於怪物的利爪。',
          '不過一刻鐘，夜風裡便只剩下逐漸冰冷的軀殼。',
          '她是真的動了怒——你成了兩百年來唯一被她親手撕裂的人類。'
        ]
      }
    },
    {
      index: 3,
      num: 4,
      name: '第四夜・懷念',
      shortTitle: '懷念',
      mood: '浪漫',
      req: 4,
      hand: 9,
      sceneKey: 'library',
      sceneName: '古堡大廳',
      outfit: 'classic',
      stage: 'guarded',
      moonPhase: 4,
      clueNum: 4,
      dreamNum: 4,
      atmosphere: '大廳書架與高桌上堆著發黃舊書，散發淡淡的舊紙與灰塵氣息。',
      intro: [
        '旁邊那張桌上收著以前那個人留下的舊書。……原來這世上，有些溫柔從一開始就是算計好的。',
        '……就算明知會被騙，偶爾還是會想起那些承諾。今晚講點浪漫的吧。'
      ],
      clearLine: '……你跟那個人不一樣，沒急著翻我的頁數。坐一下，我說說那張面具的事。',
      badEnd: {
        id: 'bad_5',
        title: '行屍走肉',
        subtitle: '死法五 · 第四夜失去思考',
        petals: 28,
        lines: [
          '她靠向你的肩側，只在脖頸輕輕咬了一口。',
          '沒有劇痛，記憶與思考卻像退潮般抽離，留下一具空洞的軀殼。',
          '把你的腦袋廢掉也好——反正你也講不出什麼好故事。'
        ]
      }
    },
    {
      index: 4,
      num: 5,
      name: '第五夜・憤怒',
      shortTitle: '憤怒',
      mood: '黑暗',
      req: 4,
      hand: 9,
      sceneKey: 'corridor',
      sceneName: '古堡大廳',
      outfit: 'classic',
      stage: 'warming',
      moonPhase: 5,
      clueNum: 5,
      dreamNum: 5,
      atmosphere: '大廳壁爐與兩側燭火全數泛起焦躁的暗紅。她指節發白，呼吸比前幾夜急促。',
      intro: [
        '別露出那種同情的表情！那些嘴上說要理解我的人，最後只留下冰冷的算計跟背叛。',
        '今晚不准講漂亮話。把最黑暗、最不掩飾的故事拿出來！'
      ],
      clearLine: '……哈，你居然沒被我嚇跑。坐下來吧，我把醫生的結局告訴你。',
      badEnd: {
        id: 'bad_6',
        title: '最後的血包',
        subtitle: '死法六 · 第五夜哽咽終局',
        petals: 36,
        lines: [
          '脖頸被她緊緊咬住，暈眩迅速蔓延全身。她沒有鬆口，只緩慢吸食殆盡。',
          '意識散去前的最後幾秒，耳畔傳來她壓抑不住的哽咽——',
          '為什麼……我又要孤身一人了……'
        ]
      }
    },
    {
      index: 5,
      num: 6,
      name: '第六夜・封閉',
      shortTitle: '封閉',
      mood: '溫暖',
      req: 6,
      hand: 7,
      firstAttemptHand: 5, // 尚未獲得《被撕碎的舞會邀請函》前僅發 5 張牌，必觸發「離開古堡 → 結局一：淵面黑暗 → 碎屏元敘事」
      sceneKey: 'cell',
      sceneName: '古堡大廳',
      outfit: 'classic',
      stage: 'warming',
      moonPhase: 6,
      clueNum: 6,
      dreamNum: 6,
      specialFail: 'escape', // 觸發「死法七：劈門放你走 → 離開古堡互動迴圈 → 結局一：淵面黑暗」
      atmosphere: '同樣的大廳壁爐前，冰冷的暗影鐵欄卻憑空橫亙在兩人之間。不是誰把她關起來——是她親手豎起這道防線。',
      intro: [
        '別再把椅子往前挪了。隔著這道界線剛剛好——沒人進得來，也不會有人再受傷。',
        '……如果還想隔著這些影子說話，就講點溫暖的，讓我確認你還在壁爐對面。'
      ],
      clearLine: '……喀噠。大廳裡的陰影散開了。坐近一點吧，我把鳥嘴怪客的事告訴你。',
      badEnd: {
        id: 'end_darkness',
        title: '淵面黑暗',
        subtitle: '結局一 · 第六夜放逐與迷失',
        petals: 44,
        lines: [
          '她揮刀劈開了城堡大門，卻始終下不了手殺你。',
          '你在沒有盡頭的漆黑裡拼命奔跑，最終仍被身後的陰影拖入永恆的深淵。'
        ]
      }
    },
    {
      index: 6,
      num: 7,
      name: '第七夜・恐懼',
      shortTitle: '恐懼',
      mood: '浪漫',
      req: 6,
      hand: 10,
      sceneKey: 'chamber',
      sceneName: '古堡大廳',
      outfit: 'wedding',
      stage: 'devoted',
      moonPhase: 7,
      clueNum: 7,
      dreamNum: null, // 第 7 夜後接線索七（德古拉長鋪陳） → BOSS 戰心魔德古拉 → 線索八 → Day 7
      triggersBossAfterClue: true,
      specialFail: 'consort', // 觸發「結局二：血眷」
      atmosphere: '她換上一襲潔白純淨的白色晚禮服坐在扶手椅上，大廳石牆背後卻隱隱震動、細縫深處閃過微弱冷光。',
      intro: [
        '旁白：回到熟悉的大廳壁爐前，你的腳步卻猛然頓住——莉莉絲換下了前幾夜的深紫洋裝，穿上一襲純白無瑕的白色晚禮服，在微微震顫的燭光下顯得格外耀眼，卻又像一碰就會碎。',
        '旁白：更令人在意的是，她身後的石壁竟龜裂出幾道細縫，縫隙深處透出說不出的冰冷微光；高窗外彷彿有某道沉重的黑影正緩緩逼近。',
        '你：妳換上白色禮服了……今晚的妳，很漂亮。不過後頭的牆壁好像有些不對勁？',
        '莉莉絲：……嗯，我換上這身衣服了。可窗外那股熟悉的壓迫感又回來了……城堡好像快撐不住了。要是這場長夜結束了，你也會不見嗎？',
        '莉莉絲：我好怕又變回一個人。拜託你靠近一點……今晚講些浪漫的故事陪我，好不好？'
      ],
      clearLine: '……有你在身邊，我就沒那麼怕了。我想親口把最開始的那一夜全都告訴你。',
      badEnd: {
        id: 'end_consort',
        kind: 'normal',
        badge: 'ENDING 2 — 血眷',
        title: '血眷',
        subtitle: '結局二 · 第七夜未醒之誓',
        theme: 'stay',
        rose: 'red',
        petals: 24,
        lines: [
          '故事沒有走到終點，但壁爐邊的距離已經近得聽得見彼此的心跳。',
          '七個夜晚的陪伴早已越過了說書人與聽眾的界線，一種無可抗拒的牽絆在兩人之間靜靜發酵。',
          '你沒有再試著喚醒她，而是輕輕偏過頭，自願接受了她的輕咬——轉化為吸血鬼一族，自此一同住在這座永恆不醒的古堡當中。'
        ]
      }
    },
    {
      index: 7,
      num: 8,
      name: '第八夜・期待',
      shortTitle: '期待',
      mood: '溫暖',
      req: 7,
      hand: 10,
      sceneKey: 'ballroom',
      sceneName: '古堡大廳',
      outfit: 'wedding',
      stage: 'devoted',
      moonPhase: 8,
      clueNum: null,
      dreamNum: null,
      atmosphere: '滿月高懸，銀白月光鋪滿空曠而明亮的大廳紅毯。穿著白色晚禮服的她眼神柔軟依戀，靜靜等你翻開最後一頁。',
      intro: [
        '滿月了。那道陰影退去之後，只要看見你坐在壁爐對面，這座大廳就一點都不冷了。',
        '最後一夜了，我最喜歡的說書人。用最溫暖的故事陪我把這本書講完吧——今晚我會一直好好看著你。'
      ],
      clearLine: '……謝謝你，一直沒有放開我的手，把每一夜都聽完了。',
      badEnd: {
        id: 'bad_8',
        title: '未響起的圓舞曲',
        subtitle: '第八夜 · 功虧一簣',
        petals: 50,
        lines: [
          '大廳的燭光一盞盞熄去，只剩滿月照著空蕩的紅毯。',
          '差一點點呢……沒關係，再講一次好不好？我還在這裡等你。',
          '她輕輕按住書封，把時間撥回了今夜開場前的那一刻。'
        ]
      }
    }
  ];

  // 七個白天探索（統一於晨光大廳，輕量短句、無引號、無地域元素詞）
  const DAYS = [
    {
      day: 1,
      title: '第一日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '天亮了。昨晚那場陌生的夢還在耳邊留著餘韻。壁爐只剩白灰，晨光斜切進空蕩的大廳。',
      hotspots: [
        {
          id: 'd1_invitation',
          label: '舞會殘紙',
          x: 52,
          y: 62,
          unlockSkill: null,
          memoryId: 'mem_1',
          memoryTitle: '殘缺的邀請函邊角',
          text: '紅毯中央壓著一截被撕去的燙金紙角，只留著半句仲夏舞會。內頁不知去向。'
        },
        {
          id: 'd1_candles',
          label: '壁爐燭台',
          x: 16,
          y: 30,
          memoryId: null,
          text: '三根白蠟燭高低不一，每一根燭芯都在天亮前被仔細剪齊，像某種安靜的習慣。'
        },
        {
          id: 'd1_window',
          label: '哥德高窗',
          x: 38,
          y: 30,
          memoryId: null,
          text: '白天的窗外只有過度平靜的淡灰天空。貼近玻璃時，竟掠過一絲乾淨得有些冰涼的氣味。'
        }
      ]
    },
    {
      day: 2,
      title: '第二日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '同樣的大廳，邊桌與地毯邊緣卻多了幾件昨天沒看見的舊物。',
      hotspots: [
        {
          id: 'd2_bloodbag',
          label: '空血袋',
          x: 78,
          y: 54,
          unlockSkill: 'draw2discard2',
          memoryId: 'mem_2',
          memoryTitle: '草莓標籤下的陌生編號',
          text: '木桌旁壓著折疊整齊的空軟袋，貼著手寫草莓口味。掀開一角，底下印著幾排冰冷工整的刻度與編號，怎麼看都不像古堡裡的物件。'
        },
        {
          id: 'd2_vials',
          label: '三個空瓶',
          x: 20,
          y: 44,
          memoryId: null,
          text: '壁爐台排著三個擦乾的透明玻璃瓶。像有人努力想把混亂的日子整理成能掌控的形狀。'
        },
        {
          id: 'd2_chair',
          label: '地板磨痕',
          x: 54,
          y: 68,
          memoryId: null,
          text: '紅毯旁有一圈反覆拖曳的磨痕。她曾無數次坐下又起身，彷彿還在等不會回來的家人。'
        }
      ]
    },
    {
      day: 3,
      title: '第三日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '晨光比前兩日更涼。空氣裡混著微弱的夜雨與舊紙味。',
      hotspots: [
        {
          id: 'd3_bookmark',
          label: '玫瑰書籤',
          x: 54,
          y: 60,
          unlockSkill: 'discardMood',
          memoryId: 'mem_3',
          memoryTitle: '黑絲帶捆著的乾玫瑰',
          text: '翻開的書頁間夾著一朵黑絲帶捆好的壓平紅玫瑰。空白處寫著：願意聽完，就別急著翻頁。'
        },
        {
          id: 'd3_sky',
          label: '高窗霧景',
          x: 36,
          y: 28,
          memoryId: null,
          text: '霧氣散開一瞬，遠方山巒邊緣似乎閃過幾道不該存在於此的筆直輪廓與冷光，轉眼又重歸深紫濃霧。'
        },
        {
          id: 'd3_glove',
          label: '壁爐灰燼',
          x: 16,
          y: 66,
          memoryId: null,
          text: '熄滅的炭灰邊遺落一隻沾灰的手套。旁側枯萎的玫瑰叢底下，悄悄冒出一截嫩芽。'
        }
      ]
    },
    {
      day: 4,
      title: '第四日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '聽完醫生的故事後，清晨的大廳顯得格外寂靜。',
      hotspots: [
        {
          id: 'd4_mask',
          label: '鳥嘴面具',
          x: 78,
          y: 52,
          unlockSkill: 'swapMood',
          memoryId: 'mem_4',
          memoryTitle: '卸下的鳥嘴面具',
          text: '木桌上安靜擱著那只皮革鳥嘴面具。如今不再被戴在臉上，內側留著一絲乾爽微冷的氣味。'
        },
        {
          id: 'd4_diary',
          label: '散落的舊紙',
          x: 48,
          y: 64,
          memoryId: 'mem_5',
          memoryTitle: '冷靜過頭的舊筆跡',
          text: '地磚上散落幾頁撕下的紙張，字跡工整得沒有半分溫度，只留著零碎日期與冷靜的觀察條目。頁角有深深的指痕。'
        },
        {
          id: 'd4_portrait',
          label: '翻轉的畫框',
          x: 24,
          y: 50,
          memoryId: null,
          text: '壁爐柱旁倒扣著雙人畫框，其中一人的眼睛被人輕輕擦去——比起憤怒，更像不敢再對視。'
        }
      ]
    },
    {
      day: 5,
      title: '第五日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '昨晚焦躁的暗紅火光已經褪去。晨光照出石磚背後幾道細微裂痕。',
      hotspots: [
        {
          id: 'd5_mirror',
          label: '起霧的銀盤',
          x: 76,
          y: 44,
          memoryId: 'mem_6',
          memoryTitle: '霧面指痕裡的名字',
          text: '銀盤霧面上留著指尖反覆描畫的模糊筆畫，像誰忘不掉的舊名字，還沒看清便隨著晨光散開了。'
        },
        {
          id: 'd5_door',
          label: '拱門暗影',
          x: 84,
          y: 58,
          memoryId: null,
          text: '右側拱門旁的石壁被撫摸得發亮。她曾很多次試著拉開門，卻每次都停在最後一公分。'
        },
        {
          id: 'd5_sound',
          label: '地板裂縫',
          x: 56,
          y: 70,
          memoryId: null,
          text: '俯身靠近地磚縫隙，能聽見極輕而規律的微弱滴答聲——不像老舊的擺鐘，倒像某種緊貼著脈搏跳動的節拍。'
        }
      ]
    },
    {
      day: 6,
      title: '第六日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '打破虛假的終幕後，大廳石牆變得有些透明，彷彿隨時會與另一個世界重疊。',
      hotspots: [
        {
          id: 'd6_keychain',
          label: '門鎖刮痕',
          x: 42,
          y: 52,
          memoryId: 'mem_7',
          memoryTitle: '從內側扣上的痕跡',
          text: '欄杆內側佈滿由裡往外反覆摸索的淺淺刮痕，外側卻光滑如新——這道門鎖，似乎從一開始就是從裡面扣上的。'
        },
        {
          id: 'd6_badge',
          label: '焦黑卡片',
          x: 62,
          y: 66,
          memoryId: 'mem_8',
          memoryTitle: '殘缺的白色卡片',
          text: '紅毯陰影裡掉著一張邊角焦黑的白色硬卡，上頭的印字幾乎糊成一團，拿在手裡卻莫名沉重。'
        },
        {
          id: 'd6_window',
          label: '高窗晨光',
          x: 36,
          y: 28,
          memoryId: null,
          text: '穿過高窗的光束不再是深紫，而是清澈近白的朝陽。屋裡的陰影悄悄退開了一步。'
        }
      ]
    },
    {
      day: 7,
      title: '第七日・晨光大廳',
      sceneKey: 'hall',
      sceneName: '晨光大廳',
      intro: '天亮了。大廳比以往都要安靜，心頭卻揮不去一股說不出的預感——也許今晚，就是待在這座古堡裡的最後一夜。',
      hotspots: [
        {
          id: 'd7_console',
          label: '青色微光',
          x: 18,
          y: 48,
          memoryId: 'mem_9',
          memoryTitle: '將歇的微光',
          text: '石壁細縫背後透出微弱而規律的青色光點，像某種即將走到終點的倒數。'
        },
        {
          id: 'd7_dress',
          label: '白色裙擺',
          x: 78,
          y: 52,
          memoryId: 'mem_10',
          memoryTitle: '為自己穿上的白裙',
          text: '右側拱門掛著潔白禮服。風輕輕拂過裙擺，像在靜靜等待最後一場告別。'
        },
        {
          id: 'd7_curtain',
          label: '高窗白簾',
          x: 36,
          y: 28,
          memoryId: null,
          text: '晨風吹起一角半透明白簾，光線清澈得近乎刺眼。大廳裡靜得只剩下風聲。'
        }
      ]
    }
  ];

  // 結局資料（融合 lilith.html 經典橋段＋收斂留白病房重逢＋12 結局圖鑑）
  const ENDINGS = {
    normal: {
      id: 'normal',
      kind: 'normal',
      badge: 'ENDING — 一般結局',
      title: '未完的故事',
      subtitle: '一般結局 · 心動值未達 44',
      theme: 'normal',
      rose: 'white',
      lines: [
        '第八夜的爐火緩緩燃盡，莉莉絲合上懷裡的故事書，露出一抹克制的笑。',
        '今晚的故事我記住了。雖然……好像還差一點點，才夠讓我鼓起勇氣開門。',
        '她指了指對面那張扶手椅，眼裡不再有第一夜的防備。',
        '明天晚上再來講給我聽，好嗎？這次我會坐得離壁爐近一點。'
      ]
    },
    true_wake: {
      id: 'true_wake',
      kind: 'true',
      badge: 'TRUE END — 真結局',
      title: '晨光裡的藍玫瑰',
      subtitle: '夢醒之後',
      theme: 'wake',
      rose: 'blue',
      lines: [
        '病房窗簾被晨風吹開，溫熱的白光鋪滿床沿。玻璃瓶裡，一朵藍玫瑰靜靜舒展。',
        '病床上的黑髮女孩睜開眼的那一瞬間，六個夜晚以來零碎的夢境終於無聲拼合。',
        '她隔著晨光安靜地笑了，輕聲喚出最後一句謝謝你，說書人。',
        '白色隔簾緩緩拉上，同事引你走向走廊，而另一側傳來醫師低聲詢問的腳步。古堡遠去了，你們回到各自的世界，各自走向明天。'
      ]
    },
    true_stay: {
      id: 'true_stay',
      kind: 'forbidden',
      badge: 'HIDDEN END — 永夜',
      title: '只想跟妳在一起',
      subtitle: '停在最後一頁之前',
      theme: 'stay',
      rose: 'twin',
      lines: [
        '就在王子即將為公主戴上戒指的前一刻，你輕輕闔上了書頁。',
        '你明知這本書一旦合上，外頭的晨光就再也照不進來——你與她，都將永遠沉睡在這座不見天日的古堡裡。',
        '可你終究放不開她的手。',
        '爐火靜靜燃燒著。你們放棄了各自的天亮，選擇與彼此一同沉淪在永不結束的黑暗之中。'
      ]
    }
  };

  // 第八夜真結局分歧選項（心動值 ≥ 44 開啟真結局；心動值 ≥ 54 方解鎖隱藏沉淪分歧）
  const TRUE_END_CHOICES = [
    {
      id: 'true_wake',
      minHeart: 44,
      label: '為她戴上戒指，把最後一頁講完',
      sub: '讓長夜走到盡頭，迎來天亮。',
      risky: false
    },
    {
      id: 'true_stay',
      minHeart: 54,
      label: '夠了。把書闔上，留在黑暗裡',
      sub: '不再翻開最後一頁，一同沉進永不醒來的長夜。',
      lockedSub: '此刻的你，仍想帶她迎向天亮',
      risky: true
    }
  ];

  // 說書人的每日筆記本（每晚線索結束後、準備入夢睡覺前親手寫下並可隨時翻閱回顧）
  const JOURNAL_ENTRIES = [
    {
      nightNum: 1,
      dayLabel: '第一夜深夜・入夢前',
      title: '披著黑長袍的城主與深夜巧遇',
      summary: '從地牢審判脫身後，我第一次在大廳壁爐前替自稱「莉莉絲」的紅眸少女講故事。她始終披著寬大的黑色長袍，語氣冷靜疏離；直到深夜在大廳窗邊巧遇，才聽見她卸下一絲防備——她說這座古堡曾有過傭人與笑聲，直到變成吸血鬼的那一夜，一切才徹底安靜下來。今夜有些疲倦，先闔上眼睡一覺吧。'
    },
    {
      nightNum: 2,
      dayLabel: '第二夜深夜・入夢前',
      title: '兩副空餐具與揮不去的夢',
      summary: '昨晚莫名夢見一名將門反鎖的黑髮少女，與這座古堡毫無關聯，醒來卻久久散不去。天亮後在大廳撿到被撕去一角的舞會殘紙。到了第二夜，我在壁爐大廳旁注意到兩副始終空著的銀餐具——莉莉絲低聲坦白，父母曾遍尋名醫與招親，卻在某個餓到失控的夜裡與傭人一同消失。她默默推正空椅的背影，讓人久久說不出話。'
    },
    {
      nightNum: 3,
      dayLabel: '第三夜深夜・入夢前',
      title: '褪下斗篷的洋裝與孤寂五十年',
      summary: '清晨在大廳邊桌撿到了貼著草莓標籤、底下卻印著陌生刻度與編號的《空血袋》。今晚回到壁爐前時，莉莉絲脫下了前兩晚的黑斗篷，換上一襲深紫鑲紅的哥德洋裝。高窗透進冷風，替她擋風時她低聲說起家人不在後的第一個五十年——每一次鼓起勇氣展現真實模樣，換來的都只有尖叫，直到一名奇怪的醫生出現。'
    },
    {
      nightNum: 4,
      dayLabel: '第四夜深夜・入夢前',
      title: '黑絲帶書籤與五十年的醫生先生',
      summary: '白天在舊書裡找到黑絲帶繫著的《玫瑰書籤》，高窗霧氣散開一瞬，遠方竟閃過幾道不合時宜的筆直冷光。第四夜的大廳裡，桌上擺著她最初戴過的皮革鳥嘴面具。她看著面具說，那位戴圓框眼鏡的醫生是兩百年來第一個不害怕她的朋友，每週定時來陪她聊天整整五十年——說到最後一句時，她的聲音輕得像怕驚碎什麼。'
    },
    {
      nightNum: 5,
      dayLabel: '第五夜深夜・入夢前',
      title: '卸下的面具與碎在血泊裡的告白',
      summary: '早晨在桌上拾起《鳥嘴面具》，也在地磚旁撿到幾頁筆跡工整得毫無溫度的舊紙。第五夜的大廳火光焦躁暗紅，莉莉絲終於說出醫生的結局——當年她鼓起勇氣告白，對方欣喜的卻只是永生與知識，最終因沒有資質死在血泊裡。從那天起，她發誓再也不相信人類。'
    },
    {
      nightNum: 6,
      dayLabel: '第六夜深夜・入夢前',
      title: '破鏡而來的邀請函與窗外紅瞳',
      summary: '面對大廳裡憑空橫亙在兩人之間的暗影鐵欄，我一度被放逐進無邊虛空，直到打破那道阻礙、握緊裡面寫著「救救我……」的《被撕碎的舞會邀請函》，才重新回到壁爐對面讓陰影散去。她坦承這些年都靠斗篷與面具裝作怪客採買度日，卻在話尾問我會不會也拋下她——而就在此刻，高窗外似乎有一對冰冷的紅瞳在黑霧裡眨了一下。'
    },
    {
      nightNum: 7,
      dayLabel: '第七夜深夜・入睡前',
      title: '白色晚禮服、消散的黑霧與白色冊子',
      summary: '今晚莉莉絲換上了一襲白色晚禮服，大廳石牆卻悄然裂開細縫，透出冰冷微弱的青光。她終於說出兩百年前被德古拉闖入咬傷的源頭；燭火驟熄、漆黑巨影湧入大廳時，我們緊握彼此的手，用故事將那場惡夢徹底擊散。在銀白月光下跳完圓舞曲後，我在大廳角落拾起一本陌生的白色活頁本——一種強烈的預感壓上心頭：明天，也許就是在這座古堡裡的最後一晚了。'
    },
    {
      nightNum: 8,
      dayLabel: '第八夜・最後一頁前',
      title: '滿月大廳與尚未翻開的結局',
      summary: '最後一個清晨的光線清澈得近乎純白，石壁細縫裡那道微弱青光靜靜亮著，彷彿在替什麼計時。今晚的滿月照亮了整座大廳紅毯，穿著白色晚禮服的莉莉絲正安靜坐在壁爐對面等我把最後一頁講完。一旦故事走到終點，她將迎向天亮，而這八個夜晚也許會像夢一樣散進晨霧裡……我握緊手中的書，準備迎接這最後一夜。'
    }
  ];

  // 全部 12 結局玫瑰花苞圖鑑
  const GALLERY_ENDINGS = [
    { id: 'bad_1', kind: 'bad', title: '死法一：無名闖入者', subtitle: '序章監牢審判失敗', hint: '於序章監牢教學局 0 勝時觸發' },
    { id: 'bad_2', kind: 'bad', title: '死法二：飛刀奪命', subtitle: '第一夜試探失敗', hint: '於第一夜未能達標時觸發' },
    { id: 'bad_3', kind: 'bad', title: '死法三：刺進胸膛', subtitle: '第二夜飢餓失控', hint: '於第二夜未能達標時觸發' },
    { id: 'bad_4', kind: 'bad', title: '死法四：利爪奪命', subtitle: '第三夜寂寞失溫', hint: '於第三夜未能達標時觸發' },
    { id: 'bad_5', kind: 'bad', title: '死法五：行屍走肉', subtitle: '第四夜失去思考', hint: '於第四夜未能達標時觸發' },
    { id: 'bad_6', kind: 'bad', title: '死法六：最後的血包', subtitle: '第五夜哽咽終局', hint: '於第五夜未能達標時觸發' },
    { id: 'end_darkness', kind: 'bad', title: '結局一：淵面黑暗', subtitle: '第六夜放逐與黑暗奔跑', hint: '於第六夜失敗並經歷「離開古堡」後觸發' },
    { id: 'end_consort', kind: 'normal', title: '結局二：血眷', subtitle: '第七夜未醒之誓', hint: '於第七夜未能達標時觸發' },
    { id: 'end_wings', kind: 'normal', title: '結局三：比翼雙飛', subtitle: '心魔德古拉戰敗結局', hint: '於第七夜後 BOSS 戰不敵心魔時觸發' },
    { id: 'normal', kind: 'normal', title: '一般結局：未完的故事', subtitle: '心動值未達 44', hint: '通過第八夜，且總心動值未滿 44' },
    { id: 'true_wake', kind: 'true_wake', title: '真結局：晨光裡的藍玫瑰', subtitle: '夢醒之後', hint: '總心動值 ≥ 44 通過第八夜並講完最後一頁' },
    { id: 'true_stay', kind: 'true_stay', title: '隱藏結局：只想跟妳在一起', subtitle: '停在最後一頁之前', hint: '總心動值 ≥ 54 通過第八夜，於最後一頁選擇闔上書頁' }
  ];

  const api = { NIGHTS, DAYS, ENDINGS, TRUE_END_CHOICES, JOURNAL_ENTRIES, GALLERY_ENDINGS };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.LILITH = global.LILITH || {};
    global.LILITH.WORLD_DATA = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
