/**
 * 新年春節闖關樂｜主程式控制器
 * 支援電腦、平板、65吋教室觸控大螢幕：全螢幕、純音效、四個年段單回合快速隨機出題
 */
(() => {
  const DATA = window.LNY_DATA;
  const AUDIO = window.LNY_AUDIO;
  const FX = window.LNY_FX;

  const state = {
    currentView: "home",
    currentStoryGrade: "toddler",
    completedGrades: new Set(),
    pendingTimers: [],
    // ★ 找紅色年節道具（六選二）
    toddlerFound: 0,
    toddlerTotal: 2,
    // ★★ 紅包花紋分類（單一竹籃・六選二・單點作答）
    smallTargetPattern: null,
    smallSorted: 0,
    smallTotal: 2,
    // ★★★ 春節記憶翻翻樂（配對2組即自動翻開最後1組過關）
    middleFlipped: [],
    middleMatched: 0,
    middleTotal: 3,
    middleLocked: false,
    // ★★★★ 團圓年菜吉祥話（依序出2題・單點作答）
    seniorQueue: [],
    seniorStep: 0,
    seniorMatched: 0,
    seniorTotal: 2,
    seniorLocked: false,
    seniorMatchedItems: [],
    introIndex: 0,
  };

  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      state.pendingTimers = state.pendingTimers.filter((t) => t !== id);
      fn();
    }, ms);
    state.pendingTimers.push(id);
    return id;
  }

  function clearPendingTimers() {
    state.pendingTimers.forEach((id) => clearTimeout(id));
    state.pendingTimers = [];
  }

  // DOM 參照
  const stageEl = document.getElementById("stage");
  const views = {
    home: document.getElementById("view-home"),
    story: document.getElementById("view-story"),
    toddler: document.getElementById("view-toddler"),
    small: document.getElementById("view-small"),
    middle: document.getElementById("view-middle"),
    "senior-intro": document.getElementById("view-senior-intro"),
    senior: document.getElementById("view-senior"),
  };

  const btnHome = document.getElementById("btn-home");
  const btnReshuffle = document.getElementById("btn-reshuffle");
  const btnSound = document.getElementById("btn-sound");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const iconSoundOff = document.getElementById("icon-sound-off");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const iconFsEnter = document.getElementById("icon-fs-enter");
  const iconFsExit = document.getElementById("icon-fs-exit");

  const victoryModal = document.getElementById("victory-modal");
  const victoryTitle = document.getElementById("victory-title");
  const victorySubtitle = document.getElementById("victory-subtitle");
  const victorySummary = document.getElementById("victory-summary");
  const btnNextChild = document.getElementById("btn-next-child");
  const btnVictoryHome = document.getElementById("btn-victory-home");

  // 輔助：取得元素中心點座標（用於撒花特效）
  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function triggerWiggle(el) {
    el.classList.remove("is-wiggle");
    void el.offsetWidth;
    el.classList.add("is-wiggle");
    setTimeout(() => el.classList.remove("is-wiggle"), 440);
  }

  // ==================== 視圖切換與工具列 ====================
  function showView(name) {
    clearPendingTimers();
    closeVictoryModal();
    state.currentView = name;

    Object.entries(views).forEach(([k, el]) => {
      el.classList.toggle("active", k === name);
    });

    const isHome = name === "home";
    const isIntroOrStory = name === "senior-intro" || name === "story";
    btnHome.classList.toggle("hidden", isHome);
    btnReshuffle.classList.toggle("hidden", isHome || isIntroOrStory);

    const storyData = name === "story" ? DATA.LEVEL_STORIES[state.currentStoryGrade] : null;
    const useReunionBg =
      name === "senior" || name === "senior-intro" || Boolean(storyData && storyData.useReunionBg);
    stageEl.classList.toggle("bg-reunion", useReunionBg);
    stageEl.classList.toggle("bg-spring", !useReunionBg);

    if (name === "story") renderStoryView(state.currentStoryGrade);
    else if (name === "toddler") startToddlerRound();
    else if (name === "small") startSmallRound();
    else if (name === "middle") startMiddleRound();
    else if (name === "senior-intro") renderSeniorIntro();
    else if (name === "senior") startSeniorRound();
  }

  // ==================== 共用繪本前導故事頁 ====================
  const storyPill = document.getElementById("story-pill");
  const storyHeaderTitle = document.getElementById("story-header-title");
  const storyMascotImg = document.getElementById("story-mascot-img");
  const storyTitleEl = document.getElementById("story-title");
  const storyStepsEl = document.getElementById("story-steps");
  const storyParagraphsEl = document.getElementById("story-paragraphs");
  const storyPreviewTitleEl = document.getElementById("story-preview-title");
  const storyPreviewBodyEl = document.getElementById("story-preview-body");
  const btnStoryPrimary = document.getElementById("btn-story-primary");
  const btnStorySecondary = document.getElementById("btn-story-secondary");

  function openLevelStory(grade) {
    state.currentStoryGrade = grade;
    showView("story");
  }

  function renderStoryView(grade) {
    const story = DATA.LEVEL_STORIES[grade];
    if (!story) return;

    storyPill.className = `header-pill ${story.pillClass} star-pill`;
    storyPill.textContent = story.stars;
    storyPill.setAttribute("aria-label", story.starAria);
    storyHeaderTitle.textContent = story.headerTitle;
    storyMascotImg.src = story.mascot;
    storyTitleEl.textContent = story.storyTitle;

    // 步驟引導標籤（第 4 關用）
    if (story.stepsBadge && story.stepsBadge.length > 0) {
      storyStepsEl.innerHTML = story.stepsBadge
        .map((s) => `<span class="story-step-chip">${s}</span>`)
        .join('<span class="story-step-arrow" aria-hidden="true">→</span>');
      storyStepsEl.classList.remove("hidden");
    } else {
      storyStepsEl.innerHTML = "";
      storyStepsEl.classList.add("hidden");
    }

    // 故事段落（每段明確分行，方便老師順讀）
    storyParagraphsEl.innerHTML = story.paragraphs
      .map(
        (lines) =>
          `<p class="story-para">${lines
            .map((line) => `<span class="story-line">${line}</span>`)
            .join("")}</p>`
      )
      .join("");

    // 圖示預覽區
    storyPreviewTitleEl.textContent = story.previewTitle;
    if (story.previewMode === "memory-demo") {
      storyPreviewBodyEl.innerHTML = `
        <div class="story-memory-demo">
          <div class="demo-card-back"><span>春</span></div>
          <div class="demo-card-back"><span>春</span></div>
          <span class="demo-arrow" aria-hidden="true">➜</span>
          <div class="demo-card-pair">
            <div class="demo-card-front"><img src="assets/items/red-lion.png" alt="紅舞獅" draggable="false" /></div>
            <div class="demo-card-front"><img src="assets/items/red-lion.png" alt="紅舞獅" draggable="false" /></div>
          </div>
          <span class="demo-pair-star" aria-hidden="true">★</span>
        </div>
      `;
    } else if (story.previewItems) {
      storyPreviewBodyEl.innerHTML = story.previewItems
        .map(
          (item) => `
            <div class="story-preview-item">
              <img src="${item.img}" alt="${item.name}" draggable="false" />
              <span>${item.name}</span>
            </div>`
        )
        .join("");
    }

    // 底部行動按鈕
    btnStoryPrimary.textContent = story.primaryCta;
    btnStoryPrimary.dataset.target = story.primaryTarget;

    if (story.secondaryCta && story.secondaryTarget) {
      btnStorySecondary.textContent = story.secondaryCta;
      btnStorySecondary.dataset.target = story.secondaryTarget;
      btnStorySecondary.classList.remove("hidden");
    } else {
      btnStorySecondary.classList.add("hidden");
    }
  }

  function updateHomeStamps() {
    document.querySelectorAll("[data-stamp]").forEach((stamp) => {
      const g = stamp.getAttribute("data-stamp");
      stamp.classList.toggle("hidden", !state.completedGrades.has(g));
    });
  }

  function showVictory(grade, title, subtitle, summaryChips = []) {
    state.completedGrades.add(grade);
    updateHomeStamps();

    victoryTitle.textContent = title;
    victorySubtitle.textContent = subtitle;
    if (summaryChips.length > 0) {
      victorySummary.innerHTML = summaryChips
        .map(
          (c) =>
            `<span class="summary-chip"><img src="${c.img}" alt="" /><span>${c.label}</span></span>`
        )
        .join("");
      victorySummary.classList.remove("hidden");
    } else {
      victorySummary.innerHTML = "";
      victorySummary.classList.add("hidden");
    }

    victoryModal.classList.remove("hidden");
    AUDIO.playWin();
    FX.startCelebrationFireworks();
  }

  function closeVictoryModal() {
    victoryModal.classList.add("hidden");
    FX.stopCelebrationFireworks();
  }

  // 共用進度星星繪製
  function renderStarTokens(container, filledCount, totalCount) {
    container.innerHTML = Array.from({ length: totalCount }, (_, i) => {
      const filled = i < filledCount;
      return `<span class="token-dot ${filled ? "filled" : ""}">${filled ? "★" : "○"}</span>`;
    }).join("");
  }

  // ==================== 1. ★ 找紅色年節道具（六選二） ====================
  const toddlerGrid = document.getElementById("toddler-grid");
  const toddlerProgress = document.getElementById("toddler-progress");
  const toddlerNian = document.getElementById("toddler-nian");
  const toddlerPrompt = document.getElementById("toddler-prompt");

  function renderToddlerProgress() {
    toddlerProgress.innerHTML = Array.from({ length: state.toddlerTotal }, (_, i) => {
      const filled = i < state.toddlerFound;
      return `<span class="token-dot ${filled ? "filled" : ""}">${filled ? "★" : "○"}</span>`;
    }).join("");
  }

  function startToddlerRound() {
    state.toddlerFound = 0;
    state.toddlerTotal = 2;

    toddlerNian.src = "assets/mascots/nian-wave.png";
    toddlerNian.classList.remove("is-startled");
    toddlerPrompt.innerHTML = '陪小年獸找出 <strong class="text-red">2 個紅色</strong> 過年道具，一起佈置新年！';

    const reds = DATA.pickFresh("toddler-red", DATA.TODDLER_RED_ITEMS, 2);
    const nonReds = DATA.pickFresh("toddler-nonred", DATA.TODDLER_NONRED_ITEMS, 4);
    const items = DATA.shuffle([...reds, ...nonReds]);

    renderToddlerProgress();
    toddlerGrid.innerHTML = "";

    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toddler-card";
      btn.setAttribute("aria-label", item.name);
      btn.innerHTML = `<img src="${item.img}" alt="${item.name}" draggable="false" />`;

      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-found")) return;

        if (item.isRed) {
          btn.classList.add("is-found");
          const badge = document.createElement("span");
          badge.className = "toddler-check";
          badge.textContent = "✓";
          btn.appendChild(badge);

          state.toddlerFound++;
          renderToddlerProgress();
          AUDIO.playNianRedHit();

          const pt = centerOf(btn);
          FX.spawnBurst(pt.x, pt.y, 28, 7);

          // 小年獸開心歡呼跳起來！
          toddlerNian.src = "assets/mascots/nian-cheer.png";
          toddlerNian.classList.remove("is-startled");
          void toddlerNian.offsetWidth;
          toddlerNian.classList.add("is-startled");

          if (state.toddlerFound >= state.toddlerTotal) {
            toddlerPrompt.innerHTML = "太棒了！家裡佈置得紅通通，小年獸好開心喔！";
            scheduleTimer(() => {
              showVictory(
                "toddler",
                "找紅色道具・闖關成功！",
                "你好棒！陪小年獸找出 2 個紅色過年道具囉！",
                reds.map((r) => ({ img: r.img, label: r.name }))
              );
            }, 650);
          } else {
            const left = state.toddlerTotal - state.toddlerFound;
            toddlerPrompt.innerHTML = `哇！找到紅通通的過年道具，好喜氣喔！再找 <strong class="text-red">${left}</strong> 個！`;
            scheduleTimer(() => {
              if (state.toddlerFound < state.toddlerTotal) {
                toddlerNian.src = "assets/mascots/nian-wave.png";
              }
            }, 1000);
          }
        } else {
          AUDIO.playGentleWrong();
          triggerWiggle(btn);
        }
      });

      toddlerGrid.appendChild(btn);
    });
  }

  // ==================== 2. ★★ 紅包花紋分類（單一竹籃・六選二・直接點選） ====================
  const smallBasketsEl = document.getElementById("small-baskets");
  const smallEnvelopesEl = document.getElementById("small-envelopes");
  const smallProgressEl = document.getElementById("small-progress");

  function startSmallRound() {
    const target = DATA.pickFresh("small-target", DATA.SMALL_ENVELOPE_PATTERNS, 1)[0];
    const distractors = DATA.shuffle(
      DATA.SMALL_ENVELOPE_PATTERNS.filter((p) => p.id !== target.id)
    ).slice(0, 4);

    state.smallTargetPattern = target;
    state.smallSorted = 0;
    state.smallTotal = 2;
    renderStarTokens(smallProgressEl, 0, state.smallTotal);

    // 上方：單一特大目標竹籃
    smallBasketsEl.innerHTML = `
      <div id="small-basket-card" class="single-basket-card">
        <div class="basket-visual">
          <div id="small-basket-collected" class="basket-collected"></div>
          <img src="assets/items/bamboo-basket.png" alt="竹籃" class="basket-img" draggable="false" />
          <div class="basket-medallion">
            <img
              src="${target.img}"
              alt="${target.name}花紋"
              style="object-position: ${target.badgePos}; transform: scale(${target.badgeScale});"
              draggable="false"
            />
          </div>
        </div>
        <div class="single-basket-info">
          <div class="basket-label">
            <span>${target.name}花紋竹籃</span>
            <span id="small-basket-count" class="basket-count">0 / 2</span>
          </div>
          <p id="small-basket-hint" class="single-basket-hint">
            找出 <strong>2 個「${target.name}」</strong> 花紋的紅包放進竹籃！
          </p>
        </div>
      </div>
    `;

    const basketCard = document.getElementById("small-basket-card");
    const collectedWrap = document.getElementById("small-basket-collected");
    const countLabel = document.getElementById("small-basket-count");
    const hintLabel = document.getElementById("small-basket-hint");

    // 下方：6 個紅包（2 個與竹籃相同花紋 ＋ 4 個其他花紋干擾物，位置打散）
    const deck = DATA.shuffle([target, target, ...distractors]);
    smallEnvelopesEl.innerHTML = "";

    deck.forEach((p) => {
      const slot = document.createElement("div");
      slot.className = "env-slot";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "env-card";
      btn.setAttribute("aria-label", `${p.name}花紋紅包`);
      btn.innerHTML = `<img src="${p.img}" alt="${p.name}紅包" draggable="false" />`;

      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-sorted") || state.smallSorted >= state.smallTotal) return;

        if (p.id === target.id) {
          btn.classList.add("is-sorted");
          const check = document.createElement("span");
          check.className = "env-check";
          check.textContent = "✓";
          btn.appendChild(check);

          // 放進上方竹籃動畫
          const mini = document.createElement("img");
          mini.src = p.img;
          mini.alt = "";
          mini.className = "basket-mini-env";
          collectedWrap.appendChild(mini);

          state.smallSorted++;
          countLabel.textContent = `${state.smallSorted} / ${state.smallTotal}`;
          renderStarTokens(smallProgressEl, state.smallSorted, state.smallTotal);

          AUDIO.playCorrect();
          const ptBtn = centerOf(btn);
          const ptBasket = centerOf(basketCard);
          FX.spawnBurst(ptBtn.x, ptBtn.y, 16, 5.5);
          FX.spawnBurst(ptBasket.x, ptBasket.y, 24, 6.5);

          if (state.smallSorted >= state.smallTotal) {
            basketCard.classList.add("is-complete");
            hintLabel.innerHTML = `太棒了！找到全部 2 個「<strong>${target.name}</strong>」紅包囉！`;
            scheduleTimer(() => {
              showVictory(
                "small",
                "紅包花紋分類・闖關成功！",
                `你好棒！找出 2 個「${target.name}」花紋紅包放進竹籃囉！`,
                [{ img: target.img, label: `${target.name}紅包 × 2` }]
              );
            }, 600);
          } else {
            hintLabel.innerHTML = `好厲害！再找 <strong>1 個「${target.name}」</strong> 花紋的紅包喔！`;
          }
        } else {
          AUDIO.playGentleWrong();
          triggerWiggle(btn);
        }
      });

      slot.appendChild(btn);
      smallEnvelopesEl.appendChild(slot);
    });
  }

  // ==================== 3. ★★★ 春節記憶翻翻樂（翻對2組即自動翻開最後1組過關） ====================
  const middleGrid = document.getElementById("middle-grid");
  const middleProgress = document.getElementById("middle-progress");

  function renderMiddleProgress() {
    middleProgress.innerHTML = Array.from({ length: state.middleTotal }, (_, i) => {
      const filled = i < state.middleMatched;
      return `<span class="token-dot ${filled ? "filled" : ""}">${filled ? "★" : "○"}</span>`;
    }).join("");
  }

  function startMiddleRound() {
    state.middleFlipped = [];
    state.middleMatched = 0;
    state.middleTotal = 3;
    state.middleLocked = false;
    renderMiddleProgress();

    const picked = DATA.pickFresh("middle-memory", DATA.MIDDLE_MEMORY_POOL, 3);
    const cards = DATA.shuffle([...picked, ...picked]);

    middleGrid.innerHTML = "";
    cards.forEach((item) => {
      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = "mem-card";
      cardBtn.dataset.id = item.id;
      cardBtn.setAttribute("aria-label", "春節翻牌");
      cardBtn.innerHTML = `
        <div class="mem-inner">
          <div class="mem-face mem-back">
            <div class="mem-back-ornament">
              <div class="mem-back-diamond"><span>春</span></div>
            </div>
          </div>
          <div class="mem-face mem-front">
            <img src="${item.img}" alt="${item.name}" draggable="false" />
            <span class="mem-label">${item.name}</span>
          </div>
        </div>
      `;

      cardBtn.addEventListener("click", () => {
        if (
          state.middleLocked ||
          cardBtn.classList.contains("is-flipped") ||
          cardBtn.classList.contains("is-matched")
        ) {
          return;
        }

        cardBtn.classList.add("is-flipped");
        AUDIO.playFlip();
        state.middleFlipped.push(cardBtn);

        if (state.middleFlipped.length === 2) {
          state.middleLocked = true;
          const [c1, c2] = state.middleFlipped;

          if (c1.dataset.id === c2.dataset.id) {
            scheduleTimer(() => {
              c1.classList.add("is-matched");
              c2.classList.add("is-matched");
              state.middleFlipped = [];
              state.middleMatched++;
              renderMiddleProgress();

              AUDIO.playCorrect();
              const p1 = centerOf(c1);
              const p2 = centerOf(c2);
              FX.spawnBurst(p1.x, p1.y, 18, 5.5);
              FX.spawnBurst(p2.x, p2.y, 18, 5.5);

              // 成功翻對第 2 組：自動翻開剩下最後 1 組並算過關！
              if (state.middleMatched >= 2) {
                const remaining = Array.from(middleGrid.querySelectorAll(".mem-card:not(.is-matched)"));
                scheduleTimer(() => {
                  remaining.forEach((rc) => rc.classList.add("is-flipped"));
                  AUDIO.playFlip();

                  scheduleTimer(() => {
                    remaining.forEach((rc) => {
                      rc.classList.add("is-matched");
                      const rp = centerOf(rc);
                      FX.spawnBurst(rp.x, rp.y, 18, 5.5);
                    });
                    state.middleMatched = state.middleTotal;
                    renderMiddleProgress();
                    AUDIO.playCorrect();

                    scheduleTimer(() => {
                      showVictory(
                        "middle",
                        "春節記憶翻翻樂・闖關成功！",
                        "記憶力超棒！翻對 2 組，最後一組也自動翻開囉！",
                        picked.map((p) => ({ img: p.img, label: p.name }))
                      );
                    }, 620);
                  }, 420);
                }, 460);
              } else {
                state.middleLocked = false;
              }
            }, 340);
          } else {
            scheduleTimer(() => {
              AUDIO.playGentleWrong();
              c1.classList.remove("is-flipped");
              c2.classList.remove("is-flipped");
              state.middleFlipped = [];
              state.middleLocked = false;
            }, 950);
          }
        }
      });

      middleGrid.appendChild(cardBtn);
    });
  }

  // ==================== 4A. ★★★★ 年菜吉祥話小教室（左側10按鈕＋右側放大展示） ====================
  const seniorIntroList = document.getElementById("senior-intro-list");
  const introCounter = document.getElementById("intro-counter");
  const introShowcaseBody = document.getElementById("intro-showcase-body");
  const introImg = document.getElementById("intro-img");
  const introDishName = document.getElementById("intro-dish-name");
  const introIdiom = document.getElementById("intro-idiom");
  const introStory = document.getElementById("intro-story");
  const btnIntroPrev = document.getElementById("btn-intro-prev");
  const btnIntroNext = document.getElementById("btn-intro-next");
  const btnStartSeniorGame = document.getElementById("btn-start-senior-game");
  const btnSeniorIntroReview = document.getElementById("btn-senior-intro");

  function selectIntroDish(idx, animate = true) {
    const pool = DATA.SENIOR_DISHES_POOL;
    const nextIdx = ((idx % pool.length) + pool.length) % pool.length;
    state.introIndex = nextIdx;
    const item = pool[nextIdx];

    // 更新左側 10 顆按鈕微放大選中狀態
    seniorIntroList.querySelectorAll(".intro-dish-btn").forEach((btn, i) => {
      const active = i === nextIdx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // 更新右側特大展示區
    introCounter.textContent = `第 ${nextIdx + 1} / ${pool.length} 道年菜`;
    introImg.src = item.img;
    introImg.alt = item.dishName;
    introDishName.textContent = item.dishName;
    introIdiom.className = `showcase-idiom-plaque ${item.chars.length >= 5 ? "is-five-chars" : ""}`;
    introIdiom.innerHTML = DATA.renderTaiwanZhuyinHTML(item.chars);
    introStory.innerHTML = item.storyLines
      .map((line) => `<span class="story-line">${line}</span>`)
      .join("");

    if (animate) {
      introShowcaseBody.classList.remove("is-swapping");
      void introShowcaseBody.offsetWidth;
      introShowcaseBody.classList.add("is-swapping");
    }
  }

  function renderSeniorIntro() {
    if (seniorIntroList.childElementCount === 0) {
      seniorIntroList.innerHTML = "";
      DATA.SENIOR_DISHES_POOL.forEach((item, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "intro-dish-btn";
        btn.setAttribute("aria-label", `認識 ${item.dishName}`);
        btn.innerHTML = `
          <img src="${item.img}" alt="${item.dishName}" draggable="false" />
          <span class="intro-dish-btn-name">${item.dishName}</span>
        `;
        btn.addEventListener("click", () => {
          AUDIO.playSelect();
          selectIntroDish(idx, true);
        });
        seniorIntroList.appendChild(btn);
      });
    }
    selectIntroDish(0, false);
  }

  // ==================== 4B. ★★★★ 團圓年菜吉祥話（依序出2題・特大年菜＋單點作答） ====================
  const seniorPromptCard = document.getElementById("senior-prompt-card");
  const seniorQuestionBadge = document.getElementById("senior-question-badge");
  const seniorPromptImg = document.getElementById("senior-prompt-img");
  const seniorPromptName = document.getElementById("senior-prompt-name");
  const seniorIdiomsEl = document.getElementById("senior-idioms");
  const seniorServedEl = document.getElementById("senior-served");
  const seniorProgressEl = document.getElementById("senior-progress");

  function renderSeniorQuestion(animate = true) {
    const current = state.seniorQueue[state.seniorStep];
    if (!current) return;

    state.seniorLocked = false;
    seniorQuestionBadge.textContent = `第 ${state.seniorStep + 1} / ${state.seniorTotal} 題`;
    seniorPromptImg.src = current.img;
    seniorPromptImg.alt = current.dishName;
    seniorPromptName.textContent = current.dishName;

    if (animate) {
      seniorPromptCard.classList.remove("is-swapping");
      void seniorPromptCard.offsetWidth;
      seniorPromptCard.classList.add("is-swapping");
    }

    // 準備 3 個吉祥話選項（1 正確 ＋ 2 隨機干擾）
    const distractors = DATA.shuffle(
      DATA.SENIOR_DISHES_POOL.filter((d) => d.id !== current.id)
    ).slice(0, 2);
    const options = DATA.shuffle([current, ...distractors]);

    seniorIdiomsEl.innerHTML = "";
    options.forEach((opt) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `idiom-card ${opt.chars.length >= 5 ? "is-five-chars" : ""}`;
      card.setAttribute("aria-label", opt.idiomText);
      card.innerHTML = `<div class="idiom-phrase">${DATA.renderTaiwanZhuyinHTML(opt.chars)}</div>`;

      card.addEventListener("click", () => {
        if (state.seniorLocked) return;

        if (opt.id === current.id) {
          state.seniorLocked = true;
          card.classList.add("is-correct-flash");

          state.seniorMatched++;
          state.seniorMatchedItems.push(current);
          renderStarTokens(seniorProgressEl, state.seniorMatched, state.seniorTotal);

          // 端上圍爐圓桌
          const hint = seniorServedEl.querySelector(".reunion-empty-hint");
          if (hint) hint.remove();

          const served = document.createElement("div");
          served.className = "served-dish";
          served.innerHTML = `
            <img src="${current.img}" alt="${current.dishName}" draggable="false" />
            <span class="served-ribbon">${current.idiomText}</span>
          `;
          seniorServedEl.appendChild(served);

          AUDIO.playCorrect();
          const pt = centerOf(card);
          FX.spawnBurst(pt.x, pt.y, 28, 7);

          if (state.seniorMatched >= state.seniorTotal) {
            scheduleTimer(() => {
              showVictory(
                "senior",
                "團圓年菜吉祥話・闖關成功！",
                "2 道豐盛的團圓年菜都端上圍爐桌囉，新年快樂！",
                state.seniorMatchedItems.map((d) => ({
                  img: d.img,
                  label: `${d.dishName}・${d.idiomText}`,
                }))
              );
            }, 680);
          } else {
            scheduleTimer(() => {
              state.seniorStep++;
              renderSeniorQuestion(true);
            }, 820);
          }
        } else {
          AUDIO.playGentleWrong();
          triggerWiggle(card);
        }
      });

      seniorIdiomsEl.appendChild(card);
    });
  }

  function startSeniorRound() {
    state.seniorTotal = 2;
    state.seniorQueue = DATA.pickFresh("senior-dishes", DATA.SENIOR_DISHES_POOL, state.seniorTotal);
    state.seniorStep = 0;
    state.seniorMatched = 0;
    state.seniorLocked = false;
    state.seniorMatchedItems = [];

    renderStarTokens(seniorProgressEl, 0, state.seniorTotal);
    seniorServedEl.innerHTML = `<span class="reunion-empty-hint">答對的年菜會熱騰騰端上圍爐桌喔！</span>`;
    renderSeniorQuestion(false);
  }

  // ==================== 事件綁定 ====================
  document.querySelectorAll(".grade-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUDIO.playTap();
      openLevelStory(btn.dataset.grade);
    });
  });

  document.querySelectorAll("[data-open-story]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUDIO.playTap();
      openLevelStory(btn.dataset.openStory);
    });
  });

  btnStoryPrimary.addEventListener("click", () => {
    AUDIO.playTap();
    const target = btnStoryPrimary.dataset.target;
    if (target) showView(target);
  });

  btnStorySecondary.addEventListener("click", () => {
    AUDIO.playTap();
    const target = btnStorySecondary.dataset.target;
    if (target) showView(target);
  });

  btnStartSeniorGame.addEventListener("click", () => {
    AUDIO.playTap();
    showView("senior");
  });

  btnSeniorIntroReview.addEventListener("click", () => {
    AUDIO.playTap();
    showView("senior-intro");
  });

  btnIntroPrev.addEventListener("click", () => {
    AUDIO.playFlip();
    selectIntroDish(state.introIndex - 1, true);
  });

  btnIntroNext.addEventListener("click", () => {
    AUDIO.playFlip();
    selectIntroDish(state.introIndex + 1, true);
  });

  document.addEventListener("keydown", (e) => {
    if (state.currentView !== "senior-intro") return;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      AUDIO.playFlip();
      selectIntroDish(state.introIndex - 1, true);
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      AUDIO.playFlip();
      selectIntroDish(state.introIndex + 1, true);
    }
  });

  btnHome.addEventListener("click", () => {
    AUDIO.playTap();
    showView("home");
  });

  btnReshuffle.addEventListener("click", () => {
    AUDIO.playTap();
    if (state.currentView !== "home") {
      showView(state.currentView);
    }
  });

  btnNextChild.addEventListener("click", () => {
    AUDIO.playTap();
    const g = state.currentView;
    showView(g);
  });

  btnVictoryHome.addEventListener("click", () => {
    AUDIO.playTap();
    showView("home");
  });

  // 音效開關
  btnSound.addEventListener("click", () => {
    const muted = AUDIO.toggleMute();
    iconSoundOn.classList.toggle("hidden", muted);
    iconSoundOff.classList.toggle("hidden", !muted);
    btnSound.setAttribute("aria-pressed", String(muted));
  });

  // 全螢幕切換
  function syncFullscreenIcon() {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    iconFsEnter.classList.toggle("hidden", isFs);
    iconFsExit.classList.toggle("hidden", !isFs);
  }

  btnFullscreen.addEventListener("click", () => {
    AUDIO.playTap();
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (!isFs) {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
      else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  });

  document.addEventListener("fullscreenchange", syncFullscreenIcon);
  document.addEventListener("webkitfullscreenchange", syncFullscreenIcon);
})();
