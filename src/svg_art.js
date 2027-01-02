(function (global) {
  'use strict';

  // TRIGGER 風格粗黑線平塗向量元件庫：玫瑰、月相／太陽徽章、技能圖示、標題與結局剪影

  function roseSVG(variant = 'red', size = 28) {
    const palettes = {
      red: { outer: '#d91e18', mid: '#ff3b4f', core: '#7a0a16', leaf: '#260b42', stroke: '#0a080c' },
      white: { outer: '#f2efe9', mid: '#ffffff', core: '#cbb8d8', leaf: '#3b0f5c', stroke: '#0a080c' },
      blue: { outer: '#228be6', mid: '#66d9ff', core: '#0b3d75', leaf: '#1c2833', stroke: '#0a080c' },
      withered: { outer: '#4b4452', mid: '#675e70', core: '#26212b', leaf: '#221d26', stroke: '#0a080c' }
    };

    if (variant === 'twin') {
      return `
        <svg class="icon-rose twin" width="${size * 1.65}" height="${size}" viewBox="0 0 106 64" aria-hidden="true">
          <g transform="translate(2,0)">${roseInner(palettes.red)}</g>
          <g transform="translate(42,0)">${roseInner(palettes.white)}</g>
        </svg>`;
    }

    const p = palettes[variant] || palettes.red;
    return `
      <svg class="icon-rose ${variant}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        ${roseInner(p)}
      </svg>`;
  }

  function roseInner(p) {
    return `
      <path d="M10 47 L22 39 L17 55 Z" fill="${p.leaf}" stroke="${p.stroke}" stroke-width="3" stroke-linejoin="miter"/>
      <path d="M54 47 L42 39 L47 55 Z" fill="${p.leaf}" stroke="${p.stroke}" stroke-width="3" stroke-linejoin="miter"/>
      <path d="M32 6 L47 16 L54 31 L45 48 L32 54 L19 48 L10 31 L17 16 Z"
        fill="${p.outer}" stroke="${p.stroke}" stroke-width="3.5" stroke-linejoin="miter"/>
      <path d="M32 13 L43 21 L45 35 L32 45 L19 35 L21 21 Z"
        fill="${p.mid}" stroke="${p.stroke}" stroke-width="3" stroke-linejoin="miter"/>
      <path d="M32 19 L39 26 L36 36 L26 35 L25 25 Z"
        fill="${p.outer}" stroke="${p.stroke}" stroke-width="2.8" stroke-linejoin="miter"/>
      <path d="M32 24 L36 29 L31 33 L28 29 Z"
        fill="${p.core}" stroke="${p.stroke}" stroke-width="2.2"/>
    `;
  }

  function roseBudSVG(unlocked = false, variant = 'red', size = 34) {
    if (unlocked) return roseSVG(variant, size);
    return `
      <svg class="icon-rosebud" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 10 L44 26 L40 46 L32 52 L24 46 L20 26 Z"
          fill="#22192c" stroke="#0a080c" stroke-width="3.5"/>
        <path d="M22 44 L14 34 L25 40 Z" fill="#17101f" stroke="#0a080c" stroke-width="2.6"/>
        <path d="M42 44 L50 34 L39 40 Z" fill="#17101f" stroke="#0a080c" stroke-width="2.6"/>
        <path d="M32 14 L36 28 L32 42 L28 28 Z" fill="#3b2b4a" stroke="#0a080c" stroke-width="2.2"/>
      </svg>`;
  }

  // 壞結局專屬：紅玫瑰＋莉莉絲洋紅大蝴蝶結徽章
  function badEndEmblemSVG() {
    return `
      <svg class="badend-emblem" width="160" height="148" viewBox="0 0 160 148" aria-hidden="true">
        <!-- 洋紅大蝴蝶結（莉莉絲標誌色） -->
        <path d="M80 92 L24 66 L14 102 L48 112 L80 98 Z" fill="#b5179e" stroke="#0a080c" stroke-width="4" stroke-linejoin="miter"/>
        <path d="M80 92 L136 66 L146 102 L112 112 L80 98 Z" fill="#b5179e" stroke="#0a080c" stroke-width="4" stroke-linejoin="miter"/>
        <path d="M68 100 L44 142 L66 134 L76 104 Z" fill="#8b0e78" stroke="#0a080c" stroke-width="4"/>
        <path d="M92 100 L116 142 L94 134 L84 104 Z" fill="#8b0e78" stroke="#0a080c" stroke-width="4"/>
        <polygon points="68,86 92,86 96,104 64,104" fill="#d628a7" stroke="#0a080c" stroke-width="4"/>
        <!-- 上方紅玫瑰 -->
        <g transform="translate(36, 4) scale(1.38)">
          ${roseInner({ outer: '#d91e18', mid: '#ff3b4f', core: '#7a0a16', leaf: '#260b42', stroke: '#0a080c' })}
        </g>
      </svg>`;
  }

  // 左上／章節轉場用：月相徽章（1–8 漸圓，內嵌於 TRIGGER 剪影月相框中央圓孔）與白天太陽剪影徽章
  function moonBadgeSVG(phase = 1, size = 56) {
    // phase 1..8: 1 = thin crescent, 8 = full moon
    const p = Math.max(1, Math.min(8, phase));
    let moonShape = '';
    if (p === 8) {
      moonShape = `<circle cx="32" cy="32" r="18" fill="#f2efe9" stroke="#0a080c" stroke-width="2.5"/>`;
    } else {
      const shadowOffset = 8.5 + (p - 1) * 4.2;
      const maskId = `moonMask_${p}_${Math.floor(Math.random() * 10000)}`;
      moonShape = `
        <defs>
          <mask id="${maskId}">
            <rect width="64" height="64" fill="black"/>
            <circle cx="32" cy="32" r="18" fill="white"/>
            <circle cx="${(32 - shadowOffset).toFixed(1)}" cy="30" r="17.2" fill="black"/>
          </mask>
        </defs>
        <circle cx="32" cy="32" r="18" fill="#230b38"/>
        <circle cx="32" cy="32" r="18" fill="#f2efe9" mask="url(#${maskId})"/>
      `;
    }
    return `
      <span class="ui-moon-badge" style="width:${size}px;height:${size}px" aria-hidden="true">
        <svg class="badge-svg moon ui-moon-core" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="#0a080c"/>
          ${moonShape}
        </svg>
        <img class="ui-moon-frame-overlay" src="./assets/ui/ui-moon-frame.webp" alt="">
      </span>`;
  }

  function sunBadgeSVG(size = 56) {
    return `
      <span class="ui-sun-badge" style="width:${size}px;height:${size}px" aria-hidden="true">
        <img class="badge-img sun-emblem-img" src="./assets/ui/ui-sun-emblem.webp" width="${size}" height="${size}" alt="">
      </span>`;
  }

  // 四張遺留物 TRIGGER 極簡剪影圖示
  function skillIconSVG(iconKey, size = 28) {
    const map = {
      invitation: 'ui-relic-invitation.webp',
      bloodbag: 'ui-relic-bloodbag.webp',
      bookmark: 'ui-relic-bookmark.webp',
      mask: 'ui-relic-beakmask.webp'
    };
    const file = map[iconKey];
    if (file) {
      return `<img class="ui-relic-icon" src="./assets/ui/${file}" width="${size}" height="${size}" alt="" aria-hidden="true">`;
    }
    return roseSVG('red', size);
  }

  // 標題畫面背景：城堡剪影＋巨大白月＋紅毯盡頭的莉莉絲背影（不自創標題）
  function titleBackdropSVG() {
    return `
      <svg class="title-art-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="900" fill="#0d0716"/>
        <!-- 深紫平塗天空切面 -->
        <polygon points="0,0 1600,0 1600,620 0,680" fill="#2c0c47"/>
        <polygon points="0,340 1600,250 1600,650 0,700" fill="#3b0f5c"/>
        <!-- 巨大白月（右上偏中） -->
        <circle cx="1090" cy="310" r="225" fill="#f2efe9" stroke="#0a080c" stroke-width="8"/>
        <path d="M885 405 A225 225 0 0 0 1295 405 L1260 445 A210 210 0 0 1 920 445 Z" fill="#d91e18"/>
        <!-- 哥德城堡剪影 -->
        <path d="M0 900 L0 360 L65 210 L110 360 L155 360 L195 160 L235 360 L300 360 L340 280 L380 360 L490 420 L530 220 L575 420 L650 470 L650 900 Z" fill="#0a080c"/>
        <path d="M1600 900 L1600 320 L1520 150 L1470 330 L1405 330 L1355 120 L1305 340 L1235 380 L1190 250 L1145 410 L1020 470 L1020 900 Z" fill="#0a080c"/>
        <!-- 遠景拱門剪影 -->
        <path d="M620 900 L620 510 Q835 390 1050 510 L1050 900 Z" fill="#170924" stroke="#0a080c" stroke-width="8"/>
        <!-- 地板與延伸至遠端的紅毯 -->
        <polygon points="0,680 1600,680 1600,900 0,900" fill="#12091c"/>
        <polygon points="755,680 915,680 1230,900 440,900" fill="#a8121f" stroke="#0a080c" stroke-width="6"/>
        <polygon points="775,680 895,680 1165,900 505,900" fill="#d91e18"/>
        <!-- 紅毯盡頭：莉莉絲背影剪影（低雙馬尾＋蝙蝠翼披肩＋洋紅大蝴蝶結） -->
        <g transform="translate(835, 510)">
          <!-- 低雙馬尾剪影 -->
          <path d="M-28 48 C-56 76, -68 128, -50 170 C-36 146, -24 116, -20 82 Z" fill="#d0dae5" stroke="#0a080c" stroke-width="5"/>
          <path d="M28 48 C56 76, 68 128, 50 170 C36 146, 24 116, 20 82 Z" fill="#d0dae5" stroke="#0a080c" stroke-width="5"/>
          <!-- 紅玫瑰髮飾 -->
          <circle cx="-26" cy="54" r="9" fill="#d91e18" stroke="#0a080c" stroke-width="3.5"/>
          <circle cx="26" cy="54" r="9" fill="#d91e18" stroke="#0a080c" stroke-width="3.5"/>
          <!-- 頭部剪影 -->
          <circle cx="0" cy="34" r="24" fill="#d0dae5" stroke="#0a080c" stroke-width="5"/>
          <!-- 蝙蝠翼鋸齒黑披肩 -->
          <path d="M-26 60 L-58 96 L-36 92 L-42 114 L-16 102 L0 120 L16 102 L42 114 L36 92 L58 96 L26 60 Z" fill="#18151f" stroke="#0a080c" stroke-width="5"/>
          <!-- 花瓣裙擺 -->
          <path d="M-22 104 L-44 166 L-24 156 L-12 174 L0 160 L12 174 L24 156 L44 166 L22 104 Z" fill="#4a1472" stroke="#0a080c" stroke-width="5"/>
          <!-- 洋紅大蝴蝶結 -->
          <polygon points="0,78 -24,66 -20,90" fill="#d628a7" stroke="#0a080c" stroke-width="3.5"/>
          <polygon points="0,78 24,66 20,90" fill="#d628a7" stroke="#0a080c" stroke-width="3.5"/>
          <circle cx="0" cy="78" r="5" fill="#9e1787" stroke="#0a080c" stroke-width="2.5"/>
        </g>
      </svg>`;
  }

  // 夜晚場景特殊前景（Studio TRIGGER 銳利極簡剪影向量：第 6 夜監牢尖槍鐵欄、第 7 夜織夢室稜角管線與碎鏡脈衝、第 8 夜舞會尖拱與落瓣）
  function nightOverlaySVG(sceneKey) {
    if (sceneKey === 'cell') {
      return `
        <svg class="scene-arch-svg cell-bars" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <g fill="#0a080c">
            <!-- 左右不對稱透視粗鐵欄與哥德尖槍飾 -->
            <polygon points="32,0 64,0 58,900 24,900"/>
            <polygon points="148,0 174,0 168,900 142,900"/>
            <polygon points="260,0 278,0 274,900 256,900" opacity="0.86"/>
            <polygon points="1322,0 1340,0 1344,900 1326,900" opacity="0.86"/>
            <polygon points="1426,0 1452,0 1458,900 1432,900"/>
            <polygon points="1536,0 1568,0 1576,900 1542,900"/>
            <!-- 橫向斷裂鎖鏈剪影橫樑 -->
            <polygon points="0,84 316,96 308,116 0,108"/>
            <polygon points="1600,84 1284,96 1292,116 1600,108"/>
            <!-- 尖槍菱形槍頭剪影 -->
            <polygon points="48,136 30,104 48,72 66,104"/>
            <polygon points="161,134 146,104 161,76 176,104"/>
            <polygon points="1439,134 1424,104 1439,76 1454,104"/>
            <polygon points="1552,136 1534,104 1552,72 1570,104"/>
          </g>
          <!-- 極細緋紅銳邊反光（呼應 TRIGGER 高反差） -->
          <g fill="#d91e18" opacity="0.72">
            <polygon points="62,0 66,0 60,900 57,900"/>
            <polygon points="1534,0 1538,0 1543,900 1540,900"/>
            <polygon points="0,108 308,116 306,120 0,112"/>
            <polygon points="1600,108 1292,116 1294,120 1600,112"/>
          </g>
        </svg>`;
    }
    if (sceneKey === 'chamber') {
      return `
        <svg class="scene-arch-svg chamber-pipes" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <!-- 銳利幾何切角意識管線剪影（去圓滑曲線，統一 TRIGGER 俐落折線語言） -->
          <g fill="#0a080c">
            <polygon points="0,0 320,0 245,96 112,132 0,118"/>
            <polygon points="0,152 138,166 268,122 365,0 392,0 282,140 142,188 0,176"/>
            <polygon points="1600,0 1280,0 1355,96 1488,132 1600,118"/>
            <polygon points="1600,152 1462,166 1332,122 1235,0 1208,0 1318,140 1458,188 1600,176"/>
          </g>
          <!-- 精神世界電光青碎鏡折線與心電脈衝 -->
          <g fill="none" stroke="#38e8ff" stroke-width="3" opacity="0.88">
            <polyline class="cyan-wave" points="1318,214 1364,214 1382,174 1398,248 1418,196 1434,214 1564,214"/>
            <polyline points="0,148 136,162 266,118 360,0"/>
            <polyline points="1600,148 1464,162 1334,118 1240,0"/>
          </g>
          <g fill="#38e8ff" opacity="0.9">
            <polygon points="1496,154 1506,164 1496,174 1486,164"/>
            <polygon points="1528,158 1534,164 1528,170 1522,164" opacity="0.55"/>
            <polygon points="96,214 106,224 96,234 86,224"/>
          </g>
          <g fill="#f2efe9" opacity="0.85">
            <polygon points="1248,58 1272,44 1262,74"/>
            <polygon points="348,62 326,48 336,78"/>
          </g>
        </svg>`;
    }
    if (sceneKey === 'ballroom') {
      return `
        <svg class="scene-arch-svg ballroom-arch" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <!-- 哥德尖拱剪紙大剪影（俐落幾何切面＋緋紅銳線＋極簡浮瓣剪影） -->
          <path d="M0 0 L330 0 L240 124 L152 276 L72 440 L0 548 Z" fill="#0a080c" opacity="0.9"/>
          <path d="M1600 0 L1270 0 L1360 124 L1448 276 L1528 440 L1600 548 Z" fill="#0a080c" opacity="0.9"/>
          <path d="M294 0 L212 114 L126 264 L52 420 L0 500" fill="none" stroke="#d91e18" stroke-width="4.5"/>
          <path d="M1306 0 L1388 114 L1474 264 L1548 420 L1600 500" fill="none" stroke="#d91e18" stroke-width="4.5"/>
          <path d="M266 0 L188 108 L104 252 L34 402 L0 458" fill="none" stroke="#f2efe9" stroke-width="2" opacity="0.55"/>
          <path d="M1334 0 L1412 108 L1496 252 L1566 402 L1600 458" fill="none" stroke="#f2efe9" stroke-width="2" opacity="0.55"/>
          <!-- 角落極簡剪影玫瑰瓣點綴 -->
          <g fill="#d91e18">
            <polygon points="172,188 194,174 202,196 180,206"/>
            <polygon points="1428,188 1406,174 1398,196 1420,206"/>
            <polygon points="94,358 114,348 118,366 98,372" fill="#f2efe9" opacity="0.8"/>
            <polygon points="1506,358 1486,348 1482,366 1502,372" fill="#f2efe9" opacity="0.8"/>
          </g>
        </svg>`;
    }
    return '';
  }

  // 結局背景剪影（真結局・醒來：病房晨光窗框；真結局・留下：舞會雙人剪影）
  function endingBackdropSVG(theme) {
    if (theme === 'wake') {
      return `
        <svg class="ending-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="1600" height="900" fill="#f7f5f0"/>
          <!-- 晨光斜射窗影（反轉白底黑線風格） -->
          <polygon points="940,0 1600,0 1600,900 560,900" fill="#e9f1f7"/>
          <polygon points="1080,60 1520,60 1520,640 1080,640" fill="#ffffff" stroke="#0a080c" stroke-width="6"/>
          <line x1="1300" y1="60" x2="1300" y2="640" stroke="#0a080c" stroke-width="5"/>
          <line x1="1080" y1="350" x2="1520" y2="350" stroke="#0a080c" stroke-width="5"/>
          <!-- 飄起的白簾線條 -->
          <path d="M1080 60 C1140 240, 1020 430, 1090 660 L1045 660 L1045 60 Z" fill="#dce7f2" stroke="#0a080c" stroke-width="4"/>
          <!-- 窗台與玻璃花瓶剪影 -->
          <rect x="1040" y="640" width="510" height="24" fill="#0a080c"/>
          <path d="M1190 640 L1200 560 L1234 560 L1244 640 Z" fill="#cfe8ff" stroke="#0a080c" stroke-width="4"/>
          <line x1="1217" y1="560" x2="1217" y2="510" stroke="#0a080c" stroke-width="4"/>
          <circle cx="1217" cy="498" r="18" fill="#228be6" stroke="#0a080c" stroke-width="4"/>
        </svg>`;
    }
    if (theme === 'stay') {
      return `
        <svg class="ending-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="1600" height="900" fill="#24093b"/>
          <circle cx="1180" cy="290" r="210" fill="#f2efe9" stroke="#0a080c" stroke-width="8" opacity="0.22"/>
          <!-- 舞會拱窗剪影 -->
          <path d="M980 900 L980 310 Q1180 120 1380 310 L1380 900 Z" fill="#3b0f5c" stroke="#0a080c" stroke-width="6"/>
          <!-- 舞會雙人剪影 -->
          <g transform="translate(1180, 495)" fill="#0a080c">
            <circle cx="-36" cy="24" r="22"/>
            <path d="M-64 58 L-10 58 L-4 220 L-72 220 Z"/>
            <circle cx="34" cy="42" r="20"/>
            <path d="M14 70 L58 70 L94 220 L-12 220 Z"/>
            <path d="M52 58 C78 88, 86 130, 72 162" stroke="#0a080c" stroke-width="14" stroke-linecap="square" fill="none"/>
          </g>
        </svg>`;
    }
    return '';
  }

  // 序章・監牢審判：黑斗篷鳥嘴面具剪影＋鐵欄（摘下面具前遮住莉莉絲真容）
  function prologueMaskSilhouetteSVG() {
    return `
      <svg class="prologue-mask-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="900" fill="#0c0812"/>
        <!-- 地牢石拱與微弱高窗月光 -->
        <polygon points="0,0 1600,0 1600,720 0,720" fill="#170d24"/>
        <polygon points="560,0 1040,0 1180,900 420,900" fill="#231036"/>
        <rect x="690" y="38" width="220" height="128" fill="#d8d2e2" stroke="#0a080c" stroke-width="8"/>
        <line x1="745" y1="38" x2="745" y2="166" stroke="#0a080c" stroke-width="10"/>
        <line x1="800" y1="38" x2="800" y2="166" stroke="#0a080c" stroke-width="10"/>
        <line x1="855" y1="38" x2="855" y2="166" stroke="#0a080c" stroke-width="10"/>
        <!-- 高大黑斗篷與鳥嘴面具剪影（居高臨下） -->
        <g transform="translate(800, 190)">
          <!-- 寬大黑斗篷 -->
          <path d="M-90 140 L-290 660 L290 660 L90 140 Z" fill="#09070c" stroke="#0a080c" stroke-width="8"/>
          <path d="M-125 180 L-245 480 L-120 440 L-160 640 L160 640 L120 440 L245 480 L125 180 Z" fill="#140d1d" stroke="#0a080c" stroke-width="6"/>
          <!-- 兜帽 -->
          <path d="M0 -10 C-95 10, -120 110, -108 188 L108 188 C120 110, 95 10, 0 -10 Z" fill="#0a080c" stroke="#3b0f5c" stroke-width="4"/>
          <!-- 鳥嘴面具側面剪影 -->
          <path d="M-56 64 C-56 18, 22 14, 52 54 L138 118 L40 134 C2 144, -56 122, -56 64 Z" fill="#1f1b26" stroke="#0a080c" stroke-width="6"/>
          <path d="M46 72 L126 116 L54 118 Z" fill="#120f17"/>
          <!-- 面具護目鏡＋紅眸微光 -->
          <circle cx="8" cy="70" r="20" fill="#0a080c" stroke="#f2efe9" stroke-width="4"/>
          <circle cx="11" cy="70" r="9" fill="#d91e18"/>
          <circle cx="14" cy="67" r="3" fill="#ffffff"/>
          <!-- 斗篷暗紅扣帶 -->
          <polygon points="-32,188 32,188 44,216 -44,216" fill="#7a0a16" stroke="#0a080c" stroke-width="5"/>
        </g>
        <!-- 前景牢房粗鐵欄 -->
        <g fill="#0a080c">
          <rect x="86" y="0" width="28" height="900"/>
          <rect x="256" y="0" width="24" height="900"/>
          <rect x="426" y="0" width="20" height="900" opacity="0.82"/>
          <rect x="1154" y="0" width="20" height="900" opacity="0.82"/>
          <rect x="1320" y="0" width="24" height="900"/>
          <rect x="1486" y="0" width="28" height="900"/>
          <rect x="0" y="138" width="1600" height="16" opacity="0.72"/>
        </g>
      </svg>`;
  }

  // BOSS 戰「心魔・德古拉」邊緣黑霧壓迫剪影（不遮擋莉莉絲本體）
  function bossDraculaSilhouetteSVG() {
    return `
      <svg class="boss-overlay-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 L520 0 L370 110 L440 160 L235 235 L310 310 L120 430 L0 640 Z" fill="#0a080c" opacity="0.9"/>
        <path d="M1600 0 L1080 0 L1230 110 L1160 160 L1365 235 L1290 310 L1480 430 L1600 640 Z" fill="#0a080c" opacity="0.9"/>
        <path d="M0 0 L485 0 L345 104 L405 148 L210 220 L276 290 L98 402 L0 590" fill="none" stroke="#d91e18" stroke-width="5"/>
        <path d="M1600 0 L1115 0 L1255 104 L1195 148 L1390 220 L1324 290 L1502 402 L1600 590" fill="none" stroke="#d91e18" stroke-width="5"/>
        <!-- 上方心魔紅眸微光 -->
        <polygon points="150,118 228,136 174,154" fill="#d91e18"/>
        <polygon points="1450,118 1372,136 1426,154" fill="#d91e18"/>
      </svg>`;
  }

  // 第六夜失敗「離開古堡」：隨奔跑步數越縮越小的古堡微光
  function escapeCastleGlowSVG(step = 0) {
    const scales = [1, 0.54, 0.24];
    const sc = scales[Math.max(0, Math.min(2, step))];
    const glowR = [130, 74, 34][Math.max(0, Math.min(2, step))];
    return `
      <svg class="escape-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="900" fill="#030204"/>
        <!-- 地平線微弱分界 -->
        <line x1="0" y1="500" x2="1600" y2="500" stroke="#181220" stroke-width="2"/>
        <!-- 遠方縮小的古堡與窗燈微光 -->
        <g transform="translate(800, 500) scale(${sc})">
          <circle cx="0" cy="-64" r="${glowR}" fill="#2b0c2e" opacity="0.55"/>
          <path d="M-120 0 L-120 -92 L-92 -156 L-68 -92 L-40 -92 L-22 -184 L0 -108 L22 -184 L40 -92 L68 -92 L92 -156 L120 -92 L120 0 Z"
            fill="#0d0814" stroke="#47214f" stroke-width="4"/>
          <rect x="-12" y="-76" width="24" height="34" fill="#ffd166"/>
          <rect x="-74" y="-62" width="14" height="22" fill="#d91e18"/>
          <rect x="60" y="-62" width="14" height="22" fill="#d91e18"/>
        </g>
      </svg>`;
  }

  // 入夢系統（夢境一～六）：低飽和灰白現代建築線稿（與哥德古堡形成強對比）
  function dreamBackdropSVG(dreamNum = 1) {
    const n = Number(dreamNum) || 1;
    let motif = '';
    if (n === 1) {
      // 反鎖的現代臥室房門＋斜射午後窗光
      motif = `
        <polygon points="0,0 520,0 820,900 0,900" fill="#c7d0d9" opacity="0.45"/>
        <rect x="980" y="90" width="320" height="680" fill="#eef1f5" stroke="#141820" stroke-width="6"/>
        <rect x="1016" y="130" width="248" height="270" fill="none" stroke="#141820" stroke-width="4"/>
        <rect x="1016" y="438" width="248" height="290" fill="none" stroke="#141820" stroke-width="4"/>
        <circle cx="1028" cy="442" r="14" fill="#141820"/>
        <rect x="1018" y="486" width="46" height="14" fill="#d91e18" stroke="#141820" stroke-width="3"/>`;
    } else if (n === 2) {
      // 雨夜空蕩客廳＋桌上兩張並排相框
      motif = `
        <rect x="920" y="80" width="520" height="380" fill="#232a36" stroke="#141820" stroke-width="6"/>
        <line x1="1180" y1="80" x2="1180" y2="460" stroke="#141820" stroke-width="5"/>
        <g stroke="#8da0b8" stroke-width="2" opacity="0.6">
          <line x1="990" y1="110" x2="965" y2="210"/><line x1="1080" y1="150" x2="1055" y2="260"/>
          <line x1="1260" y1="120" x2="1235" y2="230"/><line x1="1360" y1="180" x2="1335" y2="300"/>
        </g>
        <rect x="940" y="560" width="480" height="24" fill="#141820"/>
        <rect x="1040" y="458" width="84" height="102" fill="#e2e7ec" stroke="#141820" stroke-width="5"/>
        <rect x="1152" y="458" width="84" height="102" fill="#e2e7ec" stroke="#141820" stroke-width="5"/>
        <line x1="1054" y1="472" x2="1110" y2="544" stroke="#141820" stroke-width="3" opacity="0.35"/>
        <line x1="1166" y1="472" x2="1222" y2="544" stroke="#141820" stroke-width="3" opacity="0.35"/>`;
    } else if (n === 3) {
      // 凌晨三點便利商店自動門與日光燈條
      motif = `
        <rect x="140" y="70" width="480" height="20" fill="#ffffff" stroke="#141820" stroke-width="4"/>
        <rect x="860" y="70" width="540" height="20" fill="#ffffff" stroke="#141820" stroke-width="4"/>
        <rect x="920" y="150" width="500" height="600" fill="#1f2733" stroke="#141820" stroke-width="6"/>
        <line x1="1170" y1="150" x2="1170" y2="750" stroke="#7f93ad" stroke-width="5"/>
        <rect x="920" y="430" width="500" height="18" fill="#38e8ff" opacity="0.65"/>
        <rect x="920" y="454" width="500" height="10" fill="#d91e18" opacity="0.75"/>`;
    } else if (n === 4) {
      // 柔和落地燈＋拉上的旅館窗簾＋筆記本
      motif = `
        <rect x="1060" y="60" width="380" height="620" fill="#cbd3dc" stroke="#141820" stroke-width="5"/>
        <line x1="1140" y1="60" x2="1140" y2="680" stroke="#8a96a6" stroke-width="4"/>
        <line x1="1250" y1="60" x2="1250" y2="680" stroke="#8a96a6" stroke-width="4"/>
        <line x1="1360" y1="60" x2="1360" y2="680" stroke="#8a96a6" stroke-width="4"/>
        <polygon points="880,230 980,230 1010,330 850,330" fill="#f5e6c8" stroke="#141820" stroke-width="5"/>
        <line x1="930" y1="330" x2="930" y2="740" stroke="#141820" stroke-width="8"/>
        <rect x="884" y="740" width="92" height="16" fill="#141820"/>`;
    } else if (n === 5) {
      // 雨夜霓虹街道與冰冷積水線條
      motif = `
        <rect width="1600" height="900" fill="#181c24"/>
        <rect x="1040" y="120" width="320" height="110" fill="#291220" stroke="#d91e18" stroke-width="5"/>
        <line x1="1080" y1="175" x2="1320" y2="175" stroke="#ff6b86" stroke-width="6"/>
        <g stroke="#64748b" stroke-width="2.5" opacity="0.55">
          <line x1="220" y1="80" x2="160" y2="340"/><line x1="480" y1="40" x2="420" y2="300"/>
          <line x1="820" y1="100" x2="760" y2="380"/><line x1="1220" y1="260" x2="1160" y2="560"/>
          <line x1="1460" y1="140" x2="1400" y2="440"/>
        </g>`;
    } else {
      // 夢境六：緊閉套房被強行撞開的一道走廊白光＋心電監測線
      motif = `
        <rect width="1600" height="900" fill="#12151c"/>
        <polygon points="1160,0 1340,0 1560,900 840,900" fill="#eef6ff" opacity="0.92"/>
        <rect x="1156" y="0" width="184" height="620" fill="#ffffff" stroke="#0a080c" stroke-width="6"/>
        <polyline points="0,780 620,780 660,780 684,710 706,834 732,750 756,780 1600,780"
          fill="none" stroke="#38e8ff" stroke-width="4" opacity="0.8"/>`;
    }

    const baseFill = n >= 5 ? '#181c24' : '#d8dfe6';
    return `
      <svg class="dream-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="900" fill="${baseFill}"/>
        ${motif}
      </svg>`;
  }

  // 假「謝謝遊玩」畫面漸進碎裂紋路（點擊 1–4 下逐層擴張）
  function creditsCrackSVG(crackCount = 0) {
    const c = Math.max(0, Math.min(4, Number(crackCount) || 0));
    if (c === 0) return '';
    let paths = '';
    if (c >= 1) {
      paths += `
        <polyline points="800,450 740,390 675,365 620,280" stroke="#f2efe9" stroke-width="3.5" fill="none"/>
        <polyline points="800,450 865,410 930,435" stroke="#38e8ff" stroke-width="2.5" fill="none"/>`;
    }
    if (c >= 2) {
      paths += `
        <polyline points="800,450 840,545 920,610 1015,720" stroke="#f2efe9" stroke-width="4" fill="none"/>
        <polyline points="740,390 770,295 815,175 845,70" stroke="#f2efe9" stroke-width="3" fill="none"/>
        <polyline points="800,450 715,525 605,580" stroke="#38e8ff" stroke-width="2.8" fill="none"/>`;
    }
    if (c >= 3) {
      paths += `
        <polyline points="800,450 960,340 1140,260 1380,145" stroke="#f2efe9" stroke-width="4.5" fill="none"/>
        <polyline points="800,450 610,430 390,485 170,410" stroke="#f2efe9" stroke-width="4" fill="none"/>
        <polyline points="675,365 540,245 340,120" stroke="#d91e18" stroke-width="3" fill="none"/>
        <polyline points="840,545 785,685 745,860" stroke="#38e8ff" stroke-width="3.2" fill="none"/>`;
    }
    if (c >= 4) {
      paths += `
        <polyline points="800,450 1080,490 1320,570 1580,680" stroke="#f2efe9" stroke-width="5" fill="none"/>
        <polyline points="800,450 530,610 290,740 70,880" stroke="#f2efe9" stroke-width="5" fill="none"/>
        <polyline points="960,340 1060,180 1190,20" stroke="#38e8ff" stroke-width="3.5" fill="none"/>
        <polyline points="610,430 490,310 210,190" stroke="#f2efe9" stroke-width="3.5" fill="none"/>
        <polygon points="782,438 824,428 836,464 790,478 766,460" fill="#0a080c" stroke="#38e8ff" stroke-width="3"/>`;
    }
    return `
      <svg class="credits-crack-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        ${paths}
      </svg>`;
  }

  // 六階段開花玫瑰（0 警戒花苞 → 5 傾心盛放金暈，用於頂欄好感度按鈕與詳情頁）
  function bloomingRoseSVG(stageIndex = 0, size = 34) {
    const st = Math.max(0, Math.min(5, Number(stageIndex) || 0));
    if (st === 0) {
      return `
        <svg class="icon-bloom-rose stage-0" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 12 L42 28 L38 46 L32 52 L26 46 L22 28 Z" fill="#3a1628" stroke="#0a080c" stroke-width="3.5"/>
          <path d="M22 44 L14 35 L25 40 Z" fill="#1e1228" stroke="#0a080c" stroke-width="2.5"/>
          <path d="M42 44 L50 35 L39 40 Z" fill="#1e1228" stroke="#0a080c" stroke-width="2.5"/>
          <path d="M32 16 L36 30 L32 42 L28 30 Z" fill="#6b1a32" stroke="#0a080c" stroke-width="2"/>
        </svg>`;
    }
    if (st === 1) {
      return `
        <svg class="icon-bloom-rose stage-1" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 48 L12 36 L25 41 Z" fill="#260b42" stroke="#0a080c" stroke-width="2.8"/>
          <path d="M46 48 L52 36 L39 41 Z" fill="#260b42" stroke="#0a080c" stroke-width="2.8"/>
          <path d="M32 10 L45 24 L42 46 L32 52 L22 46 L19 24 Z" fill="#9a1326" stroke="#0a080c" stroke-width="3.5"/>
          <path d="M32 15 L39 27 L35 41 L29 41 L25 27 Z" fill="#d91e36" stroke="#0a080c" stroke-width="2.5"/>
          <path d="M32 20 L35 29 L32 35 L29 29 Z" fill="#ff5c77"/>
        </svg>`;
    }
    if (st === 2) {
      return `
        <svg class="icon-bloom-rose stage-2" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 48 L22 39 L18 54 Z" fill="#260b42" stroke="#0a080c" stroke-width="2.8"/>
          <path d="M50 48 L42 39 L46 54 Z" fill="#260b42" stroke="#0a080c" stroke-width="2.8"/>
          <path d="M32 8 L48 20 L48 42 L32 52 L16 42 L16 20 Z" fill="#b8162c" stroke="#0a080c" stroke-width="3.5"/>
          <path d="M32 14 L42 24 L40 40 L32 45 L24 40 L22 24 Z" fill="#e6243c" stroke="#0a080c" stroke-width="2.8"/>
          <path d="M32 21 L37 28 L34 36 L30 36 L27 28 Z" fill="#ff758f" stroke="#0a080c" stroke-width="2"/>
        </svg>`;
    }
    if (st === 3) {
      return roseSVG('red', size);
    }
    if (st === 4) {
      return `
        <svg class="icon-bloom-rose stage-4" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(230,36,60,0.22)"/>
          ${roseInner({ outer: '#e6243c', mid: '#ff5c77', core: '#7a0a16', leaf: '#2e104d', stroke: '#0a080c' })}
          <circle cx="32" cy="29" r="3.5" fill="#ffd166"/>
        </svg>`;
    }
    return `
      <svg class="icon-bloom-rose stage-5" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="rgba(255,209,102,0.24)" stroke="#ffd166" stroke-width="2.4"/>
        ${roseInner({ outer: '#e6243c', mid: '#ff6b86', core: '#ffd166', leaf: '#2e104d', stroke: '#0a080c' })}
        <path d="M32 3 L34 9 L32 11 L30 9 Z M57 22 L53 26 L51 24 L54 20 Z M7 22 L11 26 L13 24 L10 20 Z" fill="#ffd166"/>
      </svg>`;
  }

  // 四王專屬極簡剪影徽章（星星／冰晶／面具／放大鏡）
  function kingIconSVG(kingId, size = 26, unlocked = true) {
    const col = !unlocked
      ? '#6b637c'
      : kingId === 'armel'
        ? '#ff7a45'
        : kingId === 'asha'
          ? '#7ae7ff'
          : kingId === 'luca'
            ? '#c77dff'
            : '#f5b700';
    const acc = !unlocked ? '#362f44' : '#fff5e0';
    if (kingId === 'armel') {
      return `<svg class="king-icon-svg ${unlocked ? 'is-on' : 'is-off'}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><polygon points="16,2 20,12 30,13 22,20 25,30 16,24 7,30 10,20 2,13 12,12" fill="${col}" stroke="#0a080c" stroke-width="2.2"/><circle cx="16" cy="16" r="3" fill="${acc}"/></svg>`;
    }
    if (kingId === 'asha') {
      return `<svg class="king-icon-svg ${unlocked ? 'is-on' : 'is-off'}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><polygon points="16,2 24,10 24,22 16,30 8,22 8,10" fill="${col}" stroke="#0a080c" stroke-width="2.2"/><path d="M16 6V26 M7 11L25 21 M25 11L7 21" stroke="${acc}" stroke-width="2"/></svg>`;
    }
    if (kingId === 'luca') {
      return `<svg class="king-icon-svg ${unlocked ? 'is-on' : 'is-off'}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 12C6 7 10 4 16 4C22 4 26 7 26 12L23 23L16 29L9 23Z" fill="${col}" stroke="#0a080c" stroke-width="2.2"/><polygon points="16,15 26,20 16,23" fill="${acc}" stroke="#0a080c" stroke-width="1.6"/><circle cx="12" cy="13" r="2.2" fill="#0a080c"/><circle cx="20" cy="13" r="2.2" fill="#0a080c"/></svg>`;
    }
    return `<svg class="king-icon-svg ${unlocked ? 'is-on' : 'is-off'}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="14" cy="14" r="9" fill="${col}" stroke="#0a080c" stroke-width="2.4"/><circle cx="14" cy="14" r="5" fill="#181224"/><line x1="20.5" y1="20.5" x2="29" y2="29" stroke="${acc}" stroke-width="4" stroke-linecap="round"/></svg>`;
  }

  // 塔羅書封大圖剪影（佔卡面約 80%、細金邊、4★ 連載隨章節 1..8 動態變化）
  function cardSilhouetteSVG(card) {
    const suit = card.suit || '黑暗';
    const tier = card.tier || 1;
    const ch = Math.max(1, Number(card.serialRead || 0) || 1);
    const palette = {
      黑暗: { fg: '#12051f', hi: '#c77dff', rim: '#f5b700', glow: 'rgba(157,78,221,0.34)' },
      浪漫: { fg: '#1f050d', hi: '#ff6b86', rim: '#ffd166', glow: 'rgba(230,36,60,0.34)' },
      溫暖: { fg: '#200b04', hi: '#ff9248', rim: '#ffd166', glow: 'rgba(255,122,69,0.34)' },
      荒謬: { fg: '#181204', hi: '#f5b700', rim: '#fff0a6', glow: 'rgba(245,183,0,0.32)' }
    }[suit] || { fg: '#12051f', hi: '#c77dff', rim: '#f5b700', glow: 'rgba(157,78,221,0.3)' };

    let art = '';
    if (tier === 4 && card.kingId === 'armel') {
      // 阿梅爾：星星數隨章節遞增 1..8
      let stars = '';
      const pts = [[32,34],[78,28],[54,52],[26,76],[84,72],[58,92],[38,112],[76,108]];
      for (let i = 0; i < Math.min(8, ch); i++) {
        const [sx, sy] = pts[i];
        stars += `<polygon points="${sx},${sy-7} ${sx+2.4},${sy-2} ${sx+7},${sy} ${sx+2.4},${sy+2} ${sx},${sy+7} ${sx-2.4},${sy+2} ${sx-7},${sy} ${sx-2.4},${sy-2}" fill="${palette.rim}"/>`;
      }
      art = `<circle cx="56" cy="70" r="36" fill="${palette.glow}"/><path d="M56 122 L38 78 L56 46 L74 78 Z" fill="${palette.fg}" stroke="${palette.rim}" stroke-width="2"/><circle cx="56" cy="38" r="11" fill="${palette.fg}" stroke="${palette.rim}" stroke-width="2"/>${stars}`;
    } else if (tier === 4 && card.kingId === 'asha') {
      // 雅莎：冰裂逐章擴大
      let cracks = '';
      for (let i = 0; i < Math.min(8, ch); i++) {
        const a = (i * Math.PI) / 4;
        const x2 = (56 + Math.cos(a) * (18 + ch * 3.5)).toFixed(1);
        const y2 = (68 + Math.sin(a) * (18 + ch * 3.5)).toFixed(1);
        cracks += `<line x1="56" y1="68" x2="${x2}" y2="${y2}" stroke="${ch >= 7 ? '#ff6b86' : '#7ae7ff'}" stroke-width="2"/>`;
      }
      art = `<polygon points="56,16 88,46 82,118 30,118 24,46" fill="${palette.fg}" stroke="${ch >= 7 ? '#ff6b86' : '#7ae7ff'}" stroke-width="2.2"/><polygon points="56,28 74,48 56,88 38,48" fill="${palette.glow}"/>${cracks}`;
    } else if (tier === 4 && card.kingId === 'luca') {
      // 路卡：面具逐章龜裂
      let cracks = '';
      if (ch >= 2) cracks += `<polyline points="56,26 52,48 60,68" stroke="#ffd166" stroke-width="2" fill="none"/>`;
      if (ch >= 4) cracks += `<polyline points="52,48 36,60 30,80" stroke="#ff4d6d" stroke-width="2" fill="none"/>`;
      if (ch >= 6) cracks += `<polyline points="60,68 78,56 84,84" stroke="#ffd166" stroke-width="2.2" fill="none"/>`;
      if (ch >= 8) cracks += `<polygon points="48,18 64,18 56,120" fill="rgba(255,245,220,0.45)"/>`;
      art = `<path d="M26 42 C26 22 40 16 56 16 C72 16 86 22 86 42 L78 96 L56 122 L34 96 Z" fill="${palette.fg}" stroke="${palette.hi}" stroke-width="2.2"/><polygon points="56,56 92,76 56,86" fill="${palette.hi}" stroke="#0a080c" stroke-width="2"/><circle cx="43" cy="52" r="5" fill="#e6243c"/><circle cx="67" cy="52" r="5" fill="#e6243c"/>${cracks}`;
    } else if (tier === 4 && card.kingId === 'cindra') {
      // 辛德拉：線索牆紅金網格逐章拼滿
      let web = '';
      const nodes = [[26,34],[86,32],[32,76],[82,74],[56,52],[40,108],[74,108],[56,24]];
      for (let i = 0; i < Math.min(8, ch); i++) {
        const [x1, y1] = nodes[i];
        const [x2, y2] = nodes[(i + 1) % nodes.length];
        web += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 ? '#f5b700' : '#e6243c'}" stroke-width="1.8"/><circle cx="${x1}" cy="${y1}" r="3.2" fill="#ffd166"/>`;
      }
      art = `${web}<circle cx="52" cy="64" r="24" fill="${palette.fg}" stroke="${palette.rim}" stroke-width="3"/><circle cx="52" cy="64" r="16" fill="${palette.glow}"/><line x1="68" y1="80" x2="90" y2="108" stroke="${palette.rim}" stroke-width="6" stroke-linecap="round"/>`;
    } else if (suit === '黑暗') {
      art = `<circle cx="56" cy="58" r="34" fill="${palette.glow}"/><path d="M68 24 A34 34 0 1 0 86 84 A26 26 0 0 1 68 24 Z" fill="${palette.hi}" stroke="${palette.fg}" stroke-width="3"/><path d="M20 124 L36 74 L48 92 L60 66 L74 96 L92 124 Z" fill="${palette.fg}" stroke="${palette.rim}" stroke-width="1.4"/>`;
    } else if (suit === '浪漫') {
      art = `<circle cx="56" cy="60" r="34" fill="${palette.glow}"/><path d="M56 22 L76 38 L84 62 L70 86 L56 96 L42 86 L28 62 L36 38 Z" fill="${palette.hi}" stroke="${palette.fg}" stroke-width="3"/><path d="M56 36 L68 48 L64 72 L48 72 L44 48 Z" fill="${palette.fg}" stroke="${palette.rim}" stroke-width="1.6"/><line x1="56" y1="96" x2="56" y2="124" stroke="${palette.rim}" stroke-width="2.5"/>`;
    } else if (suit === '溫暖') {
      art = `<circle cx="56" cy="66" r="36" fill="${palette.glow}"/><path d="M56 18 C74 42 88 58 88 80 A32 32 0 0 1 24 80 C24 62 35 48 45 36 C45 48 52 54 56 56 C54 42 54 30 56 18 Z" fill="${palette.hi}" stroke="${palette.fg}" stroke-width="3"/><path d="M56 56 C66 68 72 78 72 88 A16 16 0 0 1 40 88 C40 78 46 68 56 56 Z" fill="${palette.rim}"/>`;
    } else {
      art = `<circle cx="56" cy="62" r="34" fill="${palette.glow}"/><polygon points="56,16 66,48 98,58 66,68 56,104 46,68 14,58 46,48" fill="${palette.hi}" stroke="${palette.fg}" stroke-width="3"/><polygon points="56,36 62,54 80,58 62,64 56,82 50,64 32,58 50,54" fill="${palette.fg}"/>`;
    }

    return `<svg class="card-tarot-svg" viewBox="0 0 112 136" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="4" y="4" width="104" height="128" rx="4" fill="none" stroke="${palette.rim}" stroke-width="1.2" opacity="0.45"/>
      ${art}
    </svg>`;
  }

  const api = {
    roseSVG,
    roseBudSVG,
    bloomingRoseSVG,
    kingIconSVG,
    cardSilhouetteSVG,
    badEndEmblemSVG,
    moonBadgeSVG,
    sunBadgeSVG,
    skillIconSVG,
    titleBackdropSVG,
    nightOverlaySVG,
    endingBackdropSVG,
    prologueMaskSilhouetteSVG,
    bossDraculaSilhouetteSVG,
    escapeCastleGlowSVG,
    dreamBackdropSVG,
    creditsCrackSVG
  };

  global.LILITH = global.LILITH || {};
  global.LILITH.SVG = api;
})(typeof window !== 'undefined' ? window : globalThis);
