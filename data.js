/**
 * 春節闖關－童趣繪本版 資料與題庫模組
 * 包含四年段完整隨機題庫與台灣標準直式注音結構
 */
window.LNY_DATA = (() => {
  // 幼幼班：紅色年節道具（8種）
  const TODDLER_RED_ITEMS = [
    { id: "red-lantern", name: "紅燈籠", img: "assets/items/red-lantern.png", isRed: true },
    { id: "red-firecracker", name: "紅鞭炮", img: "assets/items/red-firecracker.png", isRed: true },
    { id: "red-couplet", name: "紅春聯", img: "assets/items/red-couplet.png", isRed: true },
    { id: "red-envelope", name: "大紅包", img: "assets/items/red-envelope.png", isRed: true },
    { id: "red-lion", name: "紅舞獅", img: "assets/items/red-lion.png", isRed: true },
    { id: "red-knot", name: "紅中國結", img: "assets/items/red-knot.png", isRed: true },
    { id: "red-apple", name: "紅蘋果", img: "assets/items/red-apple.png", isRed: true },
    { id: "red-candy", name: "紅糖果", img: "assets/items/red-candy.png", isRed: true },
  ];

  // 幼幼班：非紅色年節干擾物（8種，避開橘/粉紅以免辨色混淆）
  const TODDLER_NONRED_ITEMS = [
    { id: "nonred-ingot", name: "金元寶", img: "assets/items/nonred-ingot.png", isRed: false },
    { id: "nonred-radish", name: "白蘿蔔", img: "assets/items/nonred-radish.png", isRed: false },
    { id: "nonred-dumpling", name: "白水餃", img: "assets/items/nonred-dumpling.png", isRed: false },
    { id: "nonred-pineapple", name: "黃鳳梨", img: "assets/items/nonred-pineapple.png", isRed: false },
    { id: "nonred-mustard", name: "長年菜", img: "assets/items/nonred-mustard.png", isRed: false },
    { id: "nonred-teapot", name: "青花茶壺", img: "assets/items/nonred-teapot.png", isRed: false },
    { id: "nonred-coin", name: "古銅錢", img: "assets/items/nonred-coin.png", isRed: false },
    { id: "nonred-peanut", name: "花生", img: "assets/items/nonred-peanut.png", isRed: false },
  ];

  // 小班：紅包花紋分類（6種花紋，每回合隨機抽3種×2個＝6個紅包）
  const SMALL_ENVELOPE_PATTERNS = [
    { id: "ingot", name: "金元寶", img: "assets/envelopes/env-ingot.png", badgePos: "50% 66%", badgeScale: 1.18 },
    { id: "plum", name: "梅花", img: "assets/envelopes/env-plum.png", badgePos: "50% 64%", badgeScale: 1.16 },
    { id: "lantern", name: "燈籠", img: "assets/envelopes/env-lantern.png", badgePos: "50% 70%", badgeScale: 1.06 },
    { id: "fu", name: "福字", img: "assets/envelopes/env-fu.png", badgePos: "50% 72%", badgeScale: 1.06 },
    { id: "fish", name: "金魚", img: "assets/envelopes/env-fish.png", badgePos: "50% 74%", badgeScale: 1.18 },
    { id: "coin", name: "古銅錢", img: "assets/envelopes/env-coin.png", badgePos: "50% 72%", badgeScale: 1.14 },
  ];

  // 中班：春節記憶翻翻樂（10種圖案，每回合固定隨機抽3組＝6張牌）
  const MIDDLE_MEMORY_POOL = [
    { id: "red-lantern", name: "紅燈籠", img: "assets/items/red-lantern.png" },
    { id: "red-firecracker", name: "紅鞭炮", img: "assets/items/red-firecracker.png" },
    { id: "red-couplet", name: "紅春聯", img: "assets/items/red-couplet.png" },
    { id: "red-envelope", name: "大紅包", img: "assets/items/red-envelope.png" },
    { id: "nonred-ingot", name: "金元寶", img: "assets/items/nonred-ingot.png" },
    { id: "red-lion", name: "紅舞獅", img: "assets/items/red-lion.png" },
    { id: "nian-wave", name: "小年獸", img: "assets/mascots/nian-wave.png" },
    { id: "dish-tangerine", name: "橘子", img: "assets/items/dish-tangerine.png" },
    { id: "dish-niangao", name: "年糕", img: "assets/items/dish-niangao.png" },
    { id: "red-knot", name: "中國結", img: "assets/items/red-knot.png" },
  ];

  // 大班：10題團圓年菜吉祥話（含精準台灣教育部標準直式注音拆分）
  // 每個字格式：{ ch: 國字, syms: [聲母/介音/韻母], tone: '' | 'ˊ' | 'ˇ' | 'ˋ' | '˙' }
  const SENIOR_DISHES_POOL = [
    {
      id: "fish",
      dishName: "魚",
      img: "assets/items/dish-fish.png",
      idiomText: "年年有餘",
      storyLines: [
        "過年吃魚，",
        "祝福大家每年都有滿滿的好運與豐收！",
      ],
      chars: [
        { ch: "年", syms: ["ㄋ", "ㄧ", "ㄢ"], tone: "ˊ" },
        { ch: "年", syms: ["ㄋ", "ㄧ", "ㄢ"], tone: "ˊ" },
        { ch: "有", syms: ["ㄧ", "ㄡ"], tone: "ˇ" },
        { ch: "餘", syms: ["ㄩ"], tone: "ˊ" },
      ],
    },
    {
      id: "tangerine",
      dishName: "橘子",
      img: "assets/items/dish-tangerine.png",
      idiomText: "大吉大利",
      storyLines: [
        "橘子圓圓黃澄澄，「橘」和「吉」同音，",
        "代表吉利好運！",
      ],
      chars: [
        { ch: "大", syms: ["ㄉ", "ㄚ"], tone: "ˋ" },
        { ch: "吉", syms: ["ㄐ", "ㄧ"], tone: "ˊ" },
        { ch: "大", syms: ["ㄉ", "ㄚ"], tone: "ˋ" },
        { ch: "利", syms: ["ㄌ", "ㄧ"], tone: "ˋ" },
      ],
    },
    {
      id: "apple",
      dishName: "蘋果",
      img: "assets/items/red-apple.png",
      idiomText: "平平安安",
      storyLines: [
        "吃紅通通的蘋果，「蘋」和「平」同音，",
        "祝福大家平安健康！",
      ],
      chars: [
        { ch: "平", syms: ["ㄆ", "ㄧ", "ㄥ"], tone: "ˊ" },
        { ch: "平", syms: ["ㄆ", "ㄧ", "ㄥ"], tone: "ˊ" },
        { ch: "安", syms: ["ㄢ"], tone: "" },
        { ch: "安", syms: ["ㄢ"], tone: "" },
      ],
    },
    {
      id: "niangao",
      dishName: "年糕",
      img: "assets/items/dish-niangao.png",
      idiomText: "步步高升",
      storyLines: [
        "吃甜甜的年糕，「糕」和「高」同音，",
        "代表一年比一年長高又進步！",
      ],
      chars: [
        { ch: "步", syms: ["ㄅ", "ㄨ"], tone: "ˋ" },
        { ch: "步", syms: ["ㄅ", "ㄨ"], tone: "ˋ" },
        { ch: "高", syms: ["ㄍ", "ㄠ"], tone: "" },
        { ch: "升", syms: ["ㄕ", "ㄥ"], tone: "" },
      ],
    },
    {
      id: "dumpling",
      dishName: "水餃",
      img: "assets/items/nonred-dumpling.png",
      idiomText: "招財進寶",
      storyLines: [
        "水餃長得像胖胖的金元寶，",
        "吃了就能招來滿滿財運！",
      ],
      chars: [
        { ch: "招", syms: ["ㄓ", "ㄠ"], tone: "" },
        { ch: "財", syms: ["ㄘ", "ㄞ"], tone: "ˊ" },
        { ch: "進", syms: ["ㄐ", "ㄧ", "ㄣ"], tone: "ˋ" },
        { ch: "寶", syms: ["ㄅ", "ㄠ"], tone: "ˇ" },
      ],
    },
    {
      id: "pineapple",
      dishName: "鳳梨",
      img: "assets/items/nonred-pineapple.png",
      idiomText: "好運旺旺來",
      storyLines: [
        "鳳梨台語叫「旺來」，",
        "代表好運氣一直旺旺來！",
      ],
      chars: [
        { ch: "好", syms: ["ㄏ", "ㄠ"], tone: "ˇ" },
        { ch: "運", syms: ["ㄩ", "ㄣ"], tone: "ˋ" },
        { ch: "旺", syms: ["ㄨ", "ㄤ"], tone: "ˋ" },
        { ch: "旺", syms: ["ㄨ", "ㄤ"], tone: "ˋ" },
        { ch: "來", syms: ["ㄌ", "ㄞ"], tone: "ˊ" },
      ],
    },
    {
      id: "radish",
      dishName: "白蘿蔔",
      img: "assets/items/nonred-radish.png",
      idiomText: "好彩頭",
      storyLines: [
        "白蘿蔔台語叫「菜頭」，",
        "代表新年一開始就有好彩頭！",
      ],
      chars: [
        { ch: "好", syms: ["ㄏ", "ㄠ"], tone: "ˇ" },
        { ch: "彩", syms: ["ㄘ", "ㄞ"], tone: "ˇ" },
        { ch: "頭", syms: ["ㄊ", "ㄡ"], tone: "ˊ" },
      ],
    },
    {
      id: "peanut",
      dishName: "花生",
      img: "assets/items/nonred-peanut.png",
      idiomText: "好事發生",
      storyLines: [
        "吃香香的花生，「花生」像「發生」，",
        "祝福每天都有好事情發生！",
      ],
      chars: [
        { ch: "好", syms: ["ㄏ", "ㄠ"], tone: "ˇ" },
        { ch: "事", syms: ["ㄕ"], tone: "ˋ" },
        { ch: "發", syms: ["ㄈ", "ㄚ"], tone: "" },
        { ch: "生", syms: ["ㄕ", "ㄥ"], tone: "" },
      ],
    },
    {
      id: "tangyuan",
      dishName: "湯圓",
      img: "assets/items/dish-tangyuan.png",
      idiomText: "團團圓圓",
      storyLines: [
        "圓滾滾的小湯圓，",
        "代表全家人開開心心團圓在一起！",
      ],
      chars: [
        { ch: "團", syms: ["ㄊ", "ㄨ", "ㄢ"], tone: "ˊ" },
        { ch: "團", syms: ["ㄊ", "ㄨ", "ㄢ"], tone: "ˊ" },
        { ch: "圓", syms: ["ㄩ", "ㄢ"], tone: "ˊ" },
        { ch: "圓", syms: ["ㄩ", "ㄢ"], tone: "ˊ" },
      ],
    },
    {
      id: "candy",
      dishName: "糖果",
      img: "assets/items/dish-candyplate.png",
      idiomText: "甜甜蜜蜜",
      storyLines: [
        "過年吃甜甜的糖果，",
        "祝福新的一年每天都甜甜蜜蜜！",
      ],
      chars: [
        { ch: "甜", syms: ["ㄊ", "ㄧ", "ㄢ"], tone: "ˊ" },
        { ch: "甜", syms: ["ㄊ", "ㄧ", "ㄢ"], tone: "ˊ" },
        { ch: "蜜", syms: ["ㄇ", "ㄧ"], tone: "ˋ" },
        { ch: "蜜", syms: ["ㄇ", "ㄧ"], tone: "ˋ" },
      ],
    },
  ];

  // Fisher-Yates 洗牌
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // 智慧抽題：優先抽出上一輪沒出現過的項目，讓排隊幼兒每次看到新題目
  const lastDrawnMap = {};
  function pickFresh(key, pool, count) {
    const prevIds = new Set(lastDrawnMap[key] || []);
    const fresh = shuffle(pool.filter((item) => !prevIds.has(item.id)));
    const used = shuffle(pool.filter((item) => prevIds.has(item.id)));
    let picked = fresh.slice(0, count);
    if (picked.length < count) {
      picked = picked.concat(used.slice(0, count - picked.length));
    }
    picked = shuffle(picked);
    lastDrawnMap[key] = picked.map((item) => item.id);
    return picked;
  }

  // 渲染台灣標準直排注音 HTML（國字在左，注音緊貼正右側直排，聲調於韻母右側、輕聲於最上方）
  function renderTaiwanZhuyinHTML(chars) {
    return chars
      .map(({ ch, syms, tone }) => {
        const isNeutral = tone === "˙";
        const hasSideTone = tone && !isNeutral;
        const symCount = syms.length;
        const neutralHtml = isNeutral ? `<span class="zy-neutral" aria-hidden="true">˙</span>` : "";
        const symSpans = syms
          .map((s, idx) => {
            const isLast = idx === symCount - 1;
            if (isLast && hasSideTone) {
              return `<span class="zy-sym zy-last">${s}<span class="zy-tone" aria-hidden="true">${tone}</span></span>`;
            }
            return `<span class="zy-sym">${s}</span>`;
          })
          .join("");
        return `
          <span class="zy-char">
            <span class="zy-han">${ch}</span>
            <span class="zy-bopo ${hasSideTone ? "has-tone" : ""} ${isNeutral ? "has-neutral" : ""}" data-count="${symCount}">
              ${neutralHtml}
              <span class="zy-stack">${symSpans}</span>
            </span>
          </span>`;
      })
      .join("");
  }

  // 四關前導繪本故事資料（每段均依語氣明確分行，方便老師流暢朗讀）
  const LEVEL_STORIES = {
    toddler: {
      stars: "★",
      starAria: "難易度一顆星",
      pillClass: "pill-toddler",
      headerTitle: "找紅色年節道具・故事時間",
      storyTitle: "小年獸變勇敢・紅通通的新年！",
      mascot: "assets/mascots/nian-wave.png",
      useReunionBg: false,
      paragraphs: [
        ["以前傳說年獸最怕「紅色」，", "但我們的小年獸最喜歡和小朋友一起過年，牠決定變勇敢！"],
        ['因為過年擺上<strong class="hl-red">「紅色」</strong>的東西，就能招來滿滿的好運和福氣，', "小年獸想和大家一起把家裡佈置得紅通通、喜氣洋洋！"],
        ["可是桌上的過年物品全部混在一起了，", '快從 6 個物品中找出<strong class="hl-red"> 2 個紅色道具</strong>，陪小年獸開心過新年吧！'],
      ],
      previewTitle: "找找這些紅通通的過年道具",
      previewItems: [
        { img: "assets/items/red-lantern.png", name: "紅燈籠" },
        { img: "assets/items/red-firecracker.png", name: "紅鞭炮" },
        { img: "assets/items/red-couplet.png", name: "紅春聯" },
        { img: "assets/items/red-apple.png", name: "紅蘋果" },
      ],
      primaryCta: "聽完故事！開始挑戰 →",
      primaryTarget: "toddler",
    },
    small: {
      stars: "★★",
      starAria: "難易度兩顆星",
      pillClass: "pill-small",
      headerTitle: "紅包花紋分類・故事時間",
      storyTitle: "幫紅包找回家的竹籃！",
      mascot: "assets/mascots/nian-wave.png",
      useReunionBg: false,
      paragraphs: [
        ["新年到了，小年獸準備了 6 種不同花紋的福氣紅包，", "想送給大家當作新年禮物！"],
        ["可是剛剛一陣春風吹過來，", "紅包全部混在一起了，找不到自己的小竹籃！"],
        ["小朋友，請仔細看看竹籃上的花紋圖案，", '從 6 個紅包中點出<strong class="hl-red"> 2 個一樣花紋</strong>的紅包放進竹籃吧！'],
      ],
      previewTitle: "先來認識這 6 種福氣紅包花紋",
      previewItems: SMALL_ENVELOPE_PATTERNS.map((p) => ({ img: p.img, name: p.name })),
      primaryCta: "聽完故事！開始挑戰 →",
      primaryTarget: "small",
    },
    middle: {
      stars: "★★★",
      starAria: "難易度三顆星",
      pillClass: "pill-middle",
      headerTitle: "春節記憶翻翻樂・故事時間",
      storyTitle: "春節寶物藏起來了！",
      mascot: "assets/mascots/nian-wave.png",
      useReunionBg: false,
      paragraphs: [
        ["過年準備了好多熱鬧又喜氣的春節寶物，", "調皮的小年獸把牠們全都藏進紅色的「春」字卡片裡囉！"],
        ["每一種寶物都有兩個好朋友，", "藏在不同的卡片後面，等著小朋友把牠們找出來！"],
        ["每次翻開 2 張卡片、記住圖案的位置，", '只要成功配對<strong class="hl-red"> 2 組好朋友</strong>，最後一組也會開心亮起來過關喔！'],
      ],
      previewTitle: "翻開「春」字卡，找出兩張一樣的寶物好朋友",
      previewMode: "memory-demo",
      primaryCta: "聽完故事！開始挑戰 →",
      primaryTarget: "middle",
    },
    senior: {
      stars: "★★★★",
      starAria: "難易度四顆星",
      pillClass: "pill-senior",
      headerTitle: "團圓年菜吉祥話・故事時間",
      storyTitle: "準備團圓圍爐年夜飯！",
      mascot: "assets/mascots/nian-wave.png",
      useReunionBg: true,
      paragraphs: [
        ["除夕夜到了，小年獸邀請大家一起準備豐盛的團圓年夜飯！", "原來每一道好吃的年菜，都藏著一句祝福大家的新年吉祥話喔！"],
        ['我們先一起到<strong class="hl-red">「年菜小教室」</strong>認識每道年菜代表的好話，', "認識完之後，就可以開始挑戰配對遊戲囉！"],
        ["看一看大大的年菜圖案、直接點選正確的吉祥話，", '完成<strong class="hl-red"> 2 道年菜</strong>端上圍爐圓桌就能開心過好年！'],
      ],
      stepsBadge: ["① 先認識年菜吉祥話", "② 完成 2 題端上圍爐桌"],
      previewTitle: "豐盛團圓年菜搶先看",
      previewItems: [
        { img: "assets/items/dish-fish.png", name: "魚" },
        { img: "assets/items/dish-tangerine.png", name: "橘子" },
        { img: "assets/items/dish-niangao.png", name: "年糕" },
        { img: "assets/items/dish-tangyuan.png", name: "湯圓" },
      ],
      primaryCta: "先認識年菜吉祥話 →",
      primaryTarget: "senior-intro",
      secondaryCta: "直接開始挑戰",
      secondaryTarget: "senior",
    },
  };

  return {
    TODDLER_RED_ITEMS,
    TODDLER_NONRED_ITEMS,
    SMALL_ENVELOPE_PATTERNS,
    MIDDLE_MEMORY_POOL,
    SENIOR_DISHES_POOL,
    LEVEL_STORIES,
    shuffle,
    pickFresh,
    renderTaiwanZhuyinHTML,
  };
})();
