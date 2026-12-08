/* ============================================================
 * 暖香小屋 H5 · M7 配置（唯一数值真源）
 * 数值来自 00-spec / 04-build-M4 / 05-build-M5 / 06-build-M6 / 07-build-M7 / ref/Config.lua。
 * 这里只放数据与纯函数，不碰 DOM。
 * 后续 TODO：广告 SDK（M9）、美术替换（M10）。
 * ============================================================ */
(function (root) {
  'use strict';

  /* ---------- i18n 小字典 ----------
   * key 用英文；每个 key 默认英文值（en），中文（zh）并存。
   * 玩家文案统一从这里取，不要散落在 ui.js。
   */
  const STRINGS = {
    appTitle:        { en: 'Fragrant Cottage', zh: '暖香小屋' },
    appTagline:      { en: 'Blend a little calm, one scent at a time.', zh: '把一缕香气，合成一场疗愈' },
    langButton:      { en: '中文', zh: 'EN' },

    energy:          { en: 'Energy', zh: '体力' },
    heal:            { en: 'Heal', zh: '疗愈值' },
    bestLevel:       { en: 'Best', zh: '最高级' },
    levelShort:      { en: 'Lv.{level}', zh: 'Lv.{level}' },
    energyNext:      { en: '+1 in {s}s', zh: '{s}秒后 +1' },
    energyFull:      { en: 'Full', zh: '已满' },
    healUnit:        { en: 'heal', zh: '疗愈值' },
    healSub:         { en: 'Merge & discover', zh: '合成即可获得' },
    cellEmpty:       { en: 'Empty cell', zh: '空格子' },

    boardTitle:      { en: 'Merging Table', zh: '香氛合成台' },
    boardEyebrow:    { en: 'Scent Atelier', zh: 'Scent Atelier' },
    boardSubtitle:   { en: 'Tap two matching items to merge', zh: '点两个相同物品即可合成' },
    boardFree:       { en: '{free} free', zh: '空格 {free}' },
    boardUnlocked:   { en: 'Unlocked {unlocked}/{total}', zh: '已解锁 {unlocked}/{total}' },
    boardFull:       { en: 'Board is full — merge or convert something.', zh: '棋盘已满，合成或转化腾出空格吧。' },
    cellLocked:      { en: 'This cell is locked.', zh: '这个格子还没有解锁。' },

    unlockButton:    { en: 'Unlock cell', zh: '解锁格子' },
    unlockAll:       { en: 'All unlocked', zh: '全部已解锁' },
    unlockNeed:      { en: 'Need {cost} heal', zh: '需要 {cost} 疗愈值' },
    unlockSuccess:   { en: 'New cell unlocked (−{cost} heal)', zh: '解锁新格子（−{cost} 疗愈值）' },
    unlockNoHeal:    { en: 'Not enough heal. Need {cost}.', zh: '疗愈值不够，需要 {cost}。' },
    unlockedAll:     { en: 'Every cell is already unlocked.', zh: '所有格子都已解锁。' },

    adButton:        { en: 'Watch ad +15 energy', zh: '看广告 +15 体力' },
    adToday:         { en: 'Today {used}/{limit}', zh: '今日 {used}/{limit}' },
    adCooldown:      { en: 'Ready in {s}s', zh: '{s}秒后可再看' },
    adFull:          { en: 'Energy is full', zh: '体力已满' },
    adLimit:         { en: 'Daily ad limit reached', zh: '今日补偿已达上限' },
    adEnergyLimit:   { en: 'Daily energy ad limit reached', zh: '今日补偿已达上限' },
    adSuccess:       { en: '+{n} energy', zh: '体力 +{n}' },
    adBusy:          { en: 'An ad is playing…', zh: '广告播放中，请稍候…' },
    adEnergySuccess: { en: '+{n} energy', zh: '体力 +{n}' },
    adOfflineSuccess:{ en: 'Offline gift doubled: {count} ingredients', zh: '离线礼物翻倍：{count} 份原料' },
    adConvertSuccess:{ en: 'Conversion doubled: +{heal} heal', zh: '双倍疗愈！+{heal} 疗愈值' },
    adRescueSuccess: { en: 'Cleared {n} lowest-level ingredients', zh: '已清掉 {n} 份最低级原料' },
    adTicketSuffix:  { en: ' · 🎟️ +{n}', zh: ' · 🎟️ +{n}' },
    adTicketOnly:    { en: 'Ad reward claimed · 🎟️ +{tickets}', zh: '广告奖励已领取 · 🎟️ +{tickets}' },
    adTicketMax:     { en: 'Ad tickets are full ({cap})', zh: '广告券已达上限（{cap}）' },
    adNoTop:         { en: 'No Scent of Healing on the board yet.', zh: '棋盘上还没有「疗愈之香」。' },
    adNoGift:        { en: 'No offline gift to double right now.', zh: '现在没有可翻倍的离线礼物。' },
    adGiftDoubled:   { en: 'This offline gift is already doubled.', zh: '这份离线礼物已经翻倍过了。' },
    adNoNeed:        { en: 'The board still has room — no rescue needed.', zh: '棋盘还有空间，不需要救急。' },
    adRescueUsed:    { en: 'Rescue already used this session. Refresh to reset.', zh: '本次打开页面已用过救急清场，刷新后重置。' },
    adTaskDone:      { en: 'You already watched a video today.', zh: '今天已经看过视频啦。' },
    adRemaining:     { en: '{left}/{limit} left today', zh: '今日剩余 {left}/{limit}' },

    hintIdle:        { en: 'Tap an item to select it, then tap a matching one.', zh: '点一个物品选中，再点另一个同级的合成。' },
    hintSelected:    { en: 'Selected {name}. Tap another {name}.', zh: '已选中「{name}」，再点一个同级的即可合成。' },
    hintFull:        { en: 'No empty cell. Merge or convert the Scent of Healing.', zh: '没有空格了，合成或转化「疗愈之香」吧。' },
    hintTop:         { en: 'Tap the Scent of Healing to convert it into {heal} heal.', zh: '点「疗愈之香」可转化为 {heal} 疗愈值。' },
    hintEnergyLow:   { en: 'Low energy — it regenerates over time.', zh: '体力不多了，会随时间慢慢恢复。' },

    energyBlocked:   { en: 'Not enough energy. Wait a moment or watch an ad.', zh: '体力不足，稍等或看广告' },
    invalidLevel:    { en: 'Pick two items of the same level.', zh: '要两个同级的物品才能合成。' },
    invalidEmpty:    { en: 'That cell is empty.', zh: '这个格子是空的。' },
    invalidTop:      { en: 'The Scent of Healing is already complete.', zh: '「疗愈之香」已经是最高级了。' },

    mergeFirst:      { en: 'New discovery: {name}! +{heal} heal', zh: '首次合成「{name}」！+{heal} 疗愈值' },
    mergeGain:       { en: '+{heal} heal', zh: '+{heal} 疗愈值' },
    convertSuccess:  { en: 'Scent of Healing converted: +{heal} heal', zh: '「疗愈之香」已转化：+{heal} 疗愈值' },
    convertNone:     { en: 'No Scent of Healing on the board yet.', zh: '棋盘上还没有「疗愈之香」。' },
    convertChoiceTitle: { en: 'Convert the Scent of Healing', zh: '转化「疗愈之香」' },
    convertChoiceBody:  { en: 'Convert now for {heal} heal, or watch an ad to double this conversion.', zh: '现在转化可得 {heal} 疗愈值，也可以看广告让本次转化翻倍。' },
    convertNormal:      { en: 'Convert +{heal}', zh: '直接转化 +{heal}' },
    convertAdDouble:    { en: '▶ Ad ×2 +{heal}', zh: '▶ 看广告双倍 +{heal}' },

    saveOk:          { en: 'Saved {time}', zh: '已自动保存 {time}' },
    saveUnavailable: { en: 'Local saves unavailable', zh: '本地存档不可用' },
    restored:        { en: 'Welcome back — progress restored.', zh: '欢迎回来，进度已恢复。' },
    newGame:         { en: 'A fresh start. Tap two matching items!', zh: '新的开始，点两个相同物品试试吧！' },

    resetButton:     { en: 'Reset save', zh: '重置存档' },
    resetTitle:      { en: 'Reset your save?', zh: '重置存档？' },
    resetBody:       { en: 'This clears the board, energy, heal, unlocks and ad count. It cannot be undone.', zh: '这会清空棋盘、体力、疗愈值、解锁进度和广告次数，且无法恢复。' },
    cancel:          { en: 'Cancel', zh: '取消' },
    confirmReset:    { en: 'Reset', zh: '确认重置' },
    resetDone:       { en: 'Save reset. A fresh cottage awaits.', zh: '存档已重置，小屋焕然一新。' },

    chainTitle:      { en: 'Fragrance Chain', zh: '香氛图鉴' },
    chainLocked:     { en: 'Undiscovered', zh: '未发现' },
    chainProgress:   { en: '{found}/{total} discovered', zh: '已发现 {found}/{total}' },
    close:           { en: 'Close', zh: '关闭' },

    autoSaveNote:    { en: 'Progress saves automatically', zh: '进度自动保存在本机' },
    m1Note:          { en: 'M2 · staff & offline', zh: 'M2 · 店员与离线' },

    /* --- M2 小屋等级 --- */
    shopLevelLine:   { en: '🏠 Cottage Lv.{level}', zh: '🏠 小屋 Lv.{level}' },
    shopExpText:     { en: '{exp} / {next} XP', zh: '{exp} / {next} 经验' },
    shopMax:         { en: 'Max level', zh: '已满级' },
    shopLevelUp:     { en: 'Cottage upgraded! Lv.{level} {title}', zh: '小屋升级！Lv.{level} {title}' },

    /* --- M5 小屋等级深化 / 疗愈值兑换体力 --- */
    /* M19：商店页移除，删除面板专用键（shopPanelEyebrow/shopPanelTitle/shopTitleLabel/
     * shopExpLabel/shopLevelBadge/shopCellsText/shopCellNext/shopCellFull/shopCellMax）。 */
    exchangeTitle:   { en: 'Heal → Energy', zh: '疗愈值兑换体力' },
    exchangePriceLine: { en: '{cost} heal → +{gain} energy', zh: '{cost} 疗愈值 → +{gain} 体力' },
    exchangeToday:   { en: 'Today: {n} exchange(s)', zh: '今日已兑换 {n} 次' },
    exchangeButton:  { en: 'Exchange', zh: '兑换体力' },
    exchangeSuccess: { en: 'Exchanged! +{n} energy', zh: '兑换成功，+{n}体力' },
    exchangeNoHeal:  { en: 'Not enough heal — need {cost}.', zh: '疗愈值不够，需要 {cost}。' },
    exchangeFull:    { en: 'Energy is full.', zh: '体力已满。' },
    exchangeToggle:  { en: '⚡ Heal → Energy', zh: '⚡ 兑换体力' },
    exchangeNextHint: { en: 'Next: {cost} heal', zh: '下次：{cost} 疗愈值' },
    dexCollapse:     { en: 'Collapse', zh: '收起' },

    /* --- M2 员工 --- */
    staffTitle:      { en: 'Staff', zh: '员工' },
    staffEyebrow:    { en: 'Cottage Team', zh: 'Cottage Team' },
    staffFound:      { en: '{hired}/{total} hired', zh: '已招募 {hired}/{total}' },
    staffOnDuty:     { en: 'On duty', zh: '在岗' },
    staffVacant:     { en: 'Open', zh: '待招募' },
    staffHire:       { en: 'Hire', zh: '招募' },
    staffFastHire:   { en: 'Quick hire', zh: '快速招募' },
    staffFastCost:   { en: '🎟️{tickets} · −{heal} heal', zh: '🎟️{tickets} · −{heal} 疗愈值' },
    staffCostHeal:   { en: '{cost} heal', zh: '{cost} 疗愈值' },
    staffProgress:   { en: '{have}/{need} heal', zh: '{have}/{need} 疗愈值' },
    staffNeedLevel:  { en: 'Requires Cottage Lv.{level}', zh: '需要小屋达到 Lv.{level}' },
    staffNeedHeal:   { en: 'Not enough heal — need {cost}.', zh: '疗愈值不够，需要 {cost}。' },
    staffNeedTickets:{ en: 'Not enough ad tickets — need {need}, have {have}.', zh: '广告券不够，需要 {need} 张（当前 {have}）。' },
    staffAlready:    { en: 'Already on duty.', zh: '已经在岗啦。' },
    staffHiredToast: { en: '{name} joined the cottage!', zh: '{name} 加入了小屋！' },
    staffAutoMerge:  { en: 'Mia auto-merged a {name}.', zh: '小满自动合成了一对「{name}」。' },
    staffCleanup:    { en: 'Hattie tidied 1 ingredient (+{heal} heal).', zh: '王婶收走了 1 个原料（+{heal} 疗愈值）。' },

    /* --- M2 剧情弹窗 --- */
    storyPrev:       { en: 'Back', zh: '上一条' },
    storyNext:       { en: 'Next', zh: '下一条' },
    storyDone:       { en: 'Welcome aboard', zh: '欢迎加入' },

    /* --- M2 离线礼物 --- */
    offlineTitle:    { en: 'Offline Gift', zh: '离线礼物' },
    offlineBody:     { en: 'You were away for {minutes} min. The cottage saved {count} ingredients for you.', zh: '你离开了 {minutes} 分钟，小屋为你留了 {count} 份原料。' },
    offlineBodyDouble: { en: 'You were away for {minutes} min. Sam kept things running — {count} ingredients saved (×2).', zh: '你离开了 {minutes} 分钟。副店长替你照看，收到 {count} 份原料（×2）。' },
    offlineBodyAdDoubled: { en: 'Gift doubled! {minutes} min away — {count} ingredients are ready to collect.', zh: '礼物已翻倍！离开 {minutes} 分钟，共 {count} 份原料待领取。' },
    offlineCollect:  { en: 'Collect', zh: '收下' },
    offlineAdDouble: { en: '▶ Watch ad ×2', zh: '▶ 看广告 ×2 领取' },
    offlineAdDoubled:{ en: 'Doubled ×2 ✓', zh: '已翻倍 ×2 ✓' },
    offlineCollected:{ en: 'Collected {placed} ingredients.', zh: '收下了 {placed} 份原料。' },
    offlineLeftover: { en: 'Board is full: {left} ingredients stayed behind.', zh: '棋盘放不下了，还有 {left} 份原料没塞进去。' },
    offlineNone:     { en: 'No offline gift right now.', zh: '现在没有离线礼物。' },

    /* --- M9 FakeAd --- */
    fakeAdTitle:     { en: 'Ad playing…', zh: '广告播放中…' },
    fakeAdSponsor:   { en: 'Cottage Sponsor · Simulated ad', zh: '小屋赞助 · 模拟广告' },
    fakeAdNote:      { en: 'The reward is granted automatically when it ends.', zh: '广告结束后会自动发放奖励。' },
    fakeAdCountdown: { en: '(0:{s})', zh: '(0:{s})' },
    rescueButton:    { en: '▶ Ad · clear 3', zh: '▶ 看广告·救急清场' },
    rescueSub:       { en: 'Remove 3 lowest ingredients', zh: '移除 3 份最低级原料' },
    rescueUsed:      { en: 'Used this session', zh: '本局已使用' },

    /* --- M3 顾客订单 --- */
    m3Note:          { en: 'M3 · guests & orders', zh: 'M3 · 顾客与订单' },
    customerTitle:   { en: 'Guests', zh: '顾客' },
    customerEyebrow: { en: 'Guests & Orders', zh: 'Guests & Orders' },
    heartsLabel:     { en: 'Hearts', zh: '心意' },
    starsLabel:      { en: 'Stardust', zh: '星砂' },
    orderEmpty:      { en: 'Waiting for a guest…', zh: '等待顾客…' },
    orderEmptyHint:  { en: 'A new guest will arrive soon.', zh: '下一位顾客正在路上。' },
    orderSlotLocked: { en: 'Second order slot opens at Cottage Lv.3', zh: '小屋 Lv.3 解锁第二个订单位' },
    orderDemand:     { en: '{count}× {name}', zh: '{count}× {name}' },
    orderReady:      { en: 'Ready to deliver', zh: '可以交付' },
    orderMissing:    { en: 'Need {n} more', zh: '还差 {n} 件' },
    orderNeedMore:   { en: 'Need {n} more {name} (Lv.{level})', zh: '还差 {n} 件「{name}」(Lv.{level})' },
    orderDeliver:    { en: 'Deliver', zh: '交付' },
    orderUrgent:     { en: 'Urgent ×2', zh: '急单 ×2' },
    orderBig:        { en: 'Big order', zh: '大单' },
    orderExpired:    { en: 'The guest left.', zh: '顾客离开了' },
    orderFavor:      { en: 'Favor Lv.{level}', zh: '好感 Lv.{level}' },
    orderFavorShort: { en: '❤ ×{n}', zh: '❤ ×{n}' },
    orderTimeLeft:   { en: '{time} left', zh: '剩余 {time}' },

    /* --- M4 好感剧情 / 顾客档案 --- */
    m4Note:          { en: 'M4 · bonds & portraits', zh: 'M4 · 好感与立绘' },
    favorEyebrow:    { en: 'Guest Bonds', zh: 'Guest Bonds' },
    favorTitle:      { en: 'Guest Files', zh: '顾客档案' },
    favorCount:      { en: '{found}/{total} stories', zh: '已解锁 {found}/{total} 段剧情' },
    favorHearts:     { en: '❤ ×{n}', zh: '❤ ×{n}' },
    favorProgress:   { en: '{have}/{need} favor', zh: '{have}/{need} 好感点' },
    favorMax:        { en: 'Bond maxed out', zh: '好感已满级' },
    favorNext:       { en: '{n} to Lv.{level}', zh: '再 {n} 点升 Lv.{level}' },
    favorStory:      { en: 'Lv.{level} story', zh: 'Lv.{level} 剧情' },
    favorLocked:     { en: 'Locked', zh: '未解锁' },
    favorReplay:     { en: 'Replay', zh: '回看' },
    favorReplayHint: { en: 'Tap an unlocked story to replay it.', zh: '点击已解锁剧情可回看。' },
    favorStoryTitle: { en: 'Bond Story', zh: '好感剧情' },
    favorLevelUp:    { en: '{name} bond reached Lv.{level}!', zh: '{name} 好感提升到 Lv.{level}！' },
    favorReplayLabel:{ en: 'Replay unlocked story', zh: '已解锁剧情 · 回看' },
    favorRewardTitle:{ en: 'Level reward', zh: '升级奖励' },
    favorRewardHeal: { en: '+{n} heal', zh: '+{n} 疗愈值' },
    favorRewardTicket:{ en: '+{n} ticket', zh: '+{n} 广告券' },
    favorRewardTicketPlural:{ en: '+{n} tickets', zh: '+{n} 广告券' },
    favorRewardEnergy:{ en: 'Max Energy +{n}', zh: '体力上限 +{n}' },
    favorNextStory:  { en: 'Next guest', zh: '下一位' },
    favorClose:      { en: 'Close', zh: '关闭' },
    ticketsLabel:    { en: 'Tickets', zh: '广告券' },

    /* --- M6 任务 / 成就 / 签到 --- */
    m6Note:          { en: 'M6 · quests & check-in', zh: 'M6 · 任务与签到' },
    tabCottage:      { en: '🏡 Cottage', zh: '🏡 小屋' },
    tabMerge:        { en: '🧪 Merge', zh: '🧪 合成' },
    tabStaff:        { en: '👩‍🍳 Staff', zh: '👩‍🍳 员工' },
    tabCustomers:    { en: '🛎️ Guests', zh: '🛎️ 顾客' },
    tabFavor:        { en: '💞 Bonds', zh: '💞 好感' },
    tabTasks:        { en: '🎯 Quests', zh: '🎯 任务' },
    taskEyebrow:     { en: 'Daily Rituals', zh: 'Daily Rituals' },
    taskTitle:       { en: 'Quests', zh: '任务' },
    achTitle:        { en: 'Achievements', zh: '成就' },
    achSub:          { en: '{done}/{total} unlocked', zh: '已达成 {done}/{total}' },
    achDone:         { en: 'Unlocked', zh: '已达成' },
    achReward:       { en: '+{n} heal', zh: '+{n} 疗愈值' },
    achProgress:     { en: '{n}/{target}', zh: '{n}/{target}' },
    achToast:        { en: 'Achievement unlocked: {name} · +{heal} heal', zh: '成就解锁：{name} · +{heal} 疗愈值' },

    dailyTitle:      { en: 'Daily Quests', zh: '每日任务' },
    dailySub:        { en: 'Resets every day', zh: '每天自然日重置' },
    dailyProgress:   { en: '{n}/{target}', zh: '{n}/{target}' },
    dailyClaim:      { en: 'Claim', zh: '领取' },
    dailyClaimed:    { en: 'Claimed', zh: '已领取' },
    dailyIncomplete: { en: 'In progress', zh: '未完成' },
    dailyWatch:      { en: '▶ Watch', zh: '▶ 看视频' },
    dailyWatchDone:  { en: 'Watched', zh: '已观看' },
    dailyReward:     { en: 'Reward', zh: '奖励' },
    taskClaimToast:  { en: 'Quest reward: {reward}', zh: '任务奖励：{reward}' },
    taskIncomplete:  { en: 'Quest is not finished yet.', zh: '任务还没完成哦。' },
    taskAlready:     { en: 'Already claimed today.', zh: '今天已经领取过了。' },
    taskAdToast:     { en: 'Video watched — quest progress +1.', zh: '看完视频，任务进度 +1。' },

    signTitle:       { en: '28-Day Check-in', zh: '28 天签到' },
    signProgress:    { en: 'Signed {n}/{total} days', zh: '已签到 {n}/{total} 天' },
    signReady:       { en: 'Ready to check in', zh: '今日可签到' },
    signSignedToday: { en: 'Checked in today', zh: '今天已签到' },
    signDone:        { en: 'All 28 days complete — a new round starts tomorrow.', zh: '已签完 28 天，明天开启新一轮。' },
    signButton:      { en: 'Check in · Day {day}', zh: '签到 · 第 {day} 天' },
    signButtonDone:  { en: 'All done', zh: '已签完' },
    signNext:        { en: 'Day {day}: {reward}', zh: '第 {day} 天：{reward}' },
    signSuccess:     { en: 'Day {day} check-in: {reward}', zh: '第 {day} 天签到成功：{reward}' },
    signAlready:     { en: 'Already checked in today.', zh: '今天已经签到过啦。' },
    signFinished:    { en: 'All 28 days are complete. See you tomorrow!', zh: '28 天已经签完啦，明天再来开启新一轮吧！' },
    signFavor:       { en: 'Favor coupon', zh: '好感券' },
    signLegend:      { en: '💗 Heal · 🎟️ Ad ticket · 🎁 Favor coupon', zh: '💗 疗愈值 · 🎟️ 广告券 · 🎁 好感券' },
    favorTicketsLabel: { en: 'Favor coupons', zh: '好感券' },
    rewardHealText:  { en: '+{n} heal', zh: '+{n} 疗愈值' },
    rewardTicketText:{ en: '+{n} ticket', zh: '+{n} 广告券' },
    rewardTicketPlural:{ en: '+{n} tickets', zh: '+{n} 广告券' },
    rewardFavorText: { en: '+{n} favor coupon', zh: '+{n} 好感券' },
    rewardFavorPlural:{ en: '+{n} favor coupons', zh: '+{n} 好感券' },

    /* --- M7 邀请 / 装饰 --- */
    m7Note:          { en: 'M7 · invites & decor', zh: 'M7 · 邀请与装饰' },
    tabInvite:       { en: '💌 Invite', zh: '💌 邀请' },
    tabDecor:        { en: '✨ Decor', zh: '✨ 装饰' },

    inviteEyebrow:   { en: 'Friends & Codes', zh: 'Friends & Codes' },
    inviteTitle:     { en: 'Invite Friends', zh: '邀请好友' },
    inviteCountBadge:{ en: 'Invited {n}', zh: '已邀请 {n} 位' },
    inviteCountText: { en: 'Invited {n} · Share my code', zh: '已邀请 {n} 位 · 分享我的码' },
    inviteMyCode:    { en: 'My invite code', zh: '我的邀请码' },
    inviteCopy:      { en: 'Copy', zh: '复制' },
    inviteCopied:    { en: 'Invite code copied!', zh: '邀请码已复制！' },
    inviteCopyFail:  { en: 'Copy failed — long-press the code to copy.', zh: '复制失败，可长按邀请码手动复制。' },
    inviteBindLabel: { en: "A friend's invite code", zh: '输入好友邀请码' },
    inviteBindBtn:   { en: 'Bind', zh: '绑定' },
    inviteBindHint:  { en: 'New players (≤10 merges) who have not bound a code can claim 200 heal + 20 energy.', zh: '仅新手(合成≤10)且未绑定可绑定，可得 200 疗愈 +20 体力。' },
    inviteBindHintBound:{ en: 'Bound to {code}. Thanks for joining through a friend!', zh: '已绑定好友邀请码 {code}，谢谢通过好友加入！' },
    inviteBindHintLocked:{ en: 'Binding is only for new players (≤10 merges) who have not bound a code.', zh: '仅新手(合成≤10)且未绑定可绑定。' },
    inviteBindSuccess:{ en: 'Invite bound! +{heal} heal · +{energy} energy', zh: '邀请绑定成功！+{heal} 疗愈 · +{energy} 体力' },
    inviteBindAlready:{ en: 'You have already bound a friend code.', zh: '已经绑定过好友邀请码啦。' },
    inviteBindNewbie:{ en: 'Only new players (≤10 merges) can bind a code.', zh: '仅新手(合成≤10)且未绑定可绑定。' },
    inviteBindEmpty: { en: 'Enter a friend invite code first.', zh: '请先输入好友邀请码。' },
    inviteBindOwn:   { en: 'That is your own code — ask a friend for theirs.', zh: '这是你自己的邀请码，请输入好友的。' },
    inviteBoundLabel:{ en: 'Bound friend code', zh: '已绑定好友码' },
    inviteSimulate:{ en: 'Demo: simulate a friend joining', zh: '演示：模拟好友加入' },
    inviteBackendNote:{ en: 'This is a local single-device MVP. Cross-device invite stats need a backend.', zh: '单机本地闭环演示；跨设备邀请统计需后端。' },
    inviteSuccess:   { en: 'A friend joined with your code! +{heal} heal', zh: '好友用你的邀请码加入啦！+{heal} 疗愈' },
    inviteShareHint: { en: 'Share your code with a friend. When they join, you earn 150 heal.', zh: '把邀请码分享给好友，对方加入后你可获得 150 疗愈值。' },

    decorEyebrow:    { en: 'Cottage Makeover', zh: 'Cottage Makeover' },
    decorTitle:      { en: 'Decor Shop', zh: '小屋装饰' },
    decorStarsLabel: { en: 'Stardust', zh: '星砂' },
    decorBonusNote:  { en: 'Each owned decor adds +5% favor gain.', zh: '每拥有 1 件装饰，好感获取 +5%。' },
    decorBonusLine:  { en: 'Owned {n} · Favor +{pct}%', zh: '已拥有 {n} 件 · 好感 +{pct}%' },
    decorOwned:      { en: 'Owned', zh: '已拥有' },
    decorBuy:        { en: 'Buy', zh: '购买' },
    decorBuySuccess: { en: 'Purchased {name}!', zh: '已购买 {name}！' },
    decorNoStars:    { en: 'Not enough stardust — need {cost}.', zh: '星砂不足，需要 {cost}。' },
    decorAlready:    { en: 'Already owned.', zh: '已经拥有啦。' },
    decorPreviewTitle:{ en: 'My Cottage', zh: '我的小屋' },
    decorPreviewEmpty:{ en: 'Buy decor to light up your cottage.', zh: '购买装饰，点亮你的小屋。' },
    decorPrice:      { en: '✨ {cost}', zh: '✨ {cost}' },
    decorFavorNow:   { en: 'Favor gain ×{mult}', zh: '好感获取 ×{mult}' },

    /* --- M18 疗愈值 → 星砂（cosmetic sink） --- */
    starExchangeTitle:   { en: 'Heal → Stardust', zh: '疗愈值兑换星砂' },
    starExchangeRate:    { en: '{cost} heal = 1 stardust', zh: '{cost} 疗愈值 = 1 星砂' },
    starExchangeBalance: { en: '💗 {heal} heal · ✨ {stars} stardust', zh: '💗 {heal} 疗愈值 · ✨ {stars} 星砂' },
    starExchangeButton:  { en: 'Exchange 1 ✨', zh: '兑换 1 星砂' },
    starExchangeMax:     { en: 'Exchange all ({n})', zh: '尽量多兑（{n}）' },
    starExchangeSuccess: { en: 'Exchanged! +{n} stardust · −{heal} heal', zh: '兑换成功：+{n} 星砂 · −{heal} 疗愈值' },
    starExchangeNoHeal:  { en: 'Not enough heal — need {cost}.', zh: '疗愈值不够，需要 {cost}。' },

    /* --- M17c 好感饰品收藏（自动解锁展示，不叠立绘） --- */
    collectionLabel:  { en: 'Accessory Collection', zh: '饰品收藏' },
    collectionProgress: { en: '{have}/{total} collected', zh: '已收集 {have}/{total}' },
    accessoryCollected: { en: 'Collected', zh: '已收集' },
    accessoryLocked:  { en: 'Bond Lv.{level} to unlock', zh: '好感达 Lv.{level} 解锁' },

    /* --- M8 新手引导 --- */
    tutorialStep0:   { en: 'Tap two matching Vanilla Leaves to merge them.', zh: '点两个相同的香草叶，把它们合成起来' },
    tutorialStep1:   { en: 'Merging gives you higher-tier fragrances.', zh: '合成能得到更高级的香薰哦' },
    tutorialStep2:   { en: 'Each merge costs energy, and energy recovers over time.', zh: '每次合成消耗体力，体力会随着时间慢慢恢复' },
    tutorialStep3:   { en: 'Save up healing to unlock more cells.', zh: '攒够疗愈值，可以解锁更多格子' },
    tutorialStep4:   { en: 'Guests place orders. Deliver what they want to earn hearts and stardust.', zh: '顾客会来下单，交付他们想要的东西，就能获得心意值和星砂' },
    tutorialStep5:   { en: 'Fill the heart meter to unlock each guest’s bond story.', zh: '心意值攒满，就能解锁每位顾客的好感剧情' },
    tutorialStep6:   { en: 'Recruit staff — they merge and tidy the board for you.', zh: '招募员工，他们会自动帮你合成和整理棋盘' },
    tutorialStep7:   { en: 'Cottage upgrades bring new titles and cells; healing can be exchanged for energy.', zh: '小屋升级会有新称号和新格子，疗愈值还能兑换体力' },
    tutorialStep8:   { en: 'Remember to finish daily quests and check in for rewards.', zh: '记得每天完成任务和签到，领取奖励' },
    tutorialStep9:   { en: 'All set — go run your Fragrant Cottage!', zh: '好啦，去经营你的暖香小屋吧！' },
    tutorialProgress:{ en: 'Step {n}/9', zh: '第 {n}/9 步' },
    tutorialNext:    { en: 'Next', zh: '下一步' },
    tutorialMergeFirst:{ en: 'Merge once to continue', zh: '先合成一次试试' },
    tutorialSkip:    { en: 'Skip tutorial', zh: '跳过引导' },
    tutorialFinish:  { en: 'Start managing', zh: '开始经营' },
    tutorialDone:    { en: 'Tutorial complete — enjoy your cottage!', zh: '引导完成，去经营你的小屋吧！' },

    /* --- M21 小满导览（Guided Tour）：台词 + 按钮 --- */
    tourName:        { en: 'Mia', zh: '小满' },
    tourWelcome: {
      en: "Hi there, shopkeeper! I'm Mia — I'll be helping you run the cottage. Come on, let me show you around!",
      zh: '店主你好呀！我是小满，以后帮你看店～ 来，带你熟悉下咱们的小店！'
    },
    tourMerge: {
      en: 'This is the 【Merge Table】 — the heart of the game! Tap two matching fragrances to blend them into a higher tier. Merging builds 『Heal』 — it upgrades the cottage and can be exchanged for energy.',
      zh: '这是【合成台】，核心玩法！点两个一样的香薰就能合成更高级的，合成攒『疗愈值』——疗愈值能升小屋，也能换体力。'
    },
    tourEnergy: {
      en: 'Merging costs energy. Running low? 【Watch an ad for +15 energy】 — and the tickets ads earn can fast-track staff recruiting!',
      zh: '合成花体力，不够了就【看广告+15体力】，看广告攒的票券还能快速招募员工哦～'
    },
    tourStaff: {
      en: "The 【Staff】 page is where you recruit helpers — while I'm on duty, I auto-merge low-level fragrances for you!",
      zh: '【员工】页招伙伴帮忙——我在岗会自动帮你合成低级香薰呢！'
    },
    tourCustomers: {
      en: '【Customers】 drop by with orders — deliver the tier they ask for to earn stardust and grow bonds.',
      zh: '【顾客】来下单，按要的等级交付，能赚星砂、涨好感～'
    },
    tourFavor: {
      en: 'The 【Bond】 page holds guest stories. Higher bonds unlock more of the story — and accessories to collect.',
      zh: '【好感】页看顾客故事，好感越高解锁越多剧情，还能收集饰品～'
    },
    tourTasks: {
      en: '【Tasks】: finish dailies, claim achievements and sign in every day — free Heal!',
      zh: '【任务】做每日任务、领成就、天天签到，白嫖疗愈值！'
    },
    tourInvite: {
      en: '【Invite】 — share your invite code with friends; both of you earn rewards.',
      zh: '【邀请】把邀请码分享给朋友，双方都有奖励～'
    },
    tourDecor: {
      en: '【Decor】 — spend stardust styling up the shop; every piece makes bonds grow faster.',
      zh: '【装饰】用星砂装点小店，每添一件好感涨得更快！'
    },
    tourDex: {
      en: "Tap the 【Fragrance Dex】 at the top to browse every fragrance you've discovered.",
      zh: '点顶上的【香氛图鉴】，能看到收集过的所有香薰～'
    },
    tourEnd: {
      en: "That's the whole tour! Go merge your first fragrance — have fun!",
      zh: '都讲完啦！去合成第一件香薰试试吧～'
    },
    tourStep:        { en: 'Tour {n}/{total}', zh: '导览 {n}/{total}' },
    tourNext:        { en: 'Next', zh: '下一步' },
    tourPrev:        { en: 'Back', zh: '上一步' },
    tourSkip:        { en: 'Skip', zh: '跳过' },
    tourFinish:      { en: "Let's go!", zh: '去试试吧！' },
    tourReplay:      { en: "Mia's Tour", zh: '小满导览' },
    tourDoneToast:   { en: 'Tour complete — Mia is on duty to help you merge!', zh: '导览完成！小满在岗帮你合成～' }
  };

  /* ---------- 合成链（12 级） ---------- */
  const CHAIN = [
    { level: 1,  name: '香草叶',       nameEn: 'Vanilla Leaf',          icon: '🌿', category: 'aroma', price: 5,    heal: 1,   image: 'image/items/item_01.png' },
    { level: 2,  name: '干花束',       nameEn: 'Dried Bouquet',         icon: '💐', category: 'aroma', price: 12,   heal: 2,   image: 'image/items/item_02.png' },
    { level: 3,  name: '香薰石',       nameEn: 'Scent Stone',           icon: '🪨', category: 'aroma', price: 28,   heal: 4,   image: 'image/items/item_03.png' },
    { level: 4,  name: '初学者蜡烛',   nameEn: "Beginner's Candle",     icon: '🕯️', category: 'aroma', price: 60,   heal: 8,   image: 'image/items/item_04.png' },
    { level: 5,  name: '香薰蜡烛',     nameEn: 'Scented Candle',        icon: '🌼', category: 'aroma', price: 120,  heal: 15,  image: 'image/items/item_05.png' },
    { level: 6,  name: '干花蜡烛',     nameEn: 'Dried Flower Candle',   icon: '🌻', category: 'aroma', price: 240,  heal: 26,  image: 'image/items/item_06.png' },
    { level: 7,  name: '精油瓶',       nameEn: 'Essential Oil Bottle',  icon: '🧴', category: 'aroma', price: 480,  heal: 42,  image: 'image/items/item_07.png' },
    { level: 8,  name: '香薰精油灯',   nameEn: 'Aroma Oil Lamp',        icon: '🪔', category: 'aroma', price: 900,  heal: 68,  image: 'image/items/item_08.png' },
    { level: 9,  name: '疗愈香氛礼盒', nameEn: 'Healing Gift Box',      icon: '🎁', category: 'aroma', price: 1600, heal: 100, image: 'image/items/item_09.png' },
    { level: 10, name: '精品香薰套装', nameEn: 'Deluxe Aroma Set',      icon: '🧺', category: 'aroma', price: 2800, heal: 150, image: 'image/items/item_10.png' },
    { level: 11, name: '大师调香瓶',   nameEn: "Master's Flask",        icon: '⚗️', category: 'aroma', price: 4600, heal: 220, image: 'image/items/item_11.png' },
    { level: 12, name: '疗愈之香',     nameEn: 'Scent of Healing',      icon: '✨', category: 'aroma', price: 8000, heal: 350, image: 'image/items/item_12.png' }
  ];

  /* ---------- 员工（5 人，照抄 M2 规格 / ref Config.lua） ---------- */
  const STAFF = [
    {
      id: 'xiaoman', icon: '🎀', name: '小满', nameEn: 'Mia',
      image: 'image/staff/staff_xiaoman.png',
      effect: 'automerge',
      desc: '每 30 秒自动合成一对相邻同级物品（Lv1-3）',
      descEn: 'Auto-merges an adjacent matching pair every 30s (Lv1-3)',
      unlockLevel: 2, costHeal: 300, fastTickets: 1, fastHeal: 150,
      story: [
        '那个……我在门口看了好几天了。',
        '学校实习要找个地方练手，别家都嫌我没经验。',
        '你家的香……闻着让人想留下来。\n我能在这儿学吗？工钱少点也没关系！'
      ],
      storyEn: [
        'Um… I’ve been watching from your doorway for days.',
        'I need somewhere to practice for my school internship, but the other shops all say I have no experience.',
        'Your scents… they make people want to stay.\nCan I learn here? I don’t mind lower pay!'
      ]
    },
    {
      id: 'acheng', icon: '🌿', name: '阿澄', nameEn: 'Claire',
      image: 'image/staff/staff_acheng.png',
      effect: 'expbuff',
      desc: '小屋经验获取 +10%',
      descEn: 'Cottage XP gain +10%',
      unlockLevel: 3, costHeal: 600, fastTickets: 2, fastHeal: 300,
      story: [
        '你这瓶雪松，配比错了三克。',
        '……抱歉，我习惯一进门就闻配方。',
        '我以前在厂里做香精，一天十万瓶。\n我不想再做那种香了。'
      ],
      storyEn: [
        'This cedar bottle is off by three grams.',
        '…Sorry. I’m used to reading formulas the moment I walk in.',
        'I used to make fragrance compounds in a factory — a hundred thousand bottles a day.\nI don’t want to make that kind of scent anymore.'
      ]
    },
    {
      id: 'laozhou', icon: '🧮', name: '老周', nameEn: 'Walter',
      image: 'image/staff/staff_laozhou.png',
      effect: 'producebuff',
      desc: '合成疗愈值产出 +15%',
      descEn: 'Merge heal output +15%',
      unlockLevel: 4, costHeal: 900, fastTickets: 2, fastHeal: 450,
      story: [
        '小姑娘，你这账本记得……很有勇气。',
        '进项、出项、损耗，一笔糊涂账能拖垮一家好店。',
        '我做了二十年账。要不要，我给你搭把手？'
      ],
      storyEn: [
        'Young lady, the way you keep this ledger… takes courage.',
        'Income, expenses, loss — one muddled account can sink a good shop.',
        'I’ve kept books for twenty years. Shall I lend you a hand?'
      ]
    },
    {
      id: 'wangshen', icon: '🧹', name: '王婶', nameEn: 'Hattie',
      image: 'image/staff/staff_wangshen.png',
      effect: 'cleanup',
      desc: '棋盘 ≥75% 满时，每 60 秒收走 1 个原料，换 8 疗愈值',
      descEn: 'When the board is ≥75% full, clears 1 ingredient every 60s for 8 heal',
      unlockLevel: 5, costHeal: 1000, fastTickets: 3, fastHeal: 500,
      story: [
        '哎哟，这窗台上的灰，都能写字了。',
        '我在这条巷子扫了十几年地，\n就你家祖母的铺子，永远干干净净。',
        '她走了以后啊，这屋子总像少了点人气。\n让我来收拾收拾，行不行？'
      ],
      storyEn: [
        'Oh my, there’s enough dust on this windowsill to write in.',
        'I’ve swept this alley for over ten years,\nand your grandmother\u2019s shop was always spotless.',
        'After she passed, this place seemed to lose its warmth.\nLet me tidy it up, would you?'
      ]
    },
    {
      id: 'deputy', icon: '📋', name: '副店长', nameEn: 'Sam',
      image: 'image/staff/staff_deputy.png',
      effect: 'offline',
      desc: '离线收益 ×2',
      descEn: 'Offline gift ×2 — the Deputy minds the shop while you rest.',
      unlockLevel: 6, costHeal: 2000, fastTickets: 4, fastHeal: 1000,
      story: [
        '我看过你的招聘启事，贴在门口那张。',
        '上面写着「等你来」。我来了。',
        '你负责香，我负责这间店——这样分工，可以吗？'
      ],
      storyEn: [
        'I saw the hiring notice you put by the door.',
        'It said \u201cWaiting for you.\u201d So here I am.',
        'You handle the scents, I handle the shop — does that split work for you?'
      ]
    }
  ];

  /* ---------- 顾客（5 人，照抄 M3 规格 / ref Config.lua） ----------
   * portrait 接原二次元立绘（image/customer/*.png）；icon 留作 img.onerror / 无图时的 emoji 兜底。
   */
  const CUSTOMERS = [
    {
      id: 'xiaocheng', name: '江野', nameEn: 'Leo', icon: '🧑',
      image: 'image/customer/xiaocheng.png',
      portrait: 'image/customer/xiaocheng.png',
      minLevel: 2, wantLevels: [2, 3, 4],
      greet: '店主姐姐！%s来一份呗～',
      greetEn: 'Shopkeeper sis! Could I get a %s?',
      thanks: '太香啦！姐姐最好了！',
      thanksEn: 'So lovely! You’re the best, sis!'
    },
    {
      id: 'shenxubai', name: '沈叙白', nameEn: 'Julian', icon: '🧑‍🦱',
      image: 'image/customer/shenxubai.png',
      portrait: 'image/customer/shenxubai.png',
      minLevel: 5, wantLevels: [5, 6, 7],
      greet: '……打扰了。\n想找一束%s，可以吗？',
      greetEn: '…Sorry to bother you.\nI’m looking for a %s. Is that possible?',
      thanks: '谢谢。比我想的还要合适。',
      thanksEn: 'Thank you. It suits me better than I imagined.'
    },
    {
      id: 'guzhixing', name: '顾之行', nameEn: 'Adrian', icon: '🧑‍🎨',
      image: 'image/customer/guzhixing.png',
      portrait: 'image/customer/guzhixing.png',
      minLevel: 8, wantLevels: [8, 9],
      greet: '我想要一份%s。\n别问用途，配方即语言。',
      greetEn: 'I’d like a %s.\nDon’t ask what for — the formula is the language.',
      thanks: '嗯……与我的预期一致。谢谢。',
      thanksEn: 'Mm… just as I expected. Thank you.'
    },
    {
      id: 'luchen', name: '陆沉', nameEn: 'Marcus', icon: '🧔',
      image: 'image/customer/luchen.png',
      portrait: 'image/customer/luchen.png',
      minLevel: 10, wantLevels: [10, 11],
      greet: '开民宿的，想订一批%s。\n客人们总问，这味道哪来的。',
      greetEn: 'I run a guesthouse and want to order a batch of %s.\nGuests keep asking where that scent comes from.',
      thanks: '就是这个味道。有家的味道。',
      thanksEn: 'This is the scent. It smells like home.'
    },
    {
      id: 'wuming', name: '无名调香师', nameEn: 'The Nameless Perfumer', icon: '🎭',
      image: 'image/customer/wuming.png',
      portrait: 'image/customer/wuming.png',
      minLevel: 12, wantLevels: [12],
      greet: '……我要「疗愈之香」。\n你应该，还没有调出来过。',
      greetEn: '…I want the “Scent of Healing.”\nYou shouldn’t have made it yet.',
      thanks: '……原来她没有教错人。',
      thanksEn: '…So she didn’t teach the wrong person.'
    }
  ];

  /* ---------- 好感剧情（M4，每位顾客 3 级，每级 2 句） ----------
   * 结构：FavorStories[customerId][level-1] = ['第 1 句', '第 2 句']
   * 中文照抄任务书；En 版供语言切换使用。
   */
  const FAVOR_STORIES = {
    xiaocheng: [
      ['姐姐！你这店的门口也太香了吧！', '我一闻就走不动道了。'],
      ['我跟同学说我在学调香，他们都笑我。', '可是姐姐你不笑我，还教我认香型。'],
      ['等我毕业了，能不能来你店里打工呀？', '我想变成像姐姐一样厉害的人！']
    ],
    shenxubai: [
      ['我住在这条巷子的尽头。', '你家的香气……让我想起小时候的夏天。'],
      ['最近常来，是我打扰了。', '不，别误会——我是说，我很喜欢这里。'],
      ['有件事，我想了很久。', '……以后，我可以不买东西，也来坐一会儿吗？']
    ],
    guzhixing: [
      ['你的比例……很讲究。', '准确地说，尾调的雪松多了 3 克。'],
      ['别紧张，这是夸奖。', '我的学生里，没有一个能配出这种味道。'],
      ['我研究建筑二十年，讲究的是结构。', '而这间小店……结构里全是人心。']
    ],
    luchen: [
      ['我开民宿的，鼻子闻过太多陌生的味道。', '但只有这一条巷子，闻起来像家。'],
      ['住过那么多地方，只有你这有家的味道。', '这句话，我对客人都没说过。'],
      ['我的民宿想用你的香。', '价格你开——但这名字，得叫「暖香小屋」同款。']
    ],
    wuming: [
      ['……这家店，还在。', '祖母的手记……你从哪里找到的？'],
      ['第 37 页的配方，她写错了一个字。', '除她之外，只有另一个人知道。'],
      ['二十年前，我和她在这里调过一支香。', '等你调出「疗愈之香」那天……我再告诉你我的名字。']
    ]
  };

  const FAVOR_STORIES_EN = {
    xiaocheng: [
      ['Sis! The entrance of your shop smells amazing!', 'One sniff and I just can’t walk away.'],
      ['I told my classmates I’m learning perfumery. They all laughed.', 'But you don’t laugh at me — you even teach me scent families.'],
      ['After I graduate, can I come work in your shop?', 'I want to become someone as amazing as you!']
    ],
    shenxubai: [
      ['I live at the end of this alley.', 'The scent of your shop… reminds me of childhood summers.'],
      ['I’ve been coming by a lot lately. I hope I’m not intruding.', 'No, don’t misunderstand — I mean, I really like it here.'],
      ['There’s something I’ve been thinking about for a long time.', '…From now on, may I come sit here even without buying anything?']
    ],
    guzhixing: [
      ['Your proportions… are quite particular.', 'To be precise, the cedar in the base note is three grams too much.'],
      ['Don’t be nervous — that was a compliment.', 'None of my students can blend a scent like this.'],
      ['I’ve studied architecture for twenty years. Structure is what matters.', 'And this little shop… its structure is made entirely of hearts.']
    ],
    luchen: [
      ['I run a guesthouse. My nose has met too many unfamiliar scents.', 'But only this alley smells like home.'],
      ['I’ve stayed in so many places, but only yours smells like home.', 'I’ve never said that to a guest.'],
      ['My guesthouse wants to use your scents.', 'Name your price — but it has to be called the “Fragrant Cottage” edition.']
    ],
    wuming: [
      ['…This shop is still here.', 'My grandmother’s notebook… where did you find it?'],
      ['The recipe on page 37 — she wrote one character wrong.', 'Besides her, only one other person knows.'],
      ['Twenty years ago, she and I blended a scent here.', 'The day you create the “Scent of Healing”… I’ll tell you my name.']
    ]
  };

  /* ---------- 好感等级（M4 真实阈值，每位顾客独立累计） ---------- */
  const FAVOR_LEVELS = [
    { level: 1, need: 1, heal: 80,  tickets: 0, energyCap: 0 },
    { level: 2, need: 3, heal: 150, tickets: 1, energyCap: 0 },
    { level: 3, need: 6, heal: 300, tickets: 2, energyCap: 1 }
  ];

  /* ---------- M5 小屋称号（1..12 级，照抄任务书） ---------- */
  const SHOP_TITLES = [
    '街角小摊', '街角小摊', '街角小摊',
    '巷尾香铺', '巷尾香铺', '巷尾香铺',
    '暖香小屋', '暖香小屋', '暖香小屋',
    '名店·暖香', '名店·暖香', '传奇香舍'
  ];
  const SHOP_TITLES_EN = [
    'Corner Stall', 'Corner Stall', 'Corner Stall',
    'Alley Aroma', 'Alley Aroma', 'Alley Aroma',
    'Fragrant Cottage', 'Fragrant Cottage', 'Fragrant Cottage',
    'Renowned Fragrant Cottage', 'Renowned Fragrant Cottage', 'Legendary Scent House'
  ];

  /* ---------- M6 成就（14）----------
   * kind 判定：merge / maxLevel / dex / cells / shopLevel / invites / invited
   * 自动判定解锁后发放 heal 奖励，claimedAch 记录避免重复发。
   */
  const ACHIEVEMENTS = [
    { id: 'merge1',   icon: '🌱', name: '初次调香',   nameEn: 'First Blend',          desc: '合成 1 次',                     descEn: 'Merge 1 time',                              kind: 'merge',     target: 1,  reward: 20 },
    { id: 'merge25',  icon: '🌼', name: '熟能生巧',   nameEn: 'Practice Makes Perfect', desc: '累计合成 25 次',                descEn: 'Merge 25 times',                   kind: 'merge',     target: 25, reward: 40 },
    { id: 'merge100', icon: '🌸', name: '香道中人',   nameEn: 'Aroma Devotee',        desc: '累计合成 100 次',               descEn: 'Merge 100 times',                  kind: 'merge',     target: 100, reward: 120 },
    { id: 'level6',   icon: '🕯️', name: '登堂入室',   nameEn: 'Stepping Inside',      desc: '合成出干花蜡烛（Lv6）',         descEn: 'Create a Dried Flower Candle (Lv6)',        kind: 'maxLevel',  target: 6,  reward: 80 },
    { id: 'level9',   icon: '⚗️', name: '大师之技',   nameEn: "Master's Craft",       desc: '合成出疗愈香氛礼盒（Lv9）',     descEn: 'Create a Healing Gift Box (Lv9)',            kind: 'maxLevel',  target: 9,  reward: 200 },
    { id: 'level12',  icon: '✨', name: '疗愈之香',   nameEn: 'Scent of Healing',     desc: '首次合成疗愈之香（Lv12）',      descEn: 'Create the Scent of Healing (Lv12)',        kind: 'maxLevel',  target: 12, reward: 500 },
    { id: 'dex6',     icon: '📖', name: '图鉴收藏家', nameEn: 'Scent Collector',        desc: '收集 6 种图鉴',                 descEn: 'Collect 6 fragrance entries',               kind: 'dex',       target: 6,  reward: 60 },
    { id: 'cells30',  icon: '🏡', name: '满室生香',   nameEn: 'A Full House of Scent', desc: '解锁棋盘全部格子（30）',        descEn: 'Unlock every board cell (30)',              kind: 'cells',     target: 30, reward: 300 },
    { id: 'shop3',    icon: '🏪', name: '开业大吉',   nameEn: 'Grand Opening',        desc: '小屋升至 Lv3',                  descEn: 'Upgrade the cottage to Lv3',                kind: 'shopLevel', target: 3,  reward: 80 },
    { id: 'shop6',    icon: '🌷', name: '小有名气',   nameEn: 'Local Favorite',       desc: '小屋升至 Lv6',                  descEn: 'Upgrade the cottage to Lv6',                kind: 'shopLevel', target: 6,  reward: 150 },
    { id: 'shop10',   icon: '🏆', name: '传奇香舍',   nameEn: 'Legendary Cottage',    desc: '小屋升至 Lv10',                 descEn: 'Upgrade the cottage to Lv10',               kind: 'shopLevel', target: 10, reward: 400 },
    { id: 'invite1',  icon: '🤝', name: '广结善缘',   nameEn: 'Good Company',         desc: '邀请 1 位好友',                 descEn: 'Invite 1 friend',                           kind: 'invites',   target: 1,  reward: 100 },
    { id: 'invite3',  icon: '🎊', name: '香满四方',   nameEn: 'Scent Far and Wide',     desc: '邀请 3 位好友',                 descEn: 'Invite 3 friends',                          kind: 'invites',   target: 3,  reward: 300 },
    { id: 'invited1', icon: '💌', name: '有朋自远方来', nameEn: 'A Friend From Afar', desc: '使用好友邀请码',               descEn: "Use a friend's invite code",               kind: 'invited',   target: 1,  reward: 200 }
  ];

  /* ---------- M6 每日任务（3，自然日重置）---------- */
  const DAILY_TASKS = [
    {
      id: 'merge20', icon: '🧩', name: '勤快调香', nameEn: 'Busy Blending',
      desc: '今日合成 20 次', descEn: 'Merge 20 times today',
      target: 20, metric: 'todayMerges', rewardHeal: 100, rewardTickets: 0
    },
    {
      id: 'dex1', icon: '📖', name: '点亮图鉴', nameEn: 'Discover a Scent',
      desc: '今日点亮 1 个图鉴', descEn: 'Discover 1 new entry today',
      target: 1, metric: 'todayDexGain', rewardHeal: 0, rewardTickets: 1
    },
    {
      id: 'ad1', icon: '▶', name: '观看视频', nameEn: 'Watch a Video',
      desc: '今日看 1 次激励视频', descEn: 'Watch 1 rewarded video today',
      target: 1, metric: 'todayAdsWatched', rewardHeal: 60, rewardTickets: 1
    }
  ];

  /* ---------- M6 28 天签到（按顺序，每天 1 次）---------- */
  const SIGN_PLAN = [
    { day: 1,  heal: 30,  tickets: 0, favor: 0 },
    { day: 2,  heal: 40,  tickets: 0, favor: 0 },
    { day: 3,  heal: 50,  tickets: 1, favor: 0 },
    { day: 4,  heal: 60,  tickets: 0, favor: 0 },
    { day: 5,  heal: 70,  tickets: 0, favor: 0 },
    { day: 6,  heal: 80,  tickets: 1, favor: 0 },
    { day: 7,  heal: 120, tickets: 1, favor: 0 },
    { day: 8,  heal: 60,  tickets: 0, favor: 0 },
    { day: 9,  heal: 70,  tickets: 0, favor: 0 },
    { day: 10, heal: 80,  tickets: 0, favor: 0 },
    { day: 11, heal: 90,  tickets: 0, favor: 0 },
    { day: 12, heal: 100, tickets: 1, favor: 0 },
    { day: 13, heal: 110, tickets: 0, favor: 0 },
    { day: 14, heal: 200, tickets: 2, favor: 1 },
    { day: 15, heal: 80,  tickets: 0, favor: 0 },
    { day: 16, heal: 90,  tickets: 0, favor: 0 },
    { day: 17, heal: 100, tickets: 1, favor: 0 },
    { day: 18, heal: 110, tickets: 0, favor: 0 },
    { day: 19, heal: 120, tickets: 0, favor: 0 },
    { day: 20, heal: 130, tickets: 1, favor: 0 },
    { day: 21, heal: 260, tickets: 1, favor: 0 },
    { day: 22, heal: 100, tickets: 0, favor: 0 },
    { day: 23, heal: 110, tickets: 0, favor: 0 },
    { day: 24, heal: 120, tickets: 1, favor: 0 },
    { day: 25, heal: 130, tickets: 0, favor: 0 },
    { day: 26, heal: 140, tickets: 0, favor: 0 },
    { day: 27, heal: 150, tickets: 1, favor: 0 },
    { day: 28, heal: 600, tickets: 4, favor: 3 }
  ];

  /* ---------- M7 装饰（星砂购买，提升好感获取）----------
   * image 字段为 M10 美术替换预留；当前 UI 使用 emoji 占位。
   */
  const DECOR = [
    { id: 'wall_art', icon: '🖼', name: '薰衣草挂画', nameEn: 'Lavender Wall Art', cost: 6,  image: 'image/decor/wall_art.png', left: 38, top: 6,  size: 96 },
    { id: 'sign',     icon: '🪧', name: '木质牌匾',   nameEn: 'Wooden Sign',       cost: 8,  image: 'image/decor/sign.png',     left: 63, top: 10, size: 72 },
    { id: 'chime',    icon: '🎐', name: '玻璃风铃',   nameEn: 'Glass Wind Chime',  cost: 10, image: 'image/decor/chime.png',    left: 18, top: 10, size: 60 },
    { id: 'vase',     icon: '💐', name: '雏菊花瓶',   nameEn: 'Daisy Vase',        cost: 12, image: 'image/decor/vase.png',     left: 23, top: 62, size: 62 },
    { id: 'candle',   icon: '🕯', name: '黄铜烛台',   nameEn: 'Brass Candlestick', cost: 15, image: 'image/decor/candle.png',   left: 46, top: 60, size: 58 },
    { id: 'plant',    icon: '🪴', name: '多肉盆栽',   nameEn: 'Succulent Pot',     cost: 18, image: 'image/decor/plant.png',    left: 74, top: 62, size: 52 }
  ];

  /* ---------- M17 饰品（M17c 起改为「收藏展示」，数据照 ref/Config.lua）----------
   * favorNeed = 收集解锁所需好感等级（1/2/3）。
   * M17c 方向变更：饰品不再按坐标叠戴到立绘上，立绘保持干净；
   * 改为好感达标后在好感面板「饰品收藏」区以图标展示（image，emoji 兜底 icon）。
   */
  const ACCESSORIES = [
    { id: 'bow',     icon: '🎀', name: '淡紫领结',   nameEn: 'Lavender Bow',     image: 'image/accessory/bow.png',     favorNeed: 1 },
    { id: 'glasses', icon: '👓', name: '金丝眼镜',   nameEn: 'Gold Glasses',     image: 'image/accessory/glasses.png', favorNeed: 1 },
    { id: 'brooch',  icon: '🌻', name: '太阳花胸针', nameEn: 'Sunflower Brooch', image: 'image/accessory/brooch.png',  favorNeed: 2 },
    { id: 'scarf',   icon: '🧣', name: '亚麻围巾',   nameEn: 'Linen Scarf',      image: 'image/accessory/scarf.png',   favorNeed: 2 },
    { id: 'hairpin', icon: '🌼', name: '雏菊发簪',   nameEn: 'Daisy Hairpin',    image: 'image/accessory/hairpin.png', favorNeed: 3 }
  ];

  /* ---------- 常量（照抄 spec） ---------- */
  const CONFIG = {
    Chain: CHAIN,
    MaxLevel: CHAIN.length,

    EnergyCostByLevel: {
      2: 1, 3: 1, 4: 2, 5: 2, 6: 3,
      7: 3, 8: 4, 9: 4, 10: 5, 11: 5, 12: 6
    },
    FirstUnlockHeal: {
      2: 30, 3: 40, 4: 60, 5: 90, 6: 130,
      7: 180, 8: 250, 9: 340, 10: 460, 11: 620, 12: 850
    },

    InitialEnergy: 25,
    MaxEnergy: 40,
    EnergyRegenSeconds: 40,

    SpawnIntervalSeconds: 2.5,

    BoardCols: 5,
    BoardRows: 6,
    BoardSize: 30,
    InitialUnlocked: 20,
    UnlockCellBaseCost: 150,
    UnlockCostStep: 50,

    HealPerMergeBase: 2,
    DexCompleteBonus: 1.10,
    /* 扩格整洁加成：已解锁格数到达台阶后的产出系数（对齐 ref/Config.CellTierBonuses） */
    CellTierBonuses: [
      { cells: 25, ratio: 0.08 },
      { cells: 28, ratio: 0.16 },
      { cells: 30, ratio: 0.24 }
    ],
    TopConvertHeal: 500,

    AdEnergy: 15,
    AdRewardEnergy: 15,
    AdTicketPerWatch: 1,
    AdTicketCap: 20,
    AdCooldownSeconds: 90,
    AdEnergyCooldownSeconds: 15,
    AdDailyLimit: 6,
    AdEnergyDailyLimit: 0,
    AdOverlaySeconds: 2,
    AdConvertMultiplier: 2,
    RescueRemoveCount: 3,
    RescueFreeCellThreshold: 1,

    /* --- M2 小屋等级（CapDeltas 预留，M2 只做等级+经验条） --- */
    ShopStartCap: 40,
    ShopCapDeltas: [6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 1],
    ShopExpBase: 120,
    ShopExpCurve: 1.5,
    MaxShopLevel: 12,
    ShopTitles: SHOP_TITLES,
    ShopTitlesEn: SHOP_TITLES_EN,

    /* M5：升级瞬间体力结算。当前体力 < 上限 → 回满；已满则保持满体力
     * （简化处理；1.2 溢出比例预留给后续体力上限成长）。 */
    LevelUpEnergyOverflowRatio: 1.2,

    /* M5：疗愈值兑换体力。当日第 n 次 = round(50 × 1.6^n)，每次 +10 体力。 */
    HealToEnergyBaseCost: 50,
    HealToEnergyPriceGrowth: 1.6,
    HealToEnergyGain: 10,

    /* M18：疗愈值 → 星砂（装饰代币）兑换率。1 星砂 = HealPerStar 疗愈值，
     * 纯 cosmetic sink（无每日上限，花的是自己攒的疗愈值）。 */
    HealPerStar: 80,

    /* M11 弃用：ExpPerMerge（每合成 +1 经验）机制已移除。
     * 小屋经验改为「累计获得的疗愈值」驱动（game._addHeal，对齐 ref/State.lua State.AddHeal）。 */
    ExpBuffMultiplier: 1.10,
    ProduceBuffMultiplier: 1.15,

    /* --- M2 员工效果 --- */
    StaffDefs: STAFF,
    AutoMergeIntervalSeconds: 30,
    AutoMergeMaxLevel: 3,
    AutoMergeYieldRatio: 0.5,
    CleanupIntervalSeconds: 60,
    CleanupHeal: 8,
    CleanupFillRatio: 0.75,

    /* --- M2 离线礼物 --- */
    OfflineGiftPerHour: 10,
    OfflineGiftMax: 20,
    OfflineDeputyMultiplier: 2,

    /* --- M3 顾客订单 --- */
    Customers: CUSTOMERS,
    OrderSlots: 2,
    OrderSlotsNewbie: 1,
    OrderSlotsUnlockLevel: 3,
    CustomerFirstVisitSec: 180,
    CustomerVisitIntervalSec: 240,
    OrderDurationSec: 600,
    UrgentOrderSec: 180,
    UrgentOrderRate: 0.2,
    CustomerBigOrderMax: 4,
    CustomerHeartPerDelivery: 1,
    DecorStarPerDelivery: 2,

    /* --- M7 邀请 / 装饰 --- */
    InviteRewardInviter: 150,
    InviteRewardNewcomerHeal: 200,
    InviteRewardNewcomerEnergy: 20,
    InviteNewbieMaxMerges: 10,
    DecorDefs: DECOR,
    DecorFavorBonusPerTier: 0.05,

    /* --- M17 顾客好感装扮（饰品） --- */
    AccessoryDefs: ACCESSORIES,

    /* --- M4 好感剧情 / 立绘 ---
     * need = [1, 3, 6]：该顾客 favorPoints ≥1→Lv1、≥3→Lv2、≥6→Lv3。
     * 升到该级时一次性发放 heal / tickets / energyCap（体力上限累计 +1）。
     */
    FavorLevels: FAVOR_LEVELS,
    FavorLevelThresholds: FAVOR_LEVELS.map(function (lv) { return lv.need; }),
    FavorStories: FAVOR_STORIES,
    FavorStoriesEn: FAVOR_STORIES_EN,

    /* --- M6 成就 / 每日任务 / 28 天签到 --- */
    Achievements: ACHIEVEMENTS,
    DailyTasks: DAILY_TASKS,
    SignPlan: SIGN_PLAN,
    SignDays: SIGN_PLAN.length,

    SaveKey: 'nxxw_h5_save_v1',
    LangKey: 'nxxw_h5_lang_v1',
    DefaultLocale: 'zh',

    Strings: STRINGS
  };

  /* 按等级查表（线性，12 项足够） */
  CONFIG.ItemAt = function (level) {
    for (let i = 0; i < CHAIN.length; i++) {
      if (CHAIN[i].level === level) return CHAIN[i];
    }
    return null;
  };

  CONFIG.EnergyCostForLevel = function (level) {
    return CONFIG.EnergyCostByLevel[level] || 1;
  };

  CONFIG.FirstUnlockHealAt = function (level) {
    return CONFIG.FirstUnlockHeal[level] || 0;
  };

  /* 价格曲线：只读展示用，M1 不参与逻辑 */
  CONFIG.ChainByLevel = CHAIN.reduce(function (map, item) {
    map[item.level] = item;
    return map;
  }, {});

  /* ---------- M2 小屋等级 / 员工纯函数 ---------- */
  CONFIG.shopExpToNext = function (level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return Math.round(CONFIG.ShopExpBase * Math.pow(CONFIG.ShopExpCurve, lv - 1));
  };

  /* 达到某等级时的累计格子数（M5：ShopCapDeltas 作为棋盘解锁增量，封顶总格数） */
  CONFIG.shopCellCapAt = function (level) {
    const lv = Math.max(1, Math.min(CONFIG.MaxShopLevel, Math.floor(Number(level) || 1)));
    let cells = CONFIG.InitialUnlocked;
    for (let l = 1; l < lv && l <= CONFIG.ShopCapDeltas.length; l++) {
      cells += CONFIG.ShopCapDeltas[l - 1];
    }
    return Math.min(CONFIG.BoardSize, cells);
  };

  /* 从 level 升到 level+1 时的原始格增量（展示用，未封顶） */
  CONFIG.shopCellDeltaAt = function (level) {
    const lv = Math.floor(Number(level) || 0);
    if (lv < 1 || lv >= CONFIG.MaxShopLevel) return 0;
    return CONFIG.ShopCapDeltas[lv - 1] || 0;
  };

  /* 小屋称号：默认中文，切到 en 时用英文称号 */
  CONFIG.shopTitleAt = function (level, locale) {
    const lv = Math.max(1, Math.min(CONFIG.MaxShopLevel, Math.floor(Number(level) || 1)));
    const titles = (locale === 'en') ? SHOP_TITLES_EN : SHOP_TITLES;
    return titles[lv - 1] || titles[0];
  };

  /* 当日第 n 次疗愈值兑换体力的价格（n 从 0 起） */
  CONFIG.exchangePriceFor = function (count) {
    const n = Math.max(0, Math.floor(Number(count) || 0));
    return Math.round(CONFIG.HealToEnergyBaseCost * Math.pow(CONFIG.HealToEnergyPriceGrowth, n));
  };

  CONFIG.StaffById = STAFF.reduce(function (map, def) {
    map[def.id] = def;
    return map;
  }, {});

  /* ---------- M7 装饰纯函数 ---------- */
  CONFIG.DecorById = DECOR.reduce(function (map, def) {
    map[def.id] = def;
    return map;
  }, {});

  CONFIG.decorNameAt = function (id, locale) {
    const def = CONFIG.DecorById[id];
    if (!def) return '';
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  };

  /* ---------- M17 饰品纯函数 ---------- */
  CONFIG.AccessoryById = ACCESSORIES.reduce(function (map, def) {
    map[def.id] = def;
    return map;
  }, {});

  CONFIG.accessoryNameAt = function (id, locale) {
    const def = CONFIG.AccessoryById[id];
    if (!def) return '';
    return locale === 'en' ? (def.nameEn || def.name) : def.name;
  };

  /* ---------- M3 顾客 / 好感纯函数 ---------- */
  CONFIG.CustomerById = CUSTOMERS.reduce(function (map, def) {
    map[def.id] = def;
    return map;
  }, {});

  /* 好感等级表按 level 索引，方便发放奖励 / 取剧情 */
  CONFIG.FavorLevelByLevel = FAVOR_LEVELS.reduce(function (map, lv) {
    map[lv.level] = lv;
    return map;
  }, {});

  CONFIG.FavorStoryAt = function (customerId, level, locale) {
    const table = (locale === 'en') ? FAVOR_STORIES_EN : FAVOR_STORIES;
    const set = table[customerId] || FAVOR_STORIES[customerId];
    if (!set) return [];
    return set[Math.max(0, Math.min(set.length - 1, (Number(level) || 1) - 1))] || [];
  };

  /* 好感点 → 好感等级 0..3（真实阈值 need = [1,3,6]） */
  CONFIG.favorLevelFor = function (points) {
    const pts = Math.max(0, Number(points) || 0);
    const thresholds = CONFIG.FavorLevelThresholds;
    let level = 0;
    for (let i = 0; i < thresholds.length; i++) {
      if (pts >= thresholds[i]) level = i + 1;
    }
    return level;
  };

  /* ---------- i18n ---------- */
  let currentLocale = CONFIG.DefaultLocale;

  function setLocale(locale) {
    currentLocale = (locale === 'en') ? 'en' : 'zh';
    return currentLocale;
  }
  function getLocale() { return currentLocale; }

  function t(key, vars, locale) {
    const entry = STRINGS[key];
    const lang = (locale === 'en' || locale === 'zh') ? locale : currentLocale;
    let text = entry ? (entry[lang] || entry.en) : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return text;
  }

  function itemName(item, locale) {
    if (!item) return '';
    const lang = (locale === 'en' || locale === 'zh') ? locale : currentLocale;
    return lang === 'en' ? (item.nameEn || item.name) : item.name;
  }

  function formatNumber(n, locale) {
    const value = Number(n) || 0;
    if (value >= 10000) {
      return value.toLocaleString(locale === 'en' ? 'en-US' : 'zh-CN');
    }
    return String(value);
  }

  CONFIG.setLocale = setLocale;
  CONFIG.getLocale = getLocale;
  CONFIG.t = t;
  CONFIG.itemName = itemName;
  CONFIG.formatNumber = formatNumber;

  root.STRINGS = STRINGS;
  root.CONFIG = CONFIG;
  root.STAFF = STAFF;
  root.CUSTOMERS = CUSTOMERS;
  root.FAVOR_STORIES = FAVOR_STORIES;
  root.FAVOR_LEVELS = FAVOR_LEVELS;
  root.DECOR = DECOR;
  root.ACCESSORIES = ACCESSORIES;
})(typeof window !== 'undefined' ? window : globalThis);
