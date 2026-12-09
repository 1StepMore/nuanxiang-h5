/* ============================================================
 * 暖香小屋 H5 · M6 核心逻辑（含 M1–M5）
 * 纯状态机：合成 / 体力 / 刷原料 / 解锁 / 转化 / 小屋等级与称号 / 员工 / 离线礼物 /
 *           顾客订单 / 好感剧情与奖励 / 疗愈值兑换体力 / 成就 / 每日任务 / 28 天签到 / 存读档。
 * 不操作 DOM；UI 通过事件订阅或直接读取 state 渲染。
 *
 * 后续扩展（TODO）：
 *   - M7 邀请 / 装饰购买
 *   - M9 广告 SDK
 * ============================================================ */
(function (root) {
  'use strict';

  const CONFIG = root.CONFIG;
  if (!CONFIG) throw new Error('[nxxw] config.js must load before game.js');

  const MS = 1000;

  /* ---------------- 小工具 ---------------- */
  function clampInt(value, min, max, fallback) {
    let n = Number(value);
    if (!Number.isFinite(n)) n = fallback;
    n = Math.floor(n);
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function dateKey(ts) {
    const d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /* M7：6 位大写字母数字邀请码（单机本地生成） */
  const INVITE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function generateInviteCode() {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += INVITE_ALPHABET.charAt(Math.floor(Math.random() * INVITE_ALPHABET.length));
    }
    return code;
  }

  function normalizeInviteCode(value) {
    return String(value == null ? '' : value).trim().toUpperCase();
  }

  function createMemoryStorage() {
    const map = new Map();
    return {
      getItem: function (k) { return map.has(k) ? map.get(k) : null; },
      setItem: function (k, v) { map.set(k, String(v)); },
      removeItem: function (k) { map.delete(k); }
    };
  }

  function resolveStorage() {
    try {
      const ls = root.localStorage;
      if (!ls) return { storage: createMemoryStorage(), available: false };
      const probe = '__nxxw_probe__';
      ls.setItem(probe, '1');
      ls.removeItem(probe);
      return { storage: ls, available: true };
    } catch (err) {
      return { storage: createMemoryStorage(), available: false };
    }
  }

  /* ---------------- 引擎 ---------------- */
  class Game {
    constructor(options) {
      options = options || {};
      const resolved = options.storage
        ? { storage: options.storage, available: true }
        : resolveStorage();

      this.config = CONFIG;
      this.storage = resolved.storage;
      this.storageAvailable = resolved.available;

      this._listeners = Object.create(null);
      this._nextId = 0;
      this._orderNextId = 0;
      this._lastTickTs = Date.now();
      this._lastEnergyTs = Date.now();
      this._spawnAccMs = 0;
      this._autoMergeAccMs = 0;
      this._cleanupAccMs = 0;
      this._destroyed = false;
      this.pendingOffline = null;
      this._adToken = 0;
      this._pendingAd = null;
      this._adTimer = null;
      this._rescueUsedSession = 0;
      this._pendingOrderAlert = null;

      this.state = this._freshState(Date.now());
    }

    /* ---------- 生命周期 ---------- */
    _freshState(now) {
      return {
        items: new Array(CONFIG.BoardSize).fill(null),
        energy: CONFIG.InitialEnergy,
        heal: 0,
        unlocked: CONFIG.InitialUnlocked,
        maxLevel: 1,
        adWatchToday: { date: dateKey(now), count: 0, lastAdTs: 0 },
        energyAdToday: 0,
        energyAdDate: dateKey(now),
        energyAdLastTs: 0,
        lastSeenTs: now,
        energyAccMs: 0,
        selected: -1,
        shopLevel: 1,
        shopExp: 0,
        shopExpCarry: 0,
        /* M21：小满免费初始（对齐 ref EnsureFreeStaff 精神）——新档开局自动在岗；
         * 读档时会被存档里的 staff 覆盖，旧档不受影响 */
        staff: { xiaoman: true },

        /* --- M3 顾客订单 --- */
        orders: [],
        favorPoints: {},
        hearts: 0,
        stars: 0,
        lastOrderTs: now,
        orderSeq: 0,

        /* --- M4 好感剧情 / 立绘 --- */
        favorLevel: {},          // customerId → 0..3
        favorStories: {},        // customerId → [已解锁等级]
        energyCapBonus: 0,       // 好感 Lv3 累计的永久体力上限
        tickets: 0,              // 好感升级奖励的广告券（兑换留 TODO）

        /* --- M5 疗愈值兑换体力（按自然日重置） --- */
        exchangeCount: 0,        // 今日已兑换次数
        exchangeDate: dateKey(now),

        /* --- M6 成就 / 每日任务 / 28 天签到 --- */
        totalMerges: 0,          // 累计合成次数
        maxLevelReached: 1,      // 已达最高合成等级（与 maxLevel 同步）
        dexLevels: new Set(),    // 曾合成出的不同物品等级
        dexCount: 0,             // dexLevels.size，便于测试/UI 读取
        inviteCount: 0,          // M7：我已成功邀请的人数
        invitedCount: 0,         // M7：我使用好友码后被邀请的次数
        myInviteCode: generateInviteCode(), // M7：我的 6 位邀请码
        boundInvite: '',         // M7：已绑定的好友邀请码（一次性）
        decor: {},               // M7：已购装饰 id → true
        accessories: {},         // M17：customerId → { accId: true } 顾客穿戴的饰品
        favorTickets: 0,         // 签到产出的好感券货币
        claimedAch: {},          // achievementId → true
        claimedTasks: {},        // "YYYY-MM-DD|taskId" → true
        signIndex: 0,            // 已签到天数 0..28
        lastSignDate: '',        // 上次签到自然日
        todayDate: dateKey(now), // 每日计数所属自然日
        todayMerges: 0,
        todayDexGain: 0,
        todayAdsWatched: 0,

        /* --- M8 新手引导 --- */
        tutorialStep: 0,         // 0..9，9 为结束页
        tutorialDone: false,     // 完成后不再出现；旧档读档时默认 true

        /* --- M21 小满导览 --- */
        tourDone: false,         // 导览看过/跳过后 true，不再自动弹出；旧档读档时默认 true

        /* --- M23 情境导演 --- */
        directorSeen: {}         // 已弹出过的便签 id → true，每条只弹一次（持久化）
      };
    }

    /* M8：新档预置棋盘格 1、2 各一个 L1 香草叶，作为第一步引导 */
    _seedTutorialStart() {
      const s = this.state;
      if (!s || s.tutorialDone || s.tutorialStep !== 0) return;
      const spots = [1, 2];
      for (let i = 0; i < spots.length; i++) {
        const idx = spots[i];
        if (idx < s.items.length && !s.items[idx]) {
          s.items[idx] = { level: 1, id: ++this._nextId };
        }
      }
      if (s.maxLevel < 1) s.maxLevel = 1;
      /* M24：L1 是开局基础物，应恒为已发现（旧版这里漏记导致图鉴 L1 未解锁） */
      this._recordDex(1, { silentToday: true });
    }

    /* ---------- 事件 ---------- */
    on(type, fn) {
      if (typeof fn !== 'function') return function () {};
      (this._listeners[type] || (this._listeners[type] = [])).push(fn);
      return () => this.off(type, fn);
    }

    off(type, fn) {
      const list = this._listeners[type];
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    }

    emit(type, data) {
      const list = this._listeners[type];
      if (!list || !list.length) return;
      list.slice().forEach(function (fn) {
        try { fn(data); } catch (err) {
          // 单个 UI 监听器出错不应破坏游戏循环
          if (root.console && root.console.error) root.console.error('[nxxw] listener error:', err);
        }
      });
    }

    _changed(reason, extra) {
      const detail = Object.assign({ reason: reason }, extra || {});
      this.emit('change', detail);
      return detail;
    }

    /* ---------- 查询 ---------- */
    getItem(index) {
      if (!Number.isInteger(index) || index < 0 || index >= CONFIG.BoardSize) return null;
      return this.state.items[index];
    }

    isLocked(index) {
      return index >= this.state.unlocked;
    }

    highestOnBoard() {
      let max = 0;
      for (let i = 0; i < this.state.items.length; i++) {
        const it = this.state.items[i];
        if (it && it.level > max) max = it.level;
      }
      return max;
    }

    freeCells() {
      let n = 0;
      for (let i = 0; i < this.state.unlocked; i++) {
        if (!this.state.items[i]) n++;
      }
      return n;
    }

    /* M25：体力上限 = 基础上限 + 小屋等级成长（每级 +2）+ 好感 Lv3 累计加成 */
    maxEnergy() {
      const bonus = Math.max(0, Number(this.state.energyCapBonus) || 0);
      const shopLevel = Math.max(1, Math.min(
        CONFIG.MaxShopLevel,
        Number(this.state.shopLevel) || 1
      ));
      const perLevel = Math.max(0, Number(CONFIG.EnergyPerShopLevel) || 0);
      return CONFIG.MaxEnergy + (shopLevel - 1) * perLevel + bonus;
    }

    nextUnlockCost() {
      if (this.state.unlocked >= CONFIG.BoardSize) return null;
      const extra = this.state.unlocked - CONFIG.InitialUnlocked;
      return CONFIG.UnlockCellBaseCost + extra * CONFIG.UnlockCostStep;
    }

    secondsToNextEnergy() {
      if (this.state.energy >= this.maxEnergy()) return null;
      const interval = CONFIG.EnergyRegenSeconds * MS;
      const acc = this.state.energyAccMs % interval;
      return Math.max(1, Math.ceil((interval - acc) / MS));
    }

    getAdState(now, kind) {
      now = Number.isFinite(now) ? now : Date.now();
      const k = kind || 'energy';
      this._refreshAdDay(now);
      this._refreshEnergyAdDay(now);

      if (k === 'energy') {
        const used = Math.max(0, Number(this.state.energyAdToday) || 0);
        const cooldownLimit = CONFIG.AdEnergyCooldownSeconds || CONFIG.AdCooldownSeconds;
        // AdEnergyDailyLimit<=0 => 不限次数（纯 IAA 激励视频：看越多赚越多，靠奖励值/体力曲线控经济，不靠限次）
        const rawDaily = Number(CONFIG.AdEnergyDailyLimit);
        const unlimited = !(rawDaily > 0);
        const dailyLimit = unlimited ? 0 : rawDaily;
        const lastTs = Number(this.state.energyAdLastTs) || 0;
        const cooldownMs = Math.max(0, Math.min(
          cooldownLimit * MS,
          lastTs ? lastTs + cooldownLimit * MS - now : 0
        ));
        const remainingToday = unlimited ? null : Math.max(0, dailyLimit - used);
        const full = this.state.energy >= this.maxEnergy();
        let reason = 'ok';
        if (!unlimited && remainingToday <= 0) reason = 'daily';
        else if (cooldownMs > 0) reason = 'cooldown';
        else if (full) reason = 'full';
        return {
          kind: k,
          canWatch: reason === 'ok',
          reason: reason,
          cooldownMs: cooldownMs,
          cooldownSeconds: Math.ceil(cooldownMs / MS),
          used: used,
          remainingToday: remainingToday,
          limit: dailyLimit,
          unlimited: unlimited,
          energyFull: full,
          tickets: Math.max(0, Number(this.state.tickets) || 0),
          ticketCap: CONFIG.AdTicketCap
        };
      }

      /* M6 每日任务「看 1 次视频」也走统一入口；奖励由任务本身发放 */
      if (k === 'task') {
        const watched = Math.max(0, Number(this.state.todayAdsWatched) || 0);
        const reason = watched >= 1 ? 'done' : 'ok';
        return {
          kind: k,
          canWatch: reason === 'ok',
          reason: reason,
          watched: watched,
          tickets: Math.max(0, Number(this.state.tickets) || 0),
          ticketCap: CONFIG.AdTicketCap
        };
      }

      if (k === 'offlineDouble') {
        const gift = this.pendingOffline;
        let reason = 'ok';
        if (!gift || !(Number(gift.count) > 0)) reason = 'no-gift';
        else if (gift.doubled) reason = 'doubled';
        return {
          kind: k,
          canWatch: reason === 'ok',
          reason: reason,
          count: gift ? Math.max(0, Number(gift.count) || 0) : 0,
          tickets: Math.max(0, Number(this.state.tickets) || 0),
          ticketCap: CONFIG.AdTicketCap
        };
      }

      if (k === 'convertDouble') {
        const hasTop = this._findTopIndex() >= 0;
        return {
          kind: k,
          canWatch: hasTop,
          reason: hasTop ? 'ok' : 'no-top',
          heal: CONFIG.TopConvertHeal * (CONFIG.AdConvertMultiplier || 2),
          tickets: Math.max(0, Number(this.state.tickets) || 0),
          ticketCap: CONFIG.AdTicketCap
        };
      }

      if (k === 'rescue') {
        const free = this.freeCells();
        const threshold = Number.isFinite(CONFIG.RescueFreeCellThreshold)
          ? CONFIG.RescueFreeCellThreshold
          : 1;
        const sessionLimit = 1;
        let reason = 'ok';
        if (this._rescueUsedSession >= sessionLimit) reason = 'session';
        else if (free > threshold) reason = 'no-need';
        return {
          kind: k,
          canWatch: reason === 'ok',
          reason: reason,
          freeCells: free,
          used: this._rescueUsedSession,
          limit: sessionLimit,
          tickets: Math.max(0, Number(this.state.tickets) || 0),
          ticketCap: CONFIG.AdTicketCap
        };
      }

      return { kind: k, canWatch: false, reason: 'unknown' };
    }

    _refreshEnergyAdDay(now) {
      const today = dateKey(now);
      if (this.state.energyAdDate !== today) {
        this.state.energyAdDate = today;
        this.state.energyAdToday = 0;
        this.state.energyAdLastTs = 0;
      }
      return this.state.energyAdToday;
    }

    _findTopIndex() {
      const s = this.state;
      if (s.selected >= 0 && s.items[s.selected] && s.items[s.selected].level >= CONFIG.MaxLevel) {
        return s.selected;
      }
      for (let i = 0; i < s.items.length; i++) {
        if (s.items[i] && s.items[i].level >= CONFIG.MaxLevel) return i;
      }
      return -1;
    }

    _lowestItemIndices(count) {
      const s = this.state;
      const candidates = [];
      for (let i = 0; i < s.unlocked; i++) {
        if (s.items[i]) candidates.push({ index: i, level: s.items[i].level });
      }
      candidates.sort(function (a, b) {
        if (a.level !== b.level) return a.level - b.level;
        return a.index - b.index;
      });
      return candidates.slice(0, Math.max(0, count)).map(function (c) { return c.index; });
    }

    /* ---------- 时间推进 ---------- */
    tick(now) {
      now = Number.isFinite(now) ? now : Date.now();
      this._refreshDaily(now);
      const dt = Math.max(0, now - this._lastTickTs);
      this._lastTickTs = now;

      const energyGained = this._accrueEnergy(now - this._lastEnergyTs);
      this._lastEnergyTs = now;

      let spawned = null;
      // 页面休眠/切后台后不要一口气补刷一屏，保持自然节律。
      if (dt > 15000) this._spawnAccMs = 0;
      this._spawnAccMs += dt;

      if (this._spawnAccMs >= CONFIG.SpawnIntervalSeconds * MS) {
        this._spawnAccMs = Math.max(0, this._spawnAccMs - CONFIG.SpawnIntervalSeconds * MS);
        spawned = this._spawnInternal();
        if (spawned === null) this._spawnAccMs = 0; // 满盘不屯计时
      }

      if (energyGained > 0 || spawned !== null) this.save();

      const staffEvents = this._tickStaff(dt);
      const orderEvents = this._tickOrders(now);

      if (spawned !== null) this._changed('spawn', { index: spawned });
      this.emit('tick', {
        energyGained: energyGained,
        spawned: spawned,
        staff: staffEvents,
        orders: orderEvents
      });
      return {
        energyGained: energyGained,
        spawned: spawned,
        staff: staffEvents,
        orders: orderEvents
      };
    }

    _accrueEnergy(dtMs) {
      const dt = Math.max(0, Number(dtMs) || 0);
      const interval = CONFIG.EnergyRegenSeconds * MS;
      if (dt <= 0 || this.state.energy >= this.maxEnergy()) {
        if (this.state.energy >= this.maxEnergy()) this.state.energyAccMs = 0;
        return 0;
      }

      this.state.energyAccMs += dt;
      let gained = 0;
      let guard = 0;
      while (this.state.energyAccMs >= interval && this.state.energy < this.maxEnergy() && guard < 1000) {
        this.state.energy += 1;
        this.state.energyAccMs -= interval;
        gained += 1;
        guard += 1;
      }
      if (this.state.energy >= this.maxEnergy()) this.state.energyAccMs = 0;
      return gained;
    }

    /* ---------- 刷原料 ---------- */
    _spawnInternal() {
      const free = [];
      for (let i = 0; i < this.state.unlocked; i++) {
        if (!this.state.items[i]) free.push(i);
      }
      if (!free.length) return null;
      const index = free[Math.floor(Math.random() * free.length)];
      this.state.items[index] = { level: 1, id: ++this._nextId };
      return index;
    }

    spawn() {
      const index = this._spawnInternal();
      if (index !== null) {
        this._spawnAccMs = 0;
        this.save();
        this._changed('spawn', { index: index, forced: true });
      }
      return index;
    }

    /* ---------- 选择 / 合成 ---------- */
    select(index) {
      const s = this.state;

      if (!Number.isInteger(index) || index < 0 || index >= CONFIG.BoardSize) {
        return { ok: false, reason: 'invalid' };
      }
      if (index >= s.unlocked) {
        return { ok: false, reason: 'locked' };
      }

      const item = s.items[index];

      if (!item) {
        if (s.selected >= 0) {
          s.selected = -1;
          this._changed('select', { index: -1, action: 'clear' });
        }
        return { ok: false, reason: 'empty' };
      }

      // L12 没有上级：点击即转化（M1 规则）
      if (item.level >= CONFIG.MaxLevel) {
        return this._convertAt(index);
      }

      if (s.selected === index) {
        s.selected = -1;
        this._changed('select', { index: -1, action: 'deselect' });
        return { ok: true, action: 'deselect' };
      }

      if (s.selected >= 0) {
        const first = s.items[s.selected];
        if (first && first.level === item.level) {
          return this.merge(s.selected, index);
        }
      }

      s.selected = index;
      this._changed('select', { index: index, action: 'select' });
      return { ok: true, action: 'select', index: index };
    }

    merge(a, b) {
      const s = this.state;
      this._refreshDaily(Date.now());

      if (!Number.isInteger(a) || !Number.isInteger(b) ||
          a < 0 || b < 0 || a >= CONFIG.BoardSize || b >= CONFIG.BoardSize) {
        return { ok: false, reason: 'invalid' };
      }
      if (a === b) return { ok: false, reason: 'same-cell' };

      const itemA = s.items[a];
      const itemB = s.items[b];
      if (!itemA || !itemB) return { ok: false, reason: 'empty' };
      if (itemA.level !== itemB.level) return { ok: false, reason: 'level' };
      if (itemA.level >= CONFIG.MaxLevel) return { ok: false, reason: 'max-level' };

      const outputLevel = itemA.level + 1;
      const cost = CONFIG.EnergyCostForLevel(outputLevel);

      if (s.energy < cost) {
        this.emit('energy-blocked', { needed: cost, energy: s.energy });
        return { ok: false, reason: 'energy', needed: cost, energy: s.energy };
      }

      s.energy -= cost;
      s.items[a] = null;
      s.items[b] = { level: outputLevel, id: ++this._nextId };
      s.selected = -1;

      /* 图鉴首解判定（对齐 ref：isNew = 该等级尚未解锁图鉴） */
      const dexGain = this._recordDex(outputLevel);
      const first = dexGain === true;
      let firstBonus = 0;
      if (first) firstBonus = CONFIG.FirstUnlockHealAt(outputLevel);

      if (outputLevel > s.maxLevel) {
        s.maxLevel = outputLevel;
        s.maxLevelReached = outputLevel;
      }

      /* M6：累计 / 每日合成数 */
      s.totalMerges = (Number(s.totalMerges) || 0) + 1;
      s.todayMerges = (Number(s.todayMerges) || 0) + 1;

      /* heal 公式对齐 ref/State.DoMerge：基础 × 等级系数，首解一次性加成，
       * 再依次乘老周 / 图鉴集齐 / 扩格整洁加成（每段向下取整） */
      const chainItem = CONFIG.ChainByLevel[outputLevel];
      let healGained = CONFIG.HealPerMergeBase * ((chainItem && chainItem.heal) || 1);
      if (first) healGained += firstBonus;
      if (this.hasStaff('laozhou')) {
        healGained = Math.floor(healGained * CONFIG.ProduceBuffMultiplier);
      }
      if (this.dexBonus() > 1) {
        healGained = Math.floor(healGained * this.dexBonus());
      }
      if (this.cellBonus() > 1) {
        healGained = Math.floor(healGained * this.cellBonus());
      }

      /* M11：疗愈值即经验——heal 与小屋经验都走 _addHeal 单一漏斗 */
      const exp = this._addHeal(healGained);

      /* M8：第一次真实合成后，引导从欢迎/操作步推进到合成说明步 */
      if (!s.tutorialDone && s.tutorialStep === 0) s.tutorialStep = 1;

      this.save();
      const detail = this._changed('merge', {
        from: a,
        to: b,
        level: outputLevel,
        cost: cost,
        healGained: healGained,
        first: first,
        firstBonus: firstBonus,
        expGained: exp.expGained,
        levelsGained: exp.levels,
        shopLevel: s.shopLevel,
        dexGain: dexGain,
        tutorialStep: s.tutorialStep
      });
      detail.achievements = this.checkAchievements();
      return {
        ok: true,
        action: 'merge',
        level: outputLevel,
        cost: cost,
        healGained: healGained,
        first: first,
        expGained: exp.expGained,
        shopLevel: s.shopLevel,
        detail: detail
      };
    }

    /* ---------- L12 转化 ---------- */
    _convertAt(index) {
      const s = this.state;
      const item = s.items[index];
      if (!item || item.level < CONFIG.MaxLevel) {
        return { ok: false, reason: 'not-top' };
      }
      s.items[index] = null;
      if (s.selected === index) s.selected = -1;
      const gain = CONFIG.TopConvertHeal;
      /* M11：转化获得的疗愈值同样累计小屋经验 */
      const exp = this._addHeal(gain);
      this.save();
      this._changed('convert', {
        index: index,
        healGained: gain,
        level: item.level,
        expGained: exp.expGained,
        levelsGained: exp.levels
      });
      return { ok: true, action: 'convert', healGained: gain, index: index };
    }

    convertTop() {
      const index = this._findTopIndex();
      if (index < 0) return { ok: false, reason: 'none' };
      return this._convertAt(index);
    }

    /* M9：指定格子转化（UI 在选择「直接转化 / 看广告双倍」后调用） */
    convertAt(index) {
      return this._convertAt(index);
    }

    /* ---------- 解锁格子 ---------- */
    unlockCell() {
      const s = this.state;
      if (s.unlocked >= CONFIG.BoardSize) {
        return { ok: false, reason: 'all' };
      }
      const cost = this.nextUnlockCost();
      if (s.heal < cost) {
        return { ok: false, reason: 'heal', cost: cost, heal: s.heal };
      }
      s.heal -= cost;
      const index = s.unlocked;
      s.unlocked += 1;
      this.checkAchievements();
      this.save();
      this._changed('unlock', { index: index, cost: cost });
      return { ok: true, action: 'unlock', index: index, cost: cost };
    }

    /* ---------- M2 小屋等级 ---------- */
    expToNext(level) {
      const lv = Number.isFinite(level) ? level : this.state.shopLevel;
      return CONFIG.shopExpToNext(lv);
    }

    /* M5：当前小屋称号（跟随语言；也支持传入等级查询） */
    shopTitle(level) {
      const lv = Number.isFinite(level) ? level : this.state.shopLevel;
      return CONFIG.shopTitleAt(lv, CONFIG.getLocale());
    }

    /* 从当前等级升到下一级的原始格增量（面板展示用） */
    shopNextCellDelta() {
      return CONFIG.shopCellDeltaAt(this.state.shopLevel);
    }

    /* M25：升级瞬间在残留体力上再叠加一整管（按升级后的新上限），
     * 允许超过上限，软顶 3 管（energy ≤ 3 × cap）。连升逐级叠加、逐级封顶。 */
    _applyLevelUpEnergy() {
      const s = this.state;
      const cap = this.maxEnergy();
      const bars = Math.max(1, Number(CONFIG.EnergySoftCapBars) || 1);
      const softCap = cap * bars;
      s.energy = Math.min(s.energy + cap, softCap);
      /* 溢出态也视为「已满」：不再累积自然回体进度 */
      if (s.energy >= cap) s.energyAccMs = 0;
    }

    /* 升级带来的棋盘格解锁：按 ShopCapDeltas 累计，封顶棋盘总格数 */
    _applyShopCellUnlock(level) {
      const target = CONFIG.shopCellCapAt(level);
      if (target > this.state.unlocked) this.state.unlocked = target;
    }

    /* ---------- M5 疗愈值兑换体力 ---------- */
    _refreshExchangeDay(now) {
      const today = dateKey(Number.isFinite(now) ? now : Date.now());
      const s = this.state;
      if (s.exchangeDate !== today) {
        s.exchangeDate = today;
        s.exchangeCount = 0;
      }
    }

    /* 当前兑换单价（当日第 n 次 = round(50 × 1.6^n)） */
    exchangePrice(now) {
      this._refreshExchangeDay(now);
      return CONFIG.exchangePriceFor(this.state.exchangeCount);
    }

    exchangeHealToEnergy() {
      const now = Date.now();
      this._refreshExchangeDay(now);
      const s = this.state;
      const cost = CONFIG.exchangePriceFor(s.exchangeCount);

      // 体力已满：不扣疗愈、不计数（对齐 ref/State.ExchangeHealForEnergy）
      if (s.energy >= this.maxEnergy()) {
        return { ok: false, reason: 'full', energy: s.energy };
      }

      if (s.heal < cost) {
        return { ok: false, reason: 'heal', cost: cost, heal: s.heal };
      }

      s.heal -= cost;
      // 体力不超上限：超出部分直接截断
      const added = this._addEnergyInternal(CONFIG.HealToEnergyGain);
      s.exchangeCount = (s.exchangeCount || 0) + 1;

      this.save();
      const nextPrice = this.exchangePrice(now);
      this._changed('exchange', {
        cost: cost,
        gain: CONFIG.HealToEnergyGain,
        added: added,
        count: s.exchangeCount,
        date: s.exchangeDate,
        nextPrice: nextPrice,
        heal: s.heal,
        energy: s.energy
      });
      return {
        ok: true,
        cost: cost,
        gain: CONFIG.HealToEnergyGain,
        added: added,
        count: s.exchangeCount,
        date: s.exchangeDate,
        nextPrice: nextPrice,
        heal: s.heal,
        energy: s.energy
      };
    }

    /* ---------- 疗愈值单一漏斗（对齐 ref/State.lua State.AddHeal）----------
     * 所有「获得疗愈值」必须走这里：heal 增加，同时按阿澄加成累计小屋经验，
     * 够阈值即升级（升级瞬间按规则结算体力，见 _applyLevelUpEnergy）。
     * 例外（不走漏斗）：读档恢复余额（s.heal = ...，不算获得）、
     * 扣除/消费疗愈值（解锁格 / 雇员工 / 兑换体力等，不减经验）。 */
    _addHeal(n) {
      const amount = Math.max(0, Math.floor(Number(n) || 0));
      if (amount <= 0) return { healGained: 0, levels: 0, level: this.state.shopLevel };
      const s = this.state;
      const expMult = this.hasStaff('acheng') ? CONFIG.ExpBuffMultiplier : 1;
      const exact = amount * expMult + (Number(s.shopExpCarry) || 0);
      let expGain = Math.floor(exact);
      if (expGain < 0) expGain = 0;
      // 小数余量留到下次，保证阿澄 ×1.1 一分不丢
      s.shopExpCarry = exact - expGain;

      s.heal += amount;
      s.shopExp += expGain;

      const levels = this._processShopLevelUps();
      return { healGained: amount, expGained: expGain, levels: levels, level: s.shopLevel };
    }

    /* 消化溢出经验，可连升；每级结算体力与棋盘解锁；满级经验归 0 */
    _processShopLevelUps() {
      const s = this.state;
      let levels = 0;
      while (s.shopLevel < CONFIG.MaxShopLevel) {
        const need = CONFIG.shopExpToNext(s.shopLevel);
        if (s.shopExp < need) break;
        s.shopExp -= need;
        s.shopLevel += 1;
        levels += 1;
        // M5/M11：每升一级都处理体力回满与格增量，连升逐级结算
        this._applyLevelUpEnergy();
        this._applyShopCellUnlock(s.shopLevel);
      }
      if (s.shopLevel >= CONFIG.MaxShopLevel) {
        s.shopLevel = CONFIG.MaxShopLevel;
        s.shopExp = 0;
      }
      return levels;
    }

    /* 测试钩子：直接设置小屋等级 */
    setLevel(n) {
      const level = clampInt(n, 1, CONFIG.MaxShopLevel, 1);
      const s = this.state;
      s.shopLevel = level;
      s.shopExp = 0;
      s.shopExpCarry = 0;
      this._applyShopCellUnlock(level);
      this.checkAchievements();
      this.save();
      this._changed('set-level', { level: level });
      return { ok: true, level: level };
    }

    /* ---------- M2 员工 ---------- */
    hasStaff(id) {
      return !!(this.state.staff && this.state.staff[id]);
    }

    hiredStaffCount() {
      let n = 0;
      const ids = Object.keys(CONFIG.StaffById);
      for (let i = 0; i < ids.length; i++) {
        if (this.state.staff[ids[i]]) n++;
      }
      return n;
    }

    /* 对齐 ref/State.lua HireStaff：等级是所有招募路径的硬门槛；
       fast = 用广告券抵扣一部分疗愈值（同时扣券 + 扣疗愈）；free = 教程赠送（当前未使用，保留） */
    _hire(id, path) {
      const def = CONFIG.StaffById[id];
      const s = this.state;
      if (!def) return { ok: false, reason: 'unknown' };
      if (s.staff[id]) return { ok: false, reason: 'already', def: def };
      if (s.shopLevel < def.unlockLevel) {
        return { ok: false, reason: 'level', def: def, need: def.unlockLevel };
      }

      const fast = !!(path && path.fast) && def.fastTickets > 0;
      const free = !!(path && path.free);
      let costHeal = 0;
      let costTickets = 0;

      if (free) {
        /* 免费入职（教程赠送 / 活动奖励），不扣任何资源 */
      } else if (fast) {
        const tickets = s.tickets || 0;
        if (tickets < def.fastTickets) {
          return { ok: false, reason: 'tickets', def: def, need: def.fastTickets, have: tickets };
        }
        if (s.heal < def.fastHeal) {
          return { ok: false, reason: 'heal', def: def, cost: def.fastHeal, heal: s.heal };
        }
        costTickets = def.fastTickets;
        costHeal = def.fastHeal;
      } else {
        if (s.heal < def.costHeal) {
          return { ok: false, reason: 'heal', def: def, cost: def.costHeal, heal: s.heal };
        }
        costHeal = def.costHeal;
      }

      if (costTickets > 0) s.tickets = Math.max(0, (s.tickets || 0) - costTickets);
      if (costHeal > 0) s.heal -= costHeal;
      s.staff[id] = true;
      this.save();
      const detail = this._changed('recruit', {
        staff: id,
        def: def,
        cost: costHeal,
        tickets: costTickets,
        fast: fast,
        free: free
      });
      return {
        ok: true, action: 'recruit', staff: id, def: def,
        cost: costHeal, tickets: costTickets,
        fast: fast, free: free, detail: detail
      };
    }

    recruitStaff(id) {
      const def = CONFIG.StaffById[id];
      if (!def) return { ok: false, reason: 'unknown' };
      return this._hire(id, null);
    }

    /* 快速招募：等级仍是硬门槛，额外要求并扣除广告券 + 疗愈值 */
    fastRecruitStaff(id) {
      const def = CONFIG.StaffById[id];
      if (!def) return { ok: false, reason: 'unknown' };
      return this._hire(id, { fast: true });
    }

    /* 小满：找一对同级物品合成。
     * 对齐 ref/State.AutoMergeOnce：从 AutoMergeMaxLevel(3) 由高到低逐级找，
     * 同级对不限相邻位置（i<j 全棋盘扫描），包含 Lv1 原料对。 */
    _findAutoPair() {
      const s = this.state;
      const maxLv = CONFIG.AutoMergeMaxLevel;
      for (let lvl = maxLv; lvl >= 1; lvl--) {
        for (let i = 0; i < s.unlocked; i++) {
          const a = s.items[i];
          if (!a || a.level !== lvl) continue;
          for (let j = i + 1; j < s.unlocked; j++) {
            const b = s.items[j];
            if (b && b.level === lvl) return [i, j];
          }
        }
      }
      return null;
    }

    _autoMergeOnce() {
      if (!this.hasStaff('xiaoman')) return null;
      const pair = this._findAutoPair();
      if (!pair) return null;

      const s = this.state;
      this._refreshDaily(Date.now());
      const from = pair[0];
      const to = pair[1];
      const level = s.items[from].level;
      const outLevel = level + 1;

      s.items[from] = null;
      s.items[to] = { level: outLevel, id: ++this._nextId };
      if (s.selected === from || s.selected === to) s.selected = -1;
      if (outLevel > s.maxLevel) {
        s.maxLevel = outLevel;
        s.maxLevelReached = outLevel;
      }

      /* M6：自动合成也计入累计 / 每日合成与图鉴 */
      s.totalMerges = (Number(s.totalMerges) || 0) + 1;
      s.todayMerges = (Number(s.todayMerges) || 0) + 1;
      const dexGain = this._recordDex(outLevel);

      /* heal 公式对齐 ref/State.DoMerge(i, j, 0.5)：
       * 基础 × 等级系数 → 首解加成 → 老周 → ×0.5 → 图鉴集齐 → 扩格整洁（每段向下取整） */
      const chainItem = CONFIG.ChainByLevel[outLevel];
      let healGained = CONFIG.HealPerMergeBase * ((chainItem && chainItem.heal) || 1);
      if (dexGain === true) healGained += CONFIG.FirstUnlockHealAt(outLevel);
      if (this.hasStaff('laozhou')) {
        healGained = Math.floor(healGained * CONFIG.ProduceBuffMultiplier);
      }
      healGained = Math.floor(healGained * CONFIG.AutoMergeYieldRatio);
      if (this.dexBonus() > 1) {
        healGained = Math.floor(healGained * this.dexBonus());
      }
      if (this.cellBonus() > 1) {
        healGained = Math.floor(healGained * this.cellBonus());
      }
      healGained = Math.max(0, healGained);
      /* M11：自动合成的疗愈值同样走单一漏斗累计经验 */
      const exp = this._addHeal(healGained);
      this.checkAchievements();

      this.save();
      const detail = this._changed('staff-automerge', {
        staff: 'xiaoman',
        from: from,
        to: to,
        level: outLevel,
        healGained: healGained,
        expGained: exp.expGained,
        levelsGained: exp.levels,
        shopLevel: s.shopLevel
      });
      return {
        ok: true,
        staff: 'xiaoman',
        from: from,
        to: to,
        level: outLevel,
        healGained: healGained,
        detail: detail
      };
    }

    _cleanupOnce() {
      if (!this.hasStaff('wangshen')) return null;
      const s = this.state;
      const used = s.unlocked - this.freeCellsSafe();
      if (s.unlocked <= 0 || used / s.unlocked < CONFIG.CleanupFillRatio) return null;

      const target = this._lowestItemIndex();
      if (target < 0) return null;

      const removedLevel = s.items[target].level;
      s.items[target] = null;
      if (s.selected === target) s.selected = -1;
      const healGained = CONFIG.CleanupHeal;
      /* M11：清场疗愈值走单一漏斗累计经验 */
      this._addHeal(healGained);

      this.save();
      const detail = this._changed('staff-cleanup', {
        staff: 'wangshen',
        index: target,
        level: removedLevel,
        healGained: healGained
      });
      return {
        ok: true,
        staff: 'wangshen',
        index: target,
        level: removedLevel,
        healGained: healGained,
        detail: detail
      };
    }

    freeCellsSafe() {
      let n = 0;
      for (let i = 0; i < this.state.unlocked; i++) {
        if (!this.state.items[i]) n++;
      }
      return n;
    }

    /* 优先移除 Lv1，没有则移除最低级 */
    _lowestItemIndex() {
      const s = this.state;
      let best = -1;
      for (let i = 0; i < s.unlocked; i++) {
        const it = s.items[i];
        if (!it) continue;
        if (best < 0) { best = i; continue; }
        const bestLv = s.items[best].level;
        if (it.level === 1 && bestLv !== 1) { best = i; continue; }
        if (bestLv !== 1 && it.level < bestLv) best = i;
      }
      return best;
    }

    /* 由主循环推进的小满 / 王婶计时 */
    _tickStaff(dt) {
      const events = [];
      const delta = Math.max(0, Number(dt) || 0);
      if (delta <= 0) return events;

      if (delta > 15000) {
        this._autoMergeAccMs = 0;
        this._cleanupAccMs = 0;
      }

      if (this.hasStaff('xiaoman')) {
        this._autoMergeAccMs += delta;
        const interval = CONFIG.AutoMergeIntervalSeconds * MS;
        let guard = 0;
        while (this._autoMergeAccMs >= interval && guard < 5) {
          this._autoMergeAccMs -= interval;
          const result = this._autoMergeOnce();
          if (result) events.push(result);
          guard += 1;
        }
      } else {
        this._autoMergeAccMs = 0;
      }

      if (this.hasStaff('wangshen')) {
        this._cleanupAccMs += delta;
        const interval = CONFIG.CleanupIntervalSeconds * MS;
        if (this._cleanupAccMs >= interval) {
          this._cleanupAccMs = Math.max(0, this._cleanupAccMs - interval);
          const result = this._cleanupOnce();
          if (result) events.push(result);
        }
      } else {
        this._cleanupAccMs = 0;
      }

      return events;
    }

    /* 测试钩子：手动触发小满 / 王婶各一次 */
    staffTick() {
      const events = [];
      const auto = this._autoMergeOnce();
      if (auto) events.push(auto);
      const clean = this._cleanupOnce();
      if (clean) events.push(clean);
      return { ok: true, events: events };
    }

    /* ---------------- M3 顾客订单 ---------------- */
    orderSlots() {
      return this.state.shopLevel < CONFIG.OrderSlotsUnlockLevel
        ? CONFIG.OrderSlotsNewbie
        : CONFIG.OrderSlots;
    }

    countItemsAtLevel(level) {
      const lv = Number(level);
      let n = 0;
      for (let i = 0; i < this.state.unlocked; i++) {
        const it = this.state.items[i];
        if (it && it.level === lv) n++;
      }
      return n;
    }

    /* 从棋盘移除 n 个指定等级物品（优先靠前的格子） */
    _consumeItemsAtLevel(level, count) {
      const s = this.state;
      let removed = 0;
      for (let i = 0; i < s.unlocked && removed < count; i++) {
        const it = s.items[i];
        if (!it || it.level !== level) continue;
        s.items[i] = null;
        if (s.selected === i) s.selected = -1;
        removed += 1;
      }
      return removed;
    }

    favorLevelOf(customerId) {
      const pts = (this.state.favorPoints && this.state.favorPoints[customerId]) || 0;
      const saved = (this.state.favorLevel && this.state.favorLevel[customerId]) || 0;
      return Math.max(saved, CONFIG.favorLevelFor(pts));
    }

    /* 兼容测试钩子命名 */
    favorLevel(customerId) {
      return this.favorLevelOf(customerId);
    }

    /* 好感进度：当前点 / 当前级起点 / 下一阈值（内部保留小数，展示取整） */
    favorProgressOf(customerId) {
      const pts = Math.max(0, (this.state.favorPoints && this.state.favorPoints[customerId]) || 0);
      const level = this.favorLevelOf(customerId);
      const needs = CONFIG.FavorLevelThresholds;
      const maxLevel = needs.length;
      if (level >= maxLevel) {
        return { points: Math.floor(pts), rawPoints: pts, level: level, maxLevel: maxLevel, prevNeed: needs[maxLevel - 1], nextNeed: null, nextLevel: null, ratio: 1 };
      }
      const prevNeed = level > 0 ? needs[level - 1] : 0;
      const nextNeed = needs[level];
      const span = Math.max(1, nextNeed - prevNeed);
      return {
        points: Math.floor(pts),
        rawPoints: pts,
        level: level,
        maxLevel: maxLevel,
        prevNeed: prevNeed,
        nextNeed: nextNeed,
        nextLevel: level + 1,
        ratio: Math.max(0, Math.min(1, (pts - prevNeed) / span))
      };
    }

    /* M20：已购装饰件数 / 好感增益倍率（每件 +5%，满 6 件 +30%） */
    decorCount() {
      const decor = this.state.decor || {};
      let n = 0;
      for (let i = 0; i < CONFIG.DecorDefs.length; i++) {
        if (decor[CONFIG.DecorDefs[i].id]) n += 1;
      }
      return n;
    }

    favorMultiplier() {
      return 1 + this.decorCount() * CONFIG.DecorFavorBonusPerTier;
    }

    /* ---------- M17 顾客好感装扮（饰品）---------- */

    /* 某顾客当前是否穿戴某件饰品 */
    isWearing(customerId, accId) {
      const all = this.state.accessories;
      return !!(all && all[customerId] && all[customerId][accId]);
    }

    /* 饰品对该顾客是否已解锁（好感等级 ≥ favorNeed） */
    accessoryUnlocked(customerId, def) {
      if (!def) return false;
      return this.favorLevelOf(customerId) >= def.favorNeed;
    }

    /* 给顾客穿上饰品：需好感等级达标；幂等 */
    wearAccessory(customerId, accId) {
      const def = CONFIG.AccessoryById[accId];
      if (!def) return { ok: false, reason: 'unknown' };

      const level = this.favorLevelOf(customerId);
      if (level < def.favorNeed) {
        return { ok: false, reason: 'level', need: def.favorNeed, favorLevel: level };
      }

      if (!this.isWearing(customerId, accId)) {
        const s = this.state;
        if (!s.accessories || typeof s.accessories !== 'object') s.accessories = {};
        if (!s.accessories[customerId] || typeof s.accessories[customerId] !== 'object') {
          s.accessories[customerId] = {};
        }
        s.accessories[customerId][accId] = true;
        this.save();
        this._changed('accessory-wear', { customerId: customerId, accId: accId, def: def });
      }
      return { ok: true, customerId: customerId, accId: accId, def: def };
    }

    /* 给顾客脱下饰品：幂等 */
    unwearAccessory(customerId, accId) {
      const all = this.state.accessories;
      if (all && all[customerId] && all[customerId][accId]) {
        delete all[customerId][accId];
        this.save();
        this._changed('accessory-unwear', {
          customerId: customerId,
          accId: accId,
          def: CONFIG.AccessoryById[accId] || null
        });
      }
      return { ok: true, customerId: customerId, accId: accId };
    }

    /* ---------- 扩格整洁加成（对齐 ref/State.CellBonus）----------
     * 已解锁格数到达台阶后取覆盖式最高加成：1.0 ~ 1.24。 */
    cellBonus() {
      const unlocked = Math.max(0, Number(this.state.unlocked) || 0);
      let bonus = 1.0;
      const tiers = CONFIG.CellTierBonuses || [];
      for (let i = 0; i < tiers.length; i++) {
        if (unlocked >= tiers[i].cells) {
          bonus = 1 + Math.max(bonus - 1, tiers[i].ratio || 0);
        }
      }
      return bonus;
    }

    /* ---------- 图鉴集齐加成（对齐 ref/State.DexBonus）----------
     * 图鉴解锁数达到 MaxLevel(12) 时永久 +10%，否则 1.0。 */
    dexBonus() {
      const total = CONFIG.MaxLevel;
      let unlocked = 0;
      const levels = this.state.dexLevels;
      if (levels instanceof Set) {
        for (let lv = 1; lv <= total; lv++) {
          if (levels.has(lv)) unlocked += 1;
        }
      } else {
        unlocked = Math.max(0, Number(this.state.dexCount) || 0);
      }
      return unlocked >= total ? (CONFIG.DexCompleteBonus || 1.10) : 1.0;
    }

    /* 好感基础值应用装饰加成；保留 3 位小数，避免浮点尾差 */
    _favorGainValue(base) {
      const value = Math.max(0, Number(base) || 0) * this.favorMultiplier();
      return Math.round(value * 1000) / 1000;
    }

    /* 给某位顾客加好感点：跨阈值即升 Lv、发奖励、解锁剧情，返回升级列表。
     * 一次交付可能连升多级；奖励按级依次发放。M7：统一在入口应用装饰加成。 */
    _applyFavorGain(customerId, gain) {
      const s = this.state;
      const def = CONFIG.CustomerById[customerId];
      if (!def) return null;

      const add = this._favorGainValue(gain);
      const beforePts = Math.max(0, Number(s.favorPoints[customerId]) || 0);
      const beforeLevel = this.favorLevelOf(customerId);
      const afterPts = Math.round((beforePts + add) * 1000) / 1000;
      s.favorPoints[customerId] = afterPts;

      const target = CONFIG.favorLevelFor(afterPts);
      let level = beforeLevel;
      const levelUps = [];

      while (level < target) {
        level += 1;
        const levelDef = CONFIG.FavorLevelByLevel[level];
        if (!levelDef) break;

        if (levelDef.heal > 0) this._addHeal(levelDef.heal);
        if (levelDef.tickets > 0) s.tickets = (s.tickets || 0) + levelDef.tickets;
        if (levelDef.energyCap > 0) s.energyCapBonus = (s.energyCapBonus || 0) + levelDef.energyCap;
        s.favorLevel[customerId] = level;

        if (!Array.isArray(s.favorStories[customerId])) s.favorStories[customerId] = [];
        if (s.favorStories[customerId].indexOf(level) < 0) s.favorStories[customerId].push(level);

        levelUps.push({
          customerId: customerId,
          def: def,
          level: level,
          levelDef: levelDef,
          reward: {
            heal: levelDef.heal || 0,
            tickets: levelDef.tickets || 0,
            energyCap: levelDef.energyCap || 0
          }
        });
      }

      s.favorLevel[customerId] = level;
      return {
        customerId: customerId,
        def: def,
        beforePts: beforePts,
        afterPts: afterPts,
        beforeLevel: beforeLevel,
        afterLevel: level,
        levelUps: levelUps
      };
    }

    /* 测试钩子：直接加好感点（会触发升级奖励与剧情弹窗） */
    addFavor(customerId, n) {
      const result = this._applyFavorGain(customerId, n);
      if (!result) return { ok: false, reason: 'unknown' };

      this.save();
      this._changed('favor', {
        customerId: customerId,
        favorPoints: result.afterPts,
        favorLevel: result.afterLevel,
        levelUps: result.levelUps
      });
      for (let i = 0; i < result.levelUps.length; i++) {
        this.emit('favor-levelup', result.levelUps[i]);
      }

      return {
        ok: true,
        customerId: customerId,
        favorPoints: result.afterPts,
        favorLevel: result.afterLevel,
        levelUps: result.levelUps
      };
    }

    /* ---------- M7 邀请（单机本地闭环）---------- */

    /* 重新生成并保存“我的邀请码”；返回 6 位大写字母数字 */
    genInviteCode() {
      const code = generateInviteCode();
      this.state.myInviteCode = code;
      this.save();
      this._changed('invite-code', { myInviteCode: code });
      return code;
    }

    /* 绑定好友邀请码：仅新手（累计合成 ≤10）且从未绑定过可成功 */
    bindInvite(code) {
      const s = this.state;
      const normalized = normalizeInviteCode(code);

      if (!normalized) return { ok: false, reason: 'empty' };
      if (s.boundInvite) return { ok: false, reason: 'bound', boundInvite: s.boundInvite };
      if ((Number(s.totalMerges) || 0) > CONFIG.InviteNewbieMaxMerges) {
        return { ok: false, reason: 'newbie', totalMerges: s.totalMerges, maxMerges: CONFIG.InviteNewbieMaxMerges };
      }
      if (normalized === s.myInviteCode) return { ok: false, reason: 'own' };

      const heal = CONFIG.InviteRewardNewcomerHeal;
      const energy = this._addEnergyInternal(CONFIG.InviteRewardNewcomerEnergy);
      /* M11：邀请奖励的疗愈值走单一漏斗累计经验 */
      this._addHeal(heal);
      s.invitedCount += 1;
      s.boundInvite = normalized;

      const achievements = this.checkAchievements();
      this.save();
      this._changed('invite-bind', {
        code: normalized,
        heal: heal,
        energy: energy,
        invitedCount: s.invitedCount,
        boundInvite: s.boundInvite,
        achievements: achievements
      });

      return {
        ok: true,
        code: normalized,
        heal: heal,
        energy: energy,
        invitedCount: s.invitedCount,
        boundInvite: s.boundInvite,
        achievements: achievements
      };
    }

    /* 测试钩子：模拟“别人用了我的码”→ 我获得邀请奖励并触发邀请成就 */
    simulateInviteSuccess() {
      const s = this.state;
      const heal = CONFIG.InviteRewardInviter;
      s.inviteCount += 1;
      /* M11：邀请者奖励的疗愈值走单一漏斗累计经验 */
      this._addHeal(heal);
      const achievements = this.checkAchievements();
      this.save();
      this._changed('invite-success', {
        inviteCount: s.inviteCount,
        heal: heal,
        achievements: achievements
      });
      return {
        ok: true,
        inviteCount: s.inviteCount,
        heal: heal,
        achievements: achievements
      };
    }

    /* ---------- M18 疗愈值 → 星砂（cosmetic sink）----------
     * 给疗愈值一个纯消耗出口：花自己攒的疗愈值换装饰代币（星砂），
     * 无每日上限；扣除走例外规则（不走 _addHeal 漏斗，不减经验），
     * 不碰好感 / 交付 / 合成数值，不改存档结构（复用 heal、stars）。 */

    /* 当前疗愈值最多可兑多少星砂：floor(heal / HealPerStar) */
    maxStarsFromHeal() {
      const heal = Math.max(0, Math.floor(Number(this.state.heal) || 0));
      const per = Math.max(1, Math.floor(Number(CONFIG.HealPerStar) || 1));
      return Math.floor(heal / per);
    }

    /* 兑换 stars 颗星砂：校验 stars 为 ≥1 整数且 heal 足额；
     * 成功返回 {ok, stars, healSpent, heal}；不足返回 {ok:false, reason:'heal'}。 */
    exchangeHealForStars(stars) {
      const s = this.state;
      const per = Math.max(1, Math.floor(Number(CONFIG.HealPerStar) || 1));
      const raw = Number(stars);
      const count = Number.isFinite(raw) ? Math.floor(raw) : 0;
      if (count < 1 || count !== raw) {
        return { ok: false, reason: 'count', stars: 0, healSpent: 0, heal: s.heal };
      }

      const cost = count * per;
      if ((Number(s.heal) || 0) < cost) {
        return { ok: false, reason: 'heal', stars: 0, healSpent: 0, heal: s.heal, cost: cost };
      }

      s.heal -= cost;
      s.stars = Math.max(0, Number(s.stars) || 0) + count;

      this.save();
      this._changed('star-exchange', {
        stars: count,
        healSpent: cost,
        heal: s.heal,
        starsTotal: s.stars
      });
      return { ok: true, stars: count, healSpent: cost, heal: s.heal, starsTotal: s.stars };
    }

    /* ---------- M7 装饰 ---------- */

    buyDecor(id) {
      const s = this.state;
      const def = CONFIG.DecorById[id];
      if (!def) return { ok: false, reason: 'unknown' };
      if (s.decor && s.decor[id]) return { ok: false, reason: 'owned', def: def };
      if ((Number(s.stars) || 0) < def.cost) {
        return { ok: false, reason: 'stars', def: def, need: def.cost, stars: s.stars };
      }

      if (!s.decor || typeof s.decor !== 'object') s.decor = {};
      s.stars -= def.cost;
      s.decor[id] = true;

      const count = this.decorCount();
      const multiplier = this.favorMultiplier();
      this.save();
      this._changed('decor-buy', {
        id: id,
        def: def,
        cost: def.cost,
        stars: s.stars,
        count: count,
        favorMultiplier: multiplier
      });
      return {
        ok: true,
        id: id,
        def: def,
        cost: def.cost,
        stars: s.stars,
        count: count,
        favorMultiplier: multiplier
      };
    }

    /* 测试钩子 / 回看：打开某位顾客某级的好感剧情（需已解锁） */
    openFavorStory(customerId, level) {
      const def = CONFIG.CustomerById[customerId];
      if (!def) return { ok: false, reason: 'unknown' };

      const lv = clampInt(level, 1, CONFIG.FavorLevelThresholds.length, 0);
      if (!lv) return { ok: false, reason: 'level' };

      const current = this.favorLevelOf(customerId);
      if (lv > current) return { ok: false, reason: 'locked', level: lv, favorLevel: current };

      this.emit('favor-story-open', {
        customerId: customerId,
        def: def,
        level: lv,
        isNew: false
      });
      return { ok: true, customerId: customerId, level: lv };
    }

    /* 随机下标：对 Math.random 越界/注入值做防御，避免拿到 undefined */
    _pickIndex(length) {
      const n = Math.max(1, Number(length) || 1);
      const r = Number(Math.random());
      const safe = Number.isFinite(r) ? Math.min(Math.max(r, 0), 0.999999) : 0;
      return Math.floor(safe * n);
    }

    _pickCustomer() {
      const reached = this.state.maxLevel || 1;
      const eligible = CONFIG.Customers.filter(function (def) {
        return def.minLevel <= reached;
      });
      if (eligible.length) {
        return eligible[this._pickIndex(eligible.length)];
      }
      // 还没有可接待顾客：选门槛最低的那位（暂交不出，但先来下单）
      let best = CONFIG.Customers[0];
      for (let i = 1; i < CONFIG.Customers.length; i++) {
        if (CONFIG.Customers[i].minLevel < best.minLevel) best = CONFIG.Customers[i];
      }
      return best;
    }

    _pickWantLevel(def) {
      const reached = this.state.maxLevel || 1;
      const available = def.wantLevels.filter(function (lv) { return lv <= reached; });
      // 有可交付等级就从中随机；全都超上限时按规格取最小值
      if (available.length) {
        return available[this._pickIndex(available.length)];
      }
      let min = def.wantLevels[0];
      for (let i = 1; i < def.wantLevels.length; i++) {
        if (def.wantLevels[i] < min) min = def.wantLevels[i];
      }
      return min;
    }

    _spawnOrderInternal(now) {
      const s = this.state;
      if (s.orders.length >= this.orderSlots()) return null;

      const customer = this._pickCustomer();
      const level = this._pickWantLevel(customer);
      /* 件数随扩格台阶增长（对齐 ref/State.SpawnOrder）：
       * 已到达的台阶数 0..3 → 件数 1..4；不再是随机大单 */
      let tiers = 0;
      const tierList = CONFIG.CellTierBonuses || [];
      for (let t = 0; t < tierList.length; t++) {
        if (s.unlocked >= tierList[t].cells) tiers += 1;
      }
      const wantCount = 1 + Math.min(tiers, CONFIG.CustomerBigOrderMax - 1);
      const big = wantCount > 1;
      const urgent = Math.random() < CONFIG.UrgentOrderRate;
      const duration = urgent ? CONFIG.UrgentOrderSec : CONFIG.OrderDurationSec;

      const order = {
        id: ++this._orderNextId,
        customerId: customer.id,
        level: level,
        count: wantCount,
        big: big,
        urgent: urgent,
        createdAt: now,
        expiresAt: now + duration * MS,
        durationSec: duration
      };
      s.orders.push(order);
      s.lastOrderTs = now;
      s.orderSeq = (s.orderSeq || 0) + 1;
      /* M24：新订单提示（只保留最新一条；首单也会提示） */
      this._pendingOrderAlert = {
        customerId: customer.id,
        customerName: customer.name,
        orderId: order.id
      };
      return order;
    }

    /* M24：UI 切到顾客页后清除订单提示 */
    clearOrderAlert() {
      this._pendingOrderAlert = null;
    }

    /* 强制生成一个订单（测试钩子 / 手动补单） */
    spawnOrder() {
      const now = Date.now();
      const order = this._spawnOrderInternal(now);
      if (!order) {
        return { ok: false, reason: 'full', slots: this.orderSlots() };
      }
      this.save();
      this._changed('order-spawn', { order: order, forced: true });
      return { ok: true, order: order };
    }

    /* 交付第 i 单：棋盘上该等级物品足够才成功 */
    deliverOrder(index) {
      const s = this.state;
      const i = Number(index);
      if (!Number.isInteger(i) || i < 0 || i >= s.orders.length) {
        return { ok: false, reason: 'no-order' };
      }

      const order = s.orders[i];
      const have = this.countItemsAtLevel(order.level);
      if (have < order.count) {
        return {
          ok: false,
          reason: 'short',
          order: order,
          have: have,
          need: order.count,
          missing: order.count - have
        };
      }

      this._consumeItemsAtLevel(order.level, order.count);

      /* 交付奖励按「件数 need」结算（对齐 ref/State.CustomerDeliver）：
       * hearts = 每件 1；stars = 每件 2（急单 ×2）；favor = 件数经 _applyFavorGain 内乘装饰加成 */
      const need = order.count;
      const heartsGained = need;
      const starsGained = need * CONFIG.DecorStarPerDelivery * (order.urgent ? 2 : 1);

      // M4：好感点累计 + 跨阈值升级（可能连升）。装饰加成在 _applyFavorGain 内乘一次，避免双乘
      const favorGain = this._applyFavorGain(order.customerId, need);
      const afterPts = favorGain.afterPts;
      const afterLevel = favorGain.afterLevel;
      const levelUps = favorGain.levelUps;

      s.hearts += heartsGained;
      s.stars += starsGained;

      s.orders.splice(i, 1);
      // 槽位空出后，下一位顾客按正常节奏再来
      s.lastOrderTs = Date.now();

      // 急单交付额外 +1 广告券（封顶）
      let ticketGained = 0;
      if (order.urgent) {
        const cap = Math.max(0, Number(CONFIG.AdTicketCap) || 0);
        const before = Math.max(0, Number(s.tickets) || 0);
        if (before < cap) {
          ticketGained = Math.min(1, cap - before);
          s.tickets = before + ticketGained;
        }
      }

      this.save();
      const def = CONFIG.CustomerById[order.customerId] || null;
      this._changed('order-deliver', {
        order: order,
        def: def,
        index: i,
        need: need,
        heartsGained: heartsGained,
        starsGained: starsGained,
        ticketGained: ticketGained,
        hearts: s.hearts,
        stars: s.stars,
        tickets: s.tickets,
        favorPoints: afterPts,
        favorLevel: afterLevel,
        favorLevelUp: levelUps.length > 0,
        favorLevelUps: levelUps
      });

      // 升级剧情交给 UI 排队逐句展示
      for (let k = 0; k < levelUps.length; k++) {
        this.emit('favor-levelup', levelUps[k]);
      }

      return {
        ok: true,
        order: order,
        def: def,
        need: need,
        heartsGained: heartsGained,
        starsGained: starsGained,
        ticketGained: ticketGained,
        hearts: s.hearts,
        stars: s.stars,
        favorPoints: afterPts,
        favorLevel: afterLevel,
        favorLevelUp: levelUps.length > 0,
        favorLevelUps: levelUps
      };
    }

    /* 推进订单计时：处理超时 + 按节奏尝试生成（主循环每 tick 调用） */
    _tickOrders(now) {
      const s = this.state;
      const events = [];

      if (s.orders.length) {
        const kept = [];
        for (let i = 0; i < s.orders.length; i++) {
          const order = s.orders[i];
          if (now >= order.expiresAt) {
            events.push({ type: 'expired', order: order });
          } else {
            kept.push(order);
          }
        }
        if (kept.length !== s.orders.length) {
          s.orders = kept;
          // 顾客离开后，下一位按正常节奏再来
          s.lastOrderTs = now;
        }
      }

      const intervalSec = (s.orderSeq || 0) > 0
        ? CONFIG.CustomerVisitIntervalSec
        : CONFIG.CustomerFirstVisitSec;
      const anchor = (Number.isFinite(s.lastOrderTs) && s.lastOrderTs > 0)
        ? s.lastOrderTs
        : now;

      if (s.orders.length < this.orderSlots() && now - anchor >= intervalSec * MS) {
        const order = this._spawnOrderInternal(now);
        if (order) events.push({ type: 'spawned', order: order });
      }

      if (events.length) {
        this.save();
        for (let i = 0; i < events.length; i++) {
          if (events[i].type === 'expired') {
            this._changed('order-expire', { order: events[i].order });
          } else {
            this._changed('order-spawn', { order: events[i].order, auto: true });
          }
        }
      }
      return events;
    }

    /* 测试钩子：推进/检查订单计时一次 */
    tickOrders(now) {
      const ts = Number.isFinite(now) ? now : Date.now();
      const events = this._tickOrders(ts);
      return { ok: true, events: events };
    }

    /* 测试钩子：向棋盘塞 n 个指定等级物品到空格 */
    giveItem(level, n) {
      const lv = clampInt(level, 1, CONFIG.MaxLevel, 0);
      const want = clampInt(n, 0, CONFIG.BoardSize, 0);
      if (!lv) return { ok: false, reason: 'level', placed: 0 };
      const s = this.state;
      let placed = 0;
      for (let k = 0; k < want; k++) {
        let target = -1;
        for (let i = 0; i < s.unlocked; i++) {
          if (!s.items[i]) { target = i; break; }
        }
        if (target < 0) break;
        s.items[target] = { level: lv, id: ++this._nextId };
        placed += 1;
      }
      if (placed > 0) {
        this.save();
        this._changed('give-item', { level: lv, placed: placed });
      }
      return { ok: placed > 0, level: lv, placed: placed, requested: want };
    }

    /* ---------- 体力 ---------- */
    _addEnergyInternal(amount) {
      const s = this.state;
      const n = Math.max(0, Math.floor(Number(amount) || 0));
      const before = s.energy;
      const cap = this.maxEnergy();
      s.energy = Math.min(cap, s.energy + n);
      if (s.energy >= cap) s.energyAccMs = 0;
      return s.energy - before;
    }

    addEnergy(amount) {
      const added = this._addEnergyInternal(amount);
      if (added > 0) {
        this.save();
        this._changed('energy', { added: added, energy: this.state.energy });
      }
      return { ok: added > 0, added: added, energy: this.state.energy };
    }

    /* ---------- 广告（FakeAd，M9） ---------- */
    /* 统一入口：开始播放 FakeAd，2 秒后由 _settleAd 发奖励并记录。
     * kind: 'energy' | 'offlineDouble' | 'convertDouble' | 'rescue' */
    watchAd(kind, opts) {
      const k = kind || 'energy';
      const now = Date.now();
      if (this._pendingAd) {
        return { ok: false, reason: 'busy', kind: k };
      }

      const adState = this.getAdState(now, k);
      if (!adState.canWatch) {
        return { ok: false, reason: adState.reason, adState: adState, kind: k };
      }

      let index = -1;
      if (k === 'convertDouble') {
        index = (opts && Number.isInteger(opts.index)) ? opts.index : this._findTopIndex();
        const item = index >= 0 ? this.state.items[index] : null;
        if (!item || item.level < CONFIG.MaxLevel) {
          return { ok: false, reason: 'no-top', adState: adState, kind: k };
        }
      }

      const token = ++this._adToken;
      const durationMs = Math.max(1, Number(CONFIG.AdOverlaySeconds) || 2) * MS;
      this._pendingAd = { token: token, kind: k, index: index, startedAt: now };

      // Ad adapter（M26）：真实平台 provider 接管「展示 + 结算时机」；fake 则走下方原占位路径
      if (typeof window !== 'undefined' && window.AdAdapter && window.AdAdapter.isReal()) {
        var _self = this;
        try {
          window.AdAdapter.showRewarded(k, {
            onReward: function () { _self._settleAd(token); },
            onFail: function () { _self._abortAd(token); }
          });
          return {
            ok: true, started: true, pending: true, kind: k, token: token,
            durationMs: durationMs, adState: adState, provider: window.AdAdapter.name()
          };
        } catch (e) {
          this._pendingAd = null;
          return { ok: false, reason: 'ad-error', kind: k };
        }
      }

      this.emit('fakead-start', { token: token, kind: k, durationMs: durationMs });

      if (this._adTimer) root.clearTimeout(this._adTimer);
      this._adTimer = root.setTimeout(() => { this._settleAd(token); }, durationMs);

      return {
        ok: true,
        started: true,
        pending: true,
        kind: k,
        token: token,
        durationMs: durationMs,
        adState: adState
      };
    }

    /* Ad adapter（M26）：真实广告失败/中途关闭 → 放弃待定单（不发奖、不计数、不扣） */
    _abortAd(token) {
      const pending = this._pendingAd;
      if (!pending || pending.token !== token) return { ok: false, reason: 'none' };
      if (this._adTimer) { root.clearTimeout(this._adTimer); this._adTimer = null; }
      this._pendingAd = null;
      this.emit('fakead-end', { token: token, kind: pending.kind, aborted: true });
      return { ok: false, aborted: true, reason: 'aborted' };
    }

    /* 测试钩子：跳过 2 秒遮罩，立即结算当前广告 */
    fakeAdSkip() {
      if (!this._pendingAd) return { ok: false, reason: 'none' };
      return this._settleAd(this._pendingAd.token);
    }

    _settleAd(token) {
      const pending = this._pendingAd;
      if (!pending || pending.token !== token) return { ok: false, reason: 'none' };

      if (this._adTimer) {
        root.clearTimeout(this._adTimer);
        this._adTimer = null;
      }
      this._pendingAd = null;

      const now = Date.now();
      const reward = this._applyAdReward(pending, now);
      const ticketGained = this._recordAdSuccess(pending.kind, reward, now);
      const detail = Object.assign({}, reward, {
        kind: pending.kind,
        ticketGained: ticketGained,
        adCount: this.state.adWatchToday.count,
        tickets: this.state.tickets
      });

      this.emit('fakead-end', { token: token, kind: pending.kind, reward: detail });
      this._changed('ad', detail);
      return Object.assign({ ok: true, settled: true }, detail);
    }

    _applyAdReward(pending, now) {
      const s = this.state;

      if (pending.kind === 'energy') {
        const added = this._addEnergyInternal(
          CONFIG.AdRewardEnergy || CONFIG.AdEnergy
        );
        s.energyAdToday = Math.max(0, Number(s.energyAdToday) || 0) + 1;
        s.energyAdLastTs = now;
        return { added: added };
      }

      if (pending.kind === 'offlineDouble') {
        const gift = this.pendingOffline;
        if (gift && Number(gift.count) > 0 && !gift.doubled) {
          gift.count = Math.max(0, Math.floor(Number(gift.count) || 0)) * 2;
          gift.doubled = true;
          return { doubled: true, giftCount: gift.count };
        }
        return { doubled: false, giftCount: gift ? gift.count : 0 };
      }

      if (pending.kind === 'convertDouble') {
        const index = pending.index;
        const item = index >= 0 ? s.items[index] : null;
        if (item && item.level >= CONFIG.MaxLevel) {
          s.items[index] = null;
          if (s.selected === index) s.selected = -1;
          const gain = CONFIG.TopConvertHeal * (CONFIG.AdConvertMultiplier || 2);
          /* M11：广告双倍转化的疗愈值走单一漏斗累计经验 */
          this._addHeal(gain);
          return { healGained: gain, index: index, multiplier: CONFIG.AdConvertMultiplier || 2 };
        }
        return { healGained: 0, index: index, multiplier: CONFIG.AdConvertMultiplier || 2 };
      }

      if (pending.kind === 'rescue') {
        const indices = this._lowestItemIndices(CONFIG.RescueRemoveCount || 3);
        for (let i = 0; i < indices.length; i++) {
          const idx = indices[i];
          s.items[idx] = null;
          if (s.selected === idx) s.selected = -1;
        }
        this._rescueUsedSession += 1;
        return { removed: indices.length, indices: indices };
      }

      return {};
    }

    _recordAdSuccess(kind, reward, now) {
      const s = this.state;
      this._refreshAdDay(now);
      const ad = s.adWatchToday;
      ad.date = dateKey(now);
      ad.count = Math.max(0, Number(ad.count) || 0) + 1;
      ad.lastAdTs = now;

      this._refreshDaily(now);
      s.todayAdsWatched = Math.min(
        Math.max(0, Number(s.todayAdsWatched) || 0) + 1,
        999
      );

      const cap = Math.max(0, Number(CONFIG.AdTicketCap) || 0);
      const perWatch = Math.max(0, Number(CONFIG.AdTicketPerWatch) || 0);
      const before = Math.max(0, Number(s.tickets) || 0);
      let gained = 0;
      if (before < cap) {
        gained = Math.min(perWatch, cap - before);
        s.tickets = before + gained;
      } else {
        s.tickets = before;
      }

      this.save();
      return gained;
    }

    _refreshAdDay(now) {
      const ad = this.state.adWatchToday;
      const today = dateKey(now);
      if (ad.date !== today) {
        ad.date = today;
        ad.count = 0;
        ad.lastAdTs = 0;
      }
      return ad;
    }

    /* ---------- M6 每日计数 / 成就 / 任务 / 签到 ---------- */
    _refreshDaily(now) {
      const s = this.state;
      const today = dateKey(now);
      if (s.todayDate !== today) {
        s.todayDate = today;
        s.todayMerges = 0;
        s.todayDexGain = 0;
        s.todayAdsWatched = 0;
        // 清掉旧日期的任务领取记录，避免存档无限增长
        const claimed = s.claimedTasks || {};
        Object.keys(claimed).forEach(function (key) {
          if (key.indexOf(today + '|') !== 0) delete claimed[key];
        });
        s.claimedTasks = claimed;
      }
      this._refreshEnergyAdDay(now);
      return today;
    }

    /* 记录一个“曾合成出的等级”，返回是否为新等级。
     * opts.silentToday = true 时不计入今日新发现（M24：开局种下的 L1 / 旧档补记不算玩家今日发现） */
    _recordDex(level, opts) {
      const s = this.state;
      if (!(s.dexLevels instanceof Set)) {
        s.dexLevels = new Set(Array.isArray(s.dexLevels) ? s.dexLevels : []);
      }
      if (!Number.isInteger(level) || level < 1 || level > CONFIG.MaxLevel) {
        s.dexCount = s.dexLevels.size;
        return false;
      }
      if (s.dexLevels.has(level)) {
        s.dexCount = s.dexLevels.size;
        return false;
      }
      s.dexLevels.add(level);
      s.dexCount = s.dexLevels.size;
      if (!(opts && opts.silentToday)) {
        s.todayDexGain = (Number(s.todayDexGain) || 0) + 1;
      }
      return true;
    }

    _achievementValue(def) {
      const s = this.state;
      switch (def.kind) {
        case 'merge': return Math.max(0, Number(s.totalMerges) || 0);
        case 'maxLevel': return Math.max(Number(s.maxLevelReached) || 1, Number(s.maxLevel) || 1);
        case 'dex': return Math.max(0, Number(s.dexCount) || 0,
          (s.dexLevels instanceof Set ? s.dexLevels.size : 0));
        case 'cells': return Math.max(0, Number(s.unlocked) || 0);
        case 'shopLevel': return Math.max(0, Number(s.shopLevel) || 0);
        case 'invites': return Math.max(0, Number(s.inviteCount) || 0);
        case 'invited': return Math.max(0, Number(s.invitedCount) || 0);
        default: return 0;
      }
    }

    /* 自动判定全部成就；解锁即发 heal 奖励并广播，claimedAch 防重复 */
    checkAchievements() {
      const s = this.state;
      const unlocked = [];
      if (!s.claimedAch || typeof s.claimedAch !== 'object') s.claimedAch = {};

      for (let i = 0; i < CONFIG.Achievements.length; i++) {
        const def = CONFIG.Achievements[i];
        if (s.claimedAch[def.id]) continue;
        if (this._achievementValue(def) < def.target) continue;

        s.claimedAch[def.id] = true;
        /* M11：成就 heal 奖励走单一漏斗累计经验 */
        this._addHeal(def.reward);
        unlocked.push({ id: def.id, def: def, reward: def.reward });
        this._changed('achievement', {
          achievement: def,
          id: def.id,
          name: def.name,
          nameEn: def.nameEn,
          reward: def.reward,
          heal: s.heal
        });
      }

      if (unlocked.length) this.save();
      return unlocked;
    }

    _dailyTaskProgress(def) {
      const s = this.state;
      return Math.max(0, Number(s[def.metric]) || 0);
    }

    /* 领取每日任务奖励；返回 {ok, reason, ...} */
    claimTask(id) {
      const now = Date.now();
      this._refreshDaily(now);
      const def = CONFIG.DailyTasks.filter(function (task) { return task.id === id; })[0];
      if (!def) return { ok: false, reason: 'unknown' };

      const s = this.state;
      const key = dateKey(now) + '|' + def.id;
      if (!s.claimedTasks || typeof s.claimedTasks !== 'object') s.claimedTasks = {};
      if (s.claimedTasks[key]) {
        return { ok: false, reason: 'claimed', task: def };
      }

      const progress = this._dailyTaskProgress(def);
      if (progress < def.target) {
        return { ok: false, reason: 'incomplete', task: def, progress: progress, target: def.target };
      }

      s.claimedTasks[key] = true;
      /* M11：每日任务 heal 奖励走单一漏斗累计经验 */
      if (def.rewardHeal > 0) this._addHeal(def.rewardHeal);
      if (def.rewardTickets > 0) s.tickets += def.rewardTickets;

      this.save();
      this._changed('task-claim', {
        task: def,
        id: def.id,
        heal: def.rewardHeal || 0,
        tickets: def.rewardTickets || 0,
        progress: progress
      });
      return {
        ok: true,
        task: def,
        progress: progress,
        heal: def.rewardHeal || 0,
        tickets: def.rewardTickets || 0
      };
    }

    /* M6/M9 前：任务面板里的假“看视频”按钮，直接 +1 进度 */
    watchTaskVideo() {
      const now = Date.now();
      this._refreshDaily(now);
      const s = this.state;
      s.todayAdsWatched = Math.min(
        Math.max(0, Number(s.todayAdsWatched) || 0) + 1,
        999
      );
      this.save();
      this._changed('task-ad', { watched: s.todayAdsWatched });
      return { ok: true, watched: s.todayAdsWatched };
    }

    /* 28 天签到；签满后次日自动开启新一轮 */
    doSign() {
      const now = Date.now();
      this._refreshDaily(now);
      const s = this.state;
      const today = dateKey(now);

      if (s.lastSignDate === today) {
        return { ok: false, reason: s.signIndex >= CONFIG.SignDays ? 'finished' : 'signed' };
      }

      let cycleReset = false;
      if (s.signIndex >= CONFIG.SignDays) {
        s.signIndex = 0;
        cycleReset = true;
      }

      const day = s.signIndex + 1;
      const reward = CONFIG.SignPlan[s.signIndex] || { heal: 0, tickets: 0, favor: 0 };
      /* M11：签到 heal 奖励走单一漏斗累计经验 */
      if (reward.heal > 0) this._addHeal(reward.heal);
      if (reward.tickets > 0) s.tickets += reward.tickets;
      /* M7：签到 favor 与订单/addFavor 统一走装饰加成；券面额保留小数累积，UI 取整展示 */
      const favorGain = reward.favor > 0 ? this._favorGainValue(reward.favor) : 0;
      if (favorGain > 0) s.favorTickets += favorGain;

      s.signIndex += 1;
      s.lastSignDate = today;

      this.save();
      this._changed('sign', {
        day: day,
        reward: reward,
        signIndex: s.signIndex,
        cycleReset: cycleReset,
        favorTickets: s.favorTickets,
        favorGain: favorGain
      });
      return {
        ok: true,
        day: day,
        reward: reward,
        favorGain: favorGain,
        signIndex: s.signIndex,
        cycleReset: cycleReset
      };
    }

    /* ---------- 存读档 ---------- */
    save() {
      const now = Date.now();
      // 关闭/切后台时也要把“离线期间”的体力先结算，避免 lastSeen 前移吞掉恢复。
      this._accrueEnergy(now - this._lastEnergyTs);
      this._lastEnergyTs = now;
      this._refreshAdDay(now);
      this._refreshExchangeDay(now);
      this._refreshDaily(now);
      this.state.lastSeenTs = now;

      const snapshot = {
        version: 1,
        items: this.state.items.map(function (it) { return it ? it.level : null; }),
        energy: this.state.energy,
        heal: this.state.heal,
        unlockedCells: this.state.unlocked,
        maxLevel: this.state.maxLevel,
        adWatchToday: {
          date: this.state.adWatchToday.date,
          count: this.state.adWatchToday.count,
          lastAdTs: this.state.adWatchToday.lastAdTs || 0
        },
        energyAdToday: this.state.energyAdToday,
        energyAdDate: this.state.energyAdDate,
        energyAdLastTs: this.state.energyAdLastTs || 0,
        lastSeenTs: now,
        energyAccMs: Math.round(this.state.energyAccMs),
        shopLevel: this.state.shopLevel,
        shopExp: this.state.shopExp,
        shopExpCarry: this.state.shopExpCarry,
        staff: Object.assign({}, this.state.staff),
        orders: this.state.orders.map(function (o) {
          return {
            id: o.id,
            customerId: o.customerId,
            level: o.level,
            count: o.count,
            big: !!o.big,
            urgent: !!o.urgent,
            createdAt: o.createdAt,
            expiresAt: o.expiresAt,
            durationSec: o.durationSec
          };
        }),
        favorPoints: Object.assign({}, this.state.favorPoints),
        hearts: this.state.hearts,
        stars: this.state.stars,
        lastOrderTs: this.state.lastOrderTs,
        orderSeq: this.state.orderSeq,
        favorLevel: Object.assign({}, this.state.favorLevel),
        favorStories: Object.assign({}, this.state.favorStories),
        energyCapBonus: this.state.energyCapBonus,
        tickets: this.state.tickets,
        exchangeCount: this.state.exchangeCount,
        exchangeDate: this.state.exchangeDate,

        /* --- M6 --- */
        totalMerges: this.state.totalMerges,
        maxLevelReached: this.state.maxLevelReached,
        dexLevels: Array.from(this.state.dexLevels instanceof Set ? this.state.dexLevels : []),
        dexCount: this.state.dexCount,
        inviteCount: this.state.inviteCount,
        invitedCount: this.state.invitedCount,
        myInviteCode: this.state.myInviteCode,
        boundInvite: this.state.boundInvite,
        decor: Object.assign({}, this.state.decor),
        accessories: (function () {
          const raw = this.state.accessories;
          const out = {};
          if (!raw || typeof raw !== 'object') return out;
          Object.keys(raw).forEach(function (cid) {
            if (raw[cid] && typeof raw[cid] === 'object') out[cid] = Object.assign({}, raw[cid]);
          });
          return out;
        }.call(this)),
        favorTickets: this.state.favorTickets,
        claimedAch: Object.assign({}, this.state.claimedAch),
        claimedTasks: Object.assign({}, this.state.claimedTasks),
        signIndex: this.state.signIndex,
        lastSignDate: this.state.lastSignDate,
        todayDate: this.state.todayDate,
        todayMerges: this.state.todayMerges,
        todayDexGain: this.state.todayDexGain,
        todayAdsWatched: this.state.todayAdsWatched,

        /* --- M8 新手引导 --- */
        tutorialStep: this.state.tutorialStep,
        tutorialDone: this.state.tutorialDone,

        /* --- M21 小满导览 --- */
        tourDone: this.state.tourDone,

        /* --- M23 情境导演：已弹过的便签 id（对象浅拷贝） --- */
        directorSeen: Object.assign({}, this.state.directorSeen)
      };

      try {
        this.storage.setItem(CONFIG.SaveKey, JSON.stringify(snapshot));
        this.emit('save', { ts: now, snapshot: snapshot });
        return true;
      } catch (err) {
        this.storageAvailable = false;
        this.emit('save-error', { error: err });
        return false;
      }
    }

    load() {
      const now = Date.now();
      this._pendingOrderAlert = null;
      let raw = null;
      try { raw = this.storage.getItem(CONFIG.SaveKey); } catch (err) { raw = null; }

      if (!raw) {
        this.state = this._freshState(now);
        this._orderNextId = 0;
        this._lastTickTs = now;
        this._lastEnergyTs = now;
        this._spawnAccMs = 0;
        this._seedTutorialStart();
        this._changed('new-game', {});
        return { ok: false, reason: 'empty' };
      }

      let parsed = null;
      try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
      if (!parsed || typeof parsed !== 'object') {
        this.state = this._freshState(now);
        this._orderNextId = 0;
        this._lastTickTs = now;
        this._lastEnergyTs = now;
        this._spawnAccMs = 0;
        this._seedTutorialStart();
        this._changed('new-game', { reason: 'corrupt' });
        return { ok: false, reason: 'corrupt' };
      }

      const s = this._freshState(now);
      s.energyCapBonus = clampInt(parsed.energyCapBonus, 0, 20, 0);
      /* M25：先读原始体力，待 shopLevel 恢复后再按新上限 + 软顶收敛 */
      s.energy = clampInt(parsed.energy, 0, Number.MAX_SAFE_INTEGER, CONFIG.InitialEnergy);
      s.heal = clampInt(parsed.heal, 0, Number.MAX_SAFE_INTEGER, 0);
      s.unlocked = clampInt(parsed.unlockedCells, CONFIG.InitialUnlocked, CONFIG.BoardSize, CONFIG.InitialUnlocked);
      s.maxLevel = clampInt(parsed.maxLevel, 1, CONFIG.MaxLevel, 1);
      s.lastSeenTs = Number.isFinite(parsed.lastSeenTs) ? parsed.lastSeenTs : now;
      s.energyAccMs = Math.max(0, Number(parsed.energyAccMs) || 0);
      s.adWatchToday = this._normalizeAd(parsed.adWatchToday, now);
      /* M9：补体力广告独立计数/冷却；旧档从 adWatchToday 迁移 */
      const legacyAd = (parsed.adWatchToday && parsed.adWatchToday.date === dateKey(now))
        ? parsed.adWatchToday
        : null;
      s.energyAdDate = typeof parsed.energyAdDate === 'string' ? parsed.energyAdDate : dateKey(now);
      const rawEnergyCount = parsed.energyAdToday != null
        ? parsed.energyAdToday
        : (legacyAd ? legacyAd.count : 0);
      s.energyAdToday = clampInt(rawEnergyCount, 0, (Number(CONFIG.AdEnergyDailyLimit) > 0 ? Number(CONFIG.AdEnergyDailyLimit) : 1000000000), 0);
      s.energyAdLastTs = Number.isFinite(parsed.energyAdLastTs)
        ? Math.max(0, parsed.energyAdLastTs)
        : (legacyAd && Number.isFinite(legacyAd.lastAdTs) ? Math.max(0, legacyAd.lastAdTs) : 0);
      if (s.energyAdDate !== dateKey(now)) {
        s.energyAdDate = dateKey(now);
        s.energyAdToday = 0;
        s.energyAdLastTs = 0;
      }
      s.shopLevel = clampInt(parsed.shopLevel, 1, CONFIG.MaxShopLevel, 1);
      /* M25：旧档读档后按 shopLevel 重算上限；超上限按 3 管软顶收敛，不崩 */
      {
        const perLevel = Math.max(0, Number(CONFIG.EnergyPerShopLevel) || 0);
        const cap = CONFIG.MaxEnergy + (s.shopLevel - 1) * perLevel + s.energyCapBonus;
        const bars = Math.max(1, Number(CONFIG.EnergySoftCapBars) || 1);
        s.energy = clampInt(s.energy, 0, cap * bars, CONFIG.InitialEnergy);
      }
      s.shopExp = clampInt(parsed.shopExp, 0, Number.MAX_SAFE_INTEGER, 0);
      s.shopExpCarry = Number.isFinite(parsed.shopExpCarry) ? parsed.shopExpCarry : 0;
      s.staff = this._normalizeStaff(parsed.staff);
      s.hearts = clampInt(parsed.hearts, 0, Number.MAX_SAFE_INTEGER, 0);
      s.stars = clampInt(parsed.stars, 0, Number.MAX_SAFE_INTEGER, 0);
      s.favorPoints = this._normalizeFavorPoints(parsed.favorPoints);
      s.favorLevel = this._normalizeFavorLevels(parsed.favorLevel, s.favorPoints);
      s.favorStories = this._normalizeFavorStories(parsed.favorStories, s.favorLevel);
      s.tickets = clampInt(parsed.tickets, 0, Number.MAX_SAFE_INTEGER, 0);
      // M5：兑换次数按自然日重置
      s.exchangeDate = typeof parsed.exchangeDate === 'string' ? parsed.exchangeDate : dateKey(now);
      s.exchangeCount = clampInt(parsed.exchangeCount, 0, Number.MAX_SAFE_INTEGER, 0);
      if (s.exchangeDate !== dateKey(now)) {
        s.exchangeDate = dateKey(now);
        s.exchangeCount = 0;
      }

      /* M6：成就 / 任务 / 签到字段（旧档缺字段补 0） */
      s.totalMerges = clampInt(parsed.totalMerges, 0, Number.MAX_SAFE_INTEGER, 0);
      s.maxLevelReached = clampInt(parsed.maxLevelReached, 1, CONFIG.MaxLevel, s.maxLevel);
      s.maxLevel = Math.max(s.maxLevel, s.maxLevelReached);
      s.dexLevels = new Set();
      const rawDex = Array.isArray(parsed.dexLevels) ? parsed.dexLevels : [];
      for (let i = 0; i < rawDex.length; i++) {
        const lv = clampInt(rawDex[i], 1, CONFIG.MaxLevel, 0);
        if (lv) s.dexLevels.add(lv);
      }
      s.dexCount = s.dexLevels.size;
      s.inviteCount = clampInt(parsed.inviteCount, 0, Number.MAX_SAFE_INTEGER, 0);
      s.invitedCount = clampInt(parsed.invitedCount, 0, Number.MAX_SAFE_INTEGER, 0);
      /* M7：邀请码 / 绑定码 / 装饰（旧档缺字段补默认） */
      const savedCode = normalizeInviteCode(parsed.myInviteCode);
      s.myInviteCode = /^[A-Z0-9]{6}$/.test(savedCode) ? savedCode : generateInviteCode();
      s.boundInvite = normalizeInviteCode(parsed.boundInvite);
      s.decor = this._normalizeDecor(parsed.decor);
      s.accessories = this._normalizeAccessories(parsed.accessories);
      s.favorTickets = Math.max(0, Number(parsed.favorTickets) || 0);
      s.claimedAch = this._normalizeClaimed(parsed.claimedAch, CONFIG.Achievements);
      s.claimedTasks = this._normalizeClaimed(parsed.claimedTasks, null);
      s.signIndex = clampInt(parsed.signIndex, 0, CONFIG.SignDays, 0);
      s.lastSignDate = typeof parsed.lastSignDate === 'string' ? parsed.lastSignDate : '';
      s.todayDate = typeof parsed.todayDate === 'string' ? parsed.todayDate : dateKey(now);
      s.todayMerges = clampInt(parsed.todayMerges, 0, Number.MAX_SAFE_INTEGER, 0);
      s.todayDexGain = clampInt(parsed.todayDexGain, 0, Number.MAX_SAFE_INTEGER, 0);
      s.todayAdsWatched = clampInt(parsed.todayAdsWatched, 0, Number.MAX_SAFE_INTEGER, 0);

      /* M8：旧档没有引导字段 → 视为已完成，避免老玩家被重新引导 */
      if (!Object.prototype.hasOwnProperty.call(parsed, 'tutorialDone')) {
        s.tutorialDone = true;
        s.tutorialStep = 9;
      } else {
        s.tutorialDone = parsed.tutorialDone === true;
        s.tutorialStep = s.tutorialDone
          ? 9
          : clampInt(parsed.tutorialStep, 0, 9, 0);
      }

      /* M21：旧档没有导览字段 → 视为已看过（不强制弹出）；
       * 新档 _freshState 默认 false，首次进入自动触发导览 */
      if (!Object.prototype.hasOwnProperty.call(parsed, 'tourDone')) {
        s.tourDone = true;
      } else {
        s.tourDone = parsed.tourDone === true;
      }

      /* M23：情境导演已看过列表（旧档缺省 → 保持 {}，全部重新可弹） */
      if (parsed.directorSeen && typeof parsed.directorSeen === 'object') {
        const seen = {};
        Object.keys(parsed.directorSeen).forEach(function (k) {
          if (parsed.directorSeen[k] === true) seen[k] = true;
        });
        s.directorSeen = seen;
      }

      if (s.todayDate !== dateKey(now)) {
        s.todayDate = dateKey(now);
        s.todayMerges = 0;
        s.todayDexGain = 0;
        s.todayAdsWatched = 0;
        s.claimedTasks = {};
      }
      s.lastOrderTs = Number.isFinite(parsed.lastOrderTs) ? parsed.lastOrderTs : now;
      s.orderSeq = clampInt(parsed.orderSeq, 0, Number.MAX_SAFE_INTEGER, 0);
      this._orderNextId = 0;
      s.orders = this._normalizeOrders(parsed.orders, now);
      const maxSlots = s.shopLevel < CONFIG.OrderSlotsUnlockLevel
        ? CONFIG.OrderSlotsNewbie
        : CONFIG.OrderSlots;
      if (s.orders.length > maxSlots) s.orders.length = maxSlots;
      if (s.orders.length > 0 && s.orderSeq < 1) s.orderSeq = 1;
      this._normalizeShopExp(s);
      // M5：旧档按小屋等级补齐应有的棋盘解锁格（只增不减）
      s.unlocked = Math.max(s.unlocked, CONFIG.shopCellCapAt(s.shopLevel));

      // 读取棋盘快照；锁定格里的物品尝试挪到已解锁空格。
      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      const overflow = [];
      let localId = 0;

      for (let i = 0; i < CONFIG.BoardSize; i++) {
        const value = rawItems[i];
        const level = typeof value === 'number'
          ? value
          : (value && typeof value === 'object' ? value.level : 0);
        if (!Number.isInteger(level) || level < 1 || level > CONFIG.MaxLevel) continue;
        if (i < s.unlocked) {
          s.items[i] = { level: level, id: ++localId };
        } else {
          overflow.push(level);
        }
      }
      if (overflow.length) {
        for (let n = 0; n < overflow.length; n++) {
          let target = -1;
          for (let i = 0; i < s.unlocked; i++) {
            if (!s.items[i]) { target = i; break; }
          }
          if (target < 0) break;
          s.items[target] = { level: overflow[n], id: ++localId };
        }
      }

      const highest = this._highestLevelOf(s.items);
      if (highest > s.maxLevel) s.maxLevel = highest;
      s.maxLevelReached = Math.max(s.maxLevelReached, s.maxLevel);

      this.state = s;
      this._nextId = localId;

      /* M24：旧档兼容——棋盘上仍有 L1 时补记为已发现（旧版开局未记 L1） */
      let hasSeedItem = false;
      for (let i = 0; i < s.items.length; i++) {
        const item = s.items[i];
        if (item && item.level === 1) { hasSeedItem = true; break; }
      }
      if (hasSeedItem) this._recordDex(1, { silentToday: true });

      this._lastTickTs = now;
      this._lastEnergyTs = now;
      this._spawnAccMs = 0;
      this._autoMergeAccMs = 0;
      this._cleanupAccMs = 0;

      const offline = this._applyOfflineEnergy(now);
      this.pendingOffline = this._computeOfflineGift(s, now);
      this.checkAchievements();

      this._changed('load', { restored: true, offlineEnergy: offline, offlineGift: this.pendingOffline });
      return { ok: true, offlineEnergy: offline, offlineGift: this.pendingOffline };
    }

    _normalizeStaff(raw) {
      const staff = {};
      if (!raw || typeof raw !== 'object') return staff;
      const ids = Object.keys(CONFIG.StaffById);
      for (let i = 0; i < ids.length; i++) {
        if (raw[ids[i]] === true) staff[ids[i]] = true;
      }
      return staff;
    }

    /* M7：只保留合法的已购装饰 id */
    _normalizeDecor(raw) {
      const decor = {};
      if (!raw || typeof raw !== 'object') return decor;
      for (let i = 0; i < CONFIG.DecorDefs.length; i++) {
        const id = CONFIG.DecorDefs[i].id;
        if (raw[id] === true) decor[id] = true;
      }
      return decor;
    }

    /* M17：顾客穿戴饰品，只保留「合法顾客 × 合法饰品 × true」的记录（旧档缺字段补空） */
    _normalizeAccessories(raw) {
      const out = {};
      if (!raw || typeof raw !== 'object') return out;
      const ids = Object.keys(CONFIG.CustomerById);
      for (let i = 0; i < ids.length; i++) {
        const per = raw[ids[i]];
        if (!per || typeof per !== 'object') continue;
        const worn = {};
        for (let j = 0; j < CONFIG.AccessoryDefs.length; j++) {
          const accId = CONFIG.AccessoryDefs[j].id;
          if (per[accId] === true) worn[accId] = true;
        }
        if (Object.keys(worn).length) out[ids[i]] = worn;
      }
      return out;
    }

    /* M6：只保留值为 true 的领取记录；传 defs 时仅保留合法 id */
    _normalizeClaimed(raw, defs) {
      const out = {};
      if (!raw || typeof raw !== 'object') return out;
      let allowed = null;
      if (Array.isArray(defs)) {
        allowed = {};
        for (let i = 0; i < defs.length; i++) allowed[defs[i].id] = true;
      }
      Object.keys(raw).forEach(function (key) {
        if (raw[key] !== true) return;
        if (allowed && !allowed[key]) return;
        out[key] = true;
      });
      return out;
    }

    _normalizeFavorPoints(raw) {
      const favor = {};
      if (!raw || typeof raw !== 'object') return favor;
      const ids = Object.keys(CONFIG.CustomerById);
      for (let i = 0; i < ids.length; i++) {
        const v = raw[ids[i]];
        if (Number.isFinite(v) && v > 0) {
          /* M7：好感点保留小数（装饰加成），避免读档时被截断 */
          favor[ids[i]] = Math.round(v * 1000) / 1000;
        }
      }
      return favor;
    }

    /* 好感等级以「累计好感点」为准；存档值只作为下限兜底 */
    _normalizeFavorLevels(raw, points) {
      const levels = {};
      const ids = Object.keys(CONFIG.CustomerById);
      const maxLevel = CONFIG.FavorLevelThresholds.length;
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const derived = CONFIG.favorLevelFor((points && points[id]) || 0);
        const saved = raw && typeof raw === 'object'
          ? clampInt(raw[id], 0, maxLevel, 0)
          : 0;
        const level = Math.max(derived, saved);
        if (level > 0) levels[id] = level;
      }
      return levels;
    }

    /* 已解锁剧情：等级内的每一级都视为已解锁（兼容旧档 / 测试注入） */
    _normalizeFavorStories(raw, levels) {
      const stories = {};
      const ids = Object.keys(CONFIG.CustomerById);
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const level = (levels && levels[id]) || 0;
        if (level <= 0) continue;
        const saved = raw && typeof raw === 'object' ? raw[id] : null;
        const list = [];
        for (let lv = 1; lv <= level; lv++) {
          if (Array.isArray(saved)) {
            if (saved.indexOf(lv) >= 0) list.push(lv);
          } else if (saved && typeof saved === 'object') {
            if (saved[lv] === true || saved[String(lv)] === true) list.push(lv);
          } else {
            list.push(lv);
          }
        }
        if (list.length) stories[id] = list;
      }
      return stories;
    }

    /* 读档：只保留结构合法且未超时的订单 */
    _normalizeOrders(raw, now) {
      const list = [];
      if (!Array.isArray(raw)) return list;
      for (let i = 0; i < raw.length; i++) {
        const entry = raw[i];
        if (!entry || typeof entry !== 'object') continue;
        const def = CONFIG.CustomerById[entry.customerId];
        if (!def) continue;
        const level = clampInt(entry.level, 1, CONFIG.MaxLevel, 0);
        if (!level) continue;
        const expiresAt = Number(entry.expiresAt);
        if (!Number.isFinite(expiresAt) || expiresAt <= now) continue;
        const createdAt = Number.isFinite(entry.createdAt) ? entry.createdAt : now;
        const count = clampInt(entry.count, 1, CONFIG.CustomerBigOrderMax, 1);
        const urgent = !!entry.urgent;
        list.push({
          id: ++this._orderNextId,
          customerId: def.id,
          level: level,
          count: count,
          big: !!entry.big,
          urgent: urgent,
          createdAt: createdAt,
          expiresAt: expiresAt,
          durationSec: urgent ? CONFIG.UrgentOrderSec : CONFIG.OrderDurationSec
        });
      }
      return list;
    }

    /* 读档时把溢出经验自动结算成等级（可连升）。
     * M11：旧档 shopExp 原为“每合成 +1”口径，数值极小，静默保留即无害；
     * 新经验一律由 _addHeal 按疗愈值累计，读档恢复余额不补经验。 */
    _normalizeShopExp(s) {
      s.shopLevel = clampInt(s.shopLevel, 1, CONFIG.MaxShopLevel, 1);
      if (s.shopLevel >= CONFIG.MaxShopLevel) {
        s.shopExp = 0;
        s.shopExpCarry = 0;
        return;
      }
      let guard = 0;
      while (s.shopLevel < CONFIG.MaxShopLevel && guard < CONFIG.MaxShopLevel) {
        const need = CONFIG.shopExpToNext(s.shopLevel);
        if (s.shopExp < need) break;
        s.shopExp -= need;
        s.shopLevel += 1;
        guard += 1;
      }
      if (s.shopLevel >= CONFIG.MaxShopLevel) {
        s.shopExp = 0;
        s.shopExpCarry = 0;
      }
    }

    /* 离线礼物（对齐 ref/State.SettleOfflineGift）：按整小时补原料，
     * 不足 1 小时但满 30 分钟给 1 份甜头；副店长 ×2 后封顶 OfflineGiftMax（上限不随副店长放大） */
    _computeOfflineGift(s, now) {
      const seen = Number.isFinite(s.lastSeenTs) ? s.lastSeenTs : now;
      const seconds = Math.max(0, Math.floor((now - seen) / 1000));
      const hours = Math.floor(seconds / 3600);
      let count = hours * CONFIG.OfflineGiftPerHour;
      if (count <= 0 && seconds < 1800) return null; // 不足 30 分钟：无礼物
      if (count <= 0) count = 1;                     // 满 30 分钟但不足 1 小时：补 1 份

      const mult = (s.staff && s.staff.deputy) ? CONFIG.OfflineDeputyMultiplier : 1;
      count = Math.min(count * mult, CONFIG.OfflineGiftMax);
      return { seconds: seconds, count: count, multiplier: mult };
    }

    /* 收下离线礼物：尽量塞进已解锁空格 */
    collectOffline() {
      const gift = this.pendingOffline;
      if (!gift || gift.count <= 0) {
        return { ok: false, reason: 'none' };
      }

      const s = this.state;
      let placed = 0;
      for (let n = 0; n < gift.count; n++) {
        let target = -1;
        for (let i = 0; i < s.unlocked; i++) {
          if (!s.items[i]) { target = i; break; }
        }
        if (target < 0) break;
        s.items[target] = { level: 1, id: ++this._nextId };
        placed += 1;
      }

      this.pendingOffline = null;
      this.save();
      const leftover = gift.count - placed;
      this._changed('offline-collect', {
        placed: placed,
        requested: gift.count,
        leftover: leftover,
        seconds: gift.seconds
      });
      return {
        ok: true,
        placed: placed,
        requested: gift.count,
        leftover: leftover,
        seconds: gift.seconds
      };
    }

    _normalizeAd(raw, now) {
      const today = dateKey(now);
      const ad = { date: today, count: 0, lastAdTs: 0 };
      if (raw && typeof raw === 'object' && raw.date === today) {
        ad.count = clampInt(raw.count, 0, 999, 0);
        ad.lastAdTs = Number.isFinite(raw.lastAdTs) ? Math.max(0, raw.lastAdTs) : 0;
      }
      return ad;
    }

    _highestLevelOf(items) {
      let max = 0;
      for (let i = 0; i < items.length; i++) {
        if (items[i] && items[i].level > max) max = items[i].level;
      }
      return max;
    }

    _applyOfflineEnergy(now) {
      const s = this.state;
      const cap = this.maxEnergy();
      let acc = Math.max(0, s.energyAccMs || 0) + Math.max(0, now - (s.lastSeenTs || now));

      if (s.energy >= cap) {
        s.energyAccMs = 0;
        return 0;
      }

      const interval = CONFIG.EnergyRegenSeconds * MS;
      const gainedIntervals = Math.floor(acc / interval);
      let gained = 0;

      if (gainedIntervals > 0) {
        const before = s.energy;
        s.energy = Math.min(cap, s.energy + gainedIntervals);
        gained = s.energy - before;
        acc -= gainedIntervals * interval;
      }

      if (s.energy >= cap) acc = 0;
      s.energyAccMs = Math.max(0, acc);
      return gained;
    }

    reset() {
      try { this.storage.removeItem(CONFIG.SaveKey); } catch (err) { /* ignore */ }
      const now = Date.now();
      this.state = this._freshState(now);
      this._nextId = 0;
      this._orderNextId = 0;
      this._lastTickTs = now;
      this._lastEnergyTs = now;
      this._spawnAccMs = 0;
      this._autoMergeAccMs = 0;
      this._cleanupAccMs = 0;
      this.pendingOffline = null;
      if (this._adTimer) root.clearTimeout(this._adTimer);
      this._adTimer = null;
      this._pendingAd = null;
      this._adToken += 1;
      this._rescueUsedSession = 0;
      this._pendingOrderAlert = null;
      this._seedTutorialStart();
      this.save();
      this._changed('reset', {});
      return { ok: true };
    }

    /* ---------- M8 新手引导 ---------- */
    advanceTutorial() {
      const s = this.state;
      if (s.tutorialDone) return { ok: false, reason: 'done', step: 9 };
      if (s.tutorialStep >= 9) {
        s.tutorialDone = true;
        this.save();
        this._changed('tutorial', { step: 9, done: true, finished: true });
        return { ok: true, step: 9, done: true };
      }
      s.tutorialStep = Math.min(9, s.tutorialStep + 1);
      this.save();
      this._changed('tutorial', { step: s.tutorialStep, done: false });
      return { ok: true, step: s.tutorialStep, done: false };
    }

    skipTutorial() {
      const s = this.state;
      s.tutorialStep = 9;
      s.tutorialDone = true;
      this.save();
      this._changed('tutorial', { step: 9, done: true, skipped: true });
      return { ok: true, step: 9, done: true, skipped: true };
    }

    resetTutorial() {
      const s = this.state;
      s.tutorialStep = 0;
      s.tutorialDone = false;
      this._seedTutorialStart();
      this.save();
      this._changed('tutorial', { step: 0, done: false, reset: true });
      return { ok: true, step: 0, done: false };
    }

    /* ---------- M21 小满导览 ---------- */
    /* 看完或跳过导览后调用：tourDone=true，不再自动弹出（回看入口仍可重播） */
    finishTour() {
      const s = this.state;
      if (s.tourDone) return { ok: true, done: true, already: true };
      s.tourDone = true;
      this.save();
      this._changed('tour', { done: true, finished: true });
      return { ok: true, done: true };
    }

    /* ---------- M23 情境导演 ---------- */
    /* 某便签是否已弹出过（每次只弹一次） */
    directorIsSeen(id) {
      const seen = this.state.directorSeen;
      return !!(seen && seen[id]);
    }

    /* 标记便签已看过并持久化（游戏内「知道了」/「去看看」都会调用） */
    directorMarkSeen(id) {
      const s = this.state;
      if (!s.directorSeen || typeof s.directorSeen !== 'object') s.directorSeen = {};
      if (s.directorSeen[id]) return false;
      s.directorSeen[id] = true;
      this.save();
      this._changed('director', { id: id, seen: true });
      return true;
    }

    /* 测试钩子：批量标记（不触发 change 事件） */
    directorMarkSeenBulk(ids) {
      const s = this.state;
      if (!s.directorSeen || typeof s.directorSeen !== 'object') s.directorSeen = {};
      (Array.isArray(ids) ? ids : []).forEach(function (id) {
        if (id) s.directorSeen[id] = true;
      });
      this.save();
      return Object.assign({}, s.directorSeen);
    }

    /* 调试/测试用：状态快照（不含内部 id） */
    snapshot() {
      return {
        items: this.state.items.map(function (it) { return it ? { level: it.level } : null; }),
        energy: this.state.energy,
        heal: this.state.heal,
        unlocked: this.state.unlocked,
        maxLevel: this.state.maxLevel,
        selected: this.state.selected,
        adWatchToday: Object.assign({}, this.state.adWatchToday),
        energyAdToday: this.state.energyAdToday,
        energyAdDate: this.state.energyAdDate,
        energyAdLastTs: this.state.energyAdLastTs,
        energyAccMs: Math.round(this.state.energyAccMs),
        shopLevel: this.state.shopLevel,
        shopExp: this.state.shopExp,
        shopExpCarry: this.state.shopExpCarry,
        staff: Object.assign({}, this.state.staff),
        orders: this.state.orders.map(function (o) { return Object.assign({}, o); }),
        favorPoints: Object.assign({}, this.state.favorPoints),
        hearts: this.state.hearts,
        stars: this.state.stars,
        lastOrderTs: this.state.lastOrderTs,
        orderSeq: this.state.orderSeq,
        favorLevel: Object.assign({}, this.state.favorLevel),
        favorStories: Object.assign({}, this.state.favorStories),
        energyCapBonus: this.state.energyCapBonus,
        tickets: this.state.tickets,
        exchangeCount: this.state.exchangeCount,
        exchangeDate: this.state.exchangeDate,
        totalMerges: this.state.totalMerges,
        maxLevelReached: this.state.maxLevelReached,
        dexLevels: Array.from(this.state.dexLevels instanceof Set ? this.state.dexLevels : []),
        dexCount: this.state.dexCount,
        inviteCount: this.state.inviteCount,
        invitedCount: this.state.invitedCount,
        myInviteCode: this.state.myInviteCode,
        boundInvite: this.state.boundInvite,
        decor: Object.assign({}, this.state.decor),
        accessories: (function () {
          const raw = this.state.accessories;
          const out = {};
          if (!raw || typeof raw !== 'object') return out;
          Object.keys(raw).forEach(function (cid) {
            if (raw[cid] && typeof raw[cid] === 'object') out[cid] = Object.assign({}, raw[cid]);
          });
          return out;
        }.call(this)),
        favorTickets: this.state.favorTickets,
        claimedAch: Object.assign({}, this.state.claimedAch),
        claimedTasks: Object.assign({}, this.state.claimedTasks),
        signIndex: this.state.signIndex,
        lastSignDate: this.state.lastSignDate,
        todayDate: this.state.todayDate,
        todayMerges: this.state.todayMerges,
        todayDexGain: this.state.todayDexGain,
        todayAdsWatched: this.state.todayAdsWatched,
        tutorialStep: this.state.tutorialStep,
        tutorialDone: this.state.tutorialDone,
        directorSeen: Object.assign({}, this.state.directorSeen),
        maxEnergy: this.maxEnergy(),
        pendingOffline: this.pendingOffline ? Object.assign({}, this.pendingOffline) : null
      };
    }
  }

  /* ---------------- 实例 & 测试钩子 ---------------- */
  const game = new Game();
  root.GameEngine = Game;
  root.__game = game;

  // 测试钩子要求的方法都已作为实例方法暴露：
  // state / spawn() / select(idx) / merge(a,b) / addEnergy(n)
  // unlockCell() / convertTop() / save() / load() / reset()
  // M5: exchangeHealToEnergy() / exchangePrice() / shopTitle() / expToNext()
  //     / shopNextCellDelta()
  // M6: checkAchievements() / claimTask(id) / doSign() / watchTaskVideo()
  //     state.totalMerges / todayMerges / dexCount / signIndex / favorTickets
  //     / claimedAch / claimedTasks
  // M8: state.tutorialStep / tutorialDone
  //     / advanceTutorial() / skipTutorial() / resetTutorial() / finishTour()
})(typeof window !== 'undefined' ? window : globalThis);
