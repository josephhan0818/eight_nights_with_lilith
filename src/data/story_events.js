(function (global) {
  'use strict';

  // ===========================================================================
  // 序章：監牢審判（去引號、輕量短句、自然揭面演出）
  // ===========================================================================
  const PROLOGUE = {
    title: '序章・監牢審判',
    sceneName: '古堡地牢',
    mood: '溫暖',
    req: 1,
    intro: [
      { speaker: '旁白', text: '潮濕的石磚滴下冷水。你醒來時身在地牢，腦海一片空白。' },
      { speaker: '旁白', text: '鐵欄外，一道披著黑斗篷、戴著鳥嘴面具的身影正靜靜俯視著你。' },
      { speaker: '？？？', text: '醒了？倒在城堡門口的陌生傢伙……既然看見這裡，原本無論如何都得死。' },
      { speaker: '？？？', text: '如果想活命的話，說個故事讓我來聽聽，要是有趣的話也許可以饒你一命。' }
    ],
    hand: [
      { id: '荒謬_6', suit: '荒謬', v: 6, tier: 3, title: '只賣影子的市集', hoverIntro: '市集不賣東西，只賣影子。買了別人的影子，就要替他走一段路。', line: '市集打烊時，老闆收起沒賣掉的影子輕聲說：沒關係，影子不怕等，人才怕。', note: '童話變體原創・3 分（荒謬）' },
      { id: '荒謬_2', suit: '荒謬', v: 2, tier: 1, title: '吹牛男爵歷險記', hoverIntro: '他抓自己的頭髮，把自己和馬一起拉出沼澤。你不信？那是你沒試過。', line: '抓自己頭髮連人帶馬拉出沼澤——故事本來就不必是真的，講得好聽才是真的。', note: '公版童話・1 分（荒謬）' },
      { id: '溫暖_5', suit: '溫暖', v: 5, tier: 3, title: '守鐘人的女兒', hoverIntro: '鐘樓的鐘停了十年。她每天擦鐘面，等一個人來問時間。', line: '十年來第一次有人抬頭問幾點時，鐘聲重新響了——原來它不是壞了，只是睡著了。', note: '童話變體原創・3 分（溫暖）' },
      { id: '黑暗_1', suit: '黑暗', v: 1, tier: 1, title: '賣火柴的小女孩', hoverIntro: '大雪夜裡，她擦亮最後的火柴。火光裡，有人對她張開手臂。', line: '大雪夜裡，她把整把火柴都擦亮了，只想留住火光裡那個向她張開的手臂。', note: '公版童話・1 分（黑暗）' }
    ],
    scriptedDeck: [
      {
        id: '浪漫_6',
        suit: '浪漫',
        v: 6,
        tier: 3,
        line: '講一個非常浪漫、哪怕隔著百年也不會褪色的愛情故事給我聽吧。'
      },
      {
        id: '荒謬_4',
        suit: '荒謬',
        v: 4,
        tier: 2,
        line: '先來個挺好笑、挺荒謬的故事幫我解解悶吧，別講那種無聊的。'
      }
    ],
    unmaskBeats: [
      { speaker: '？？？', text: '……嘖。明明手都在發抖，居然還真講出了一點意思。' },
      { speaker: '旁白', text: '黑影向前邁出半步，伸手解開扣環，將皮革鳥嘴面具輕輕摘下。', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '旁白', text: '面具底下，竟是稚嫩絕美的少女臉龐——紅水晶般的雙眸，水銀似的銀白長髮。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '旁白', text: '她肌膚蒼白得毫無血色。你隱約明白她並非人類，視線卻怎麼也移不開。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '莉莉絲', text: '……怎樣？太久沒看過女人了是吧？', revealLilith: true, expr: 'moved', cgFile: 'cg-prologue-shy.webp' },
      { speaker: '旁白', text: '她語氣冷得像冰，耳尖卻泛起一抹極淡的紅暈。你連忙拍拍雙頰搖頭。', revealLilith: true, expr: 'moved', cgFile: 'cg-prologue-shy.webp' },
      { speaker: '莉莉絲', text: '感覺你跟以往的傢伙不太一樣，出來吧。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-shy.webp' },
      { speaker: '旁白', text: '鑰匙插進鎖孔的剎那，她臉色驟變，左手亮出鋒利指爪鎖死你的喉間。', revealLilith: true, expr: 'bored', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '莉莉絲', text: '敢耍什麼小動作就完蛋了。在這裡，我什麼都知道。', revealLilith: true, expr: 'bored', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '旁白', text: '她收起指爪打開牢門，領你穿過佈滿灰塵的宏偉長廊，停在一扇房門前。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '莉莉絲', text: '莉莉絲，這是我的名字。從今晚起，每晚準時來大廳壁爐前替我講故事。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-maskoff.webp' },
      { speaker: '莉莉絲', text: '如果故事不有趣……就殺了你。', revealLilith: true, expr: 'neutral', cgFile: 'cg-prologue-maskoff.webp' }
    ],
    badEnd: {
      id: 'bad_1',
      title: '無名闖入者',
      subtitle: '死法一 · 序章監牢審判失敗',
      petals: 8,
      lines: [
        '鳥嘴面具後的紅眸連一絲波瀾都沒有。',
        '浪費時間。',
        '一聲沉悶的槍響在石牢裡迴盪，你被當作無名闖入者默默結束了性命。'
      ]
    }
  };

  // ===========================================================================
  // 深夜線索獨白（線索一～八：輕盈短句、無上下引號、預接關鍵劇情配圖槽 cgFile）
  // ===========================================================================
  const CLUES = {
    1: {
      id: 'clue_1',
      title: '線索一：貴族小姐',
      sceneLabel: '深夜・大廳窗邊',
      beats: [
        { speaker: '旁白', text: '爐火漸微的深夜，你在大廳高窗旁停下腳步。窗外灑落一片清冷的白月光。', expr: 'neutral' },
        { speaker: '旁白', text: '沒想到莉莉絲也還沒有回房——她依然披著那襲寬大的黑色長袍，獨自倚在窗邊望著夜色，銀白長髮在月光下泛著微光。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '喔，是你啊……這麼晚還沒睡，在這裡巧遇還真稀奇。', expr: 'neutral' },
        { speaker: '你', text: '沒什麼，只是起來走走。吵到妳了嗎？', expr: 'neutral' },
        { speaker: '旁白', text: '她轉過身，黑色長袍下擺在月色裡輕輕晃動，語氣比先前柔和了幾分。', expr: 'moved' },
        { speaker: '莉莉絲', text: '陪我聊點天吧，我睡不太著。', expr: 'moved' },
        { speaker: '旁白', text: '月光下驟然拉近的距離，讓你心口重重漏了一拍。', expr: 'moved' },
        { speaker: '你', text: '好……好的。', expr: 'moved' },
        { speaker: '旁白', text: '見你僵在原地，她神色平靜地收回視線。', expr: 'moved' },
        { speaker: '莉莉絲', text: '用不著這麼緊繃。看來你確實不太習慣和人相處。', expr: 'moved' },
        { speaker: '你', text: '……不知道。來到這座城堡以前的事，我一點也記不得了。', expr: 'neutral' },
        { speaker: '旁白', text: '她撥開垂落頰邊的銀髮，眼底的光暗了下來。', expr: 'bored' },
        { speaker: '莉莉絲', text: '也是呢，呵。有時候，忘掉過去比記得一切好得多。', expr: 'bored' },
        { speaker: '莉莉絲', text: '很久以前，這座古堡並不是廢墟。走廊裡曾到處都是傭人與笑聲，我也曾以為自己會嫁給童話裡的王子。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '……直到變成吸血鬼的那一夜，一切都安靜下來了。', expr: 'bored' },
        { speaker: '旁白', text: '她端起酒杯垂下眼睫，欲言又止。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '早點睡吧，晚安。明天一樣講故事給我聽。', expr: 'neutral' },
        { speaker: '你', text: '晚安，莉莉絲。', expr: 'neutral' }
      ]
    },
    2: {
      id: 'clue_2',
      title: '線索二：血之公主',
      sceneLabel: '深夜・大廳邊桌',
      beats: [
        { speaker: '旁白', text: '深夜的大廳沒有多點燈。一側覆著薄灰的邊桌上，卻整齊擺著兩副始終空著的銀餐具。', expr: 'neutral' },
        { speaker: '你', text: '那張桌子旁……一直留著兩個位置呢。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '……眼力這麼好，真討厭。剛變成怪物那幾年，我的父母從沒放棄過我。', expr: 'bored' },
        { speaker: '莉莉絲', text: '他們花光積蓄找遍名醫，全數無果後，乾脆對外放話招親，只盼找到一個不嫌棄我的丈夫。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '無數達官貴人聽聞美貌紛至沓來……可沒有一個人能熬過看見真相的那一晚。', expr: 'bored' },
        { speaker: '莉莉絲', text: '他們全成了讓我活下去的糧食。等古堡徹底惡名昭彰、再沒人願意踏進大門後……', expr: 'bored' },
        { speaker: '莉莉絲', text: '在某個餓到失去理智的夜晚，連傭人與最愛我的父母……都沒能留下來。', expr: 'bored' },
        { speaker: '旁白', text: '大廳安靜得只剩爐灰滑落。她默默起身，將邊桌旁那兩張永遠不會有人坐下的空椅輕輕推回原位。', expr: 'moved' }
      ]
    },
    3: {
      id: 'clue_3',
      title: '線索三：尋覓獵物',
      sceneLabel: '深夜・大廳高窗',
      beats: [
        { speaker: '旁白', text: '未關緊的大廳高窗透進微冷夜風。你不動聲色站到迎風一側，替她擋去了一半吹來的寒氣。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '……笨蛋，吸血鬼才不會冷。著涼了明天誰講故事給我聽？', expr: 'moved' },
        { speaker: '旁白', text: '嘴上嫌棄著，她卻悄悄往你背風的那一側挪近了半步。', expr: 'moved' },
        { speaker: '莉莉絲', text: '家人不在以後，第一個五十年真的很長。長到我分不清胸口發空，究竟是餓，還是太寂寞。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '我會穿上最亮眼的洋裝走進夜色，挑個溫柔順眼的對象聊上幾句，然後賭上全部勇氣露出真面目。', expr: 'moved' },
        { speaker: '莉莉絲', text: '每一次我都想，會不會有那麼一個人，看見我真實的樣子卻不轉身逃跑。', expr: 'bored' },
        { speaker: '莉莉絲', text: '……可每一個人都在尖叫。被嚇壞的人，最後都成了地牢裡的長期血袋。', expr: 'bored' },
        { speaker: '莉莉絲', text: '直到我的行蹤，被一名非常奇怪的醫生先生盯上。', expr: 'neutral' }
      ]
    },
    4: {
      id: 'clue_4',
      title: '線索四：醫生先生',
      sceneLabel: '深夜・大廳燭火',
      beats: [
        { speaker: '旁白', text: '高桌上擱著那副皮革鳥嘴面具。燭火微微搖曳，在滿牆舊書脊間拉出細長暗影。', expr: 'neutral' },
        { speaker: '你', text: '第一晚妳戴的那副鳥嘴面具……是那位醫生先生留下的吧？', expr: 'neutral' },
        { speaker: '旁白', text: '她指尖輕撫過冰冷的皮革邊緣。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '嗯，是他。他循著失蹤案線索找到我時，我正縮在暗巷角落進食。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '滿地都是血，換作任何人類早就腿軟尖叫了。可他沒有退後半步。', expr: 'moved' },
        { speaker: '莉莉絲', text: '月光反照在他那副圓框眼鏡上，眼裡沒有恐懼也沒有厭惡，反而閃著一種近乎著迷的好奇心。', expr: 'moved' },
        { speaker: '莉莉絲', text: '他冷靜亮出貼身銀器，威脅要把古堡的位置公諸於世——開出的條件卻荒唐得要命。', expr: 'moved' },
        { speaker: '莉莉絲', text: '他不要財寶也不要我的命，只要我每個禮拜定時坐下來陪他聊天，講我的過去與經歷。', expr: 'moved' },
        { speaker: '莉莉絲', text: '頭幾年我滿懷防備，總想找破綻殺了他。可他說起世間人情世故時，眼神總是那麼專注又風趣。', expr: 'moved' },
        { speaker: '莉莉絲', text: '十年、二十年過去……這是我成為怪物之後，第一次擁有不害怕我、能平起平坐說話的朋友。', expr: 'moved' },
        { speaker: '莉莉絲', text: '他勸我別再傷害無辜民眾，還耐心陪我改喝動物血。為了見他，我甚至學會壓抑嗜血的本能。', expr: 'moved' },
        { speaker: '莉莉絲', text: '整整五十年，從未間斷。', expr: 'moved' },
        { speaker: '旁白', text: '她的聲音輕得像怕驚碎什麼。', expr: 'moved' },
        { speaker: '莉莉絲', text: '有那麼一瞬間，我真的以為……他就是我等了兩百年的王子殿下。', expr: 'moved' }
      ]
    },
    5: {
      id: 'clue_5',
      title: '線索五：資質',
      sceneLabel: '深夜・微暗爐火',
      beats: [
        { speaker: '旁白', text: '燭火低垂，暗紅月光斜灑進屋內。莉莉絲望著火光，單薄的肩膀微微繃緊。', expr: 'bored' },
        { speaker: '莉莉絲', text: '五十年的歲月，對人類來說已經快走到盡頭。看著他眼角生出皺紋，我第一次感到害怕。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '怕自己又會回到空無一人的古堡。於是那一天，我鼓起這兩百年來全部的勇氣向他告白。', expr: 'moved' },
        { speaker: '莉莉絲', text: '我問他，願不願意成為我的伴侶，和我共度往後漫長的一生。', expr: 'moved' },
        { speaker: '莉莉絲', text: '他聽見後先是愣住，隨即興奮得整個人發抖，死死反握住我的雙手一口答應下來。', expr: 'bored' },
        { speaker: '莉莉絲', text: '他說：太好了！我等成為永生吸血鬼這一天，整整等了一輩子！', expr: 'bored' },
        { speaker: '莉莉絲', text: '他說，只要擁有無盡的生命，就能把這世上所有的知識、禁忌與謎團全都研究透徹。', expr: 'bored' },
        { speaker: '旁白', text: '月光冷得像冰。她低垂著頭，銀髮遮住了大半張臉，只剩微不可察的顫抖。', expr: 'bored' },
        { speaker: '莉莉絲', text: '……那一秒，五十年來所有的笑聲與溫柔，突然全都變得好可笑。', expr: 'bored' },
        { speaker: '莉莉絲', text: '原來他從頭到尾看重的都不是我。他接近我、安撫我、陪我度過半輩子，都只是為了他自己的私慾罷了。', expr: 'bored' },
        { speaker: '莉莉絲', text: '可他偏偏是我這兩百年唯一的朋友。我沒辦法恨得徹底，更沒辦法親手把滿腔憤怒發洩在他身上。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '所以我還是成全了他的願望——只是沒有告訴他，成為吸血鬼全憑體質運氣。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '他沒有那種資質。鮮血怎麼也止不住，他跪倒在地，眼鏡摔碎在血泊裡，從不可置信轉成絕望痛哭。', expr: 'bored' },
        { speaker: '莉莉絲', text: '斷氣前，他流著淚死死瞪著虛空問：我花了這麼多時間，究竟是為了什麼……接著含恨離世。', expr: 'bored' },
        { speaker: '莉莉絲', text: '那句話徹底碎了我的心。可我終究曾經那麼愛過他……所以我親手把他抱回古堡最深處，小心翼翼地當作最後一個血包。', expr: 'moved' }
      ]
    },
    6: {
      id: 'clue_6',
      title: '線索六：斗篷怪客',
      sceneLabel: '深夜・散去的陰影',
      beats: [
        { speaker: '旁白', text: '橫亙在大廳中央的暗影鐵欄徹底消散。莉莉絲坐回扶手椅裡，褪去了所有劍拔弩張，靜靜望著你。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '從醫生離開那天起，我就發誓再也不對人類敞開心房。童話裡根本沒有王子。', expr: 'bored' },
        { speaker: '莉莉絲', text: '很可笑吧？他留下的陰影太深，害我從此再也喝不下人血，只要看見人類屍體，指尖就會止不住發抖。', expr: 'moved' },
        { speaker: '你', text: '所以後面這些年，妳才穿著厚重斗篷、戴上他的鳥嘴面具去鎮上採買？', expr: 'neutral' },
        { speaker: '莉莉絲', text: '嗯。壓低嗓音裝成怪癖男人，就沒人敢多看我一眼。偶爾有不死心偷跟到城堡來的傢伙，全都再也沒回去過。', expr: 'neutral' },
        { speaker: '莉莉絲', text: '久而久之，鎮上開始流傳鳥嘴怪客的傳說。……我以為餘生就會這樣一個人慢慢腐爛下去。', expr: 'moved' },
        { speaker: '旁白', text: '她抬起頭，紅眸直直映出你的影子。', expr: 'moved' },
        { speaker: '莉莉絲', text: '直到那天，你在古堡門口倒下。', expr: 'moved' },
        { speaker: '莉莉絲', text: '說書人……你不會也像那個醫生一樣，等聽完我的秘密，就轉身把我丟回一個人，對吧？', expr: 'moved' },
        { speaker: '旁白', text: '就在話音落下的那一秒，壁爐裡原本平穩的火苗驟然縮成幽紫，整座大廳的石磚底下傳來一聲極輕卻沉重的低鳴。', expr: 'neutral' },
        { speaker: '旁白', text: '高窗之外翻湧的濃霧深處，彷彿有一雙冰冷而充滿惡意的赤紅眼眸一閃而過。莉莉絲的指尖下意識收緊了一瞬。', expr: 'bored' },
        { speaker: '莉莉絲', text: '……沒事，只是外頭起風了。快回房休息吧，明晚……我想換一件衣服見你。', expr: 'neutral' }
      ]
    },
    7: {
      id: 'clue_7',
      title: '線索七：門外的紅瞳・德古拉',
      sceneLabel: '深夜・崩裂的大廳',
      beats: [
        { speaker: '旁白', text: '今晚最後一個故事剛落音，壁爐裡燃燒的火苗卻沒有如常搖曳，反而驟然縮成一簇蒼白冷火，大廳溫度瞬間驟降。', expr: 'neutral', cgFile: 'cg-clue7-wall-crack.webp' },
        { speaker: '旁白', text: '轟隆——腳底石磚發出一陣沉悶震顫。你回頭望去，熟悉的大廳石壁正一道道龜裂開來，裂縫背後露出的竟不是厚實磚石，而是一道道閃爍著微弱青光的冰冷紋路。', expr: 'bored', cgFile: 'cg-clue7-wall-crack.webp' },
        { speaker: '你', text: '大廳的牆壁在剝落……那些發光的紋路是什麼？莉莉絲，妳還好嗎？', expr: 'bored', cgFile: 'cg-clue7-wall-crack.webp' },
        { speaker: '旁白', text: '穿著白色晚禮服的她沒有回答，只是死死抱住自己發抖的雙肩，視線驚恐地釘在裂縫滲出的那縷漆黑霧氣上。', expr: 'bored', cgFile: 'cg-clue7-wall-crack.webp' },
        { speaker: '莉莉絲', text: '……他還是找過來了。城堡快撐不住了……趁我還能開口，我想親口告訴你最開始的那一夜。', expr: 'moved', cgFile: 'clue-07-dracula-past.webp' },
        { speaker: '莉莉絲', text: '兩百年前的那個暴雨夜，我還只是個無憂無慮的普通女孩。直到那個男人無聲無息地推開我反鎖的房門——', expr: 'bored', cgFile: 'clue-07-dracula-past.webp' },
        { speaker: '莉莉絲', text: '德古拉。他披著漆黑披風，身上帶著冰冷的鐵鏽與壓碎玫瑰的氣味，用那雙像看獵物一樣的紅眼睛盯著我笑。', expr: 'bored', cgFile: 'clue-07-dracula-past.webp' },
        { speaker: '莉莉絲', text: '我喊不出聲、動不了，尖牙刺進脖頸的那一瞬間，我感覺整個人從裡到外都被徹底弄髒了。', expr: 'bored', cgFile: 'clue-07-dracula-past.webp' },
        { speaker: '莉莉絲', text: '家人拿銀器逼退了他，可我的人生從那一晚起就徹底停住了。見不得光、害怕每個靠過來的人……不管我把門鎖上幾道，那個聲音一直都在門外笑我。', expr: 'bored', cgFile: 'clue-07-dracula-past.webp' },
        { speaker: '旁白', text: '話音未落——啪、啪、啪！壁爐台上燃燒了七個夜晚的四根白蠟燭，竟在同一秒被一陣刺骨陰風全數吹熄！', expr: 'bored', cgFile: 'cg-clue7-dracula-omen.webp', cgFallback: 'clue-07-dracula-past.webp' },
        { speaker: '旁白', text: '高窗外原本澄白的月亮瞬間染成駭人的血紅，一對遮蔽整片夜空的漆黑巨翼緩緩展開，黑霧如潮水般從門縫與牆裂湧進整座大廳！', expr: 'bored', cgFile: 'cg-clue7-dracula-omen.webp', cgFallback: 'clue-07-dracula-past.webp' },
        { speaker: '心魔・德古拉', text: '……躲在童話與高牆裡兩百年，妳真以為聽幾個溫柔故事，就能假裝那一晚從沒發生過嗎？', expr: 'bored', cgFile: 'cg-clue7-dracula-omen.webp', cgFallback: 'clue-07-dracula-past.webp' },
        { speaker: '心魔・德古拉', text: '看看妳身上的白裙吧——多麼可笑的偽裝。門外沒有陽光，妳註定只能爛在這片黑夜裡！', expr: 'bored', cgFile: 'cg-clue7-dracula-omen.webp', cgFallback: 'clue-07-dracula-past.webp' },
        { speaker: '旁白', text: '尖銳的嘲笑震得石壁碎屑簌簌落下。莉莉絲臉色慘白，彷彿又被拖回兩百年前那個無助的雨夜，下意識往扶手椅深處縮去。', expr: 'bored', cgFile: 'cg-clue7-hand-hold.webp' },
        { speaker: '你', text: '別怕。這一次，妳不再是一個人面對那扇門。', expr: 'moved', cgFile: 'cg-clue7-hand-hold.webp' },
        { speaker: '旁白', text: '你沒有退後，反而向前跨出一步擋在她身前，向她伸出手。莉莉絲怔了一瞬，隨即深吸一口氣站起身，指尖緊緊握住你的袖口。', expr: 'moved', cgFile: 'cg-clue7-hand-hold.webp' },
        { speaker: '莉莉絲', text: '嗯……別放開手。說書人，這一次，陪我一起把他從這裡趕出去！', expr: 'moved', cgFile: 'cg-clue7-hand-hold.webp' }
      ]
    },
    8: {
      id: 'clue_8',
      title: '線索八：治療手冊',
      sceneLabel: '戰後・月光大廳',
      beats: [
        { speaker: '旁白', text: '最後一段故事落地，盤踞兩百年的漆黑霧影終於徹底瓦解。', expr: 'happy', cgFile: 'clue-08-waltz.webp' },
        { speaker: '莉莉絲', text: '……我們真的贏了。已經沒有任何東西能再關住我了。', expr: 'happy', cgFile: 'clue-08-waltz.webp' },
        { speaker: '旁白', text: '沒有賓客也沒有樂隊，你向她伸出手，兩人在銀白月光灑滿的大廳紅毯上跳了一支安靜的圓舞曲。', expr: 'happy', cgFile: 'clue-08-waltz.webp' },
        { speaker: '旁白', text: '舞步停歇後，她帶著久違的安穩笑意回房歇息，輕聲約好明晚再見。空曠的大廳只剩下你一個人。', expr: 'neutral' },
        { speaker: '旁白', text: '屋內的燭火不知何時變得格外安靜。高窗外吹進一縷不像古堡該有的微風，帶著淡淡的清晨氣息。', expr: 'neutral' },
        { speaker: '旁白', text: '你在大廳壁爐旁的角落拾起一本格格不入的白色活頁本——封面上印著《治療手冊》，紙頁有些泛白，握在手裡卻沉得發冷。', expr: 'neutral' },
        { speaker: '旁白', text: '記憶並沒有一口氣全數歸位，可指腹摩挲過紙緣的瞬間，一股說不出的預感緩緩壓上心頭——', expr: 'neutral' },
        { speaker: '旁白', text: '明天，也許就是在這座古堡裡的最後一晚了。', expr: 'neutral' },
        { speaker: '你', text: '明天過後……就再也見不到莉莉絲了吧。', expr: 'neutral' },
        { speaker: '旁白', text: '空蕩的紅毯映著清冷月光。一旦最後一個故事講完、天色真正亮起來，眼前的長夜與壁爐前的少女，都會像夢一樣散進晨霧裡。', expr: 'neutral' },
        { speaker: '旁白', text: '你隱約明白，讓她迎向天亮才是該做的事。可這七個夜晚掌心留下的溫度太過清晰，清晰到心底悄悄浮起另一個連自己都說不出口的念頭。', expr: 'neutral' },
        { speaker: '你', text: '如果明天……我沒有把最後一頁翻完呢？', expr: 'neutral' },
        { speaker: '旁白', text: '若故事就此停在結尾之前，窗外便永遠不會天亮。沒有告別，也沒有明天——只剩下兩個人一同沉進這片無邊的黑暗裡，再也不必醒來。', expr: 'neutral' },
        { speaker: '旁白', text: '東方天際透出一絲極淡的灰白。你靜靜闔上手中的白色冊子，一時分不清自己是在等天亮，還是暗自祈禱夜色再長一點。', expr: 'neutral' }
      ]
    }
  };

  // ===========================================================================
  // 入夢系統（夢境 1–6：純觀察、內斂克制留白、絕不直白點破真相，讓玩家自行發掘）
  // ===========================================================================
  const DREAMS = {
    1: {
      id: 'dream_1',
      day: 1,
      title: '夢境一・反鎖的房門',
      sceneSub: '陌生昏暗臥室',
      passive: true,
      heartDelta: 3,
      nextNightEcho: null,
      memoryTitle: '夢境片段 I：反鎖的房門',
      memoryText: '反鎖的房門劇烈震動，門外敲門聲不斷逼近，一名黑髮少女獨自抱膝縮在門邊角落。',
      enterBeats: [
        { speaker: '旁白', text: '古堡的燭火漸漸暗去，意識墜入一片無聲的漆黑。當微光再度亮起時，你發現自己置身於一間全然陌生的狹小房間。' },
        { speaker: '你', text: '這裡是……我的夢嗎？身體輕得像一團半透明的霧，四周安靜得讓人心口發緊……' },
        { speaker: '旁白', text: '房門忽然傳來沉重急促的震動，門縫滲進刺眼的暗紅光影。角落裡，一名素昧平生的黑髮少女正緊抱雙膝發抖——你來不及多想，腳步已先一步朝房門邁去。' }
      ],
      midCue: '門外的撞擊稍微穩住了……得找張夠重的家具把門徹底抵死才行。',
      beats: [
        { speaker: '旁白', text: '厚重木桌死死抵住門扉，震動終於漸漸停歇。門縫外刺眼的紅光慢慢褪去，只剩下午後斜射的微塵。' },
        { speaker: '旁白', text: '你這才得以喘口氣環顧四周——乾淨的書桌、拉上的窗簾，一切都和陰冷的古堡格格不入。' },
        { speaker: '你', text: '試著輕喊了一聲，喉嚨卻像隔著一層無形玻璃般發不出聲音。她似乎看不見我，卻不再抖得那麼厲害了。' },
        { speaker: '門外的同學', text: '叩、叩叩——【■■■■】，妳在裡面嗎？大家都很想妳，出來玩嘛。' },
        { speaker: '門外的同學', text: '明天班上請吃披薩喔，我們幫妳留了一份，記得出來拿啊……' },
        { speaker: '黑髮少女', text: '走開……不要再敲門了。自從那片樹林以後，我早就已經回不去了……' },
        { speaker: '旁白', text: '門外的腳步聲終於漸漸遠去。你下意識伸出手，指尖卻像穿過薄霧般什麼也碰不到。' },
        { speaker: '旁白', text: '她依舊抱緊雙膝沒有抬頭，午後的灰塵在光束裡安靜飄落。這場不知從何而來的夢，在無聲的沉悶裡慢慢淡去。' }
      ],
      choices: []
    },
    2: {
      id: 'dream_2',
      day: 2,
      title: '夢境二・凌晨三點的便利商店',
      sceneSub: '深夜日光燈',
      passive: true,
      heartDelta: 3,
      nextNightEcho: null,
      memoryTitle: '夢境片段 II：深夜日光燈',
      memoryText: '凌晨三點慘白的燈管下，空著的貨架與無聲推門而入的黑影反覆逼近，彷彿做不好就永遠離不開這間店。',
      enterBeats: [
        { speaker: '旁白', text: '再度闔眼後，你又一次墜進這片說不上來的未知空間。古堡的紅毯消失了，頭頂只剩嗡嗡作響的慘白日光燈。' },
        { speaker: '你', text: '……怎麼又落進這裡了？我竟然穿著寬大的超商制服……自動門外黑得看不見半條街道。' },
        { speaker: '旁白', text: '幾道沒有五官的漆黑身影正朝貨架晃了過來。胸口湧起一陣莫名的焦躁——彷彿貨架一旦空著，這扇自動門便再也不會為人打開。' }
      ],
      midCue: '指尖冷得發抖，可還是只能一遍又一遍把貨架重新擺滿……',
      beats: [
        { speaker: '旁白', text: '最後一排貨架重新亮起微光，慘白的日光燈似乎柔和了幾分。叮咚——緊鎖許久的自動門終於緩緩滑開。' },
        { speaker: '旁白', text: '看起來長大幾歲的黑髮少女穿著過大的制服站在收銀台後。每當有男客人進門，藏在櫃檯下的指尖便不自覺微微發抖。' },
        { speaker: '店長', text: '手怎麼這麼冰？這盒便當妳拿去吃，夜班太累就去後面坐一下，我罩妳。' },
        { speaker: '黑髮少女', text: '……原來只要不反抗、露出一點示弱的樣子，身邊的人就會對我好一點。', voiceId: 'vo-dream-03-quiet' },
        { speaker: '旁白', text: '畫面如舊底片般輕輕跳過數個夜晚。夜班結束後的街角、幾張模糊而相似的側臉，她漸漸學會用熟練卻沒有溫度的微笑換取過活的籌碼。' },
        { speaker: '你', text: '她熟練地遞出零錢、低聲道謝，眼底卻靜得像結了一層霜。' },
        { speaker: '旁白', text: '凌晨的自動門再次滑開。一名氣質溫文、戴著細框眼鏡的男子買了熱咖啡，在櫃檯前多停留了幾秒，眼神平靜得有些過分專注。' }
      ],
      choices: []
    },
    3: {
      id: 'dream_3',
      day: 3,
      title: '夢境三・熄燈的長街',
      sceneSub: '飯店走廊與暗街',
      passive: true,
      heartDelta: 3,
      nextNightEcho: null,
      memoryTitle: '夢境片段 III：熄燈的長街',
      memoryText: '她從緊閉房門前的暗紅走廊逃進漆黑街道，嘴上說著別追過來，眼底卻滿是怕被丟下的慌亂。',
      enterBeats: [
        { speaker: '旁白', text: '空氣裡瀰漫著陌生而濃郁的香氛。你第三次在這個未知空間裡睜開眼，腳下是一條鋪著暗紅地毯、望不到盡頭的靜謐長廊。' },
        { speaker: '你', text: '又是沒見過的地方……走廊深處那扇房門緊緊關著，門外卻傳來一陣急促發抖的呼吸聲。' },
        { speaker: '旁白', text: '還沒等你走近，那名衣著完整的黑髮少女已猛地轉身衝出走廊、頭也不回地逃進大廳外熄燈的暗街——你的身體比思緒更早追了上去。' }
      ],
      midCue: '她邊跑邊回頭，嘴裡像是說著別追過來——眼神卻透著快要溺水般的無助。',
      beats: [
        { speaker: '旁白', text: '最後一盞路燈啪地亮起暖橘色光暈，將無邊暗夜切開一方安靜的角落。急促奔跑的腳步終於在燈下停了下來。' },
        { speaker: '旁白', text: '黑髮少女扶著牆壁劇烈喘息，雙手死死攥著完整卻微皺的衣袖，眼眶泛紅，連抬頭看一眼都不敢。' },
        { speaker: '黑髮少女', text: '……不要再追過來了。像我這樣早就髒掉的人，根本不配站在明亮的地方……' },
        { speaker: '旁白', text: '那句驅趕話音剛落，她的肩膀卻在暖黃燈影下輕輕一顫，彷彿生怕眼前的腳步真的就這樣轉身離開。' },
        { speaker: '你', text: '我停在光圈邊緣，沒有逼近半步，也沒有轉身。只是讓這盞燈安靜地照在她身上。' },
        { speaker: '旁白', text: '遠處漸漸傳來細微的雨聲，彷彿某個未曾開燈的雨夜客廳、兩張繫著黑絲帶的相框也在記憶暗處悄悄浮現——夜色輕輕合攏，暖黃燈光直到最後也沒有熄滅。' }
      ],
      choices: []
    },
    4: {
      id: 'dream_4',
      day: 4,
      title: '夢境四・微光裡的電影',
      sceneSub: '拉上窗簾的房間',
      passive: true,
      heartDelta: 1,
      nextNightEcho: null,
      memoryTitle: '夢境片段 IV：雨夜撐傘與星星王子',
      memoryText: '傾盆大雨的長街上，你替她把傘往左多傾了半吋；漆黑車站前，金髮白袍的星星王子把兩頁發光的故事交到你手裡。',
      enterBeats: [
        { speaker: '旁白', text: '雨聲忽然灌滿整片黑暗。你撐著一把只能勉強遮住一人的黑傘，身旁那名黑髮少女正抱著雙臂瑟縮在雨幕裡。' },
        { speaker: '你', text: '風好大……要是傘歪掉，她很快就會淋濕。順著街燈往車站走，路邊屋簷底下應該能暫時避雨。' }
      ],
      midCue: '漆黑的車站前出現了一道金髮白袍的身影……按照星光亮起的順序，把墜落的光接回來。',
      kingId: 'armel',
      beats: [
        { speaker: '旁白', text: '厚重遮光窗簾緊緊拉上，落地燈在房角灑下一片暖黃微光。電視正低聲播著老電影。' },
        { speaker: '旁白', text: '那名戴眼鏡的男子總是安靜坐在沙發另一頭，從不曾越界靠近，只替她倒上熱茶，靜靜聽她把斷續的話說完。' },
        { speaker: '旁白', text: '不知從第幾次見面開始，緊閉的唇線慢慢鬆開了。她斷斷續續提起了過去反鎖的房門、雨夜的空屋，還有漫長的大夜班。' },
        { speaker: '醫生', text: '妳一個人撐這麼久，真的太辛苦了……' },
        { speaker: '旁白', text: '說到最輕、最痛的那幾句時，對座的男人紅了眼眶，默默遞來紙巾。' },
        { speaker: '黑髮少女', text: '……原來真的有人，只是想安靜聽我把話說完。' },
        { speaker: '黑髮少女', text: '說不定，往後的日子真的可以變得不一樣。' },
        { speaker: '旁白', text: '從那之後，她悄悄推掉了夜裡那些短暫的邀約，只留下一張排得滿滿的便利商店班表。' },
        { speaker: '旁白', text: '老電影的光影在兩人臉上輕輕晃動。她望著螢幕，唇角難得浮起一抹卸下防備的微微笑意。', cgFile: 'dream-04-doctor-note.webp' },
        { speaker: '旁白', text: '誰也沒有留意，沙發暗影的那一側，鋼筆正落在一本深色皮革手札上——每當話題掠過幾年前的往事，筆尖便不疾不徐地沙沙滑過紙面。', cgFile: 'dream-04-doctor-note.webp' },
        { speaker: '你', text: '……眼眶還泛著紅，落在紙頁上的字跡卻工整得沒有半分凌亂。', cgFile: 'dream-04-doctor-note.webp' }
      ],
      choices: []
    },
    5: {
      id: 'dream_5',
      day: 5,
      title: '夢境五・雨夜與門扉',
      sceneSub: '暴雨夜街',
      passive: true,
      heartDelta: 1,
      nextNightEcho: null,
      memoryTitle: '夢境片段 V：冰封廳堂與冰雪女王',
      memoryText: '寒霧漫過四根冰柱，你一次次捧著微弱燭火融碎冰層；冰面裂開的那一瞬，冰雪女王把兩頁浪漫的故事留在春霧裡。',
      enterBeats: [
        { speaker: '旁白', text: '刺骨的寒氣撲面而來。房間地板結了一層半透明薄冰，少女蜷縮在冰晶深處，遠處王座上坐著手持冰杖的冰雪女王。' },
        { speaker: '你', text: '腳底好滑……角落那盞燭火還沒熄滅。得捧著火光去融開四角的冰柱才行。' }
      ],
      midCue: '冰面裂開了！小心腳下浮現的暗影，趁燭火還亮著融碎最後的冰柱！',
      kingId: 'asha',
      beats: [
        { speaker: '旁白', text: '那一天晚上，她花了好久坐在鏡前，替自己細細化上久違的淡妝，換上衣櫃裡最乾淨的一件洋裝。' },
        { speaker: '旁白', text: '走進那間熟悉的房間時，她指尖微微發抖，卻終於鼓起全部勇氣向對座的人吐露了心意——想和他一直走下去。' },
        { speaker: '旁白', text: '男人聽見後眼底瞬間亮了起來，驚喜得幾乎站起身，一把輕抱住她。' },
        { speaker: '醫生', text: '太好了！妳願意這麼信任我，我一定會把這段經歷好好寫出來——妳不知道這些紀錄有多珍貴，今後也要繼續跟我分享喔。' },
        { speaker: '旁白', text: '屋裡暖黃的燈光彷彿在一瞬間失了溫度。她的指尖僵在半空。' },
        { speaker: '黑髮少女', text: '……寫出來？' },
        { speaker: '醫生', text: '對啊，我除了看診以外也一直想寫一部關於倖存者心境的小說。當年看到報導後找了好久……幸好那天凌晨走進了妳值班的店裡。' },
        { speaker: '旁白', text: '茶几一角，那本深色皮革手札靜靜攤開著，紙頁上密密麻麻排滿了日期與冷靜的標記。' },
        { speaker: '醫生', text: '怎麼愣住了？那今後，就請多多指教囉。' },
        { speaker: '旁白', text: '她的手指在身側收緊得發白，幾乎就要抬手揮過去。可手掌終究停在了半空，又緩緩垂回裙邊。' },
        { speaker: '旁白', text: '半晌，她極輕地吸了一口氣，眼底最後一點微光靜靜熄了下去。' },
        { speaker: '黑髮少女', text: '……我開玩笑的。你該不會真的當真了吧？' },
        { speaker: '黑髮少女', text: '像你這種人，我怎麼可能看得上。別再聯絡了，從今以後我不想再看見你。' },
        { speaker: '旁白', text: '說完這句話，她連頭也沒回，抓起背包快步拉門離去，只留下錯愕的男人站在原地。' },
        { speaker: '旁白', text: '踏進暴雨夜街的剎那，死死咬住的下唇終於鬆開。滾燙的淚水混著冷雨滑落，徹底沖花了出門前細細畫好的淡妝。' },
        { speaker: '你', text: '雨幕裡沒有人追出來。她獨自走進街燈照不到的暗處，單薄的背影很快被大雨吞沒。' }
      ],
      choices: []
    },
    6: {
      id: 'dream_6',
      day: 6,
      title: '夢境六・微光裡的那聲低語',
      sceneSub: '昏暗套房',
      passive: true,
      heartDelta: 1,
      nextNightEcho: null,
      memoryTitle: '夢境片段 VI：面具工坊與無聲名字',
      memoryText: '兩側高牆掛滿鳥嘴面具，你沒有逃開，而是把地上散落的名字逐一撿起——戴著白面具的身影終於單膝跪落。',
      enterBeats: [
        { speaker: '旁白', text: '陰冷的工坊兩側高牆掛滿密密麻麻的白色鳥嘴面具。地板左右分列著兩排發光踏板，遠處長桌盡頭站著戴高帽白面具的身影。' },
        { speaker: '你', text: '左邊是摘下面具、右邊是戴上面具……先走過這段長廊，再去把地上散落的名字一頁頁撿起來。' }
      ],
      midCue: '別怕他的影子逼近——踩亮地上散落的名字，只要還有人記得她們，面具就會裂開。',
      kingId: 'luca',
      beats: [
        { speaker: '黑髮少女', text: '……原來就連結束這一切，也是需要力氣的啊。' },
        { speaker: '黑髮少女', text: '算了。就這樣待在沒人找得到的地方，慢慢安靜下來吧。' },
        { speaker: '旁白', text: '她把厚重遮光簾拉得密不透風，切斷所有聯絡，任憑外頭偶爾傳來的敲門聲沉入寂靜。' },
        { speaker: '旁白', text: '日子在昏暗裡失去形狀。飲水見底、食物變質，房間堆滿無人收拾的雜物，她只是縮在角落靜靜閉上眼。' },
        { speaker: '旁白', text: '不知過了幾週，大門外忽然響起急促沉重的拍擊聲。' },
        { speaker: '員警', text: '裡面有人嗎？！再不應門我們要強行破門了——！' },
        { speaker: '旁白', text: '碰！門鎖應聲撞開。刺眼的走廊白光如潮水湧進昏暗的房間，筆直落在蜷縮於角落的她身上。' },
        { speaker: '旁白', text: '對上那道刺眼白光的瞬間，她乾裂的唇瓣極輕、極慢地動了一下——' },
        { speaker: '黑髮少女', text: '……救命……' },
        { speaker: '旁白', text: '白光在眼前慢慢化開。恍惚之間，似乎有極輕而規律的滴答聲掠過耳畔。' },
        { speaker: '你', text: '夢醒前的最後一秒，我只希望門外那道白光，真的來得及接住她。' }
      ],
      choices: []
    },
    7: {
      id: 'dream_7',
      day: 7,
      title: '夢境七・最後的診療室',
      sceneSub: '暖黃診療室與線索牆',
      passive: true,
      heartDelta: 3,
      nextNightEcho: null,
      kingId: 'cindra',
      memoryTitle: '夢境片段 VII：最後的診療室與偵探',
      memoryText: '暖黃診療室的茶杯還冒著熱氣；頭戴灰偵探帽的辛德拉蓋下結案印章，讓錯綜的紅線化作通往黎明的金線。',
      enterBeats: [
        { speaker: '旁白', text: '溫暖的夕陽斜照進一間整齊安靜的診療室。茶杯、舊書與窗邊各自泛著柔和光暈，對座卻已響起時鐘倒數的滴答聲。' },
        { speaker: '你', text: '這裡沒有古堡的寒意……先走近茶杯、書本與窗邊，把她留下的記憶光點點亮吧。' }
      ],
      midCue: '線索牆展開了！依照記憶發生的先後順序（門 → 貨架 → 路燈 → 茶杯）踩亮放大鏡踏板，時間不夠就去碰一下熱茶！',
      beats: [
        { speaker: '旁白', text: '最後一枚線索踏板亮起金光，雜亂的紅線在牆面上瞬間連成清晰脈絡。頭戴灰偵探帽的辛德拉俐落地蓋下結案印章。' },
        { speaker: '辛德拉', text: '結案。從門鎖、日光燈、暗街路燈到這一杯熱茶——你確實一路記著，沒有漏掉任何一頁。' },
        { speaker: '旁白', text: '她把兩張閃著黑金微光的故事卡推過桌面，嘴角彎起一抹坦然笑意。窗外透進一道前所未有的清亮晨光。' },
        { speaker: '你', text: '四位夢中人託付的故事全都收齊了……明天晚上，就是最後一夜。' }
      ],
      choices: []
    },
    8: {
      id: 'dream_8',
      day: 8,
      title: '夢境八・扭曲的診療室',
      sceneSub: '夢境核心・真魔王戰',
      passive: true,
      heartDelta: 5,
      nextNightEcho: null,
      isFinalBossDream: true,
      memoryTitle: '夢境核心：恐懼的盡頭',
      memoryText: '刺眼慘白的扭曲診療室裡，你踩亮八夜的真實記憶、辨認出會流淚的面具，最終在沉睡的她身旁親手走出了答案。',
      enterBeats: [
        { speaker: '旁白', text: '最後一頁翻完的剎那，古堡化作一片白到刺眼的扭曲診療室。沉睡的黑髮少女安靜躺在房間正中央，一道披著白袍的扭曲黑影擋在前方。' },
        { speaker: '惡意的聲音', text: '她根本不想醒來。你不過是個多管閒事的陌生人——這八個晚上全都是徒勞。' },
        { speaker: '你', text: '別相信他的話。踩亮四周真正的記憶踏板，把這些刺耳的謊言全都擊碎！' }
      ],
      midCue: '面具迷宮展開了……只有唯一一張「會流淚的面具」才是真正的她！',
      beats: [],
      choices: []
    }
  };

  // ===========================================================================
  // 第六夜失敗特殊互動：「離開古堡」→ 結局一：淵面黑暗
  // ===========================================================================
  const ESCAPE_SEQUENCE = {
    introLines: [
      '莉莉絲：夠了。',
      '旁白：銀刃落下——你閉眼以為必死無疑，耳邊卻響起鐵鎖崩斷的巨響。古堡大門在你身後敞開，她背過身去，連看都不敢再看你一眼。',
      '莉莉絲：你走吧。走了，就不要再回來了。'
    ],
    runLoops: [
      '你衝出大門拼命狂奔，四周卻只有一望無際的漆黑。回頭看，唯一發光的只剩遠方如米粒般的古堡。',
      '沒有道路、沒有風、沒有星星，連腳步聲都被吞沒。身後那點古堡微光仍在遠處靜靜亮著。',
      '這片黑暗沒有出口，也沒有風、沒有星星，連腳步聲都被無聲吞沒。你喘著氣停下腳步，只剩身後快要熄滅的一點微光。'
    ],
    darknessEnd: {
      id: 'end_darkness',
      kind: 'bad',
      badge: 'ENDING 1 — 淵面黑暗',
      title: '淵面黑暗',
      subtitle: '第六夜放逐結局 · 迷失於意識邊界',
      theme: 'bad',
      rose: 'withered',
      petals: 44,
      lines: [
        '你放棄尋找不存在的出口，伸出手試著朝遠方那點古堡微光走回去。',
        '才邁出一步，無數漆黑冰冷的暗影尖錐從四面八方湧出，死死纏住你的手腳。',
        '遠方的古堡被暗影徹底吞沒。你被拖入永恆的深淵，自此不知所蹤。'
      ]
    }
  };

  // ===========================================================================
  // 第七夜後特別高潮戰：BOSS 心魔・德古拉
  // ===========================================================================
  const BOSS_DRACULA = {
    name: '最終心魔・德古拉',
    sceneKey: 'chamber',
    sceneName: '崩裂的古堡大廳',
    mood: '溫暖',
    req: 5,
    hand: 10,
    intro: [
      { speaker: '心魔・德古拉', text: '哈哈哈哈……逃了兩百年，躲在一個陌生人的故事後面，就能洗掉妳身上髒掉的血嗎？' },
      { speaker: '心魔・德古拉', text: '沒有人會真心愛一個怪物！看看那個醫生、看看逃跑的人——全都在利用妳！' },
      { speaker: '莉莉絲', text: '……別聽他的！說書人，把手借給我。這一次，我們一起把他的聲音壓下去！' }
    ],
    whispers: {
      黑暗: {
        4: '妳根本不配再踏進陽光裡。',
        5: '把門反鎖吧，門外沒有任何人等妳。',
        6: '妳早就髒掉了，洗不乾淨的。',
        7: '再逃啊，不管逃去哪裡，我都在妳影子後面。',
        8: '乖乖留在黑暗裡吧——這才是妳唯一屬於的地方！'
      },
      浪漫: {
        4: '王子？那種東西只在騙小孩的書裡才有。',
        5: '每一次動心，最後換來的都是被當成笑話。',
        6: '他現在溫柔，只是還沒拿到要的東西罷了。',
        7: '沒有人會為了妳留下來的，別傻了。',
        8: '承諾全是謊言——最後妳還是得一個人腐爛！'
      },
      溫暖: {
        4: '火遲早會熄的，誰也暖不了這座空屋。',
        5: '連父母都不在了，這世上誰還在乎妳？',
        6: '妳縮在門後發抖的時候，從來沒人真正想拉妳一把。',
        7: '裝什麼溫柔？等天一亮，他也會轉身走掉。',
        8: '別再奢望早晨了——妳根本走不出這扇門！'
      },
      荒謬: {
        4: '靠幾則荒唐故事就想抹掉過去？可笑至極。',
        5: '把自己關進這座空城裡，妳以為舊傷就不會再痛了嗎？',
        6: '高牆外面只有漆黑一片，這裡根本沒有妳要的黎明！',
        7: '快看看鏡子啊，不管換上多白的禮服，妳都洗不掉那一晚的影子。',
        8: '這座城堡馬上就要塌了，看妳還拿什麼保護自己！'
      }
    },
    winReactions: [
      '莉莉絲：……聽見了嗎！這才是我願意相信的話！',
      '心魔・德古拉：嘖……區區幾句話，別想動搖這座牢籠！',
      '莉莉絲：我們擋下來了！繼續，別讓他的聲音蓋過你！'
    ],
    streakSupportReactions: [
      '莉莉絲：黑霧裂開了！把這一頁也接下去——我還在你身邊！',
      '莉莉絲：別鬆手，把你的聲音傳過來——我們一定能撐過去！'
    ],
    loseReactions: [
      '心魔・德古拉：就這點力氣？根本壓不住她心底的恐懼！',
      '莉莉絲：沒關係……深呼吸，下一次我們一定能擋住！'
    ],
    finalRebuttal: {
      kicker: 'FINAL REBUTTAL · 以記憶擊碎謊言',
      prompt: '住口！就算砸碎黑霧又怎樣？妳比誰都清楚——曾經坐下來溫柔聽妳說話的人，全都只在盤算著利用妳！除了這座漆黑古堡，世上沒有任何人真正站在妳這邊！',
      choices: [
        {
          id: 'hide_castle',
          text: '別怕，只要永遠留在古堡裡，門外的一切就傷不到妳。',
          correct: false,
          tauntLine: '哈哈哈哈！聽見沒？連他也想把妳永遠鎖在這裡！那跟我有什麼兩樣！'
        },
        {
          id: 'shatter_lie',
          text: '那份披著溫柔外衣的虛偽早就留在了暴雨裡——今晚坐在對面的人，手裡沒有筆記本，也沒有索取過半點回報。',
          correct: true,
          breakLine: '……黑霧徹底碎開了！那道一直壓在胸口的聲音終於消失了——說書人，我們真的把德古拉趕出去了！'
        },
        {
          id: 'forget_past',
          text: '過去的事已經結束了，把那些痛全忘掉就好。',
          correct: false,
          tauntLine: '忘掉？靠幾句輕飄飄的安慰就能抹平傷口嗎？別拿謊話敷衍她！'
        }
      ]
    },
    defeatEnd: {
      id: 'end_wings',
      kind: 'normal',
      badge: 'ENDING 3 — 比翼雙飛',
      title: '比翼雙飛',
      subtitle: '心魔戰敗結局 · 不再孤單的長眠',
      theme: 'stay',
      rose: 'twin',
      petals: 30,
      lines: [
        '翻湧的黑霧吞沒了壁爐僅存的火光。你與莉莉絲抵擋不住心魔的重量，雙雙倒在石磚上。',
        '但這一次，她沒有發抖，也沒有縮回門後。',
        '意識沉入黑暗前，她主動挪近身子，將微涼的手指與你緊緊交握。',
        '沒關係，至少這一次不是我一個人。如果還有來生……再替我講故事吧。'
      ]
    }
  };

  // ===========================================================================
  // 現實層真相檔案（資料一～五：精煉易讀短段落，告別大綱堆砌）
  // ===========================================================================
  const TRUTH_DOSSIER = [
    {
      code: 'FILE 01 / 05',
      title: '資料一：停在十五歲的門鎖',
      tag: '早期創傷',
      paragraphs: [
        '個案在十五歲遭遇林間侵害。儘管嫌犯獲判無期徒刑，噩夢並未就此結束。',
        '她開始深信自己不再乾淨，辦理休學後，將登門探望的同學一次次擋在緊閉的房門外。',
        '一年後雙親車禍驟逝。在諮商尚未打開心防前，整棟房子只剩下她一個人。'
      ]
    },
    {
      code: 'FILE 02 / 05',
      title: '資料二：夜班燈火與交換',
      tag: '防衛與謀生',
      paragraphs: [
        '十八歲那年，積蓄見底的她為了活下去，找了便利商店的深夜打工。',
        '她很快發現，只要表現得脆弱順從，身邊的男性便會對她格外寬容。',
        '為了生存也為了麻痺恐懼，她陷入短暫的關係交易——直到一名特別的客人走進店裡。'
      ]
    },
    {
      code: 'FILE 03 / 05',
      title: '資料三：共感背後的筆記',
      tag: '二次創傷',
      paragraphs: [
        '那名客人是兼職寫犯罪小說的心理醫師。他從不越界碰她，只陪她看電影聊天，甚至跟著落淚。',
        '她生平第一次動了真心，停掉過去的交易，盛裝赴約向對方表明心意。',
        '男人卻開心地說要把她的經歷寫成小說——原來每一次傾聽，都只是循線找來的取材。',
        '她忍住巴掌，用最冷酷的違心話推開他，轉身衝進暴雨裡泣不成聲。'
      ]
    },
    {
      code: 'FILE 04 / 05',
      title: '資料四：破門後的微弱聲音',
      tag: '求生破口',
      paragraphs: [
        '那夜之後，她徹底放棄生活，反鎖家門拒絕所有關心，打算就這樣安靜耗盡氣力。',
        '數週後因異味引來通報，員警破門進入暗房，在角落發現奄奄一息的她。',
        '在走廊白光灑落的一瞬，她憑最深處的本能，從乾裂唇間擠出了一聲極輕的：救命……'
      ]
    },
    {
      code: 'FILE 05 / 05',
      title: '資料五：意識連結與說書人',
      tag: '結案紀錄',
      paragraphs: [
        '急救保住了性命，但極高的尋死風險讓醫院決定啟用最新的「意識連結療法」。',
        '系統將創傷溫和轉譯為哥德吸血鬼古堡，由封存醫師記憶的你潛入其中，單純陪她把故事講完。',
        '八個夜晚已經走過，監測波形歸於平穩——她終於準備好自己睜開眼睛。'
      ]
    }
  ];

  // ===========================================================================
  // 第六夜元敘事碎屏事件
  // ===========================================================================
  const FAKE_CREDITS_EVENT = {
    staffRoll: [
      { role: '原作企劃・劇本', name: '莉莉絲的織夢室企劃組' },
      { role: '視覺美術・動畫指導', name: '哥德古堡平塗工坊' },
      { role: '程式與互動演出', name: '意識連結互動引擎' },
      { role: '音效與氛圍設計', name: '壁爐與雨聲採集室' },
      { role: '特別感謝', name: '每一位曾在深夜停下來傾聽的說書人' }
    ],
    thankYouTitle: '謝謝遊玩',
    thankYouSub: 'THANK YOU FOR PLAYING',
    freezeDialogue: [
      { speaker: '你', text: '……' },
      { speaker: '你', text: '……' },
      { speaker: '你', text: '還沒有結束！' },
      { speaker: '你', text: '門外根本沒有天空也沒有盡頭——這裡不可能是終點。她還在裡面等著，我絕不能停在這裡！' }
    ],
    crackLines: [
      '裂開了一道縫……後面有微弱的聲音！',
      '再裂開一點……不能就這樣停下來！',
      '我聽見她的聲音了——不要就這樣結束！',
      '快碎了！再一下，把眼前這道牆徹底打破！'
    ],
    invitationReward: {
      skillId: 'draw8',
      title: '被撕碎的舞會邀請函',
      kicker: '獲得特殊遺留物',
      ability: '使用後立即將手邊故事書補齊至 8 本',
      sealedDesc: '從碎裂的黑暗背後飄落出殘破的燙金信封，封口鬆開，裡面折著一張紙條。',
      letterText: '救救我……',
      letterSub: '顫抖寫下的字跡被淚水暈開一角。古堡外的虛無是假的，她還在第六夜等你回去。'
    }
  };

  // ===========================================================================
  // 真結局二電影級過場（銜接 15 秒 POV 影片 true-end2-pov.mp4）＋ 雙真結局正式片尾
  // ===========================================================================
  const TRUE_END_CINEMA = {
    wakeEpilogueBeats: [
      { speaker: '旁白', text: '你輕輕托起她微涼的左手，將銀色指環緩緩套進無名指。', scene: 'ring_moved', cam: 'full' },
      { speaker: '旁白', text: '最後一頁終於翻完了。爐火還亮著，她卻望著指間微光怔住，紅眸裡瞬間蓄滿壓不住的淚水，指尖輕輕顫了一下。', scene: 'ring_moved', cam: 'full' },
      { speaker: '莉莉絲', text: '……果然，講完這一頁就要天亮了呢。', scene: 'ring_moved', cam: 'full' },
      { speaker: '莉莉絲', text: '本來以為……已經做好心理準備了。可真的到了這一刻，眼淚還是停不下來。', scene: 'ring_moved', cam: 'full' },
      { speaker: '你', text: '別怕。門外的陽光，沒有想像中那麼刺眼。', scene: 'ring_moved', cam: 'full' },
      { speaker: '旁白', text: '聽見你的聲音，她慢慢闔上雙眼。滾燙的淚珠沿著蒼白臉頰滑落，唇角卻彎起這八個夜晚以來最安靜、也最溫柔的一抹笑。', scene: 'ring_smile', cam: 'full' },
      { speaker: '莉莉絲', text: '嗯。這一次，我自己走出去試試看。', scene: 'ring_smile', cam: 'full' },
      { speaker: '莉莉絲', text: '……這八個夜晚，謝謝你一直坐在壁爐對面聽我說話。再見了，說書人。', scene: 'ring_smile', cam: 'full' },
      { speaker: '旁白', text: '溫熱的白光從高窗無聲蔓延，將壁爐、紅毯與最後一抹含淚的笑意輕柔吞沒。', scene: 'wake_bedside', cam: 'bedside', whiteFade: true },
      { speaker: '旁白', text: '壁爐的微響漸漸化作耳畔規律低沉的監測滴答聲，潔淨冰涼的消毒水氣味鑽入鼻腔。', scene: 'wake_bedside', cam: 'bedside' },
      { speaker: '旁白', text: '清晨微風輕輕掀起病房窗邊的白簾，玻璃花瓶裡一朵藍玫瑰靜靜舒展。太陽穴仍貼著感測電極。', scene: 'wake_bedside', cam: 'bedside' },
      { speaker: '旁白', text: '所有現實記憶徹底歸位——你確實是心理科的實習醫師，自願接上意識連結儀器，只為搶救那名反鎖房門、險些耗盡氣力的女患者。', scene: 'wake_bedside', cam: 'bedside' },
      { speaker: '你', text: '……已經結束了嗎？', scene: 'wake_bedside', cam: 'bedside' },
      { speaker: '旁白', text: '你徹底張開雙眼、緩緩轉過頭去——這才注意到隔著儀器與白色隔簾的病床上，一名黑髮黑瞳的女孩正安靜坐起身，與你四目相對。', scene: 'wake_full', cam: 'full', whiteFade: true },
      { speaker: '旁白', text: '你的呼吸驟然一滯——那張蒼白而清澈的臉龐，竟然就是這六個夜晚以來，反覆出現在你夢裡的那名少女。', scene: 'wake_full', cam: 'full' },
      { speaker: '旁白', text: '沒有銀白長髮，沒有紅眸，也沒有深紫古堡。直到這一刻，所有零碎的夢境才無聲地拼成了一個人。', scene: 'wake_full', cam: 'full' },
      { speaker: '旁白', text: '兩人對上視線的那一瞬間，她怔了半拍，隨即唇角微微彎起一抹安靜而真實的笑意。', scene: 'wake_full', cam: 'full' },
      { speaker: '莉莉絲', text: '……謝謝你，說書人。', scene: 'wake_full', cam: 'full' },
      { speaker: '旁白', text: '話音剛落，連結室的自動門猛然滑開，幾名穿著白袍的同事快步圍到你的儀器旁。', scene: 'wake_full', cam: 'full' },
      { speaker: '同事', text: '太好了，你終於醒了！腦波跟血壓都很穩定——有沒有頭暈，還是記不清剛才的連結過程？', scene: 'wake_full', cam: 'full' },
      { speaker: '同事', text: '確認沒大礙的話，先跟我們去一趟院長室吧。這次療法很成功，得趕緊填寫報告、向院長說明整個診治情況。', scene: 'wake_full', cam: 'full' },
      { speaker: '旁白', text: '你忍不住回頭看了一眼。病床那頭，好幾位主治醫師與護理師正迅速圍上前確認她的身體情形，白色隔簾緩緩拉了起來。', scene: 'wake_full', cam: 'full' },
      { speaker: '旁白', text: '同事輕拍著你的肩，領你走向明亮忙碌的醫院走廊。隔簾兩側徹底回到各自原本的軌道——那座只屬於兩個人的古堡已經遠去，從這一刻起，你們終究成了不同世界的人。', scene: 'wake_full', cam: 'full' }
    ],
    stayPreBeats: [
      { speaker: '旁白', text: '今晚她全程安靜地聽著，沒有打斷過半個字。' },
      { speaker: '旁白', text: '就在王子即將替公主戴上戒指的前一刻，你停下動作，輕輕闔上了書頁。' },
      { speaker: '你', text: '夠了。' },
      { speaker: '莉莉絲', text: '……故事還沒結束。' },
      { speaker: '你', text: '講完的話，明天我們就見不到了，對吧？' },
      { speaker: '旁白', text: '她猛地別過臉去，聲音輕得幾乎聽不見。' },
      { speaker: '莉莉絲', text: '是啊……你不是一直想走嗎？天亮了，你終於可以回家了。' },
      { speaker: '旁白', text: '平靜得毫無起伏的語氣底下，你清楚聽見了一聲極力壓抑的啜泣。' },
      { speaker: '你', text: '就停在這一頁之前吧。就算外頭再也不會天亮……我也想留在這裡陪妳。' },
      { speaker: '旁白', text: '她怔在原處，望著你伸過來的手，淚水終於沿著蒼白臉頰滑落。' }
    ],
    stayVideoCues: [
      { start: 0.2, end: 2.3, text: '你沒有翻開最後一頁，只是將合上的書輕輕遞向她。' },
      { start: 2.4, end: 4.9, text: '她怔在原地，藏了兩百年的淚水終於沿著臉頰滑落。' },
      { start: 5.0, end: 8.4, text: '冰涼的手指覆上你的掌心——這一次，誰也沒有放開。' },
      { start: 8.5, end: 11.4, text: '她走下那張孤單的扶手椅，張開雙臂朝你靠了過來。' },
      { start: 11.5, end: 15.5, text: '如果天亮意味著告別，那就一同沉進這片黑暗裡，再也不要醒來。' }
    ],
    stayPostStinger: [
      { speaker: '莉莉絲', text: '……對了。明天晚上，還是要講荒謬一點的故事喔。' },
      { speaker: '旁白', text: '爐火輕輕噼啪了一聲。窗外的月亮不再移動，今夜永遠不會天亮了。' }
    ],
    staffRoll: [
      { role: 'STORY & DIRECTION', name: '莉莉絲的織夢室' },
      { role: 'VISUAL ART & CINEMATICS', name: '哥德平塗美術與影像工坊' },
      { role: 'INTERACTIVE ENGINE', name: '故事對決與意識連結系統' },
      { role: 'CHARACTER VOICE', name: 'AivisSpeech: まい（莉莉絲） · VOICEVOX:剣崎雌雄（心魔・德古拉）' },
      { role: 'MUSIC (CC BY 4.0)', name: 'Kevin MacLeod (incompetech.com) — "Darkest Child", "Dark Hallway", "Midnight Tale", "Halls of the Undead", "Bittersweet", "Calmant", "Oppressive Gloom", "The Dread"' },
      { role: 'SPECIAL THANKS', name: '謝謝每一位願意把故事聽到最後的說書人' }
    ],
    trueWakeClosing: {
      kicker: 'TRUE END',
      title: '明天見',
      sub: 'MORNING LIGHT & BLUE ROSE'
    },
    trueStayClosing: {
      kicker: 'HIDDEN END · 永夜',
      title: '一同沉進不會天亮的夜裡',
      sub: 'INTO THE ENDLESS DARK TOGETHER'
    }
  };

  const api = {
    PROLOGUE,
    CLUES,
    DREAMS,
    ESCAPE_SEQUENCE,
    BOSS_DRACULA,
    TRUTH_DOSSIER,
    FAKE_CREDITS_EVENT,
    TRUE_END_CINEMA
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.LILITH = global.LILITH || {};
    global.LILITH.STORY_EVENTS = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
