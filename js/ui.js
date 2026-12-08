/* ============================================================
 * 暖香小屋 H5 · M19 UI 层（含 M1–M18）
 * DOM 渲染 / 点击交互 / 计时循环 / 存档提示 / 语言切换 / 顾客订单面板 /
 * 顶栏小屋等级条 / 疗愈值兑换体力（顶栏弹层）/ 香氛图鉴抽屉
 * 只通过 window.__game 读写状态，不直接改棋盘数据。
 * ============================================================ */
(function () {
  'use strict';

  const CONFIG = window.CONFIG;
  const game = window.__game;
  if (!CONFIG || !game) return;

  const $ = function (id) { return document.getElementById(id); };

  const els = {
    appTitle: $('appTitle'),
    appTagline: $('appTagline'),
    langBtn: $('langBtn'),

    energyLabel: $('energyLabel'),
    energyValue: $('energyValue'),
    energyMax: $('energyMax'),
    energyMeter: $('energyMeter'),
    energyNext: $('energyNext'),
    healLabel: $('healLabel'),
    healValue: $('healValue'),
    healSub: $('healSub'),
    bestLabel: $('bestLabel'),
    bestLevel: $('bestLevel'),
    bestSub: $('bestSub'),

    shopLevel: $('shopLevel'),
    shopTitle: $('shopTitle'),
    shopExpMeter: $('shopExpMeter'),
    shopExpText: $('shopExpText'),
    shopBar: $('shopBar'),

    exchangeToggle: $('exchangeToggle'),
    exchangeToggleLabel: $('exchangeToggleLabel'),
    exchangePop: $('exchangePop'),
    exchangeTitle: $('exchangeTitle'),
    exchangePrice: $('exchangePrice'),
    exchangeToday: $('exchangeToday'),
    exchangeNext: $('exchangeNext'),
    exchangeBtn: $('exchangeBtn'),
    exchangeAdHint: $('exchangeAdHint'),
    exchangeAdHintText: $('exchangeAdHintText'),

    dexBtn: $('dexBtn'),
    dexBtnLabel: $('dexBtnLabel'),
    dexBtnCount: $('dexBtnCount'),
    dexBtnArrow: $('dexBtnArrow'),
    dexSheet: $('dexSheet'),
    dexTitleText: $('dexTitleText'),
    dexSheetProgress: $('dexSheetProgress'),
    dexClose: $('dexClose'),
    dexGrid: $('dexGrid'),

    staffEyebrow: $('staffEyebrow'),
    staffTitle: $('staffTitle'),
    staffFound: $('staffFound'),
    staffList: $('staffList'),

    customerEyebrow: $('customerEyebrow'),
    customerTitle: $('customerTitle'),
    heartsValue: $('heartsValue'),
    starsValue: $('starsValue'),
    ticketsValue: $('ticketsValue'),
    heartsChip: $('heartsChip'),
    starsChip: $('starsChip'),
    ticketsChip: $('ticketsChip'),
    orderList: $('orderList'),

    favorEyebrow: $('favorEyebrow'),
    favorTitle: $('favorTitle'),
    favorCount: $('favorCount'),
    favorList: $('favorList'),

    board: $('board'),
    boardEyebrow: $('boardEyebrow'),
    boardTitle: $('boardTitle'),
    boardFree: $('boardFree'),
    boardUnlocked: $('boardUnlocked'),
    hint: $('hint'),

    unlockBtn: $('unlockBtn'),
    unlockLabel: $('unlockLabel'),
    unlockCost: $('unlockCost'),
    adBtn: $('adBtn'),
    adLabel: $('adLabel'),
    adSub: $('adSub'),
    rescueBtn: $('rescueBtn'),
    rescueLabel: $('rescueLabel'),
    rescueSub: $('rescueSub'),

    saveState: $('saveState'),
    saveDot: $('saveDot'),
    resetBtn: $('resetBtn'),

    toast: $('toast'),

    /* --- M8 新手引导 --- */
    tutorialBubble: $('tutorialBubble'),
    tutorialStepLabel: $('tutorialStepLabel'),
    tutorialText: $('tutorialText'),
    tutorialSkip: $('tutorialSkip'),
    tutorialNext: $('tutorialNext'),

    /* --- M21 小满导览 --- */
    tourLayer: $('tourLayer'),
    tourBackdrop: $('tourBackdrop'),
    tourSpotlight: $('tourSpotlight'),
    tourBubble: $('tourBubble'),
    tourName: $('tourName'),
    tourStepLabel: $('tourStepLabel'),
    tourText: $('tourText'),
    tourSkip: $('tourSkip'),
    tourPrev: $('tourPrev'),
    tourNext: $('tourNext'),
    tourReplayBtn: $('tourReplayBtn'),
    tourReplayLabel: $('tourReplayLabel'),

    /* --- M23 情境导演 --- */
    directorLayer: $('directorLayer'),
    directorNote: $('directorNote'),
    directorTitle: $('directorTitle'),
    directorText: $('directorText'),
    directorOk: $('directorOk'),
    directorGo: $('directorGo'),

    modal: $('modal'),
    modalTitle: $('modalTitle'),
    modalBody: $('modalBody'),
    modalCancel: $('modalCancel'),
    modalConfirm: $('modalConfirm'),

    storyModal: $('storyModal'),
    storyEmoji: $('storyEmoji'),
    storyTitle: $('storyTitle'),
    storyLine: $('storyLine'),
    storyDots: $('storyDots'),
    storyPrev: $('storyPrev'),
    storyNext: $('storyNext'),

    favorModal: $('favorModal'),
    favorPortrait: $('favorPortrait'),
    favorModalLevel: $('favorModalLevel'),
    favorModalTitle: $('favorModalTitle'),
    favorModalReward: $('favorModalReward'),
    favorModalLine: $('favorModalLine'),
    favorModalDots: $('favorModalDots'),
    favorModalPrev: $('favorModalPrev'),
    favorModalNext: $('favorModalNext'),

    offlineModal: $('offlineModal'),
    offlineTitle: $('offlineTitle'),
    offlineBody: $('offlineBody'),
    offlineCollect: $('offlineCollect'),
    offlineDoubleBtn: $('offlineDoubleBtn'),

    convertModal: $('convertModal'),
    convertTitle: $('convertTitle'),
    convertBody: $('convertBody'),
    convertCancel: $('convertCancel'),
    convertNormal: $('convertNormal'),
    convertAd: $('convertAd'),

    fakeAd: $('fakeAd'),
    fakeAdTitle: $('fakeAdTitle'),
    fakeAdCount: $('fakeAdCount'),
    fakeAdProgress: $('fakeAdProgress'),
    fakeAdNote: $('fakeAdNote'),
    fakeAdSponsor: $('fakeAdSponsor'),

    /* --- M6 标签 / 任务（M19 起为 7 个统一 tab） --- */
    tabMerge: $('tabMerge'),
    tabStaff: $('tabStaff'),
    tabCustomers: $('tabCustomers'),
    tabFavor: $('tabFavor'),
    tabTasks: $('tabTasks'),
    panelMerge: $('panelMerge'),
    panelStaff: $('panelStaff'),
    panelCustomers: $('panelCustomers'),
    panelFavor: $('panelFavor'),
    panelTasks: $('panelTasks'),
    taskEyebrow: $('taskEyebrow'),
    taskTitle: $('taskTitle'),
    favorTicketsChip: $('favorTicketsChip'),
    favorTicketsValue: $('favorTicketsValue'),
    achTitle: $('achTitle'),
    achSub: $('achSub'),
    achGrid: $('achGrid'),
    dailyTitle: $('dailyTitle'),
    dailySub: $('dailySub'),
    dailyList: $('dailyList'),
    signTitle: $('signTitle'),
    signProgress: $('signProgress'),
    signStatus: $('signStatus'),
    signGrid: $('signGrid'),
    signLegend: $('signLegend'),
    signBtn: $('signBtn'),

    /* --- M7 装饰（M22 起邀请 UI 已移除；state.invite* 字段仍由 game.js 保留） --- */
    tabDecor: $('tabDecor'),
    panelDecor: $('panelDecor'),

    decorEyebrow: $('decorEyebrow'),
    decorTitle: $('decorTitle'),
    decorStarsValue: $('decorStarsValue'),
    decorBonusNote: $('decorBonusNote'),
    decorBonusLine: $('decorBonusLine'),
    decorPreviewTitle: $('decorPreviewTitle'),
    decorPreview: $('decorPreview'),
    decorList: $('decorList'),

    /* --- M18 疗愈值兑换星砂 --- */
    starExchangeCard: $('starExchangeCard'),
    starExchangeTitle: $('starExchangeTitle'),
    starExchangeRate: $('starExchangeRate'),
    starExchangeBalance: $('starExchangeBalance'),
    starExchangeBtn: $('starExchangeBtn'),
    starExchangeMaxBtn: $('starExchangeMaxBtn')
  };

  const TINTS = {
    1: '#F1F8E8', 2: '#FFF0F2', 3: '#F4F1E8', 4: '#FFF3E2',
    5: '#FFF7DA', 6: '#FFF2D5', 7: '#EDF6E6', 8: '#FFEFE0',
    9: '#FDEBF0', 10: '#F5EFE5', 11: '#F0EDF8', 12: '#FFF3D2'
  };

  /* 顾客立绘占位配色：大号 emoji + 渐变卡片 */
  const CUSTOMER_PALETTES = {
    xiaocheng: ['#FFE3EC', '#FFC1D5'],
    shenxubai: ['#E4EFFA', '#C2D9F2'],
    guzhixing: ['#EDE7FB', '#D5C6F4'],
    luchen:    ['#E9F2DF', '#C9E2B3'],
    wuming:    ['#F8E9D8', '#EAC8A6']
  };
  const FALLBACK_PALETTE = ['#FFF1E0', '#FFE0BF'];

  let locale = readLang();
  CONFIG.setLocale(locale);

  let appliedLocale = null;
  let chainSig = '';
  let orderSig = '';
  let orderAlertSeenId = 0;
  let toastTimer = 0;
  let lastSaveTs = 0;
  let saveFailed = false;
  let modalOpen = false;
  let lastFocused = null;
  let loopTimer = 0;

  let storyOpen = false;
  let storyDef = null;
  let storyIndex = 0;

  let offlineOpen = false;
  let convertOpen = false;
  let convertIndex = -1;
  let fakeAdOpen = false;
  let fakeAdTimer = 0;
  let fakeAdTotal = 2;
  let activeTab = 'merge';
  let tasksDayStamp = '';
  let tutorialShownStep = -1;
  let tutorialTargetEl = null;

  /* M8：每步引导对应的页签与目标元素（M19：商店页移除，第 7 步留在合成页指向顶栏） */
  const TUTORIAL_TABS = {
    0: 'merge', 1: 'merge', 2: 'merge', 3: 'merge',
    4: 'customers', 5: 'favor', 6: 'staff', 7: 'merge', 8: 'tasks'
  };

  /* ---------------- M21 小满导览 ---------------- */
  /* 10 步：0 欢迎居中 → 1 合成 → 2 广告/体力 → 3 员工 → 4 顾客 → 5 好感 →
   * 6 任务 → 7 装饰 → 8 图鉴 → 9 结束居中。（M22：邀请步已随功能移除）
   * tab 为导览要切到的页签；target 为高亮元素选择器（null = 居中遮罩步）。 */
  const TOUR_STEPS = [
    { tab: 'merge', target: null, msg: 'tourWelcome' },      // 0 欢迎居中
    { tab: 'merge', target: '#panelMerge', msg: 'tourMerge' },   // 1 合成台
    { tab: 'merge', target: '#adBtn', msg: 'tourEnergy' },       // 2 广告/体力
    { tab: 'staff', target: '#panelStaff', msg: 'tourStaff' },   // 3 员工
    { tab: 'customers', target: '#panelCustomers', msg: 'tourCustomers' }, // 4 顾客
    { tab: 'favor', target: '#panelFavor', msg: 'tourFavor' },   // 5 好感
    { tab: 'tasks', target: '#panelTasks', msg: 'tourTasks' },   // 6 任务
    { tab: 'decor', target: '#panelDecor', msg: 'tourDecor' },   // 7 装饰
    { tab: 'merge', target: '#dexBtn', msg: 'tourDex' },         // 8 图鉴（回合成页点顶栏）
    { tab: 'merge', target: null, msg: 'tourEnd' }           // 9 结束居中
  ];
  const TOUR_TOTAL = TOUR_STEPS.length;

  let tourActive = false;      // 导览会话进行中（回看或首次自动弹）
  let tourStep = 0;            // 当前步索引 0..10
  let tourShownStep = -1;      // 上次渲染的步（用于 tab 切换 / 高亮刷新）
  let tourHighlighted = null;  // 当前加 .tour-target 的元素

  /* ---------------- M23 情境导演 ---------------- */
  /* 优先级（同刻多条只出最高一条，其余等下轮评估自然排队）：
   * 体力耗尽 > 可领奖励（好感剧情 / 任务奖励）> 新解锁（广告券 / 新香薰 / 装饰）> 疗愈值花法 */
  const DIRECTOR_PRIORITY = [
    'energy_empty_ad',
    'favor_ready', 'task_reward',
    'first_ticket', 'dex_milestone', 'decor_affordable',
    'spend_heal_first', 'heal_hoard'
  ];
  /* 文案 key 与「去看看▸」跳转动作（ad = 看广告换体力；dex = 图鉴抽屉；exchange = 顶栏兑换弹层；其余为页签） */
  const DIRECTOR_DEFS = {
    energy_empty_ad:  { msg: 'directorEnergyEmptyAd',  action: 'ad' },
    favor_ready:      { msg: 'directorFavorReady',     action: 'favor' },
    task_reward:      { msg: 'directorTaskReward',     action: 'tasks' },
    first_ticket:     { msg: 'directorFirstTicket',    action: 'staff' },
    dex_milestone:    { msg: 'directorDexMilestone',   action: 'dex' },
    decor_affordable: { msg: 'directorDecorAffordable',action: 'decor' },
    spend_heal_first: { msg: 'directorSpendHealFirst', action: 'exchange' },
    heal_hoard:       { msg: 'directorHealHoard',      action: 'exchange' }
  };
  const DIRECTOR_GAP_MS = 30 * 1000;      // 两条便签的最小间隔
  const DIRECTOR_HEAL_HOARD = 5000;       // heal_hoard 的疗愈值门槛
  const DIRECTOR_IDLE_MS = 5 * 60 * 1000; // heal_hoard 的「近期无消费」窗口
  /* 视为「消费了疗愈值」的 change reason（解锁格 / 兑换体力 / 招募 / 买装饰 / 换星砂） */
  const DIRECTOR_SPEND_REASONS = ['exchange', 'unlock', 'recruit', 'decor-buy', 'star-exchange'];

  let directorCurrentId = null;   // 当前展示中的便签 id（null = 无）
  let directorLastShownTs = 0;    // 上一条弹出时刻（间隔控制）
  let directorLastSpendTs = 0;    // 最近一次疗愈值消费（heal_hoard 冷静期用，仅内存）


  /* M4 好感剧情弹窗 / 队列 */
  let favorOpen = false;
  let favorQueue = [];
  let favorCurrent = null;
  let favorIndex = 0;
  let favorSig = '';

  /* ---------------- 语言 ---------------- */
  function readLang() {
    try {
      const v = window.localStorage.getItem(CONFIG.LangKey);
      if (v === 'en' || v === 'zh') return v;
    } catch (err) { /* ignore */ }
    return CONFIG.DefaultLocale;
  }

  function persistLang(value) {
    try { window.localStorage.setItem(CONFIG.LangKey, value); } catch (err) { /* ignore */ }
  }

  function t(key, vars) {
    return CONFIG.t(key, vars, locale);
  }

  function nameOf(level) {
    const item = CONFIG.ItemAt(level);
    return item ? CONFIG.itemName(item, locale) : '';
  }

  function fmt(n) {
    return CONFIG.formatNumber(n, locale);
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function timeLabel(ts) {
    const d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /* ---------------- 静态文案 ---------------- */
  function applyStaticText() {
    appliedLocale = locale;
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = t('appTitle');

    els.appTitle.textContent = t('appTitle');
    els.appTagline.textContent = t('appTagline');
    els.langBtn.textContent = t('langButton');
    els.langBtn.setAttribute('aria-label', locale === 'zh' ? 'Switch to English' : '切换为中文');

    els.energyLabel.textContent = '⚡ ' + t('energy');
    els.healLabel.textContent = '💗 ' + t('heal');
    els.bestLabel.textContent = '🏆 ' + t('bestLevel');
    els.healSub.textContent = t('healSub');

    els.boardEyebrow.textContent = t('boardEyebrow');
    els.boardTitle.textContent = t('boardTitle');
    els.staffEyebrow.textContent = t('staffEyebrow');
    els.staffTitle.textContent = t('staffTitle');

    /* M19 顶栏兑换弹层 + 图鉴 */
    if (els.exchangeToggleLabel) els.exchangeToggleLabel.textContent = t('exchangeToggle');
    if (els.exchangeTitle) els.exchangeTitle.textContent = t('exchangeTitle');
    if (els.exchangeBtn) els.exchangeBtn.textContent = t('exchangeButton');
    if (els.exchangeAdHintText) els.exchangeAdHintText.textContent = t('exchangeAdHint');
    if (els.dexBtnLabel) els.dexBtnLabel.textContent = t('chainTitle');
    if (els.dexTitleText) els.dexTitleText.textContent = t('chainTitle');
    if (els.dexClose) els.dexClose.textContent = t('dexCollapse');

    els.customerEyebrow.textContent = t('customerEyebrow');
    els.customerTitle.textContent = t('customerTitle');
    if (els.tourReplayLabel) els.tourReplayLabel.textContent = t('tourReplay');
    if (els.tourName) els.tourName.textContent = t('tourName');
    if (els.heartsChip) els.heartsChip.setAttribute('aria-label', t('heartsLabel'));
    if (els.starsChip) els.starsChip.setAttribute('aria-label', t('starsLabel'));
    if (els.ticketsChip) els.ticketsChip.setAttribute('aria-label', t('ticketsLabel'));

    if (els.favorEyebrow) els.favorEyebrow.textContent = t('favorEyebrow');
    if (els.favorTitle) els.favorTitle.textContent = t('favorTitle');
    if (els.favorModalPrev) els.favorModalPrev.textContent = t('storyPrev');

    els.resetBtn.textContent = t('resetButton');
    els.modalTitle.textContent = t('resetTitle');
    els.modalBody.textContent = t('resetBody');
    els.modalCancel.textContent = t('cancel');
    els.modalConfirm.textContent = t('confirmReset');
    els.storyPrev.textContent = t('storyPrev');
    /* 弹窗未打开时重置默认文案，语言切换后不留旧语言残留（打开时会按当前语言重设） */
    if (!els.storyModal.classList.contains('open')) {
      els.storyTitle.textContent = '';
      els.storyNext.textContent = t('storyNext');
    }
    if (!els.favorModal.classList.contains('open')) {
      els.favorModalTitle.textContent = '';
      els.favorModalNext.textContent = t('storyNext');
    }
    els.offlineTitle.textContent = t('offlineTitle');
    els.offlineCollect.textContent = t('offlineCollect');
    if (els.offlineDoubleBtn) els.offlineDoubleBtn.textContent = t('offlineAdDouble');
    if (els.rescueLabel) els.rescueLabel.textContent = t('rescueButton');
    if (els.rescueSub) els.rescueSub.textContent = t('rescueSub');
    if (els.convertTitle) els.convertTitle.textContent = t('convertChoiceTitle');
    if (els.convertCancel) els.convertCancel.textContent = t('cancel');
    if (els.convertNormal) els.convertNormal.textContent = t('convertNormal', { heal: fmt(CONFIG.TopConvertHeal) });
    if (els.convertAd) els.convertAd.textContent = t('convertAdDouble', {
      heal: fmt(CONFIG.TopConvertHeal * (CONFIG.AdConvertMultiplier || 2))
    });
    if (els.fakeAdTitle) els.fakeAdTitle.textContent = t('fakeAdTitle');
    if (els.fakeAdNote) els.fakeAdNote.textContent = t('fakeAdNote');
    if (els.fakeAdSponsor) els.fakeAdSponsor.textContent = t('fakeAdSponsor');

    /* M6 任务页静态文案 / M8 统一导航 */
    if (els.tabMerge) els.tabMerge.textContent = t('tabMerge');
    if (els.tabStaff) els.tabStaff.textContent = t('tabStaff');
    if (els.tabCustomers) els.tabCustomers.textContent = t('tabCustomers');
    if (els.tabFavor) els.tabFavor.textContent = t('tabFavor');
    if (els.tabTasks) els.tabTasks.textContent = t('tabTasks');
    if (els.taskEyebrow) els.taskEyebrow.textContent = t('taskEyebrow');
    if (els.taskTitle) els.taskTitle.textContent = t('taskTitle');
    if (els.achTitle) els.achTitle.textContent = t('achTitle');
    if (els.dailyTitle) els.dailyTitle.textContent = t('dailyTitle');
    if (els.dailySub) els.dailySub.textContent = t('dailySub');
    if (els.signTitle) els.signTitle.textContent = t('signTitle');
    if (els.signLegend) els.signLegend.textContent = t('signLegend');
    if (els.favorTicketsChip) els.favorTicketsChip.setAttribute('aria-label', t('favorTicketsLabel'));

    /* M7 装饰静态文案 */
    if (els.tabDecor) els.tabDecor.textContent = t('tabDecor');
    if (els.decorEyebrow) els.decorEyebrow.textContent = t('decorEyebrow');
    if (els.decorTitle) els.decorTitle.textContent = t('decorTitle');
    if (els.decorBonusNote) els.decorBonusNote.textContent = t('decorBonusNote');
    if (els.decorPreviewTitle) els.decorPreviewTitle.textContent = t('decorPreviewTitle');
    if (els.starExchangeTitle) els.starExchangeTitle.textContent = t('starExchangeTitle');
    if (els.starExchangeBtn) els.starExchangeBtn.textContent = t('starExchangeButton');
    if (storyOpen) renderStory();
    if (favorOpen) renderFavorStory();

    chainSig = '';
    updateSaveLabel();
  }

  /* ---------------- 棋盘 ---------------- */
  function buildBoard() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < CONFIG.BoardSize; i++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.dataset.idx = String(i);
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-label', '');
      frag.appendChild(cell);
    }
    els.board.innerHTML = '';
    els.board.appendChild(frag);
  }

  function cellAt(index) {
    return els.board.querySelector('.cell[data-idx="' + index + '"]');
  }

  /* 物品单元格内容：原图 <img>（object-fit:contain 居中），加载失败 onerror 回退 emoji */
  function itemCellHtml(item, chain, name) {
    if (!chain) return '';
    const img = chain.image
      ? '<img class="item-img" src="' + chain.image + '" alt="" aria-hidden="true" ' +
        'onerror="var f=document.createElement(\'span\');f.className=\'item-emoji\';' +
        'f.setAttribute(\'aria-hidden\',\'true\');f.textContent=\'' + chain.icon + '\';' +
        'this.replaceWith(f)" />'
      : '<span class="item-emoji" aria-hidden="true">' + chain.icon + '</span>';
    return img +
      '<span class="item-name">' + name + '</span>' +
      '<span class="item-level">' + t('levelShort', { level: item.level }) + '</span>';
  }

  function renderBoard() {
    const s = game.state;
    const selectedItem = s.selected >= 0 ? s.items[s.selected] : null;

    for (let i = 0; i < CONFIG.BoardSize; i++) {
      const cell = els.board.children[i];
      if (!cell) continue;
      const item = s.items[i];
      const locked = i >= s.unlocked;
      const signature = locked ? 'lock' : (item ? 'item-' + item.level : 'empty');

      if (cell.dataset.sig !== signature + '|' + locale) {
        if (locked) {
          cell.innerHTML = '<span class="lock-icon" aria-hidden="true">🔒</span>';
        } else if (item) {
          const chain = CONFIG.ItemAt(item.level);
          const name = chain ? CONFIG.itemName(chain, locale) : '';
          cell.innerHTML = itemCellHtml(item, chain, name);
          cell.style.setProperty('--tint', TINTS[item.level] || '#FFFBF6');
        } else {
          cell.innerHTML = '';
          cell.style.removeProperty('--tint');
        }
        cell.dataset.sig = signature + '|' + locale;
      }

      if (!item) cell.style.removeProperty('--tint');

      let label;
      if (locked) label = t('cellLocked');
      else if (item) label = nameOf(item.level) + ' · Lv.' + item.level;
      else label = t('cellEmpty');

      cell.setAttribute('aria-label', label);
      cell.setAttribute('aria-disabled', locked ? 'true' : 'false');
      cell.setAttribute('aria-pressed', s.selected === i ? 'true' : 'false');
      cell.title = label;

      cell.classList.toggle('locked', locked);
      cell.classList.toggle('empty', !locked && !item);
      cell.classList.toggle('selected', s.selected === i);
      cell.classList.toggle(
        'match',
        !!(selectedItem && item && i !== s.selected &&
           item.level === selectedItem.level && item.level < CONFIG.MaxLevel)
      );
    }
  }

  /* ---------------- 数值 / 按钮 ---------------- */
  function updateStats() {
    const s = game.state;
    const interval = CONFIG.EnergyRegenSeconds * 1000;

    const maxEnergy = game.maxEnergy();
    els.energyValue.textContent = String(s.energy);
    els.energyMax.textContent = String(maxEnergy);
    /* M25：允许体力 > 上限（升级叠加）。数字照常显示「实际/上限」，
     * 溢出时高亮提示；体力条在 energy ≥ cap 时保持满格。 */
    const overflow = s.energy > maxEnergy;
    const energyStat = els.energyValue ? els.energyValue.closest('.stat') : null;
    if (energyStat) energyStat.classList.toggle('is-overflow', overflow);
    els.energyValue.title = overflow ? t('energyOverflow') : '';
    els.healValue.textContent = fmt(s.heal);
    els.bestLevel.textContent = String(s.maxLevel);
    els.bestSub.textContent = nameOf(s.maxLevel);

    let ratio = maxEnergy > 0 ? s.energy / maxEnergy : 0;
    if (s.energy < maxEnergy) {
      ratio = (s.energy + Math.min(1, s.energyAccMs / interval)) / maxEnergy;
    }
    els.energyMeter.style.width = Math.min(100, Math.max(0, ratio * 100)).toFixed(2) + '%';

    const next = game.secondsToNextEnergy();
    els.energyNext.textContent = next === null ? t('energyFull') : t('energyNext', { s: next });

    els.shopLevel.textContent = t('shopLevelLine', { level: s.shopLevel });
    if (els.shopTitle) els.shopTitle.textContent = game.shopTitle();
    if (s.shopLevel >= CONFIG.MaxShopLevel) {
      els.shopExpText.textContent = t('shopMax');
      els.shopExpMeter.style.width = '100%';
    } else {
      const need = CONFIG.shopExpToNext(s.shopLevel);
      els.shopExpText.textContent = t('shopExpText', { exp: s.shopExp, next: need });
      const expRatio = need > 0 ? s.shopExp / need : 0;
      els.shopExpMeter.style.width = Math.min(100, Math.max(0, expRatio * 100)).toFixed(2) + '%';
    }

    els.boardFree.textContent = t('boardFree', { free: game.freeCells() });
    els.boardUnlocked.textContent = t('boardUnlocked', {
      unlocked: s.unlocked,
      total: CONFIG.BoardSize
    });
  }

  /* ---------------- M19 顶栏兑换体力弹层 ---------------- */
  function renderExchange() {
    const s = game.state;
    const price = game.exchangePrice();

    if (els.exchangePrice) {
      els.exchangePrice.textContent = t('exchangePriceLine', {
        cost: fmt(price),
        gain: CONFIG.HealToEnergyGain
      });
    }
    if (els.exchangeToday) {
      els.exchangeToday.textContent = t('exchangeToday', { n: s.exchangeCount || 0 });
    }
    if (els.exchangeNext) {
      const nextPrice = CONFIG.exchangePriceFor((s.exchangeCount || 0) + 1);
      els.exchangeNext.textContent = t('exchangeNextHint', { cost: fmt(nextPrice) });
    }
    if (els.exchangeBtn) {
      const affordable = s.heal >= price;
      els.exchangeBtn.classList.toggle('is-disabled', !affordable);
      els.exchangeBtn.setAttribute('aria-disabled', affordable ? 'false' : 'true');
      els.exchangeBtn.title = affordable
        ? t('exchangePriceLine', { cost: fmt(price), gain: CONFIG.HealToEnergyGain })
        : t('exchangeNoHeal', { cost: fmt(price) });
    }
    if (els.exchangeToggle) {
      const full = s.energy >= game.maxEnergy();
      els.exchangeToggle.classList.toggle('is-disabled', full);
    }
  }

  /* ---------------- M19 香氛图鉴（按钮 + 抽屉） ---------------- */
  function renderDex() {
    const s = game.state;
    /* 进度与「已发现」判定都以 _recordDex 维护的 dexLevels 为准（Set，可能不连续） */
    const dexSet = s.dexLevels instanceof Set
      ? s.dexLevels
      : new Set(Array.isArray(s.dexLevels) ? s.dexLevels : []);
    const found = dexSet.size;
    const sig = locale + '|' + found + '|' + (els.dexSheet.classList.contains('open') ? 'open' : 'closed');
    if (sig === chainSig) return;
    chainSig = sig;

    const html = CONFIG.Chain.map(function (item) {
      const seen = dexSet.has(item.level);
      const name = seen ? CONFIG.itemName(item, locale) : t('chainLocked');
      /* M15：已发现的条目用物品原图，加载失败/未发现回退 emoji（或「？」） */
      const iconHtml = seen && item.image
        ? '<img class="chain-img" src="' + item.image + '" alt="" aria-hidden="true" ' +
          'onerror="var f=document.createElement(\'span\');f.className=\'chain-emoji\';' +
          'f.setAttribute(\'aria-hidden\',\'true\');f.textContent=\'' + (seen ? item.icon : '？') + '\';' +
          'this.replaceWith(f)" />'
        : '<span class="chain-emoji" aria-hidden="true">' + (seen ? item.icon : '？') + '</span>';
      return '<div class="chain-chip' + (seen ? '' : ' locked') + '" title="' + name + '">' +
        iconHtml +
        '<span class="chain-name">' + name + '</span>' +
        '<span class="chain-level">Lv.' + item.level + '</span>' +
        '</div>';
    }).join('');

    if (els.dexGrid) els.dexGrid.innerHTML = html;
    const progressText = t('chainProgress', {
      found: found,
      total: CONFIG.MaxLevel
    });
    if (els.dexSheetProgress) els.dexSheetProgress.textContent = progressText;
    if (els.dexBtnCount) els.dexBtnCount.textContent = found + '/' + CONFIG.MaxLevel;
  }

  function openDex() {
    if (!els.dexSheet || els.dexSheet.classList.contains('open')) return;
    chainSig = '';
    renderDex();
    els.dexSheet.classList.add('open');
    els.dexSheet.setAttribute('aria-hidden', 'false');
    if (els.dexBtn) els.dexBtn.setAttribute('aria-expanded', 'true');
    if (els.dexBtnArrow) els.dexBtnArrow.textContent = '▴';
    directorSyncVisibility(); /* M23：图鉴抽屉打开时收起便签 */
  }

  function closeDex() {
    if (!els.dexSheet || !els.dexSheet.classList.contains('open')) return;
    els.dexSheet.classList.remove('open');
    els.dexSheet.setAttribute('aria-hidden', 'true');
    if (els.dexBtn) els.dexBtn.setAttribute('aria-expanded', 'false');
    if (els.dexBtnArrow) els.dexBtnArrow.textContent = '▾';
    if (els.dexBtn && typeof els.dexBtn.focus === 'function') els.dexBtn.focus();
  }

  function toggleDex() {
    if (els.dexSheet && els.dexSheet.classList.contains('open')) closeDex();
    else openDex();
  }

  /* ---------------- M19 兑换弹层开合 ---------------- */
  function setExchangeOpen(open) {
    if (!els.exchangePop || !els.exchangeToggle) return;
    els.exchangePop.hidden = !open;
    els.exchangeToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      renderExchange();
      directorSyncVisibility(); /* M23：兑换弹层打开时收起便签 */
    }
  }

  function exchangeIsOpen() {
    return !!els.exchangePop && !els.exchangePop.hidden;
  }

  function updateActions() {
    const s = game.state;
    const cost = game.nextUnlockCost();

    if (cost === null) {
      els.unlockLabel.textContent = t('unlockAll');
      els.unlockCost.textContent = t('boardUnlocked', { unlocked: CONFIG.BoardSize, total: CONFIG.BoardSize });
      els.unlockBtn.classList.add('is-disabled');
      els.unlockBtn.setAttribute('aria-disabled', 'true');
      els.unlockBtn.title = '';
    } else {
      els.unlockLabel.textContent = t('unlockButton');
      els.unlockCost.textContent = fmt(cost) + ' ' + t('healUnit');
      const affordable = s.heal >= cost;
      els.unlockBtn.classList.toggle('is-disabled', !affordable);
      els.unlockBtn.setAttribute('aria-disabled', affordable ? 'false' : 'true');
      els.unlockBtn.title = affordable
        ? t('unlockButton') + ' · −' + fmt(cost)
        : t('unlockNeed', { cost: fmt(cost) });
    }

    const ad = game.getAdState(Date.now(), 'energy');
    els.adLabel.textContent = '▶ ' + t('adButton');
    const remaining = ad.unlimited ? '' : t('adRemaining', { left: ad.remainingToday, limit: ad.limit });
    if (ad.reason === 'daily') {
      els.adSub.textContent = t('adEnergyLimit');
    } else if (ad.reason === 'cooldown') {
      els.adSub.textContent = (remaining ? remaining + ' · ' : '') + t('adCooldown', { s: ad.cooldownSeconds });
    } else if (ad.reason === 'full') {
      els.adSub.textContent = t('adFull') + (remaining ? ' · ' + remaining : '');
    } else {
      els.adSub.textContent = remaining || ('+' + (CONFIG.AdRewardEnergy || 15) + ' ⚡');
    }
    els.adBtn.classList.toggle('is-disabled', !ad.canWatch);
    els.adBtn.setAttribute('aria-disabled', ad.canWatch ? 'false' : 'true');
    els.adBtn.title = (ad.unlimited
        ? '▶ ' + t('adButton')
        : t('adToday', { used: ad.used, limit: ad.limit })) +
      ' · 🎟️ ' + ad.tickets + '/' + ad.ticketCap +
      (ad.cooldownMs > 0 ? ' · ' + t('adCooldown', { s: ad.cooldownSeconds }) : '');

    if (els.rescueBtn) {
      const rescue = game.getAdState(Date.now(), 'rescue');
      const showRescue = rescue.freeCells <= (CONFIG.RescueFreeCellThreshold || 1);
      els.rescueBtn.hidden = !showRescue;
      if (showRescue) {
        const used = rescue.reason === 'session';
        els.rescueLabel.textContent = used ? t('rescueUsed') : t('rescueButton');
        els.rescueSub.textContent = used ? t('adRescueUsed') : t('rescueSub');
        els.rescueBtn.classList.toggle('is-disabled', !rescue.canWatch);
        els.rescueBtn.setAttribute('aria-disabled', rescue.canWatch ? 'false' : 'true');
        els.rescueBtn.title = used ? t('adRescueUsed') : t('rescueSub');
      }
    }
  }

  function updateHint() {
    const s = game.state;
    const selectedItem = s.selected >= 0 ? s.items[s.selected] : null;
    let text;
    let alert = false;

    if (game.freeCells() === 0) {
      text = t('hintFull');
      alert = true;
    } else if (selectedItem) {
      text = t('hintSelected', { name: nameOf(selectedItem.level) });
    } else if (hasTopItem()) {
      text = t('hintTop', { heal: fmt(CONFIG.TopConvertHeal) });
    } else if (s.energy <= 2) {
      text = t('hintEnergyLow');
    } else {
      text = t('hintIdle');
    }

    els.hint.textContent = text;
    els.hint.classList.toggle('alert', alert);
  }

  function hasTopItem() {
    const items = game.state.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i] && items[i].level >= CONFIG.MaxLevel) return true;
    }
    return false;
  }

  /* ---------------- 员工面板 ---------------- */
  function staffName(def) {
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  }

  function staffDesc(def) {
    return locale === 'en' ? (def.descEn || def.desc) : def.desc;
  }

  function staffStory(def) {
    const pages = locale === 'en' ? (def.storyEn || def.story) : def.story;
    return pages || [];
  }

  function renderStaff() {
    const s = game.state;
    const cards = CONFIG.StaffDefs.map(function (def) {
      const hired = !!(s.staff && s.staff[def.id]);
      const levelOk = s.shopLevel >= def.unlockLevel;
      const tickets = s.tickets || 0;
      const canSlow = !hired && levelOk && s.heal >= def.costHeal;
      const canFast = !hired && levelOk && tickets >= def.fastTickets && s.heal >= def.fastHeal;
      const ratio = Math.min(1, s.heal / def.costHeal);

      let meta;
      if (hired) {
        meta = '';
      } else if (levelOk) {
        meta = t('staffCostHeal', { cost: fmt(def.costHeal) }) + ' · ' +
          t('staffFastCost', { tickets: def.fastTickets, heal: fmt(def.fastHeal) });
      } else {
        meta = t('staffNeedLevel', { level: def.unlockLevel });
      }

      const tag = hired ? t('staffOnDuty') : t('staffVacant');

      let actions = '';
      if (!hired && levelOk) {
        const slowHint = s.heal >= def.costHeal
          ? t('staffHire') + ' · −' + fmt(def.costHeal)
          : t('staffProgress', { have: fmt(s.heal), need: fmt(def.costHeal) });
        const fastHint = tickets < def.fastTickets
          ? t('staffNeedTickets', { need: def.fastTickets, have: tickets })
          : (s.heal < def.fastHeal
            ? t('staffNeedHeal', { cost: fmt(def.fastHeal) })
            : t('staffFastHire') + ' · 🎟️' + def.fastTickets + ' · −' + fmt(def.fastHeal));
        actions =
          '<div class="staff-actions">' +
            '<button type="button" class="staff-btn slow" data-staff="' + def.id + '" data-mode="slow"' +
              (canSlow ? '' : ' disabled') + ' title="' + slowHint + '">' +
              t('staffHire') + ' · −' + fmt(def.costHeal) +
            '</button>' +
            '<button type="button" class="staff-btn fast" data-staff="' + def.id + '" data-mode="fast"' +
              (canFast ? '' : ' disabled') + ' title="' + fastHint + '">' +
              t('staffFastHire') + ' · 🎟️' + def.fastTickets + ' · −' + fmt(def.fastHeal) +
            '</button>' +
          '</div>';
      }

      const progress = hired ? '' :
        '<div class="staff-progress" aria-hidden="true"><i style="width:' +
          (ratio * 100).toFixed(1) + '%"></i></div>';

      /* M15：店员立绘 <img>，未招募也显示（CSS 灰化）；加载失败回退 emoji / ❔ */
      const avatarEmoji = hired ? def.icon : '❔';
      const avatarImg = def.image
        ? '<img class="staff-avatar-img" src="' + def.image + '" alt="" aria-hidden="true"' +
          ' onerror="var f=document.createElement(\'span\');f.className=\'staff-avatar-fb\';' +
          'f.textContent=\'' + avatarEmoji + '\';this.replaceWith(f)" />'
        : '<span class="staff-avatar-fb">' + avatarEmoji + '</span>';

      return '<article class="staff-item' + (hired ? ' hired' : '') + '">' +
        '<div class="staff-avatar" aria-hidden="true">' + avatarImg + '</div>' +
        '<div class="staff-main">' +
          '<div class="staff-name-row"><strong>' + staffName(def) + '</strong>' +
            '<span class="staff-tag">' + tag + '</span></div>' +
          '<p class="staff-desc">' + staffDesc(def) + '</p>' +
          (meta ? '<div class="staff-meta">' + meta + '</div>' : '') +
          progress +
        '</div>' +
        actions +
      '</article>';
    }).join('');

    els.staffList.innerHTML = cards;
    els.staffFound.textContent = t('staffFound', {
      hired: game.hiredStaffCount(),
      total: CONFIG.StaffDefs.length
    });
  }

  /* ---------------- 顾客订单面板 ---------------- */
  function customerName(def) {
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  }

  function customerGreet(def, level) {
    const raw = locale === 'en' ? (def.greetEn || def.greet) : def.greet;
    return raw.split('%s').join(nameOf(level));
  }

  function customerThanks(def) {
    return locale === 'en' ? (def.thanksEn || def.thanks) : def.thanks;
  }

  function paletteOf(id) {
    return CUSTOMER_PALETTES[id] || FALLBACK_PALETTE;
  }

  function paletteStyle(id) {
    const pal = paletteOf(id);
    return '--c1:' + pal[0] + ';--c2:' + pal[1];
  }

  /* 立绘 <img>：加载失败时 onerror 就地回退 emoji，保证头像位不空 */
  function portraitImgHtml(def, imgClass, extraStyle) {
    return '<img class="' + imgClass + '" src="' + def.portrait + '" alt=""' +
      (extraStyle ? ' style="' + extraStyle + '"' : '') +
      ' onerror="this.closest(\'.js-portrait\') && ' +
      'this.closest(\'.js-portrait\').replaceChildren(' +
      'Object.assign(document.createElement(\'span\'),' +
      '{ className: \'portrait-emoji\', textContent: \'' + def.icon + '\' }))" />';
  }

  /* ---------------- M17c 顾客饰品收藏（自动解锁展示，不叠立绘） ---------------- */

  /* 单件饰品图标 <img>，加载失败 onerror 就地回退 emoji（收藏格内） */
  function accessoryImgHtml(def, cls) {
    return '<img class="' + cls + '" src="' + def.image + '" alt="" aria-hidden="true"' +
      ' onerror="var s=document.createElement(\'span\');s.className=\'acc-emoji\';' +
      's.textContent=\'' + def.icon + '\';this.replaceWith(s)" />';
  }

  /* 立绘占位：有 portrait 图就用图（顶端对齐，头部完整），否则大号 emoji + 渐变卡。
   * M17c：立绘保持干净，不再叠加任何饰品贴图。 */
  function portraitHtml(def, extraClass) {
    const cls = 'favor-portrait js-portrait' + (extraClass ? ' ' + extraClass : '');
    const style = paletteStyle(def.id);
    if (def.portrait) {
      return '<span class="' + cls + '" style="' + style + '">' +
        portraitImgHtml(def, 'portrait-img', 'object-position:top') +
        '</span>';
    }
    return '<span class="' + cls + '" style="' + style + '">' +
      '<span class="portrait-emoji" aria-hidden="true">' + def.icon + '</span>' +
      '</span>';
  }

  function favorStoryPages(def, level) {
    return CONFIG.FavorStoryAt(def.id, level, locale);
  }

  function favorRewardText(levelDef) {
    if (!levelDef) return '';
    const parts = [];
    if (levelDef.heal) parts.push(t('favorRewardHeal', { n: fmt(levelDef.heal) }));
    if (levelDef.tickets) {
      const key = levelDef.tickets > 1 ? 'favorRewardTicketPlural' : 'favorRewardTicket';
      parts.push(t(key, { n: levelDef.tickets }));
    }
    if (levelDef.energyCap) parts.push(t('favorRewardEnergy', { n: levelDef.energyCap }));
    return parts.join(' · ');
  }

  /* ---------------- 顾客档案 / 好感面板 ---------------- */
  /* 饰品收集指纹：id:已解锁数（每个顾客一段），供 renderFavor 签名缓存用。
   * M17c：解锁由好感等级自动判定，好感变化时指纹随之变化触发重渲染。 */
  function accessorySig() {
    return CONFIG.Customers.map(function (def) {
      const level = game.favorLevelOf(def.id);
      return def.id + ':' + CONFIG.AccessoryDefs.filter(function (acc) {
        return level >= acc.favorNeed;
      }).length;
    }).join('|');
  }

  function renderFavor() {
    if (!els.favorList) return;

    const s = game.state;
    const ids = CONFIG.Customers.map(function (d) { return d.id; });
    let found = 0;
    let total = 0;
    const storySig = ids.map(function (id) {
      const prog = game.favorProgressOf(id);
      found += prog.level;
      return id + ':' + prog.level + ':' + prog.points;
    }).join('|');
    total = ids.length * CONFIG.FavorLevelThresholds.length;

    if (els.favorCount) {
      els.favorCount.textContent = t('favorCount', { found: found, total: total });
    }

    const sig = locale + '|' + storySig + '|' + s.favorLevel + '|' + accessorySig();
    if (sig === favorSig) return;
    favorSig = sig;

    const html = CONFIG.Customers.map(function (def) {
      const prog = game.favorProgressOf(def.id);
      const hearts = '❤'.repeat(prog.level) + '♡'.repeat(prog.maxLevel - prog.level);
      const progressText = prog.nextNeed === null
        ? t('favorMax')
        : t('favorProgress', { have: prog.points, need: prog.nextNeed });
      const nextText = prog.nextNeed === null
        ? ''
        : t('favorNext', { n: Math.max(0, prog.nextNeed - prog.points), level: prog.nextLevel });

      const storyButtons = [];
      for (let lv = 1; lv <= prog.maxLevel; lv++) {
        const unlocked = lv <= prog.level;
        storyButtons.push(
          '<button type="button" class="favor-story-btn' + (unlocked ? ' unlocked' : '') + '"' +
            ' data-favor-story="' + def.id + '" data-favor-level="' + lv + '"' +
            (unlocked ? '' : ' disabled') + '>' +
            '<span class="favor-story-lv">' + t('favorStory', { level: lv }) + '</span>' +
            '<span class="favor-story-state">' +
              (unlocked ? t('favorReplay') : '🔒 ' + t('favorLocked')) +
            '</span>' +
          '</button>'
        );
      }

      return '<article class="favor-item" data-customer="' + def.id + '">' +
        '<div class="favor-portrait-wrap">' +
          portraitHtml(def, 'favor-portrait-lg') +
          '<span class="favor-level-badge">Lv.' + prog.level + '</span>' +
        '</div>' +
        '<div class="favor-main">' +
          '<div class="favor-name-row">' +
            '<strong>' + customerName(def) + '</strong>' +
            '<span class="favor-hearts" aria-label="' + t('favorHearts', { n: prog.level }) + '">' +
              hearts + '</span>' +
          '</div>' +
          '<div class="favor-meter" aria-hidden="true"><i style="width:' +
            (prog.ratio * 100).toFixed(1) + '%"></i></div>' +
          '<div class="favor-progress-row">' +
            '<span class="favor-progress-text">' + progressText + '</span>' +
            '<span class="favor-next-text">' + nextText + '</span>' +
          '</div>' +
          '<div class="favor-story-row">' + storyButtons.join('') + '</div>' +
          favorCollectionHtml(def, prog.level) +
        '</div>' +
      '</article>';
    }).join('');

    els.favorList.innerHTML = html;
  }

  /* 顾客「饰品收藏」区：5 件饰品图标，好感达到 favorNeed 自动点亮收集，
   * 未解锁灰化并提示所需好感等级；无手动穿/脱按钮（M17c 方向变更）。 */
  function favorCollectionHtml(def, level) {
    const cells = CONFIG.AccessoryDefs.map(function (acc) {
      const unlocked = level >= acc.favorNeed;
      const name = CONFIG.accessoryNameAt(acc.id, locale);
      const state = unlocked
        ? t('accessoryCollected')
        : t('accessoryLocked', { level: acc.favorNeed });
      return '<span class="acc-collect' + (unlocked ? ' collected' : ' locked') + '"' +
        ' title="' + name + '">' +
        '<span class="acc-collect-icon">' +
          accessoryImgHtml(acc, 'acc-collect-img') +
        '</span>' +
        '<span class="acc-collect-name">' + name + '</span>' +
        '<span class="acc-collect-state">' + state + '</span>' +
      '</span>';
    }).join('');
    const have = CONFIG.AccessoryDefs.filter(function (acc) {
      return level >= acc.favorNeed;
    }).length;
    return '<div class="favor-collection">' +
      '<div class="favor-collection-head">' +
        '<span class="favor-collection-label">' + t('collectionLabel') + '</span>' +
        '<span class="favor-collection-progress">' +
          t('collectionProgress', { have: have, total: CONFIG.AccessoryDefs.length }) +
        '</span>' +
      '</div>' +
      '<div class="favor-collection-row">' + cells + '</div>' +
    '</div>';
  }

  function clockLabel(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return pad2(m) + ':' + pad2(r);
  }

  function orderRemainSeconds(order) {
    return Math.max(0, Math.ceil((order.expiresAt - Date.now()) / 1000));
  }

  function orderCardHtml(order, index) {
    const def = CONFIG.CustomerById[order.customerId];
    if (!def) return '';
    const chain = CONFIG.ItemAt(order.level);
    const have = game.countItemsAtLevel(order.level);
    const ready = have >= order.count;
    const favor = game.favorLevelOf(order.customerId);

    const badges =
      (order.urgent ? '<span class="order-badge urgent">' + t('orderUrgent') + '</span>' : '') +
      (order.big ? '<span class="order-badge big">' + t('orderBig') + '</span>' : '');

    return '<article class="order-item' + (order.urgent ? ' urgent' : '') + '"' +
        ' data-order-index="' + index + '">' +
      '<div class="order-top">' +
        '<div class="order-avatar js-portrait" style="' + paletteStyle(def.id) + '" aria-hidden="true">' +
          (def.portrait
            ? portraitImgHtml(def, 'order-avatar-img')
            : def.icon) +
        '</div>' +
        '<div class="order-person">' +
          '<div class="order-name-row">' +
            '<strong>' + customerName(def) + '</strong>' +
            '<span class="order-favor" title="' + t('orderFavor', { level: favor }) + '">' +
              t('orderFavorShort', { n: favor }) + '</span>' +
            badges +
          '</div>' +
          '<div class="order-time' + (order.urgent ? ' urgent' : '') + '">' +
            t('orderTimeLeft', { time: clockLabel(orderRemainSeconds(order)) }) +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="order-greet">' + customerGreet(def, order.level) + '</p>' +
      '<div class="order-demand">' +
        (chain && chain.image
          ? '<img class="order-demand-img" src="' + chain.image + '" alt="" aria-hidden="true" ' +
            'onerror="var f=document.createElement(\'span\');f.className=\'order-demand-icon\';' +
            'f.setAttribute(\'aria-hidden\',\'true\');f.textContent=\'' + chain.icon + '\';' +
            'this.replaceWith(f)" />'
          : '<span class="order-demand-icon" aria-hidden="true">' + (chain ? chain.icon : '') + '</span>') +
        '<span class="order-demand-text">' +
          t('orderDemand', { count: order.count, name: nameOf(order.level) }) +
        '</span>' +
        '<span class="order-demand-level">Lv.' + order.level + '</span>' +
      '</div>' +
      '<div class="order-foot">' +
        '<span class="order-stock' + (ready ? ' ready' : '') + '" data-stock="' + index + '">' +
          (ready ? t('orderReady') : t('orderMissing', { n: order.count - have })) +
        '</span>' +
        '<button type="button" class="order-btn" data-deliver="' + index + '"' +
          (ready ? '' : ' disabled') + '>' + t('orderDeliver') + '</button>' +
      '</div>' +
    '</article>';
  }

  function emptyOrderHtml() {
    return '<div class="order-item empty">' +
      '<div class="order-empty-icon" aria-hidden="true">🫖</div>' +
      '<p class="order-empty-text">' + t('orderEmpty') + '</p>' +
      '<p class="order-empty-hint">' + t('orderEmptyHint') + '</p>' +
    '</div>';
  }

  function lockedOrderHtml() {
    return '<div class="order-item locked">' +
      '<span class="order-lock-icon" aria-hidden="true">🔒</span>' +
      '<span class="order-lock-text">' + t('orderSlotLocked') + '</span>' +
    '</div>';
  }

  function renderOrders() {
    const s = game.state;
    const slots = game.orderSlots();
    const favorSig = CONFIG.Customers.map(function (def) {
      return game.favorLevelOf(def.id);
    }).join(',');

    if (els.heartsValue) els.heartsValue.textContent = fmt(s.hearts);
    if (els.starsValue) els.starsValue.textContent = fmt(s.stars);
    if (els.ticketsValue) els.ticketsValue.textContent = fmt(s.tickets || 0);

    if (!els.orderList) return;

    const sig = locale + '|' + slots + '|' + s.hearts + '|' + s.stars + '|' + (s.tickets || 0) + '|' + favorSig + '|' +
      s.orders.map(function (o) {
        return o.id + ':' + o.level + ':' + o.count + ':' + (o.urgent ? 1 : 0) + ':' + (o.big ? 1 : 0);
      }).join(',');

    if (sig !== orderSig) {
      orderSig = sig;
      const total = Math.max(slots, s.orders.length);
      let html = '';
      for (let i = 0; i < total; i++) {
        const order = s.orders[i];
        if (order) html += orderCardHtml(order, i);
        else if (i < slots) html += emptyOrderHtml();
      }
      if (slots < CONFIG.OrderSlots) html += lockedOrderHtml();
      els.orderList.innerHTML = html;
    }

    updateOrdersLive();
  }

  /* 每 tick 只更新倒计时 / 存量 / 按钮，避免整块重建 */
  function updateOrdersLive() {
    const s = game.state;
    if (els.heartsValue) els.heartsValue.textContent = fmt(s.hearts);
    if (els.starsValue) els.starsValue.textContent = fmt(s.stars);
    if (els.ticketsValue) els.ticketsValue.textContent = fmt(s.tickets || 0);
    if (!els.orderList) return;

    const cards = els.orderList.querySelectorAll('[data-order-index]');
    for (let c = 0; c < cards.length; c++) {
      const card = cards[c];
      const index = Number(card.dataset.orderIndex);
      const order = s.orders[index];
      if (!order) continue;

      const timeEl = card.querySelector('.order-time');
      if (timeEl) {
        timeEl.textContent = t('orderTimeLeft', {
          time: clockLabel(orderRemainSeconds(order))
        });
        timeEl.classList.toggle('urgent', !!order.urgent);
      }

      const have = game.countItemsAtLevel(order.level);
      const ready = have >= order.count;
      const stockEl = card.querySelector('[data-stock="' + index + '"]');
      if (stockEl) {
        stockEl.textContent = ready ? t('orderReady') : t('orderMissing', { n: order.count - have });
        stockEl.classList.toggle('ready', ready);
      }
      const btn = card.querySelector('button[data-deliver="' + index + '"]');
      if (btn) btn.disabled = !ready;
    }
  }

  /* ---------------- M24 新订单提示 ---------------- */
  function orderAlertCustomerName(alert) {
    const def = alert && alert.customerId ? CONFIG.CustomerById[alert.customerId] : null;
    if (def) return customerName(def);
    return alert && alert.customerName ? alert.customerName : '';
  }

  function clearOrderAlert() {
    orderAlertSeenId = 0;
    if (els.tabCustomers) els.tabCustomers.classList.remove('has-dot');
    if (typeof game.clearOrderAlert === 'function') game.clearOrderAlert();
    else game._pendingOrderAlert = null;
  }

  /* tick / change 都检测：只对最新一单弹一次 toast，并保持顾客页签红点；
   * 正处于顾客页时直接清除，不打扰玩家。 */
  function syncOrderAlert() {
    const alert = game._pendingOrderAlert;
    if (!alert) {
      orderAlertSeenId = 0;
      if (els.tabCustomers) els.tabCustomers.classList.remove('has-dot');
      return;
    }
    if (activeTab === 'customers') {
      clearOrderAlert();
      return;
    }
    if (els.tabCustomers) els.tabCustomers.classList.add('has-dot');
    if (alert.orderId && alert.orderId === orderAlertSeenId) return;
    orderAlertSeenId = alert.orderId || 0;
    showToast(t('orderNewAlert', { name: orderAlertCustomerName(alert) }), 'good');
  }

  /* ---------------- 存档提示 ---------------- */
  function updateSaveLabel() {
    if (!game.storageAvailable || saveFailed) {
      els.saveState.textContent = t('saveUnavailable');
      els.saveDot.classList.add('error');
      return;
    }
    els.saveDot.classList.remove('error');
    els.saveState.textContent = lastSaveTs
      ? t('saveOk', { time: timeLabel(lastSaveTs) })
      : t('autoSaveNote');
  }

  /* ---------------- 动效 ---------------- */
  function restartClass(cell, cls, duration) {
    if (!cell) return;
    cell.classList.remove(cls);
    // 触发 reflow 以便重复播放
    void cell.offsetWidth;
    cell.classList.add(cls);
    if (cell._animTimer) window.clearTimeout(cell._animTimer);
    cell._animTimer = window.setTimeout(function () {
      cell.classList.remove(cls);
    }, duration || 420);
  }

  function floatHeal(index, text) {
    const cell = cellAt(index);
    if (!cell) return;
    const span = document.createElement('span');
    span.className = 'float-heal';
    span.textContent = text;
    cell.appendChild(span);
    window.setTimeout(function () {
      if (span.parentNode) span.parentNode.removeChild(span);
    }, 900);
  }

  function animateChange(detail) {
    if (!detail) return;

    if (detail.reason === 'spawn' && Number.isInteger(detail.index)) {
      restartClass(cellAt(detail.index), 'appear', 380);
      return;
    }

    if (detail.reason === 'merge') {
      restartClass(cellAt(detail.to), 'pop', 450);
      if (detail.healGained > 0) floatHeal(detail.to, '+' + detail.healGained + ' 💗');
      if (detail.first) {
        showToast(t('mergeFirst', {
          name: nameOf(detail.level),
          heal: fmt(detail.healGained)
        }), 'good');
      }
      if (detail.levelsGained > 0) {
        window.setTimeout(function () {
          showToast(t('shopLevelUp', {
            level: detail.shopLevel,
            title: game.shopTitle(detail.shopLevel)
          }), 'good');
        }, detail.first ? 900 : 300);
      }
      return;
    }

    if (detail.reason === 'convert') {
      floatHeal(detail.index, '+' + detail.healGained + ' 💗');
      showToast(t('convertSuccess', { heal: fmt(detail.healGained) }), 'good');
      return;
    }

    if (detail.reason === 'unlock') {
      showToast(t('unlockSuccess', { cost: fmt(detail.cost) }), 'good');
      return;
    }

    if (detail.reason === 'ad') {
      let msg = '';
      if (detail.kind === 'offlineDouble') {
        msg = t('adOfflineSuccess', { count: fmt(detail.giftCount || 0) });
      } else if (detail.kind === 'convertDouble') {
        msg = t('adConvertSuccess', { heal: fmt(detail.healGained || 0) });
      } else if (detail.kind === 'rescue') {
        msg = t('adRescueSuccess', { n: detail.removed || 0 });
      } else if (detail.kind === 'task') {
        msg = t('taskAdToast');
      } else {
        msg = t('adEnergySuccess', { n: detail.added || 0 });
      }
      if (detail.ticketGained > 0) {
        msg += t('adTicketSuffix', { n: detail.ticketGained });
      }
      showToast(msg, 'good');
      return;
    }

    if (detail.reason === 'staff-automerge') {
      restartClass(cellAt(detail.to), 'pop', 450);
      if (detail.healGained > 0) floatHeal(detail.to, '+' + detail.healGained + ' 💗');
      showToast(t('staffAutoMerge', { name: nameOf(detail.level) }), 'good');
      if (detail.levelsGained > 0) {
        window.setTimeout(function () {
          showToast(t('shopLevelUp', {
            level: detail.shopLevel,
            title: game.shopTitle(detail.shopLevel)
          }), 'good');
        }, 1200);
      }
      return;
    }

    if (detail.reason === 'staff-cleanup') {
      showToast(t('staffCleanup', { heal: fmt(detail.healGained) }), 'good');
      return;
    }

    if (detail.reason === 'recruit') {
      const def = detail.def;
      showToast(t('staffHiredToast', { name: def ? staffName(def) : '' }), 'good');
      if (def) openStory(def);
      return;
    }

    if (detail.reason === 'order-deliver') {
      const def = detail.def || (detail.order && CONFIG.CustomerById[detail.order.customerId]);
      if (def) showToast(customerThanks(def), 'good');
      return;
    }

    if (detail.reason === 'order-expire') {
      showToast(t('orderExpired'), 'warn');
      return;
    }

    if (detail.reason === 'achievement' && detail.achievement) {
      const def = detail.achievement;
      const name = locale === 'en' ? (def.nameEn || def.name) : def.name;
      showToast(t('achToast', { name: name, heal: fmt(detail.reward) }), 'good');
      return;
    }

    if (detail.reason === 'exchange') {
      showToast(t('exchangeSuccess', { n: detail.gain }), 'good');
      return;
    }

    if (detail.reason === 'star-exchange') {
      showToast(t('starExchangeSuccess', {
        n: fmt(detail.stars), heal: fmt(detail.healSpent)
      }), 'good');
      return;
    }
  }

  /* ---------------- M6 任务 / 成就 / 签到 ---------------- */
  function achievementName(def) {
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  }

  function achievementDesc(def) {
    return locale === 'en' ? (def.descEn || def.desc) : def.desc;
  }

  function achievementValue(def) {
    if (typeof game._achievementValue === 'function') return game._achievementValue(def);
    const s = game.state;
    switch (def.kind) {
      case 'merge': return Number(s.totalMerges) || 0;
      case 'maxLevel': return Math.max(Number(s.maxLevelReached) || 1, Number(s.maxLevel) || 1);
      case 'dex': return Number(s.dexCount) || 0;
      case 'cells': return Number(s.unlocked) || 0;
      case 'shopLevel': return Number(s.shopLevel) || 0;
      case 'invites': return Number(s.inviteCount) || 0;
      case 'invited': return Number(s.invitedCount) || 0;
      default: return 0;
    }
  }

  function rewardText(heal, tickets, favor) {
    const parts = [];
    if (heal > 0) parts.push(t('rewardHealText', { n: fmt(heal) }));
    if (tickets > 0) parts.push(t(tickets === 1 ? 'rewardTicketText' : 'rewardTicketPlural', { n: tickets }));
    if (favor > 0) parts.push(t(favor === 1 ? 'rewardFavorText' : 'rewardFavorPlural', { n: favor }));
    return parts.join(' · ');
  }

  function signRewardCompact(reward) {
    if (!reward) return '';
    const parts = [];
    if (reward.heal > 0) parts.push('+' + reward.heal + '💗');
    if (reward.tickets > 0) parts.push('+' + reward.tickets + '🎟️');
    if (reward.favor > 0) parts.push('+' + reward.favor + '🎁');
    return parts.join(' ');
  }

  function renderAchievements() {
    const s = game.state;
    const claimed = s.claimedAch || {};
    let done = 0;

    const html = CONFIG.Achievements.map(function (def) {
      const isDone = !!claimed[def.id];
      if (isDone) done += 1;
      const value = Math.max(0, achievementValue(def));
      const progress = Math.min(value, def.target);
      return '<article class="ach-item' + (isDone ? ' done' : '') + '" title="' +
          achievementDesc(def) + '">' +
        '<div class="ach-icon" aria-hidden="true">' + def.icon + '</div>' +
        '<div class="ach-main">' +
          '<div class="ach-name-row">' +
            '<span class="ach-name">' + achievementName(def) + '</span>' +
            (isDone ? '<span class="ach-check" aria-hidden="true">✔</span>' : '') +
          '</div>' +
          '<p class="ach-desc">' + achievementDesc(def) + '</p>' +
          '<div class="ach-foot">' +
            '<span>' + (isDone ? t('achDone') : t('achProgress', { n: progress, target: def.target })) + '</span>' +
            '<span>' + (isDone ? '✓' : t('achReward', { n: def.reward })) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    els.achGrid.innerHTML = html;
    els.achSub.textContent = t('achSub', { done: done, total: CONFIG.Achievements.length });
  }

  function renderDailyTasks() {
    const s = game.state;
    const today = todayKey();
    const claimed = s.claimedTasks || {};

    const html = CONFIG.DailyTasks.map(function (def) {
      const progress = Math.min(Math.max(0, Number(s[def.metric]) || 0), def.target);
      const complete = progress >= def.target;
      const isClaimed = !!claimed[today + '|' + def.id];

      let btn;
      if (isClaimed) {
        btn = '<button type="button" class="daily-btn" disabled>' + t('dailyClaimed') + '</button>';
      } else if (complete) {
        btn = '<button type="button" class="daily-btn" data-task="' + def.id + '">' + t('dailyClaim') + '</button>';
      } else if (def.id === 'ad1') {
        btn = '<button type="button" class="daily-btn watch" data-task-ad="' + def.id + '">' + t('dailyWatch') + '</button>';
      } else {
        btn = '<button type="button" class="daily-btn" disabled>' + t('dailyIncomplete') + '</button>';
      }

      return '<article class="daily-item">' +
        '<div class="daily-icon" aria-hidden="true">' + def.icon + '</div>' +
        '<div class="daily-main">' +
          '<div class="daily-name">' + (locale === 'en' ? (def.nameEn || def.name) : def.name) + '</div>' +
          '<p class="daily-desc">' + (locale === 'en' ? (def.descEn || def.desc) : def.desc) + '</p>' +
          '<div class="daily-meta">' +
            '<span class="daily-reward">' + t('dailyReward') + ' ' +
              rewardText(def.rewardHeal, def.rewardTickets, 0) + '</span>' +
            '<div class="meter" aria-hidden="true"><i style="width:' +
              ((progress / def.target) * 100).toFixed(1) + '%"></i></div>' +
          '</div>' +
        '</div>' +
        btn +
      '</article>';
    }).join('');

    els.dailyList.innerHTML = html;
  }

  function renderSign() {
    const s = game.state;
    const total = CONFIG.SignDays;
    const idx = Math.max(0, Math.min(total, Number(s.signIndex) || 0));
    const signedToday = s.lastSignDate === todayKey();
    const finished = idx >= total;
    const nextDay = finished ? 1 : idx + 1;

    els.favorTicketsValue.textContent = fmt(Math.floor(s.favorTickets || 0));
    els.signProgress.textContent = t('signProgress', { n: Math.min(idx, total), total: total });

    if (finished && signedToday) els.signStatus.textContent = t('signDone');
    else if (signedToday) els.signStatus.textContent = t('signSignedToday');
    else els.signStatus.textContent = t('signReady');

    const cells = CONFIG.SignPlan.map(function (reward, i) {
      const signed = i < idx;
      const current = !finished && i === idx && !signedToday;
      const future = i > idx || (finished && !signed);
      let cls = 'sign-cell';
      if (signed) cls += ' signed';
      if (current) cls += ' today';
      if (future) cls += ' future';
      return '<div class="' + cls + '">' +
        '<span class="sign-day">D' + (i + 1) + '</span>' +
        '<span class="sign-reward">' + signRewardCompact(reward) + '</span>' +
        (signed ? '<span class="sign-check" aria-hidden="true">✔</span>' : '') +
      '</div>';
    }).join('');

    els.signGrid.innerHTML = cells;

    const canSign = !signedToday;
    els.signBtn.disabled = !canSign;
    els.signBtn.textContent = canSign
      ? t('signButton', { day: nextDay })
      : (finished ? t('signButtonDone') : t('signSignedToday'));
  }

  /* ---------------- M7 装饰 ---------------- */
  function decorName(def) {
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  }

  /* M17：装饰原图 <img>（contain 居中），加载失败 onerror 回退 emoji */
  function decorImgHtml(def) {
    return '<img class="decor-img" src="' + def.image + '" alt="" aria-hidden="true" ' +
      'onerror="var f=document.createElement(\'span\');f.textContent=\'' + def.icon + '\';' +
      'this.replaceWith(f)" />';
  }

  function renderDecor() {
    if (!els.decorList) return;
    const s = game.state;
    const count = typeof game.decorCount === 'function' ? game.decorCount() : 0;
    /* M20：文案与代码一致——每件装饰 +5%，pct = decorCount()*5 */
    const pct = count * 5;
    const stars = Math.max(0, Number(s.stars) || 0);
    const heal = Math.max(0, Number(s.heal) || 0);
    const per = Math.max(1, Math.floor(Number(CONFIG.HealPerStar) || 1));
    const maxStars = typeof game.maxStarsFromHeal === 'function'
      ? game.maxStarsFromHeal()
      : Math.floor(heal / per);

    if (els.decorStarsValue) els.decorStarsValue.textContent = fmt(stars);
    if (els.decorBonusLine) {
      els.decorBonusLine.textContent = t('decorBonusLine', { n: count, pct: pct });
    }

    /* M18：疗愈值兑换星砂卡片（rate / 余额 / 按钮可用态） */
    if (els.starExchangeRate) {
      els.starExchangeRate.textContent = t('starExchangeRate', { cost: fmt(per) });
    }
    if (els.starExchangeBalance) {
      els.starExchangeBalance.textContent =
        t('starExchangeBalance', { heal: fmt(heal), stars: fmt(stars) });
    }
    if (els.starExchangeBtn) {
      const canOne = heal >= per;
      els.starExchangeBtn.disabled = !canOne;
      els.starExchangeBtn.title = canOne
        ? t('starExchangeRate', { cost: fmt(per) })
        : t('starExchangeNoHeal', { cost: fmt(per) });
    }
    if (els.starExchangeMaxBtn) {
      const canMax = maxStars >= 1;
      els.starExchangeMaxBtn.disabled = !canMax;
      els.starExchangeMaxBtn.textContent = t('starExchangeMax', { n: fmt(maxStars) });
      els.starExchangeMaxBtn.title = canMax
        ? t('starExchangeMax', { n: fmt(maxStars) }) + ' · −' + fmt(maxStars * per) + ' ' + t('healUnit')
        : t('starExchangeNoHeal', { cost: fmt(per) });
    }

    if (els.decorPreview) {
      let preview = CONFIG.DecorDefs.map(function (def) {
        const owned = !!(s.decor && s.decor[def.id]);
        return '<span class="decor-preview-item' + (owned ? ' owned' : '') + '"' +
          ' title="' + decorName(def) + '" aria-hidden="true">' + decorImgHtml(def) + '</span>';
      }).join('');
      if (!count) {
        preview += '<span class="decor-preview-empty">' + t('decorPreviewEmpty') + '</span>';
      }
      els.decorPreview.innerHTML = preview;
    }

    els.decorList.innerHTML = CONFIG.DecorDefs.map(function (def) {
      const owned = !!(s.decor && s.decor[def.id]);
      const afford = stars >= def.cost;
      const disabled = owned || !afford;
      const btnLabel = owned ? t('decorOwned') : t('decorBuy');
      return '<article class="decor-item' + (owned ? ' owned' : '') + '">' +
        '<div class="decor-icon" aria-hidden="true">' + decorImgHtml(def) + '</div>' +
        '<div class="decor-main">' +
          '<strong class="decor-name">' + decorName(def) + '</strong>' +
          '<span class="decor-price">' + t('decorPrice', { cost: def.cost }) + '</span>' +
        '</div>' +
        '<button type="button" class="decor-btn" data-decor="' + def.id + '"' +
          (disabled ? ' disabled' : '') + '>' + btnLabel + '</button>' +
      '</article>';
    }).join('');
  }

  function renderTasks() {
    if (!els.achGrid || !els.dailyList || !els.signGrid) return;
    tasksDayStamp = todayKey();
    renderAchievements();
    renderDailyTasks();
    renderSign();
  }

  function setTab(tab) {
    /* 兼容旧调用：cottage 视为合成页（M19 起商店页已移除；M22 起邀请页已移除） */
    if (tab === 'cottage') tab = 'merge';
    if (tab === 'shop') tab = 'merge';
    if (tab === 'invite') tab = 'decor';
    const valid = {
      merge: true, staff: true, customers: true, favor: true,
      tasks: true, decor: true
    };
    activeTab = valid[tab] ? tab : 'merge';

    /* M24：进入顾客页即视为已看到新订单，清红点与待提示 */
    if (activeTab === 'customers') clearOrderAlert();

    const panels = [
      { key: 'merge', tab: els.tabMerge, panel: els.panelMerge },
      { key: 'staff', tab: els.tabStaff, panel: els.panelStaff },
      { key: 'customers', tab: els.tabCustomers, panel: els.panelCustomers },
      { key: 'favor', tab: els.tabFavor, panel: els.panelFavor },
      { key: 'tasks', tab: els.tabTasks, panel: els.panelTasks },
      { key: 'decor', tab: els.tabDecor, panel: els.panelDecor }
    ];
    panels.forEach(function (item) {
      const on = activeTab === item.key;
      if (item.panel) item.panel.hidden = !on;
      if (item.tab) {
        item.tab.classList.toggle('active', on);
        item.tab.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    });

    if (activeTab === 'tasks') renderTasks();
    else if (activeTab === 'decor') renderDecor();
    else if (activeTab === 'staff') renderStaff();
    else if (activeTab === 'customers') renderOrders();
    else if (activeTab === 'favor') renderFavor();
    else {
      renderBoard();
      updateActions();
      updateHint();
    }
  }

  function onTabClick(event) {
    const btn = event.target.closest ? event.target.closest('.view-tab') : null;
    if (!btn) return;
    setTab(btn.dataset.tab);
  }

  /* ---------------- M8 新手引导 ---------------- */
  function tutorialTargetFor(step) {
    switch (step) {
      case 0:
      case 1:
        return els.board;
      case 2:
        return els.energyValue ? els.energyValue.closest('.stat') : null;
      case 3:
        return els.unlockBtn;
      case 4:
        return els.orderList || els.panelCustomers;
      case 5:
        return els.favorList || els.panelFavor;
      case 6:
        return els.staffList || els.panelStaff;
      case 7:
        /* M19：商店页已移除，引导指向顶栏小屋等级条 / 兑换入口 */
        return els.shopBar || els.exchangeToggle;
      case 8:
        return els.dailyList || els.panelTasks;
      default:
        return null;
    }
  }

  function clearTutorialTarget() {
    if (tutorialTargetEl) {
      tutorialTargetEl.classList.remove('tutorial-target');
      tutorialTargetEl = null;
    }
  }

  function renderTutorial() {
    const bubble = els.tutorialBubble;
    if (!bubble) return;
    const s = game.state;

    /* M21：小满导览激活期间暂停 M8 机械教程气泡，导览结束/跳过后照常继续 */
    if (!s || s.tutorialDone || tourActive) {
      bubble.hidden = true;
      document.body.classList.remove('tutorial-on');
      clearTutorialTarget();
      tutorialShownStep = -1;
      return;
    }

    const step = Math.max(0, Math.min(9, Number(s.tutorialStep) || 0));
    bubble.hidden = false;
    document.body.classList.add('tutorial-on');

    if (step !== tutorialShownStep) {
      tutorialShownStep = step;
      const tab = TUTORIAL_TABS[step];
      if (tab && activeTab !== tab) setTab(tab);

      clearTutorialTarget();
      const target = tutorialTargetFor(step);
      if (target) {
        tutorialTargetEl = target;
        target.classList.add('tutorial-target');
        if (typeof target.scrollIntoView === 'function') {
          try {
            target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
          } catch (err) { /* 老浏览器忽略 */ }
        }
      }
    }

    els.tutorialStepLabel.textContent = t('tutorialProgress', { n: Math.min(step + 1, 9) });
    els.tutorialText.textContent = t('tutorialStep' + step);

    if (els.tutorialSkip) {
      els.tutorialSkip.hidden = step >= 9;
      els.tutorialSkip.textContent = t('tutorialSkip');
    }

    if (els.tutorialNext) {
      if (step === 0) {
        els.tutorialNext.disabled = true;
        els.tutorialNext.textContent = t('tutorialMergeFirst');
      } else if (step >= 9) {
        els.tutorialNext.disabled = false;
        els.tutorialNext.textContent = t('tutorialFinish');
      } else {
        els.tutorialNext.disabled = false;
        els.tutorialNext.textContent = t('tutorialNext');
      }
    }
  }

  function onTutorialNext() {
    const s = game.state;
    if (!s || s.tutorialDone || Number(s.tutorialStep) === 0) return;
    const result = game.advanceTutorial();
    if (result && result.done) showToast(t('tutorialDone'), 'good');
  }

  function onTutorialSkip() {
    game.skipTutorial();
  }

  /* ---------------- M21 小满导览 ---------------- */
  function tourTargetFor(step) {
    const def = TOUR_STEPS[step];
    if (!def || !def.target) return null;
    const el = document.querySelector(def.target);
    /* 目标必须真实可见：tab 没切过去 / 尺寸为 0 时都不高亮 */
    if (!el || el.hidden || el.offsetWidth <= 0 || el.offsetHeight <= 0) return null;
    return el;
  }

  /* 元素 rect → 文档坐标（导览层用文档坐标定位 → 页面滚动时高亮自然跟随） */
  function tourRectOf(el) {
    const r = el.getBoundingClientRect();
    return {
      left: r.left + window.pageXOffset,
      top: r.top + window.pageYOffset,
      width: r.width,
      height: r.height
    };
  }

  function tourClearHighlight() {
    if (tourHighlighted) {
      tourHighlighted.classList.remove('tour-target');
      tourHighlighted = null;
    }
  }

  /* 气泡定位：居中步按视口居中；目标步贴目标旁（下→上→视口内 clamp）。
   * 坐标基于文档（+scrollY/scrollX），随页面滚动与目标保持相对位置。 */
  function tourPlaceBubble(step, target) {
    const bubble = els.tourBubble;
    if (!bubble || bubble.hidden) return;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const pad = 10;

    if (!target) {
      /* 居中步：视口正中（略上移避免贴底） */
      bubble.classList.add('center');
      bubble.style.left = Math.round(Math.max(pad, (vw - bw) / 2) + window.pageXOffset) + 'px';
      bubble.style.top = Math.round(Math.max(pad, (vh - bh) / 2 - 24) + window.pageYOffset) + 'px';
      return;
    }

    bubble.classList.remove('center');
    const rect = tourRectOf(target);
    const below = rect.top + rect.height + 12;
    const above = rect.top - bh - 12;
    let top;
    if (below + bh + pad < window.pageYOffset + vh || above < window.pageYOffset + pad) {
      top = below;
    } else {
      top = above;
    }
    /* clamp 进当前视口对应的文档区间 */
    top = Math.min(Math.max(window.pageYOffset + pad, top), window.pageYOffset + vh - bh - pad);
    let left = rect.left + rect.width / 2 - bw / 2;
    left = Math.min(Math.max(window.pageXOffset + pad, left), window.pageXOffset + vw - bw - pad);
    bubble.style.left = Math.round(left) + 'px';
    bubble.style.top = Math.round(top) + 'px';
  }

  function tourUpdateHighlight(step, target) {
    const spot = els.tourSpotlight;
    const backdrop = els.tourBackdrop;
    if (!spot) return;

    if (target) {
      if (backdrop) backdrop.classList.remove('dim');
      const rect = tourRectOf(target);
      spot.hidden = false;
      spot.style.left = Math.round(rect.left - 6) + 'px';
      spot.style.top = Math.round(rect.top - 6) + 'px';
      spot.style.width = Math.round(rect.width + 12) + 'px';
      spot.style.height = Math.round(rect.height + 12) + 'px';
    } else {
      /* 居中步：无目标 → 隐藏高亮框，整屏半透明遮罩 */
      spot.hidden = true;
      if (backdrop) backdrop.classList.add('dim');
    }
  }

  function renderTour() {
    const layer = els.tourLayer;
    if (!layer) return;
    const s = game.state;

    /* 未开启会话（或会话已结束置 tourDone）→ 整层隐藏，M8 教程恢复渲染 */
    if (!tourActive || !s) {
      layer.hidden = true;
      tourClearHighlight();
      tourShownStep = -1;
      return;
    }

    const step = Math.max(0, Math.min(TOUR_TOTAL - 1, tourStep));
    layer.hidden = false;
    if (els.tourBubble) els.tourBubble.hidden = false;

    if (step !== tourShownStep) {
      tourShownStep = step;

      /* 引导到页签：先 setTab 切真实页面，再找可见元素高亮 */
      const def = TOUR_STEPS[step];
      if (def.tab && activeTab !== def.tab) setTab(def.tab);

      tourClearHighlight();
      const target = tourTargetFor(step);
      if (target) {
        tourHighlighted = target;
        target.classList.add('tour-target');
        if (typeof target.scrollIntoView === 'function') {
          try {
            target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          } catch (err) { /* 老浏览器忽略 */ }
        }
      }
    }

    /* 文案 / 按钮每次都刷新（语言切换后跟随，见 renderAll reason=locale） */
    els.tourText.textContent = t(TOUR_STEPS[step].msg);
    els.tourName.textContent = t('tourName');
    els.tourStepLabel.textContent = t('tourStep', { n: step + 1, total: TOUR_TOTAL });
    if (els.tourPrev) {
      els.tourPrev.hidden = step === 0;
      els.tourPrev.textContent = t('tourPrev');
    }
    if (els.tourNext) {
      els.tourNext.textContent = t(step >= TOUR_TOTAL - 1 ? 'tourFinish' : 'tourNext');
    }
    if (els.tourSkip) {
      els.tourSkip.hidden = step >= TOUR_TOTAL - 1;
      els.tourSkip.textContent = t('tourSkip');
    }

    /* 高亮与气泡定位每次渲染都重算（布局变化 / 滚动 / 语言切换后仍正确） */
    const target = tourTargetFor(step);
    tourUpdateHighlight(step, target);
    tourPlaceBubble(step, target);
  }

  function startTour() {
    tourActive = true;
    tourStep = 0;
    tourShownStep = -1;
    renderTour();
    directorSyncVisibility(); /* M23：导览激活时收起便签 */
    /* M21：导览激活期间抑制 M8 机械教程气泡（渲染一次让旧气泡立即消失） */
    renderTutorial();
  }

  /* 看完 / 跳过：置 tourDone 持久化（不再自动弹出），并恢复 M8 教程渲染 */
  function stopTour() {
    if (!tourActive) return;
    tourActive = false;
    tourClearHighlight();
    game.finishTour();
    renderTour();
    renderTutorial();
  }

  function tourGoto(step) {
    tourStep = Math.max(0, Math.min(TOUR_TOTAL - 1, Number(step) || 0));
    renderTour();
  }

  function onTourNext() {
    if (!tourActive) return;
    if (tourStep >= TOUR_TOTAL - 1) stopTour();
    else tourGoto(tourStep + 1);
  }

  function onTourPrev() {
    if (!tourActive) return;
    tourGoto(tourStep - 1);
  }

  function onTourSkip() {
    stopTour();
  }

  function onTourReplay() {
    if (tourActive) return;
    startTour();
  }

  /* ---------------- M23 情境导演 ---------------- */

  /* 导演是否被更高层级的弹层 / 引导挡住（剧情、导览、兑换弹层、图鉴、广告等） */
  function directorBlocked() {
    if (!game.state || !game.state.tourDone || !game.state.tutorialDone) return true;
    if (game.pendingOffline && Number(game.pendingOffline.count) > 0) return true;
    return modalOpen || storyOpen || favorOpen || offlineOpen || convertOpen ||
      fakeAdOpen || tourActive || exchangeIsOpen() ||
      !!(els.dexSheet && els.dexSheet.classList.contains('open'));
  }

  function directorMinDecorCost() {
    let min = Infinity;
    const defs = CONFIG.DecorDefs || [];
    for (let i = 0; i < defs.length; i++) {
      const cost = Number(defs[i].cost);
      if (Number.isFinite(cost) && cost < min) min = cost;
    }
    return Number.isFinite(min) ? min : Infinity;
  }

  /* 首个「有已解锁剧情可看」的顾客 def（favor_ready 用） */
  function directorReadyCustomer() {
    const s = game.state;
    const customers = CONFIG.Customers || [];
    for (let i = 0; i < customers.length; i++) {
      const def = customers[i];
      const stories = s.favorStories && s.favorStories[def.id];
      if (Array.isArray(stories) && stories.length > 0 &&
          (Number(s.favorLevel[def.id]) || 0) >= 1) return def;
    }
    return null;
  }

  /* 任务页是否出现「已达成未领取」的每日奖励 */
  function directorTaskClaimable() {
    const s = game.state;
    const today = todayKey();
    const defs = CONFIG.DailyTasks || [];
    for (let i = 0; i < defs.length; i++) {
      const def = defs[i];
      if (s.claimedTasks && s.claimedTasks[today + '|' + def.id]) continue;
      if ((Number(s[def.metric]) || 0) >= def.target) return true;
    }
    return false;
  }

  /* 各触发条件评估（返回 true = 满足且未 seen 才会真的弹） */
  function directorCondition(id, now) {
    const s = game.state;
    switch (id) {
      case 'energy_empty_ad': {
        if (!(Number(s.energy) <= 0)) return false;
        const ad = game.getAdState(now, 'energy');
        return !!ad.canWatch;
      }
      case 'favor_ready':
        return !!directorReadyCustomer();
      case 'task_reward':
        return directorTaskClaimable();
      case 'first_ticket':
        return (Number(s.tickets) || 0) >= 1;
      case 'dex_milestone':
        return (Number(s.maxLevelReached) || 0) >= 5;
      case 'decor_affordable':
        return (Number(s.stars) || 0) >= directorMinDecorCost() && game.decorCount() === 0;
      case 'spend_heal_first':
        return (Number(s.heal) || 0) >= game.exchangePrice(now) &&
          (Number(s.exchangeCount) || 0) === 0;
      case 'heal_hoard':
        return (Number(s.heal) || 0) >= DIRECTOR_HEAL_HOARD &&
          (now - directorLastSpendTs) >= DIRECTOR_IDLE_MS;
      default:
        return false;
    }
  }

  function directorRefreshText() {
    if (!directorCurrentId || !els.directorText) return;
    const def = DIRECTOR_DEFS[directorCurrentId];
    if (!def) return;
    let text;
    if (directorCurrentId === 'favor_ready') {
      const cdef = directorReadyCustomer();
      text = t(def.msg, { name: cdef ? customerName(cdef) : t('tourName') });
    } else {
      text = t(def.msg);
    }
    els.directorText.textContent = text;
    if (els.directorTitle) els.directorTitle.textContent = t('directorTitle');
    if (els.directorOk) els.directorOk.textContent = t('directorOk');
    if (els.directorGo) els.directorGo.textContent = t('directorGo');
  }

  function directorShow(id) {
    const def = DIRECTOR_DEFS[id];
    if (!def || !els.directorNote) return;
    directorCurrentId = id;
    directorLastShownTs = Date.now();

    els.directorGo.hidden = !def.action;
    if (def.action) els.directorGo.dataset.action = def.action;
    directorRefreshText();

    els.directorNote.hidden = false;
    if (els.directorLayer) els.directorLayer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('director-on');
    /* 下一帧加 .show，让出场动画生效 */
    window.requestAnimationFrame(function () {
      els.directorNote.classList.add('show');
    });
  }

  function directorHide() {
    directorCurrentId = null;
    if (els.directorNote) {
      els.directorNote.classList.remove('show');
      els.directorNote.hidden = true;
    }
    if (els.directorLayer) els.directorLayer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('director-on');
  }

  /* 弹出后若又开了更高层级弹层 → 收起便签（未看过，关闭弹层后满足条件会再弹）；
   * 仍可见时同步文案（语言切换等） */
  function directorSyncVisibility() {
    if (!directorCurrentId) return;
    if (directorBlocked()) { directorHide(); return; }
    directorRefreshText();
  }

  function onDirectorOk() {
    const id = directorCurrentId;
    directorHide();
    if (id) game.directorMarkSeen(id);
  }

  function onDirectorGo() {
    const id = directorCurrentId;
    const action = els.directorGo ? els.directorGo.dataset.action : '';
    directorHide();
    if (id) game.directorMarkSeen(id);
    directorRunAction(action);
  }

  function directorRunAction(action) {
    if (!action) return;
    if (action === 'ad') { onAdClick(); return; }
    if (action === 'dex') { openDex(); return; }
    if (action === 'exchange') {
      /* 顶栏兑换弹层在所有页签都可见；先回合成页更贴近语境 */
      if (activeTab !== 'merge') setTab('merge');
      setExchangeOpen(true);
      return;
    }
    setTab(action); /* 'staff' | 'tasks' | 'decor' | 'favor' */
  }

  /* 评估入口：change / tick 都会调用。force 仅供测试钩子越过 30s 间隔。 */
  function directorEvaluate(force) {
    if (directorBlocked()) {
      directorSyncVisibility();
      return;
    }
    if (directorCurrentId) return; /* 同一时刻最多 1 条 */
    const now = Date.now();
    if (!force && now - directorLastShownTs < DIRECTOR_GAP_MS) return;

    /* 同刻多条 → 按优先级取最高一条，其余等下轮评估（自然排队） */
    const seen = game.state.directorSeen || {};
    for (let i = 0; i < DIRECTOR_PRIORITY.length; i++) {
      const id = DIRECTOR_PRIORITY[i];
      if (seen[id]) continue;
      if (directorCondition(id, now)) {
        directorShow(id);
        return;
      }
    }
  }

  /* ---------------- M7 装饰交互 ---------------- */
  function onDecorClick(event) {
    const btn = event.target.closest ? event.target.closest('button[data-decor]') : null;
    if (!btn) return;
    const id = btn.dataset.decor;
    const result = game.buyDecor(id);
    if (result.ok) {
      showToast(t('decorBuySuccess', { name: decorName(result.def) }), 'good');
      renderDecor();
      return;
    }
    if (result.reason === 'stars') {
      showToast(t('decorNoStars', { cost: result.need }), 'warn');
    } else if (result.reason === 'owned') {
      showToast(t('decorAlready'), 'warn');
    }
  }

  /* ---------------- M18 疗愈值兑换星砂 ---------------- */
  function onStarExchangeClick(event) {
    const btn = event.target.closest ? event.target.closest('button[data-star-exchange]') : null;
    if (!btn || btn.disabled) return;
    const mode = btn.dataset.starExchange;
    const n = (mode === 'max' && typeof game.maxStarsFromHeal === 'function')
      ? game.maxStarsFromHeal()
      : 1;
    const result = game.exchangeHealForStars(n);
    if (result.ok) return; // 成功提示由 change 事件统一处理

    if (result.reason === 'heal') {
      showToast(t('starExchangeNoHeal', { cost: fmt(result.cost) }), 'warn');
    }
  }

  function onTaskClick(event) {
    const claimBtn = event.target.closest ? event.target.closest('button[data-task]') : null;
    if (claimBtn) {
      const id = claimBtn.dataset.task;
      const result = game.claimTask(id);
      if (result.ok) {
        showToast(t('taskClaimToast', {
          reward: rewardText(result.heal, result.tickets, 0)
        }), 'good');
        renderTasks();
      } else if (result.reason === 'incomplete') {
        showToast(t('taskIncomplete'), 'warn');
      } else if (result.reason === 'claimed') {
        showToast(t('taskAlready'), 'warn');
      }
      return;
    }

    const adBtn = event.target.closest ? event.target.closest('button[data-task-ad]') : null;
    if (adBtn) {
      const result = game.watchAd('task');
      if (!result.ok) adReasonToast('task', result);
    }
  }

  function onSignClick() {
    const result = game.doSign();
    if (result.ok) {
      showToast(t('signSuccess', {
        day: result.day,
        reward: rewardText(
          result.reward.heal,
          result.reward.tickets,
          result.favorGain > 0 ? result.favorGain : result.reward.favor
        )
      }), 'good');
      renderTasks();
      return;
    }
    if (result.reason === 'finished') {
      showToast(t('signFinished'), 'warn');
    } else if (result.reason === 'signed') {
      showToast(t('signAlready'), 'warn');
    }
  }

  /* ---------------- 主渲染 ---------------- */
  function renderAll(detail) {
    if (appliedLocale !== locale) applyStaticText();
    renderBoard();
    updateStats();
    updateActions();
    updateHint();
    renderDex();
    renderStaff();
    renderExchange();
    renderOrders();
    syncOrderAlert();  /* M24：新订单 toast + 顾客页签红点 */
    renderFavor();
    renderTasks();
    renderDecor();
    renderTour();      /* M21：导览层在 renderAll 中保持定位/文案同步 */
    renderTutorial();
    directorSyncVisibility(); /* M23：渲染周期内同步便签显隐（语言切换等） */
    if (offlineOpen) renderOfflineModal();
    animateChange(detail);
  }

  /* ---------------- Toast ---------------- */
  function showToast(message, kind) {
    if (!message) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.className = 'toast show' + (kind ? ' ' + kind : '');
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('show');
    }, 2600);
  }

  function pulseAd() {
    els.adBtn.classList.remove('pulse');
    void els.adBtn.offsetWidth;
    els.adBtn.classList.add('pulse');
    window.setTimeout(function () { els.adBtn.classList.remove('pulse'); }, 1300);
  }

  /* ---------------- 交互 ---------------- */
  function onBoardClick(event) {
    const cell = event.target.closest ? event.target.closest('.cell') : null;
    if (!cell) return;
    const index = Number(cell.dataset.idx);
    if (!Number.isInteger(index)) return;

    /* M9：点击 L12 先给「直接转化 / 看广告双倍」选择 */
    if (index < game.state.unlocked) {
      const item = game.state.items[index];
      if (item && item.level >= CONFIG.MaxLevel) {
        openConvertChoice(index);
        return;
      }
    }

    const result = game.select(index);

    if (!result.ok) {
      if (result.reason === 'locked') {
        showToast(t('cellLocked'), 'warn');
      }
      // empty：点击空格仅取消选择，不打扰玩家
      return;
    }
  }

  function onUnlockClick() {
    const result = game.unlockCell();
    if (result.ok) return; // 成功提示由 change 事件统一处理

    if (result.reason === 'all') {
      showToast(t('unlockedAll'), 'warn');
    } else if (result.reason === 'heal') {
      showToast(t('unlockNoHeal', { cost: fmt(result.cost) }), 'warn');
    }
  }

  function adReasonToast(kind, result) {
    const reason = result ? result.reason : '';
    if (reason === 'daily') {
      showToast(t(kind === 'energy' ? 'adEnergyLimit' : 'adLimit'), 'warn');
    } else if (reason === 'cooldown') {
      const st = result.adState || {};
      showToast(t('adCooldown', { s: st.cooldownSeconds || 0 }), 'warn');
    } else if (reason === 'full') {
      showToast(t('adFull'), 'warn');
    } else if (reason === 'busy') {
      showToast(t('adBusy'), 'warn');
    } else if (reason === 'no-top') {
      showToast(t('adNoTop'), 'warn');
    } else if (reason === 'no-gift') {
      showToast(t('adNoGift'), 'warn');
    } else if (reason === 'doubled') {
      showToast(t('adGiftDoubled'), 'warn');
    } else if (reason === 'no-need') {
      showToast(t('adNoNeed'), 'warn');
    } else if (reason === 'session') {
      showToast(t('adRescueUsed'), 'warn');
    } else if (reason === 'done') {
      showToast(t('adTaskDone'), 'warn');
    }
  }

  function onAdClick() {
    const result = game.watchAd('energy');
    if (!result.ok) adReasonToast('energy', result);
  }

  /* M22 交叉导流：兑换体力弹层里的「看广告更划算」入口（复用 +15 体力广告逻辑） */
  function onExchangeAdHintClick() {
    onAdClick();
  }

  function onRescueClick() {
    const result = game.watchAd('rescue');
    if (!result.ok) adReasonToast('rescue', result);
  }

  /* ---------------- M9 转化选择 / FakeAd ---------------- */
  function openConvertChoice(index) {
    const item = game.state.items[index];
    if (!item || item.level < CONFIG.MaxLevel) return;
    convertOpen = true;
    convertIndex = index;
    const heal = CONFIG.TopConvertHeal;
    const doubleHeal = heal * (CONFIG.AdConvertMultiplier || 2);
    if (els.convertBody) {
      els.convertBody.textContent = t('convertChoiceBody', { heal: fmt(heal) });
    }
    if (els.convertNormal) {
      els.convertNormal.textContent = t('convertNormal', { heal: fmt(heal) });
    }
    if (els.convertAd) {
      els.convertAd.textContent = t('convertAdDouble', { heal: fmt(doubleHeal) });
    }
    if (els.convertModal) {
      els.convertModal.classList.add('open');
      els.convertModal.setAttribute('aria-hidden', 'false');
      directorSyncVisibility(); /* M23：满级兑换弹层打开时收起便签 */
      window.setTimeout(function () {
        if (els.convertNormal) els.convertNormal.focus();
      }, 60);
    }
  }

  function closeConvertChoice() {
    if (!convertOpen) return;
    convertOpen = false;
    convertIndex = -1;
    if (els.convertModal) {
      els.convertModal.classList.remove('open');
      els.convertModal.setAttribute('aria-hidden', 'true');
    }
  }

  function onConvertNormal() {
    const index = convertIndex;
    closeConvertChoice();
    const result = game.convertAt(index);
    if (!result.ok) showToast(t('convertNone'), 'warn');
  }

  function onConvertAd() {
    const index = convertIndex;
    closeConvertChoice();
    const result = game.watchAd('convertDouble', { index: index });
    if (!result.ok) adReasonToast('convertDouble', result);
  }

  function updateFakeAd(elapsed) {
    const total = Math.max(1, fakeAdTotal);
    const left = Math.max(0, total - elapsed);
    if (els.fakeAdCount) {
      els.fakeAdCount.textContent = t('fakeAdCountdown', { s: pad2(left) });
    }
    if (els.fakeAdProgress) {
      els.fakeAdProgress.style.width =
        Math.min(100, Math.max(0, (elapsed / total) * 100)).toFixed(1) + '%';
    }
  }

  function showFakeAd(payload) {
    if (!els.fakeAd) return;
    fakeAdOpen = true;
    fakeAdTotal = Math.max(1, Math.round(((payload && payload.durationMs) || 2000) / 1000));
    let elapsed = 0;
    els.fakeAd.classList.add('open');
    els.fakeAd.setAttribute('aria-hidden', 'false');
    directorSyncVisibility(); /* M23：广告遮罩打开时收起便签 */
    updateFakeAd(elapsed);
    if (fakeAdTimer) window.clearInterval(fakeAdTimer);
    fakeAdTimer = window.setInterval(function () {
      elapsed += 1;
      updateFakeAd(elapsed);
      if (elapsed >= fakeAdTotal) {
        window.clearInterval(fakeAdTimer);
        fakeAdTimer = 0;
      }
    }, 1000);
  }

  function hideFakeAd() {
    if (!els.fakeAd) return;
    if (fakeAdTimer) {
      window.clearInterval(fakeAdTimer);
      fakeAdTimer = 0;
    }
    fakeAdOpen = false;
    els.fakeAd.classList.remove('open');
    els.fakeAd.setAttribute('aria-hidden', 'true');
  }

  function onExchangeClick() {
    const result = game.exchangeHealToEnergy();
    if (result.ok) return; // 成功提示由 change 事件统一处理

    if (result.reason === 'heal') {
      showToast(t('exchangeNoHeal', { cost: fmt(result.cost) }), 'warn');
    } else if (result.reason === 'full') {
      // 体力已满：不扣疗愈、不计数（对齐 ref 行为）
      showToast(t('exchangeFull'), 'warn');
    }
  }

  function onLangClick() {
    locale = locale === 'zh' ? 'en' : 'zh';
    CONFIG.setLocale(locale);
    persistLang(locale);
    applyStaticText();
    renderAll({ reason: 'locale' });
  }

  /* ---------------- 员工招募 ---------------- */
  function onStaffClick(event) {
    const btn = event.target.closest ? event.target.closest('button[data-staff]') : null;
    if (!btn) return;
    const id = btn.dataset.staff;
    const mode = btn.dataset.mode;

    const result = mode === 'fast' ? game.fastRecruitStaff(id) : game.recruitStaff(id);
    if (result.ok) return; // 成功提示与剧情由 change 事件统一处理

    if (result.reason === 'already') {
      showToast(t('staffAlready'), 'warn');
    } else if (result.reason === 'level') {
      showToast(t('staffNeedLevel', { level: result.need }), 'warn');
    } else if (result.reason === 'tickets') {
      showToast(t('staffNeedTickets', { need: result.need, have: result.have }), 'warn');
    } else if (result.reason === 'heal') {
      showToast(t('staffNeedHeal', { cost: fmt(result.cost) }), 'warn');
    }
  }

  /* ---------------- 顾客交付 ---------------- */
  function onOrderClick(event) {
    const btn = event.target.closest ? event.target.closest('button[data-deliver]') : null;
    if (!btn) return;
    const index = Number(btn.dataset.deliver);
    if (!Number.isInteger(index)) return;

    const result = game.deliverOrder(index);
    if (result.ok) return; // thanks 台词由 change 事件统一 Toast

    if (result.reason === 'short') {
      showToast(t('orderNeedMore', {
        n: result.missing,
        name: nameOf(result.order.level),
        level: result.order.level
      }), 'warn');
    }
  }

  /* ---------------- 入职剧情 ---------------- */
  function renderStory() {
    if (!storyDef) return;
    const pages = staffStory(storyDef);
    if (storyIndex < 0) storyIndex = 0;
    if (storyIndex > pages.length - 1) storyIndex = pages.length - 1;

    // M24b：剧情卡显示员工立绘（原只显示 emoji 图标）；无图/加载失败回退图标
    if (storyDef && storyDef.image) {
      els.storyEmoji.innerHTML = '';
      els.storyEmoji.classList.add('has-portrait');
      var _pimg = document.createElement('img');
      _pimg.className = 'story-portrait';
      _pimg.src = storyDef.image;
      _pimg.alt = '';
      _pimg.onerror = function () {
        els.storyEmoji.classList.remove('has-portrait');
        els.storyEmoji.textContent = storyDef.icon || '';
      };
      els.storyEmoji.appendChild(_pimg);
    } else {
      els.storyEmoji.classList.remove('has-portrait');
      els.storyEmoji.textContent = (storyDef && storyDef.icon) || '';
    }
    els.storyTitle.textContent = staffName(storyDef);
    els.storyLine.textContent = pages[storyIndex] || '';

    let dots = '';
    for (let i = 0; i < pages.length; i++) {
      dots += '<i class="' + (i === storyIndex ? 'on' : '') + '"></i>';
    }
    els.storyDots.innerHTML = dots;

    els.storyPrev.disabled = storyIndex <= 0;
    els.storyNext.textContent = storyIndex >= pages.length - 1
      ? t('storyDone')
      : t('storyNext');
  }

  function openStory(def) {
    if (!def) return;
    storyDef = def;
    storyIndex = 0;
    storyOpen = true;
    els.storyModal.classList.add('open');
    els.storyModal.setAttribute('aria-hidden', 'false');
    renderStory();
    window.setTimeout(function () { els.storyNext.focus(); }, 60);
  }

  function closeStory() {
    if (!storyOpen) return;
    storyOpen = false;
    els.storyModal.classList.remove('open');
    els.storyModal.setAttribute('aria-hidden', 'true');
  }

  function onStoryPrev() {
    if (storyIndex > 0) {
      storyIndex -= 1;
      renderStory();
    }
  }

  function onStoryNext() {
    if (!storyDef) return;
    const pages = staffStory(storyDef);
    if (storyIndex >= pages.length - 1) {
      closeStory();
    } else {
      storyIndex += 1;
      renderStory();
    }
  }

  /* ---------------- 好感剧情弹窗 ---------------- */
  function queueFavorStory(payload) {
    if (!payload || !payload.def) return;
    favorQueue.push(payload);
    if (!favorOpen) openNextFavorStory();
  }

  function openNextFavorStory() {
    const next = favorQueue.shift();
    if (!next) {
      favorOpen = false;
      return;
    }

    favorCurrent = next;
    favorIndex = 0;
    favorOpen = true;

    const def = next.def;
    const level = next.level;

    if (els.favorPortrait) {
      els.favorPortrait.setAttribute('style', paletteStyle(def.id));
      /* M17c：剧情弹窗立绘保持干净，不再叠加饰品贴图 */
      els.favorPortrait.innerHTML = def.portrait
        ? portraitImgHtml(def, 'portrait-img', 'object-position:top')
        : '<span class="portrait-emoji" aria-hidden="true">' + def.icon + '</span>';
    }
    if (els.favorModalLevel) els.favorModalLevel.textContent = 'Lv.' + level;
    if (els.favorModalTitle) els.favorModalTitle.textContent = customerName(def);

    els.favorModal.classList.add('open');
    els.favorModal.setAttribute('aria-hidden', 'false');
    renderFavorStory();
    /* M23：剧情弹窗打开时收起便签（升级后弹窗延迟打开，需在此重新检查） */
    directorSyncVisibility();
    window.setTimeout(function () {
      if (els.favorModalNext) els.favorModalNext.focus();
    }, 60);
  }

  function renderFavorStory() {
    if (!favorCurrent) return;
    const pages = favorStoryPages(favorCurrent.def, favorCurrent.level);
    const total = Math.max(1, pages.length);
    if (favorIndex < 0) favorIndex = 0;
    if (favorIndex > total - 1) favorIndex = total - 1;

    if (els.favorModalLine) els.favorModalLine.textContent = pages[favorIndex] || '';

    let dots = '';
    for (let i = 0; i < total; i++) {
      dots += '<i class="' + (i === favorIndex ? 'on' : '') + '"></i>';
    }
    if (els.favorModalDots) els.favorModalDots.innerHTML = dots;

    if (els.favorModalPrev) els.favorModalPrev.disabled = favorIndex <= 0;
    if (els.favorModalNext) {
      const last = favorIndex >= total - 1;
      els.favorModalNext.textContent = !last
        ? t('storyNext')
        : (favorQueue.length ? t('favorNextStory') : t('favorClose'));
    }
  }

  function closeFavorStory() {
    if (!favorOpen) return;
    favorOpen = false;
    favorCurrent = null;
    els.favorModal.classList.remove('open');
    els.favorModal.setAttribute('aria-hidden', 'true');
    if (favorQueue.length) {
      window.setTimeout(openNextFavorStory, 180);
    }
  }

  function onFavorPrev() {
    if (favorIndex > 0) {
      favorIndex -= 1;
      renderFavorStory();
    }
  }

  function onFavorNext() {
    if (!favorCurrent) return;
    const pages = favorStoryPages(favorCurrent.def, favorCurrent.level);
    if (favorIndex >= pages.length - 1) {
      closeFavorStory();
    } else {
      favorIndex += 1;
      renderFavorStory();
    }
  }

  function onFavorListClick(event) {
    /* M17c：收藏区为纯展示，只有剧情回看按钮需要处理点击 */
    const btn = event.target.closest ? event.target.closest('button[data-favor-story]') : null;
    if (!btn) return;
    const id = btn.dataset.favorStory;
    const level = Number(btn.dataset.favorLevel);
    const result = game.openFavorStory(id, level);
    if (!result.ok) showToast(t('favorLocked'), 'warn');
  }

  /* ---------------- 离线礼物 ---------------- */
  function renderOfflineModal() {
    const gift = game.pendingOffline;
    if (!gift || !gift.count) return;
    const minutes = Math.max(1, Math.round(gift.seconds / 60));
    let key = gift.multiplier > 1 ? 'offlineBodyDouble' : 'offlineBody';
    if (gift.doubled) key = 'offlineBodyAdDoubled';
    els.offlineBody.textContent = t(key, { minutes: minutes, count: gift.count });

    if (els.offlineDoubleBtn) {
      const st = game.getAdState(Date.now(), 'offlineDouble');
      const ready = st.canWatch;
      els.offlineDoubleBtn.hidden = false;
      els.offlineDoubleBtn.textContent = gift.doubled
        ? t('offlineAdDoubled')
        : t('offlineAdDouble');
      els.offlineDoubleBtn.classList.toggle('is-disabled', !ready);
      els.offlineDoubleBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
      els.offlineDoubleBtn.title = gift.doubled ? t('adGiftDoubled') : t('offlineAdDouble');
    }
  }

  function openOffline() {
    const gift = game.pendingOffline;
    if (!gift || !gift.count) return;
    offlineOpen = true;
    renderOfflineModal();
    els.offlineModal.classList.add('open');
    els.offlineModal.setAttribute('aria-hidden', 'false');
    directorSyncVisibility(); /* M23：离线礼包弹窗打开时收起便签 */
    window.setTimeout(function () {
      const target = els.offlineDoubleBtn && !els.offlineDoubleBtn.hidden
        ? els.offlineDoubleBtn
        : els.offlineCollect;
      if (target) target.focus();
    }, 60);
  }

  function closeOffline() {
    if (!offlineOpen) return;
    offlineOpen = false;
    els.offlineModal.classList.remove('open');
    els.offlineModal.setAttribute('aria-hidden', 'true');
  }

  function onOfflineDoubleClick() {
    if (!game.pendingOffline) {
      showToast(t('offlineNone'), 'warn');
      return;
    }
    const result = game.watchAd('offlineDouble');
    if (!result.ok) adReasonToast('offlineDouble', result);
  }

  function onCollectOffline() {
    const result = game.collectOffline();
    closeOffline();
    if (!result.ok) {
      showToast(t('offlineNone'), 'warn');
      return;
    }
    if (result.placed > 0) {
      showToast(t('offlineCollected', { placed: fmt(result.placed) }), 'good');
    }
    if (result.leftover > 0) {
      window.setTimeout(function () {
        showToast(t('offlineLeftover', { left: fmt(result.leftover) }), 'warn');
      }, result.placed > 0 ? 900 : 0);
    }
  }

  /* ---------------- 重置弹窗 ---------------- */
  function openModal() {
    if (modalOpen) return;
    modalOpen = true;
    lastFocused = document.activeElement;
    els.modal.classList.add('open');
    els.modal.setAttribute('aria-hidden', 'false');
    directorSyncVisibility(); /* M23：模态打开时收起便签 */
    window.setTimeout(function () { els.modalCancel.focus(); }, 60);
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    els.modal.classList.remove('open');
    els.modal.setAttribute('aria-hidden', 'true');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function confirmReset() {
    game.reset();
    closeModal();
    showToast(t('resetDone'), 'good');
    /* M21：重置后即新档 → 重新自动开启小满导览 */
    if (game.state && game.state.tourDone === false) startTour();
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEvents() {
    els.board.addEventListener('click', onBoardClick);
    els.unlockBtn.addEventListener('click', onUnlockClick);
    els.adBtn.addEventListener('click', onAdClick);
    if (els.rescueBtn) els.rescueBtn.addEventListener('click', onRescueClick);
    if (els.convertCancel) els.convertCancel.addEventListener('click', closeConvertChoice);
    if (els.convertNormal) els.convertNormal.addEventListener('click', onConvertNormal);
    if (els.convertAd) els.convertAd.addEventListener('click', onConvertAd);
    if (els.convertModal) {
      els.convertModal.addEventListener('click', function (event) {
        if (event.target === els.convertModal) closeConvertChoice();
      });
    }
    if (els.exchangeBtn) els.exchangeBtn.addEventListener('click', onExchangeClick);
    if (els.exchangeAdHint) els.exchangeAdHint.addEventListener('click', onExchangeAdHintClick);
    if (els.exchangeToggle) {
      els.exchangeToggle.addEventListener('click', function () {
        setExchangeOpen(!exchangeIsOpen());
      });
    }
    /* 点击弹层外区域时收起兑换弹层 */
    document.addEventListener('click', function (event) {
      if (!exchangeIsOpen()) return;
      if (els.exchangePop.contains(event.target)) return;
      if (els.exchangeToggle && els.exchangeToggle.contains(event.target)) return;
      setExchangeOpen(false);
    });
    if (els.dexBtn) els.dexBtn.addEventListener('click', toggleDex);
    if (els.dexClose) els.dexClose.addEventListener('click', closeDex);
    if (els.dexSheet) {
      els.dexSheet.addEventListener('click', function (event) {
        if (event.target === els.dexSheet) closeDex();
      });
    }
    els.langBtn.addEventListener('click', onLangClick);
    els.staffList.addEventListener('click', onStaffClick);
    els.orderList.addEventListener('click', onOrderClick);
    if (els.favorList) els.favorList.addEventListener('click', onFavorListClick);
    if (els.tabMerge) els.tabMerge.addEventListener('click', onTabClick);
    if (els.tabStaff) els.tabStaff.addEventListener('click', onTabClick);
    if (els.tabCustomers) els.tabCustomers.addEventListener('click', onTabClick);
    if (els.tabFavor) els.tabFavor.addEventListener('click', onTabClick);
    if (els.tabTasks) els.tabTasks.addEventListener('click', onTabClick);
    if (els.tabDecor) els.tabDecor.addEventListener('click', onTabClick);
    if (els.tutorialNext) els.tutorialNext.addEventListener('click', onTutorialNext);
    if (els.tutorialSkip) els.tutorialSkip.addEventListener('click', onTutorialSkip);
    if (els.tourNext) els.tourNext.addEventListener('click', onTourNext);
    if (els.tourPrev) els.tourPrev.addEventListener('click', onTourPrev);
    if (els.tourSkip) els.tourSkip.addEventListener('click', onTourSkip);
    if (els.tourReplayBtn) els.tourReplayBtn.addEventListener('click', onTourReplay);
    /* M23 情境导演按钮 */
    if (els.directorOk) els.directorOk.addEventListener('click', onDirectorOk);
    if (els.directorGo) els.directorGo.addEventListener('click', onDirectorGo);
    /* 视口尺寸变化：导览激活时重算高亮/气泡位置（防溢出、防错位） */
    window.addEventListener('resize', function () {
      if (tourActive) renderTour();
    });
    if (els.decorList) els.decorList.addEventListener('click', onDecorClick);
    if (els.starExchangeCard) els.starExchangeCard.addEventListener('click', onStarExchangeClick);
    if (els.dailyList) els.dailyList.addEventListener('click', onTaskClick);
    if (els.signBtn) els.signBtn.addEventListener('click', onSignClick);
    els.resetBtn.addEventListener('click', openModal);
    els.modalCancel.addEventListener('click', closeModal);
    els.modalConfirm.addEventListener('click', confirmReset);
    els.modal.addEventListener('click', function (event) {
      if (event.target === els.modal) closeModal();
    });

    els.storyPrev.addEventListener('click', onStoryPrev);
    els.storyNext.addEventListener('click', onStoryNext);
    els.storyModal.addEventListener('click', function (event) {
      if (event.target === els.storyModal) closeStory();
    });
    els.offlineCollect.addEventListener('click', onCollectOffline);
    if (els.offlineDoubleBtn) {
      els.offlineDoubleBtn.addEventListener('click', onOfflineDoubleClick);
    }

    if (els.favorModal) {
      els.favorModalPrev.addEventListener('click', onFavorPrev);
      els.favorModalNext.addEventListener('click', onFavorNext);
      els.favorModal.addEventListener('click', function (event) {
        if (event.target === els.favorModal) closeFavorStory();
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (fakeAdOpen) return;
      /* 已打开的弹层优先消费 Esc（先关弹层，导览保留），自上而下取最顶层 */
      if (convertOpen) { closeConvertChoice(); return; }
      if (modalOpen) { closeModal(); return; }
      if (favorOpen) { closeFavorStory(); return; }
      if (storyOpen) { closeStory(); return; }
      if (els.dexSheet && els.dexSheet.classList.contains('open')) { closeDex(); return; }
      if (exchangeIsOpen()) { setExchangeOpen(false); return; }
      /* M21：无弹层时导览进行中 Esc = 结束导览（等价跳过，不卡死） */
      if (tourActive) onTourSkip();
    });

    game.on('fakead-start', function (payload) { showFakeAd(payload); });
    game.on('fakead-end', function () { hideFakeAd(); });

    game.on('change', function (detail) {
      renderAll(detail);
      /* M23：疗愈值消费时刻（heal_hoard 的 5min 冷静期）+ 触发点评估 */
      if (detail && DIRECTOR_SPEND_REASONS.indexOf(detail.reason) >= 0) {
        directorLastSpendTs = Date.now();
      }
      if (!detail || detail.reason !== 'load') directorEvaluate(false);
      if (offlineOpen) renderOfflineModal();
      if (detail && detail.reason === 'load' &&
          game.pendingOffline && game.pendingOffline.count > 0) {
        window.setTimeout(openOffline, 320);
      }
    });
    game.on('tick', function () {
      updateStats();
      updateActions();
      updateHint();
      renderExchange();
      updateOrdersLive();
      syncOrderAlert();  /* M24：tick 也检测，防止 change 被合并时漏提示 */
      /* M23：低频评估触发点（tick 节奏本身已被游戏限到 250ms 一次） */
      directorEvaluate(false);
      /* 跨自然日时刷新任务页的每日状态 */
      if (activeTab === 'tasks' && todayKey() !== tasksDayStamp) renderTasks();
    });
    game.on('save', function (data) {
      lastSaveTs = data && data.ts ? data.ts : Date.now();
      saveFailed = false;
      updateSaveLabel();
    });
    game.on('save-error', function () {
      saveFailed = true;
      updateSaveLabel();
    });
    game.on('energy-blocked', function () {
      showToast(t('energyBlocked'), 'warn');
      pulseAd();
    });

    /* M4：好感升级 → 奖励 Toast + 排队展示剧情 */
    game.on('favor-levelup', function (payload) {
      if (!payload) return;
      const def = payload.def;
      const name = def ? customerName(def) : '';
      const reward = favorRewardText(payload.levelDef);
      showToast(
        t('favorLevelUp', { name: name, level: payload.level }) +
        (reward ? ' ' + reward : ''),
        'good'
      );
      const modalPayload = Object.assign({}, payload, { isNew: true });
      window.setTimeout(function () { queueFavorStory(modalPayload); }, 520);
    });

    /* 回看 / 测试钩子：__game.openFavorStory(id, level) */
    game.on('favor-story-open', function (payload) {
      queueFavorStory(payload);
    });
  }

  /* ---------------- 计时 / 自动存档 ---------------- */
  function startLoop() {
    if (loopTimer) window.clearInterval(loopTimer);
    loopTimer = window.setInterval(function () {
      if (document.hidden) return;
      game.tick(Date.now());
    }, 250);
  }

  function startAutoSave() {
    window.setInterval(function () {
      if (document.hidden) return;
      game.save();
    }, 10000);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        game.save();
      } else {
        game.tick(Date.now());
      }
    });
    window.addEventListener('pagehide', function () { game.save(); });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    els.modal.setAttribute('aria-hidden', 'true');
    els.storyModal.setAttribute('aria-hidden', 'true');
    els.offlineModal.setAttribute('aria-hidden', 'true');
    if (els.convertModal) els.convertModal.setAttribute('aria-hidden', 'true');
    if (els.fakeAd) els.fakeAd.setAttribute('aria-hidden', 'true');
    if (els.favorModal) els.favorModal.setAttribute('aria-hidden', 'true');
    if (els.dexSheet) els.dexSheet.setAttribute('aria-hidden', 'true');
    buildBoard();
    setTab('merge');
    bindEvents();
    applyStaticText();

    const loadResult = game.load();
    if (loadResult.ok && Number.isFinite(game.state.lastSeenTs)) {
      lastSaveTs = game.state.lastSeenTs;
      updateSaveLabel();
    }
    renderAll({ reason: 'init' });

    /* M21：新档（存档里没有导览字段 → tourDone=false）首次进入自动弹导览。
     * 延迟到首帧渲染后，避免和离线奖励弹窗叠在同一时刻。 */
    if (game.state && game.state.tourDone === false) startTour();

    if (game.storageAvailable) {
      if (loadResult.ok) {
        showToast(t('restored'), 'good');
      } else if (loadResult.reason === 'empty') {
        window.setTimeout(function () {
          if (!game.state.items.some(Boolean)) showToast(t('newGame'));
        }, 700);
      }
    } else {
      showToast(t('saveUnavailable'), 'warn');
    }

    startLoop();
    startAutoSave();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 便于调试 / 自动化截图
  window.__ui = {
    render: renderAll,
    toast: showToast,
    setTab: setTab,
    renderTasks: renderTasks,
    renderDecor: renderDecor,
    renderFavor: renderFavor,
    renderTutorial: renderTutorial,
    /* M21 小满导览测试钩子 */
    startTour: startTour,
    stopTour: stopTour,
    tourGoto: tourGoto,
    renderTour: renderTour,
    tourState: function () {
      return {
        active: tourActive,
        step: tourStep,
        total: TOUR_TOTAL,
        done: !!(game.state && game.state.tourDone)
      };
    },
    /* M23 情境导演测试钩子 */
    directorEval: function (force) { directorEvaluate(force === true); },
    directorHide: directorHide,
    directorState: function () {
      return {
        seen: Object.assign({}, game.state && game.state.directorSeen),
        current: directorCurrentId,
        lastShownTs: directorLastShownTs,
        lastSpendTs: directorLastSpendTs,
        enabled: !!(game.state && game.state.tourDone && game.state.tutorialDone),
        blocked: directorBlocked()
      };
    },
    getLocale: function () { return locale; }
  };
})();
