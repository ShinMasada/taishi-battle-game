(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const inventory = window.deadRushInventory;
  const screens = Object.fromEntries(
    ["home", "battle", "gacha", "equipment", "skill"].map((name) => [name, byId(name + "-screen")])
  );
  const battleScreen = screens.battle;
  const homeDeploy = byId("home-deploy");
  const homeRestart = byId("home-restart");
  const siteHeader = byId("site-header");
  const screenMenu = byId("screen-menu");
  const screenNav = byId("screen-nav");
  const fullscreenMenu = byId("menu-fullscreen");
  const screenButtons = screenNav.querySelectorAll("[data-screen]");
  const roles = [
    { id: "blade", name: "剣士", skill: "断空斬", description: "正面を長く斬り裂く", hp: 160, power: 29, speed: 92, cooldown: 5.7, tint: "#d9fb8b", armor: "#55446f", cape: "#f27655" },
    { id: "guard", name: "重装兵", skill: "守護衝", description: "周囲を吹き飛ばして回復", hp: 220, power: 34, speed: 78, cooldown: 8.2, tint: "#ffd497", armor: "#765834", cape: "#ebad5d" },
    { id: "scout", name: "斥候", skill: "影渡り", description: "前方へ高速で踏み込んで斬る", hp: 135, power: 24, speed: 111, cooldown: 5.1, tint: "#a9f4df", armor: "#397067", cape: "#68ccbd" },
    { id: "storm", name: "雷術師", skill: "落雷陣", description: "離れた集団に雷を落とす", hp: 142, power: 27, speed: 88, cooldown: 6.6, tint: "#e5b9ff", armor: "#694c96", cape: "#c089ff" },
    { id: "gunner", name: "銃士", skill: "炸裂弾", description: "前方に一発撃ち、着弾点の周りを爆風で攻撃", hp: 148, power: 27, speed: 96, cooldown: 6.1, tint: "#b8e5ff", armor: "#51678c", cape: "#7cb7de" },
    { id: "lancer", name: "槍兵", skill: "流星槍", description: "間合いを取って直線上の敵をまとめて貫く", hp: 172, power: 32, speed: 89, cooldown: 5.8, tint: "#ffe8a4", armor: "#67664a", cape: "#ddaa54", hair: "#554030" },
    { id: "frost", name: "氷術師", skill: "氷獄陣", description: "前方を凍らせ、敵の動きを封じる", hp: 151, power: 27, speed: 93, cooldown: 7.2, tint: "#b2f0ff", armor: "#456a89", cape: "#709cc9", hair: "#68728e" },
    { id: "medic", name: "衛生兵", skill: "緊急治療", description: "体力を回復し、周囲を攻撃して一時的に身を守る", hp: 174, power: 26, speed: 97, cooldown: 9.2, tint: "#fcece1", armor: "#56766e", cape: "#ef8d9e", hair: "#773e52" },
    { id: "duelist", name: "双剣士", skill: "双月乱舞", description: "素早い回転斬りで周囲を一掃する", hp: 139, power: 25, speed: 108, cooldown: 5.3, tint: "#ffbccd", armor: "#794271", cape: "#d17aac", hair: "#432147" },
    { id: "wind", name: "風の剣士", skill: "烈風陣", description: "うちわで敵を押し返し、風の一閃で射線上を貫く", hp: 156, power: 28, speed: 107, cooldown: 5.9, tint: "#bdf9d2", armor: "#447675", cape: "#69dcb0", hair: "#728dac" }
  ];
  const upgrades = [
    { name: "体力アップ", description: "最大ライフ +34　ライフ回復", apply: (r) => { r.maxHP += 34; r.hp = Math.min(r.maxHP, r.hp + 48); } },
    { name: "移動速度アップ", description: "移動速度を強化", apply: (r) => { r.speed += Math.max(1.8, (171 - r.speed) * .11); } },
    { name: "攻撃力アップ", description: "攻撃力 +9", apply: (r) => { r.power += 9; } },
    { name: "固有スキル強化", description: "固有スキルの威力 +25%", apply: (r) => { r.skillBoost += .25; } }
  ];
  const roleDialog = byId("role-dialog");
  const upgradeDialog = byId("upgrade-dialog");
  let roleIndex = 0;
  let pickerOrigin = "home";

  const canvas = byId("game");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const city = window.deadRushCity.createMap(width, height);
  const towerRoom = window.deadRushTower.createRoom(width, height);
  const towerButton = byId("tower-door");
  const towerDoorLabel = byId("tower-door-label");
  const sectorFields = ["camera", "zombies", "arrows", "items", "effects", "debris", "marks", "popups",
    "boss", "bossLoot", "midbosses"];
  const worldWidth = city.width;
  const worldHeight = city.height;
  const heroRadius = 7;
  const overlay = byId("overlay");
  const title = byId("game-title");
  const overlayTitle = byId("overlay-title");
  const overlayCopy = byId("overlay-copy");
  const startButton = byId("start");
  const homeButton = byId("return-home");
  const resultStats = byId("game-over-stats");
  const pauseButton = byId("pause");
  const soundButton = byId("sound");
  const fullscreenButton = byId("fullscreen");
  const touchControls = byId("touch-controls");
  const specialButton = byId("special");
  const roleButton = byId("role-skill");
  const powerButton = byId("power-skill");
  const touchPower = byId("touch-power");
  const upgradeButton = byId("open-upgrades");
  const touchUpgrade = byId("touch-controls").querySelector(".touch-upgrade");
  const touchRole = byId("touch-controls").querySelector(".touch-role");
  const touchSpecial = touchControls.querySelector(".touch-special");
  const unlocks = Array.from(byId("unlocks").children, (element) => ({
    element, level: Number(element.dataset.level), label: element.lastChild,
    name: element.lastChild.textContent.trim(), detail: element.title
  }));
  const fields = {
    hp: byId("health-value"), track: byId("health-track"), fill: byId("health-fill"),
    level: byId("level"), xp: byId("xp-track"), xpFill: byId("xp-fill"), horde: byId("horde"),
    kills: byId("kills"), score: byId("score"), clock: byId("clock"),
    bestScore: byId("best-score"), bestKills: byId("best-kills"),
    callout: byId("combat-callout"), status: byId("run-status"),
    power: byId("power"), speed: byId("speed"), role: byId("active-role"),
    specialName: byId("special-name"), special: byId("special-state"),
    roleName: byId("role-skill-name"), roleState: byId("role-state"),
    touchRoleName: byId("touch-role-name"), touchRoleState: byId("touch-role-state"),
    touchSpecial: byId("touch-special-state"), touchSpecialName: byId("touch-special-name"), boss: byId("boss-hud"),
    bossFill: byId("boss-fill"), bossTrack: byId("boss-track"), bossKind: byId("boss-kind"),
    bossName: byId("boss-name"), bossHP: byId("boss-hp"),
    wave: byId("wave-number"), waveGoal: byId("wave-goal"), waveReserves: byId("wave-reserves"), zone: byId("zone-name"),
    powerName: byId("power-skill-name"), powerState: byId("power-state"),
    touchPowerName: byId("touch-power-name"), touchPowerState: byId("touch-power-state"),
    upgrades: byId("upgrade-points"), touchUpgrades: byId("touch-upgrade-points"),
    attackLabel: byId("attack-label"), attackHint: byId("attack-hint"), touchAttack: byId("touch-attack"),
    dashLabel: byId("dash-label"), dashHint: byId("dash-hint"),
    touchDashName: byId("touch-dash-name"), touchDashState: byId("touch-dash-state")
  };

  const background = new Image();
  background.src = "arena.png";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const keys = new Set();
  const touchKeys = new Set();
  const keyMap = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyW",
    "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft", "ShiftRight", "KeyE", "KeyF", "KeyQ", "KeyU"]);
  const ultimateCooldown = 20;
  const choiceKeys = roles.map((_, index) => "Digit" + ((index + 1) % 10));
  const windExpandFor = .24;
  const windSweepInterval = .06;
  const windFocusFor = .18;
  const windLineHalfWidth = 8;
  const uchiwaSwingFor = .28;
  const fanLaunchFor = .19;
  const touchDevice = matchMedia("(pointer: coarse)").matches;
  const liveLimit = 50000;
  const waveSize = 500000;
  const enemyAttackMultiplier = 2;
  const bossWaveInterval = 10;
  const bossOpeningDelay = 12;
  const bossReturnDelay = 22;
  const midbossLimit = 2;
  const midbossInterval = 12;
  const midbossChargeSpeed = 255;
  const midbossChargeDuration = .42;
  const cellSize = 8;
  const worldInset = cellSize * 2;
  const gridWidth = Math.ceil((worldWidth + worldInset * 2) / cellSize);
  const gridHeight = Math.ceil((worldHeight + worldInset * 2) / cellSize);
  const density = new Uint16Array(gridWidth * gridHeight);
  const swingThreshold = Math.cos(1.52);
  const tau = Math.PI * 2;
  const countText = new Intl.NumberFormat("ja-JP").format;
  let mode = "home";
  let currentScreen = "home";
  let run;
  let pointerAttack = null;
  let attackRequest = null;
  let dashRequested = false;
  let specialRequested = false;
  let roleRequested = false;
  let powerRequested = false;
  let audioContext;
  let noiseBuffer;
  let audioBus;
  let musicBuffer;
  let musicRendering;
  let musicTrack;
  let musicOffset = 0;
  let soundEnabled = getSaved("sound", "on") === "on";
  let bestScore = Math.max(0, Number(getSaved("score", 0)) || 0);
  let bestKills = Math.max(0, Number(getSaved("kills", 0)) || 0);

  function getSaved(key, fallback) {
    try {
      return localStorage.getItem("dead-rush." + key) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem("dead-rush." + key, String(value));
    } catch {
      // Storage can be disabled when playing from a local file.
    }
  }

  function digits(value, count) {
    return String(value).padStart(count, "0");
  }

  function elapsedText(time) {
    return digits(Math.floor(time / 60), 2) + ":" + digits(Math.floor(time % 60), 2);
  }

  function syncHUD() {
    const { hp, maxHP, level, xp, xpNeeded, kills, score, time, zombies, role } = run;
    fields.hp.textContent = hp + " / " + maxHP;
    fields.track.setAttribute("aria-valuemax", maxHP);
    fields.track.setAttribute("aria-valuenow", hp);
    fields.fill.style.width = hp / maxHP * 100 + "%";
    fields.level.textContent = digits(level, 2);
    const xpPercent = Math.min(100, Math.floor(xp / xpNeeded * 100));
    fields.xp.setAttribute("aria-valuenow", xpPercent);
    fields.xpFill.style.width = xpPercent + "%";
    fields.horde.textContent = countText(zombies.length);
    fields.wave.textContent = "WAVE " + digits(run.wave, 2);
    fields.waveGoal.textContent = run.street
      ? run.bossLoot ? "ラスボス撃破・宝箱を回収" : run.towerCleared ? "雷冠塔 制圧完了" : "雷冠塔・最終決戦"
      : "撃破 " + countText(run.waveKills) + " / " + countText(waveSize);
    const objective = run.bossLoot ? "・宝箱を回収" : run.boss ? "・ボス戦" : run.midbosses.length ? "・中ボス出現" : "";
    fields.waveReserves.textContent = "増援 " + countText(waveSize - run.waveSpawned) + objective;
    fields.waveGoal.dataset.boss = Boolean(run.street || run.boss || run.bossLoot) || run.wave % bossWaveInterval === 0;
    fields.waveReserves.hidden = Boolean(run.street);
    fields.zone.textContent = run.street ? towerRoom.name : city.districtAt(run.hero.x, run.hero.y);
    syncTowerDoor();
    fields.kills.textContent = digits(kills, 3);
    fields.score.textContent = digits(score, 6);
    fields.bestScore.textContent = digits(bestScore, 6);
    fields.bestKills.textContent = countText(bestKills);
    fields.clock.textContent = elapsedText(time);
    fields.power.textContent = run.power;
    fields.speed.textContent = run.speed.toFixed(run.speed % 1 === 0 ? 0 : 1);
    fields.role.textContent = role.name;
    const gunner = role.id === "gunner";
    const wind = role.id === "wind";
    fields.attackLabel.textContent = wind ? "うちわ攻撃" : gunner ? "ショットガン"
      : role.id === "lancer" ? "槍で攻撃" : role.id === "duelist" ? "双剣で攻撃" : "剣で攻撃";
    fields.attackHint.textContent = wind ? "狙った方向の扇形に風を起こし、敵を吹き飛ばす" : gunner ? "近距離の群れを散弾で攻撃"
      : role.id === "lancer" ? "前方の敵を一直線に貫く" : role.id === "duelist" ? "近くの敵をすばやく斬る" : "長押しで連斬、クリックでも攻撃";
    fields.touchAttack.textContent = wind ? "あおぐ" : gunner ? "撃つ" : "斬る";
    const dashName = wind ? "風の一閃" : "ダッシュ";
    const dashRecovery = wind && run.hero.dashIn > 0 ? Math.ceil(run.hero.dashIn * 10) / 10 + "秒" : "";
    const dashStatus = run.hero.windFocus ? "集中中" : dashRecovery ? "再使用まで " + dashRecovery : "";
    fields.dashLabel.textContent = fields.touchDashName.textContent = dashName;
    fields.dashHint.textContent = wind ? "風を一点に集め、前方を一直線に貫く" + (dashStatus ? "（" + dashStatus + "）" : "")
      : "ゾンビの群れをすり抜ける";
    fields.touchDashState.textContent = run.hero.windFocus ? "集中中" : dashRecovery;
    for (const skill of unlocks) {
      skill.element.classList.toggle("unlocked", level >= skill.level);
      const shotUpgrade = gunner && skill.level <= 3;
      const broad = skill.level === 2;
      const windUpgrade = wind && skill.level <= 3;
      const windDashUpgrade = wind && skill.level === 5;
      const name = shotUpgrade ? (broad ? "拡散弾" : "長射程弾")
        : windUpgrade ? (broad ? "旋風連撃" : "遠風") : windDashUpgrade ? "一閃強化" : skill.name;
      if (skill.label.textContent !== name) {
        skill.label.textContent = name;
        skill.element.title = shotUpgrade ? (broad ? "3発目が広がる" : "3発目の弾がさらに遠くまで届く")
          : windUpgrade ? (broad ? "3回目の風が広がり、より強く吹き飛ばす" : "3回目の風がさらに遠くまで届く")
            : windDashUpgrade ? "風の一閃の射程と威力が上がる" : skill.detail;
      }
    }

    syncSkill(specialButton, touchSpecial, fields.special, fields.touchSpecial, run.specialIn);
    syncSkill(roleButton, touchRole, fields.roleState, fields.touchRoleState, run.roleIn);
    fields.specialName.textContent = fields.touchSpecialName.textContent = run.specialLabel;
    fields.roleName.textContent = fields.touchRoleName.textContent = role.skill;
    if (run.gear.power.cooldown) {
      syncSkill(powerButton, touchPower, fields.powerState, fields.touchPowerState, run.powerIn);
      fields.powerName.textContent = fields.touchPowerName.textContent = run.gear.power.name;
    } else {
      powerButton.disabled = touchPower.disabled = true;
      fields.powerName.textContent = fields.touchPowerName.textContent = "特殊能力";
      fields.powerState.textContent = "未装備";
      fields.touchPowerState.textContent = "";
    }
    upgradeButton.disabled = touchUpgrade.disabled = mode !== "playing" || run.upgradePoints <= 0;
    fields.upgrades.textContent = fields.touchUpgrades.textContent = countText(run.upgradePoints);

    const boss = run.boss || run.midbosses[0];
    fields.boss.hidden = !boss;
    if (boss) {
      const hpLeft = Math.max(0, Math.ceil(boss.hp));
      const percent = boss.hp / boss.maxHP * 100;
      const major = isBoss(boss) || boss.kind === "final";
      fields.boss.dataset.major = major;
      const bossLabel = boss.kind === "final" ? "ラスボス" : major ? "WAVE " + run.wave + "・ボス戦" : "中ボス";
      const phaseName = boss.phaseName || (boss.enraged ? "狂乱" : "");
      fields.bossKind.textContent = phaseName ? bossLabel + "・" + phaseName : bossLabel;
      fields.bossName.textContent = boss.name;
      fields.bossHP.textContent = countText(hpLeft) + " / " + countText(boss.maxHP);
      fields.bossFill.style.width = percent + "%";
      fields.bossTrack.setAttribute("aria-label", boss.name + " のライフ");
      fields.bossTrack.setAttribute("aria-valuemax", boss.maxHP);
      fields.bossTrack.setAttribute("aria-valuenow", hpLeft);
    }
  }

  function syncSkill(button, touchButton, message, touchMessage, cooldown) {
    const playing = mode === "playing";
    const ready = cooldown <= 0;
    button.disabled = !playing;
    button.setAttribute("aria-disabled", !playing || !ready);
    touchButton.disabled = !ready;
    touchButton.setAttribute("aria-disabled", !ready);
    const countdown = ready ? "使用可能" : Math.ceil(cooldown * 10) / 10 + "秒";
    message.textContent = mode === "home" ? "出撃後に使用可能" : countdown;
    touchMessage.textContent = countdown;
  }

  function updateRecords() {
    if (run.score > bestScore) {
      bestScore = run.score;
      save("score", bestScore);
    }
    if (run.kills > bestKills) {
      bestKills = run.kills;
      save("kills", bestKills);
    }
  }

  function syncSound() {
    soundButton.setAttribute("aria-pressed", soundEnabled);
    const label = soundEnabled ? "サウンドオン" : "サウンドオフ";
    soundButton.setAttribute("aria-label", label);
    soundButton.title = label;
    soundButton.querySelector(".sound-label").textContent = label;
  }

  function unlockSound() {
    if (!soundEnabled || !window.AudioContext) return;
    if (!audioContext) {
      audioContext = new AudioContext();
      audioBus = audioContext.createDynamicsCompressor();
      audioBus.threshold.value = -16;
      audioBus.knee.value = 18;
      audioBus.ratio.value = 5;
      audioBus.attack.value = .003;
      audioBus.release.value = .14;
      const output = audioContext.createGain();
      output.gain.value = .68;
      audioBus.connect(output).connect(audioContext.destination);
      const frames = Math.ceil(audioContext.sampleRate * .55);
      noiseBuffer = audioContext.createBuffer(1, frames, audioContext.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  }

  function stopMusic(reset = false) {
    if (musicTrack) {
      const now = audioContext.currentTime;
      const { source, gain, startedAt } = musicTrack;
      musicOffset = (musicOffset + now - startedAt) % musicBuffer.duration;
      gain.gain.setTargetAtTime(0, now, .035);
      source.stop(now + .15);
      musicTrack = null;
    }
    if (reset) musicOffset = 0;
  }

  function prepareMusic() {
    if (!soundEnabled || !window.deadRushBgm) return;
    musicRendering ??= window.deadRushBgm.create().then((buffer) => {
      musicBuffer = buffer;
      syncMusic();
    }).catch(() => {
      // Sound effects remain available if offline audio rendering is unavailable.
    });
  }

  function syncMusic() {
    if (!soundEnabled || mode !== "playing" || document.hidden) {
      stopMusic();
      return;
    }
    if (!audioContext || musicTrack || !window.deadRushBgm) return;
    if (!musicBuffer) {
      prepareMusic();
      return;
    }
    const startedAt = audioContext.currentTime;
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0, startedAt);
    gain.gain.setTargetAtTime(.48, startedAt, .08);
    gain.connect(audioContext.destination);
    const source = audioContext.createBufferSource();
    source.buffer = musicBuffer;
    source.loop = true;
    source.connect(gain);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    musicTrack = { source, gain, startedAt };
    source.start(startedAt, musicOffset);
  }

  function effect(kind, defeated = 0) {
    if (!soundEnabled || audioContext?.state !== "running") return;
    const now = audioContext.currentTime;
    const weight = Math.min(1, Math.log2(1 + defeated) / 8);

    function envelope(start, duration, amount, attack) {
      const gain = audioContext.createGain();
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(amount, start + attack);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      gain.connect(audioBus);
      return gain;
    }

    function noise(type, from, to, duration, amount, delay = 0, attack = .003) {
      const start = now + delay;
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      source.buffer = noiseBuffer;
      filter.type = type;
      filter.Q.value = .75;
      filter.frequency.setValueAtTime(from, start);
      filter.frequency.exponentialRampToValueAtTime(to, start + duration);
      source.connect(filter).connect(envelope(start, duration, amount, attack));
      source.start(start, Math.random() * .13, duration);
    }

    function thump(from, to, duration, amount, delay = 0) {
      const start = now + delay;
      const source = audioContext.createOscillator();
      source.type = "sine";
      source.frequency.setValueAtTime(from, start);
      source.frequency.exponentialRampToValueAtTime(to, start + duration);
      source.connect(envelope(start, duration, amount, .004));
      source.start(start);
      source.stop(start + duration);
    }

    switch (kind) {
      case "slash":
        noise("bandpass", 6300, 750, .14, .24, 0, .014);
        noise("highpass", 4000, 1700, .067, .11, .015);
        break;
      case "hit":
        noise("bandpass", 5600, 940, .116, .23 + weight * .11, 0, .006);
        noise("lowpass", 1850, 280, .15, .27, .017);
        noise("highpass", 3300, 1500, .039, .19, .012);
        thump(171, 48, .18 + weight * .06, .23 + weight * .08, .012);
        break;
      case "ultimate":
        noise("bandpass", 450, 6100, .16, .25, 0, .06);
        noise("lowpass", 4000, 130, .36, .36, .055);
        noise("highpass", 4300, 1450, .17, .25, .062);
        thump(132, 35, .36, .35, .055);
        break;
      case "level":
        noise("bandpass", 1100, 5500, .23, .23, 0, .042);
        thump(575, 1170, .12, .11, .055);
        break;
      case "boss":
        noise("lowpass", 1450, 115, .34, .22, 0, .055);
        thump(102, 39, .34, .25, .035);
        break;
      case "tower-beam":
        noise("bandpass", 1800, 4900, .11, .11, 0, .009);
        noise("highpass", 5800, 1500, .11, .10, .026);
        noise("lowpass", 1550, 165, .21, .14, .030);
        thump(212, 51, .19, .15, .018);
        break;
      case "tower-thunder":
        noise("bandpass", 5100, 1050, .15, .085);
        thump(80, 39, .13, .075);
        break;
      case "heal":
        noise("bandpass", 900, 3800, .13, .10, 0, .023);
        thump(400, 775, .15, .11);
        break;
      case "hurt":
        noise("lowpass", 950, 205, .12, .18);
        thump(103, 49, .13, .15);
        break;
      case "skill":
        noise("bandpass", 1350, 5300, .23, .19, 0, .035);
        thump(260, 66, .21, .22, .028);
        break;
      case "shot":
        noise("bandpass", 4440, 1040, .09, .22);
        thump(214, 55, .125, .16);
        break;
      case "slug":
        noise("highpass", 6400, 2150, .10, .20);
        thump(185, 59, .13, .18);
        noise("lowpass", 2500, 160, .27, .27, .033);
        thump(121, 35, .29, .31, .031);
        break;
      case "uchiwa":
        noise("bandpass", 620, 3300, .21, .23, 0, .022);
        noise("highpass", 5600, 1700, .12, .10, .030);
        thump(132, 48, .12, .085, .02);
        break;
      case "wind":
        noise("bandpass", 550, 2850, .23, .18, 0, .037);
        noise("highpass", 4800, 1500, .16, .07, .044);
        break;
      case "wind-focus":
        noise("bandpass", 640, 2950, .18, .09, 0, .060);
        break;
      case "wind-line":
        noise("bandpass", 4250, 520, .24, .24, 0, .012);
        noise("highpass", 6300, 2700, .10, .12, .016);
        thump(155, 48, .16, .19, .012);
        break;
      case "gameover":
        noise("lowpass", 1620, 220, .35, .19, 0, .019);
        thump(128, 42, .31, .25);
        break;
      case "coin":
        noise("highpass", 4400, 2120, .08, .085);
        thump(877, 1360, .095, .095);
        break;
      case "chest":
        noise("bandpass", 490, 3000, .33, .26, 0, .06);
        thump(89, 42, .18, .28);
        break;
      case "prize":
      case "prize-legend":
        noise("bandpass", 1270, 5800, .25, .21, 0, .023);
        thump(470, 1150, .15, .15, .026);
        if (kind === "prize-legend") {
          noise("highpass", 4700, 2100, .248, .135, .06);
          thump(126, 38, .29, .28);
        }
        break;
      case "arrow":
        noise("bandpass", 5400, 1750, .095, .075, 0, .010);
        break;
    }
  }

  function freshRun(role = roles[roleIndex]) {
    const gear = inventory.loadout();
    const training = inventory.modifiers();
    const maxHP = role.hp + training.health;
    const kits = [city.openPosition(city.startX + 55, city.startY + 42)];
    if (training.openingKit) kits.push(city.openPosition(city.startX - 55, city.startY + 33));
    return {
      role, gear, training, heroSprite: makeHeroSprite(role, gear.skin),
      petSprite: window.deadRushItemSeries.makePetSprite(gear.pet),
      hp: maxHP, maxHP, level: 1, xp: 0, xpNeeded: xpFor(1), upgradePoints: training.openingPoint,
      power: role.power + gear.weapon.attack + training.attack, speed: role.speed + training.move,
      kills: 0, score: 0, time: 0, flash: 0, shake: 0,
      wave: 1, waveSpawned: 0, waveKills: 0, spawnCarry: 0,
      boss: null, bossLoot: null, bossAt: Infinity, bossIndex: 0,
      midbosses: [], midbossAt: 0, midbossIndex: Math.floor(Math.random() * midbossRoster.length),
      street: null, towerSector: null, towerEncounter: null, towerCleared: false,
      camera: { x: city.startX - width / 2, y: city.startY - height / 2 },
      coinCarry: 0, infantryPhase: 0,
      enemyAt: {},
      enemyCounts: Object.fromEntries(enemySchedules.map(({kind}) => [kind, 0])),
      hudIn: 0, bannerFor: 0, hitStop: 0, specialIn: 0, roleIn: 0, powerIn: 0,
      petIn: 1.4 - training.petOpen, petAttacks: 0,
      skillBoost: 1, swings: 0, weaponSwings: 0, healTick: 0, regenWait: 0,
      specialLabel: "天裂無双", announcementKind: "", lastArrowSound: -1,
      hero: {
        x: city.startX, y: city.startY, face: 1, aim: 0, moving: false,
        attackIn: 0, dashIn: 0, dashFor: 0, windFocus: null, fanSwingAt: -Infinity,
        hasteFor: 0, slowFor: 0, dx: 0, dy: 0, protectedFor: 0
      },
      zombies: [], arrows: [], items: kits,
      effects: [], debris: [], marks: [], popups: []
    };
  }

  function setMenuOpen(open) {
    screenMenu.setAttribute("aria-expanded", open);
    siteHeader.dataset.menuOpen = open;
  }

  function syncNavigation() {
    for (const button of screenButtons) {
      if (button.dataset.screen === currentScreen) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    const suspended = mode === "paused";
    byId("nav-battle").textContent = suspended && currentScreen !== "battle" ? "戦闘に戻る"
      : currentScreen === "battle" && mode !== "gameover" ? "戦闘" : "出撃";
    byId("home-deploy-label").textContent = suspended ? "戦闘に戻る" : "出撃する";
    homeRestart.hidden = !suspended;
  }

  function displayScreen(next) {
    const previous = currentScreen;
    if (previous !== next) {
      screens[previous].hidden = true;
      currentScreen = next;
      screens[next].hidden = false;
      window.scrollTo(0, 0);
    }
    if (previous === "gacha" && next !== previous) inventory.finishReveal();
    syncNavigation();
  }

  function openScreen(next) {
    if (roleDialog.open || upgradeDialog.open) return;
    setMenuOpen(false);
    if (next === "battle") {
      if (mode === "paused") enterBattle(false);
      else if (mode === "playing") battleScreen.focus({ preventScroll: true });
      else showRolePicker();
      return;
    }
    if (mode === "playing") pauseBattle(false);
    if (mode === "gameover") {
      clearInputs();
      mode = "home";
      run = freshRun();
      fields.callout.hidden = true;
      syncHUD();
    }
    inventory.prepareScreen(next);
    displayScreen(next);
    screens[next].focus({ preventScroll: true });
  }

  function enterBattle(reset) {
    clearInputs();
    unlockSound();
    if (reset) {
      stopMusic(true);
      run = freshRun();
      beginWave(1);
    }
    mode = "playing";
    syncMusic();
    displayScreen("battle");
    battleScreen.focus({ preventScroll: true });
    overlay.hidden = true;
    pauseButton.hidden = false;
    touchControls.hidden = false;
    fields.status.textContent = "戦闘中";
    syncHUD();
  }

  function showBattleOverlay(heading, type) {
    title.hidden = true;
    overlayTitle.hidden = false;
    overlayTitle.textContent = heading;
    overlay.dataset.screen = type;
    overlay.querySelector(".enter-note").hidden = true;
    pauseButton.hidden = true;
    touchControls.hidden = true;
    homeButton.hidden = false;
    overlay.hidden = false;
    syncHUD();
  }

  function pauseBattle(focus = true) {
    if (mode !== "playing") return;
    clearInputs();
    mode = "paused";
    syncMusic();
    startButton.hidden = false;
    byId("restart").hidden = false;
    resultStats.hidden = true;
    byId("result-wave").hidden = true;
    overlayCopy.hidden = false;
    overlayCopy.textContent = "レベル " + run.level + "　／　" + countText(run.kills) + " 体撃破";
    byId("start-text").textContent = "戦闘に戻る";
    fields.status.textContent = "一時停止中";
    showBattleOverlay("一時停止", "pause");
    syncNavigation();
    if (focus) startButton.focus({ preventScroll: true });
  }

  function finishBattle() {
    clearInputs();
    mode = "gameover";
    syncMusic();
    run.shake = 0;
    run.flash = 0;
    fields.callout.hidden = true;
    startButton.hidden = true;
    byId("restart").hidden = true;
    overlayCopy.hidden = true;
    byId("result-time").textContent = elapsedText(run.time);
    byId("result-kills").textContent = countText(run.kills);
    byId("result-level").textContent = countText(run.level);
    byId("result-score").textContent = countText(run.score);
    resultStats.hidden = false;
    byId("result-wave").textContent = "到達 WAVE " + run.wave;
    byId("result-wave").hidden = false;
    const heading = "ゲームオーバー";
    fields.status.textContent = heading;
    showBattleOverlay(heading, mode);
    syncNavigation();
    homeButton.focus({ preventScroll: true });
    effect("gameover");
  }

  function returnHome() {
    if (mode === "paused" || mode === "gameover") openScreen("home");
  }

  function clearInputs() {
    keys.clear();
    touchKeys.clear();
    pointerAttack = null;
    attackRequest = null;
    dashRequested = false;
    specialRequested = false;
    roleRequested = false;
    powerRequested = false;
    touchControls.querySelectorAll(".is-held").forEach((button) => button.classList.remove("is-held"));
  }

  function pressed(...codes) {
    return codes.some((code) => keys.has(code) || touchKeys.has(code));
  }

  function movement() {
    const x = Number(pressed("ArrowRight", "KeyD")) - Number(pressed("ArrowLeft", "KeyA"));
    const y = Number(pressed("ArrowDown", "KeyS")) - Number(pressed("ArrowUp", "KeyW"));
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length };
  }

  function limit(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }

  function activeMap() {
    return run.street ? towerRoom : city;
  }

  function atTowerDoor() {
    const door = run.street ? towerRoom.door : city.towerDoor;
    return Math.hypot(run.hero.x - door.x, run.hero.y - door.y) <= 24;
  }

  function syncTowerDoor() {
    towerButton.hidden = mode !== "playing" || !atTowerDoor();
    towerDoorLabel.textContent = run.street ? "街へ戻る" : "雷冠塔に入る";
  }

  function saveSector() {
    return Object.fromEntries(sectorFields.map((key) => [key, run[key]]));
  }

  function startTowerSector() {
    const hp = Math.round(2.1 * Math.max(5950 + run.wave * 82 + run.power * 7, run.power * 70));
    const boss = { kind: "final", name: "雷冠の終焉王", bossType: { id: "tower-warden", tint: "#e2a6f8" },
      hp, maxHP: hp, reward: 64000, xp: 690, x: width / 2, y: 104, phase: 0, face: 1,
      enraged: false, windup: 0, flash: 0 };
    run.towerEncounter = window.deadRushTower.createEncounter(towerRoom, boss);
    return { camera: { x: 0, y: 0 }, zombies: [boss], boss, bossLoot: null, midbosses: [],
      items: [{ x: width * .23, y: height * .79 }, { x: width * .77, y: height * .79 }],
      arrows: [], effects: [], marks: [], debris: [], popups: [] };
  }

  function useTowerDoor() {
    if (mode !== "playing" || !atTowerDoor()) return;
    clearInputs();
    const hero = run.hero;
    hero.moving = false;
    hero.dashFor = 0;
    hero.windFocus = null;
    hero.protectedFor = Math.max(hero.protectedFor, .78);
    run.shake = run.flash = run.hitStop = 0;
    if (run.street) {
      const { sector, position, enteredAt } = run.street;
      run.towerSector = saveSector();
      Object.assign(run, sector);
      Object.assign(hero, position);
      const indoorTime = run.time - enteredAt;
      for (const kind of Object.keys(run.enemyAt)) run.enemyAt[kind] += indoorTime;
      run.bossAt += indoorTime;
      run.midbossAt += indoorTime;
      run.street = null;
      announce("中央交差点へ帰還", "start", 1.15);
    } else {
      run.street = { sector: saveSector(), position: city.openPosition(city.towerDoor.x, city.towerDoor.y + 12),
        enteredAt: run.time };
      run.towerSector ??= startTowerSector();
      Object.assign(run, run.towerSector);
      Object.assign(hero, towerRoom.entry, { aim: -Math.PI / 2 });
      const label = run.towerCleared ? "雷冠塔 制圧完了" : "最終決戦 ／ 雷冠の終焉王";
      announce(label, "boss", 1.9);
      if (!run.towerCleared) effect("boss");
    }
    fields.status.textContent = run.street && run.towerCleared ? "雷冠塔 制圧完了" : "戦闘中";
    syncHUD();
    battleScreen.focus({ preventScroll: true });
  }

  function followCamera(dt) {
    if (run.street) return;
    const hero = run.hero;
    const camera = run.camera;
    const x = limit(hero.x - width / 2, 0, worldWidth - width);
    const y = limit(hero.y - height / 2, 0, worldHeight - height);
    const fraction = reduceMotion ? 1 : 1 - Math.exp(-dt * 9.5);
    camera.x += (x - camera.x) * fraction;
    camera.y += (y - camera.y) * fraction;
    if (Math.abs(x - camera.x) < .5) camera.x = x;
    if (Math.abs(y - camera.y) < .5) camera.y = y;
  }

  function announce(text, kind, duration = 1.45) {
    // A level-up caused by a special should leave its name visible.
    if (kind === "level" && run.announcementKind === "ultimate" && run.bannerFor > 0) return;
    run.announcementKind = kind;
    run.bannerFor = duration;
    fields.callout.dataset.kind = kind;
    fields.callout.textContent = text;
    fields.callout.hidden = false;
  }

  function pointerAim(hero) {
    const pointer = pointerAttack || (attackRequest === true ? null : attackRequest);
    return pointer ? Math.atan2(pointer.y + Math.round(run.camera.y) - hero.y,
      pointer.x + Math.round(run.camera.x) - hero.x) : null;
  }

  function aimSwing(hero, preferBoss = false) {
    const angle = pointerAim(hero);
    if (angle !== null) return angle;
    if (hero.moving) return hero.aim;
    const boss = run.boss || run.midbosses[0];
    if (preferBoss && boss && Math.hypot(boss.x - hero.x, boss.y - hero.y) < 145) {
      return Math.atan2(boss.y - hero.y, boss.x - hero.x);
    }
    let target = null;
    let nearest = Infinity;
    for (const zombie of run.zombies) {
      const dx = zombie.x - hero.x;
      const dy = zombie.y - hero.y;
      const distance = dx * dx + dy * dy;
      if (distance < nearest) {
        nearest = distance;
        target = zombie;
      }
    }
    return target ? Math.atan2(target.y - hero.y, target.x - hero.x) : hero.aim;
  }

  function spray(x, y, colors, count, angle) {
    for (let i = 0; i < count && run.debris.length < 390; i++) {
      const direction = angle + (Math.random() - .5) * 2.6;
      const speed = 15 + Math.random() * 94;
      const life = .16 + Math.random() * .42;
      run.debris.push({ x, y, dx: Math.cos(direction) * speed, dy: Math.sin(direction) * speed,
        color: colors[i % colors.length], size: 1 + (i % 3 === 0), life, total: life });
    }
  }

  function petPosition() {
    const hero = run.hero;
    const map = activeMap();
    return { x: limit(hero.x - hero.face * 18 + Math.sin(run.time * 3.2) * 5, 9, map.width - 9),
      y: limit(hero.y + 9 + Math.cos(run.time * 4.1) * 4, 13, map.height - 13) };
  }

  function actPet(dt) {
    const pet = run.gear.pet;
    if (!pet.pulse || mode !== "playing") return;
    run.petIn -= dt;
    if (run.petIn > 0) return;
    const { x, y } = petPosition();
    const dx = x - run.hero.x;
    const dy = y - run.hero.y;
    const training = run.training;
    const bonusRadius = training.petEcho && ++run.petAttacks % 3 === 0 ? 14 : 0;
    const radius = pet.radius + training.petRadius + bonusRadius;
    run.petIn = pet.pulse * (1 - training.petCycle);
    const damage = (25 + run.power * 1.45) * (1 + training.petDamage);
    const landed = strike("pet", damage, (ox, oy) => (ox - dx) ** 2 + (oy - dy) ** 2 <= radius ** 2,
      (pet.stun ?? .14) + training.petStun);
    if (landed) {
      run.hp = Math.min(run.maxHP, run.hp + (pet.heal || 0) + training.petHeal);
      run.effects.push({ kind: pet.petVisual || (pet.id === "dragon" ? "storm" : "spin"),
        x, y, radius, life: .36, total: .36, color: pet.tint });
    }
  }

  function castPower() {
    const power = run.gear.power;
    if (mode !== "playing" || !power.cooldown || run.powerIn > 0) return;
    const training = run.training;
    run.powerIn = power.cooldown * (1 - training.powerRecharge);
    const hero = run.hero;
    const damage = (57 + run.power * 4.6) * (power.multiplier ?? 1) * (1 + training.powerDamage);
    if (power.id === "bolt" || power.fan || power.line) {
      const angle = aimSwing(hero, true);
      const vx = Math.cos(angle);
      const vy = Math.sin(angle);
      const reach = power.reach ?? (power.fan ? 142 : 179);
      for (const offset of power.fan ? [-.35, 0, .35] : [0]) {
        run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle: angle + offset, reach,
          life: .42, total: .42, color: power.tint });
      }
      strike("power", damage * (power.fan ? 1.02 : 1.17), (dx, dy) => {
        const projection = vx * dx + vy * dy;
        return projection > -7 && projection < reach &&
          Math.abs(vx * dy - vy * dx) <= (power.fan ? 12 + projection * .36 : 24);
      });
    } else if (power.targetStorm) {
      const angle = aimSwing(hero, true);
      const distance = power.targetDistance ?? 100;
      const radius = power.radius ?? 63;
      const map = activeMap();
      const dx = limit(hero.x + Math.cos(angle) * distance, 22, map.width - 22) - hero.x;
      const dy = limit(hero.y + Math.sin(angle) * distance, 17, map.height - 17) - hero.y;
      run.effects.push({ kind: "storm", x: hero.x + dx, y: hero.y + dy, radius,
        life: .55, total: .55, color: power.tint });
      strike("power", damage * 1.31, (x, y) => (x - dx) ** 2 + (y - dy) ** 2 <= radius ** 2,
        (power.stun ?? .14) * (1 + training.statusTime));
    } else {
      const gravity = power.id === "gravity";
      const radius = power.radius ?? (gravity ? 113 : power.shield ? 65 : 81);
      if (power.shield) hero.protectedFor = Math.max(hero.protectedFor, power.shield);
      run.effects.push({ kind: gravity ? "storm" : "spin", x: hero.x, y: hero.y - 5, radius,
        life: .51, total: .51, color: power.tint });
      strike("power", damage * (gravity ? 1.08 : power.shield ? .67 : .77),
        (dx, dy, squared) => squared <= radius ** 2, (power.stun ?? (gravity ? .2 : 1.65)) * (1 + training.statusTime));
      if (gravity) {
        for (const enemy of run.zombies) {
          if (enemy.bossType) continue;
          const dx = enemy.x - hero.x;
          const dy = enemy.y - hero.y;
          if (dx * dx + dy * dy <= (radius + 27) ** 2) {
            city.move(enemy, -dx * .52, -dy * .52);
            enemy.stun = Math.max(enemy.stun, .45 * (1 + training.statusTime));
          }
        }
      }
    }
    announce(power.name, "skill", .90);
    effect("skill");
    syncHUD();
  }

  function xpFor(level) {
    const offset = level - 1;
    return 330 + 225 * offset + 34 * offset ** 2;
  }

  function gainLevels() {
    const before = run.level;
    while (run.xp >= run.xpNeeded) {
      run.xp -= run.xpNeeded;
      run.level++;
      run.upgradePoints++;
      run.xpNeeded = xpFor(run.level);
    }
    if (run.level === before) return;
    run.hp = Math.min(run.maxHP, run.hp + run.training.levelHeal * (run.level - before));
    run.hero.protectedFor = Math.max(run.hero.protectedFor, run.training.levelGuard);
    run.specialLabel = run.level >= 8 ? "天裂無双・極" : "天裂無双";
    run.popups.push({ x: run.hero.x, y: run.hero.y - 36, life: 1.05,
      text: "LEVEL " + run.level + " UP  +" + (run.level - before), color: "#f8ed93" });
    fields.status.textContent = "強化ポイント " + countText(run.upgradePoints) + "・Uで強化";
    effect("level");
  }

  function award(defeated, points, xp, bossPoints) {
    const before = run.kills;
    const training = run.training;
    const pet = run.gear.pet;
    run.kills += defeated;
    if (!run.street) run.waveKills += defeated;
    run.score += Math.round((points + (defeated - 1) * 25) * (1 + training.score));
    run.xp += xp * (1 + training.xp);
    gainLevels();
    const petBonus = pet.tier !== "base" ? (pet.coinBonus || 0) + training.petCoin : 0;
    const ordinary = defeated - Number(bossPoints > 0);
    run.coinCarry += ordinary / 54 * (1 + training.coin + petBonus);
    const coins = Math.floor(run.coinCarry + 1e-9);
    run.coinCarry = Math.max(0, run.coinCarry - coins);
    inventory.recordBattle({ defeated, coins, bossPoints });
    const { x, y, aim } = run.hero;
    if (coins > 0) {
      run.popups.push({ x: x + 12, y: y - 38, life: .82, text: "+" + countText(coins) + " COIN", color: "#ffe3a0" });
      effect("coin");
    }
    if (Math.floor(before / 130) < Math.floor(run.kills / 130) && run.items.length < 4) {
      const map = activeMap();
      run.items.push(map.openPosition(limit(x + Math.cos(aim) * 43, 22, map.width - 22),
        limit(y + Math.sin(aim) * 43, 23, map.height - 23)));
    }
    run.popups.push({ x, y: y - 24, life: .85, text: countText(defeated) + " K.O.", color: "#efffb0" });
    updateRecords();
    syncHUD();
  }

  function isBoss(enemy) {
    return enemy.kind === "boss";
  }

  function strike(kind, power, intersects, stunDuration = .14, onSurvivor, onVisibleDefeat) {
    let defeated = 0;
    let points = 0;
    let xp = 0;
    let bossPoints = 0;
    let defeatedMidboss = null;
    let landed = false;
    let kept = 0;
    const zombies = run.zombies;
    const hero = run.hero;
    const { x: viewX, y: viewY } = run.camera;
    const heavyBonus = 1 + run.training.heavyDamage;
    const heavyXp = 1 + run.training.chiefXp;
    for (const enemy of zombies) {
      const dx = enemy.x - hero.x;
      const dy = enemy.y - hero.y;
      const squared = dx * dx + dy * dy;
      if (!intersects(dx, dy, squared, enemy)) {
        zombies[kept++] = enemy;
        continue;
      }
      landed = true;
      const heavy = Boolean(enemy.bossType);
      enemy.hp -= heavy ? power * heavyBonus : power;
      if (enemy.hp > 0) {
        enemy.flash = .14;
        if (!heavy) enemy.stun = Math.max(enemy.stun, stunDuration);
        onSurvivor?.(enemy);
        zombies[kept++] = enemy;
        if (heavy || enemy.kind === "shield" || enemy.kind === "armored") {
          spray(enemy.x, enemy.y - 10, ["#ffd3a3", "#ff8096", "#e9ff9d"], 5, Math.atan2(dy, dx));
        }
        continue;
      }

      defeated++;
      points += enemy.reward;
      const xpScale = (kind === "ultimate" ? .32 : .72) * (heavy ? heavyXp : 1);
      xp += enemy.kind === "walker" ? (kind === "ultimate" ? .031 : .15) : enemy.xp * xpScale;
      if (isBoss(enemy) || enemy.kind === "final") {
        const final = enemy.kind === "final";
        const map = activeMap();
        bossPoints += final ? 5 : 3;
        run.boss = null;
        const loot = map.openPosition(limit(enemy.x, 24, map.width - 24), limit(enemy.y, 23, map.height - 23));
        run.bossLoot = { ...loot, droppedAt: run.time };
        hero.protectedFor = Math.max(hero.protectedFor, 1.25);
        if (final) {
          run.towerCleared = true;
          run.towerEncounter.clear();
        }
        announce((final ? "ラスボス" : enemy.name) + " 撃破 ／ 宝箱を回収", "boss", 2.2);
      } else if (enemy.kind === "midboss") {
        run.midbosses.splice(run.midbosses.indexOf(enemy), 1);
        defeatedMidboss = enemy;
      } else if (enemy.kind !== "walker") {
        run.enemyCounts[enemy.kind]--;
      }
      const sample = defeated % (kind === "ultimate" ? 13 : 5);
      if ((!heavy && sample !== 1) || enemy.x < viewX - 6 || enemy.x > viewX + width + 6 ||
          enemy.y < viewY - 6 || enemy.y > viewY + height + 6) continue;
      onVisibleDefeat?.(enemy);
      spray(enemy.x, enemy.y - 6, ["#e4ff9d", "#99b85b", "#b178a7", "#ffbc81"], heavy ? 22 : 7, Math.atan2(dy, dx));
      if (run.marks.length < 117) run.marks.push({ x: enemy.x, y: enemy.y, life: 1.7, size: 2 + Math.random() * 4 });
    }
    zombies.length = kept;
    if (defeated) award(defeated, points, xp, bossPoints);
    if (defeatedMidboss && !bossPoints && !run.bossLoot) {
      announce(defeatedMidboss.name + " 撃破", "boss", 1.4);
    }
    if (landed && kind !== "wind") {
      run.shake = Math.max(run.shake, Math.min(4.1, 1.5 + .44 * Math.sqrt(defeated)));
      if (!reduceMotion) run.hitStop = kind === "ultimate" ? .036 : .015;
    }
    if (kind === "shot" || kind === "slug") effect(kind, defeated);
    else if (kind !== "ultimate" && kind !== "pet" && kind !== "wind") effect(landed ? "hit" : "slash", defeated);
    return landed;
  }

  function fireGunner(angle, reach, spread, color) {
    const hero = run.hero;
    hero.face = Math.cos(angle) < 0 ? -1 : 1;
    run.effects.push({ kind: "tracer", x: hero.x, y: hero.y - 8, angle, reach, spread,
      color, life: .21, total: .21 });
  }

  function clearLineDistance(map, x, y, dx, dy, maxReach, radius) {
    const bounds = map.bounds || { left: 14, top: 14, right: map.width - 14, bottom: map.height - 14 };
    let reach = 0;
    while (reach < maxReach) {
      const distance = Math.min(reach + 2, maxReach);
      const nextX = x + dx * distance;
      const nextY = y + dy * distance;
      if (nextX < bounds.left || nextX > bounds.right || nextY < bounds.top || nextY > bounds.bottom ||
          map.blocked?.(nextX, nextY, radius)) break;
      reach = distance;
    }
    return reach;
  }

  function fireExplosiveSlug(angle, power) {
    const hero = run.hero;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let reach = clearLineDistance(activeMap(), hero.x, hero.y, dx, dy, 176 + run.gear.weapon.reach, 1);

    for (const enemy of run.zombies) {
      const x = enemy.x - hero.x;
      const y = enemy.y - hero.y;
      const front = x * dx + y * dy;
      const hitRadius = enemy.bossType ? 20 : 10;
      if (front < -hitRadius || front > reach + hitRadius) continue;
      const side = y * dx - x * dy;
      const intersection = hitRadius * hitRadius - side * side;
      if (intersection < 0) continue;
      const offset = Math.sqrt(intersection);
      if (front + offset < 0) continue;
      reach = Math.min(reach, Math.max(0, front - offset));
      if (reach === 0) break;
    }

    const radius = 57;
    const impactX = dx * reach;
    const impactY = dy * reach;
    run.effects.push({ kind: "slug", x: hero.x, y: hero.y, angle, impactX, impactY, reach, radius, life: .44, total: .44 });
    spray(hero.x + impactX, hero.y + impactY - 5, ["#fff0b8", "#ffad58", "#ed774d", "#d7a7f0"], 31, angle);
    strike("slug", power, (x, y) => (x - impactX) ** 2 + (y - impactY) ** 2 <= radius ** 2, .38);
    run.shake = Math.max(run.shake, 3);
  }

  function sendWind(x, y, angle, { radius, power, push, halfAngle = Math.PI / 3, fan = false }) {
    run.effects.push({ kind: "wind", x, y, radius, power, push, fan, angle, halfAngle,
      axisX: Math.cos(angle), axisY: Math.sin(angle), alignmentSquared: Math.cos(halfAngle) ** 2,
      swept: 0, hits: new WeakSet(), launches: 0, life: .39, total: .39 });
    effect(fan ? "uchiwa" : "wind");
  }

  function outwardWind(wave, enemy) {
    const dx = enemy.x - wave.x;
    const dy = enemy.y - wave.y;
    const distance = Math.hypot(dx, dy);
    return distance > 0 ? { x: dx / distance, y: dy / distance }
      : { x: wave.axisX, y: wave.axisY };
  }

  function launchDefeatedEnemy(wave, enemy, map) {
    if (reduceMotion || enemy.bossType || wave.launches >= 16) return;
    const direction = outwardWind(wave, enemy);
    const travel = clearLineDistance(map, enemy.x, enemy.y, direction.x, direction.y, wave.push, 4);
    if (travel < 2) return;
    wave.launches++;
    run.effects.push({ kind: "fan-flight", tile: enemyTile(enemy), x: enemy.x, y: enemy.y,
      dx: direction.x * travel, dy: direction.y * travel, life: .31, total: .31 });
  }

  function updateWindWaves(dt) {
    for (const wave of run.effects) {
      if (wave.kind !== "wind" || wave.swept >= wave.radius) continue;
      const age = wave.total - wave.life + dt;
      const front = age >= windExpandFor ? wave.radius
        : wave.radius * (Math.floor(age / windSweepInterval) * windSweepInterval / windExpandFor);
      if (front <= wave.swept) continue;
      wave.swept = front;
      const limitSquared = front * front;
      const map = activeMap();
      strike("wind", wave.power, (_dx, _dy, _squared, enemy) => {
        const x = enemy.x - wave.x;
        const y = enemy.y - wave.y;
        const distanceSquared = x * x + y * y;
        if (distanceSquared > limitSquared) return false;
        const ahead = x * wave.axisX + y * wave.axisY;
        if (ahead < 0 || ahead * ahead < distanceSquared * wave.alignmentSquared || wave.hits.has(enemy)) return false;
        wave.hits.add(enemy);
        return true;
      }, .24, (enemy) => {
        const direction = outwardWind(wave, enemy);
        const push = wave.push * (enemy.bossType ? .22 : 1);
        if (wave.fan && !enemy.bossType && !run.street) {
          enemy.fanLaunch = { direction, push, left: fanLaunchFor };
        } else {
          map.move(enemy, direction.x * push, direction.y * push);
        }
      }, wave.fan ? (enemy) => launchDefeatedEnemy(wave, enemy, map) : undefined);
    }
  }

  function swing() {
    const hero = run.hero;
    const wind = run.role.id === "wind";
    const angle = wind ? (pointerAim(hero) ?? hero.aim) : aimSwing(hero);
    const aimX = Math.cos(angle);
    const aimY = Math.sin(angle);
    const weapon = run.gear.weapon;
    const combo = run.level >= 2 && ++run.swings % 3 === 0;
    const weaponStrike = ++run.weaponSwings;
    const starStrike = Boolean(weapon.star && weaponStrike % 4 === 0);
    const nova = (weapon.nova && weaponStrike % 5 === 0) || (run.training.freeNova && weaponStrike % 6 === 0);
    const novaRadius = 52;
    if (nova && !wind) {
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 5, radius: novaRadius, life: .33, total: .33, color: weapon.tint });
    }
    const damage = run.power * (1 + run.training.strikeDamage) * (combo ? 1.47 + run.training.comboDamage : 1);
    const attackCycle = (weapon.speed || 1) * (1 - run.training.attackCycle);

    if (wind) {
      const radius = 45 + weapon.reach + run.training.reach + (combo ? 11 : 0);
      const longWave = starStrike || (combo && run.level >= 3);
      const reach = Math.max(radius + (longWave ? 15 : 0), nova ? novaRadius : 0);
      hero.attackIn = (.32 - .085 * (run.level - 1) / (run.level + 10)) * attackCycle;
      hero.aim = angle;
      if (Math.abs(aimX) > .01) hero.face = Math.sign(aimX);
      hero.fanSwingAt = run.time;
      sendWind(hero.x, hero.y, angle, { radius: reach, power: damage, push: combo ? 66 : 46, fan: true });
      return;
    }

    if (run.role.id === "gunner") {
      const longShot = starStrike || (combo && run.level >= 3);
      const reach = 115 + weapon.reach * 2 + run.training.shotReach + (longShot ? 34 : 0);
      const spread = combo ? .82 : .61;
      hero.attackIn = (.30 - .08 * (run.level - 1) / (run.level + 10)) * attackCycle;
      fireGunner(angle, reach, spread, starStrike ? weapon.tint : "#ffe2aa");
      strike("shot", damage * (starStrike ? 1.23 : 1), (dx, dy, squared) => {
        if (nova && squared <= novaRadius ** 2) return true;
        const forward = aimX * dx + aimY * dy;
        return forward >= -3 && squared <= reach * reach && Math.abs(aimX * dy - aimY * dx) <= 10 + forward * spread;
      });
      return;
    }

    if (run.role.id === "lancer") {
      const reach = (starStrike ? 143 : combo ? 105 : 77) + weapon.reach + run.training.reach;
      hero.attackIn = .32 * attackCycle;
      hero.face = aimX < 0 ? -1 : 1;
      run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle, reach,
        life: .22, total: .22, color: run.role.tint });
      strike("swing", damage, (dx, dy, squared) => {
        const forward = aimX * dx + aimY * dy;
        return (nova && squared <= novaRadius ** 2) ||
          (forward >= -8 && forward <= reach && Math.abs(aimX * dy - aimY * dx) <= (combo ? 20 : 12));
      });
      return;
    }

    const dual = run.role.id === "duelist";
    const radius = (dual ? 38 : 50) + weapon.reach + run.training.reach + 11 * (run.level - 1) / (run.level + 8);
    const flyingBlade = starStrike || (combo && run.level >= 3);
    const reach = combo ? radius * 1.20 : radius;
    const arc = { kind: combo || dual ? "spin" : "arc", x: hero.x, y: hero.y - 5, angle, radius: reach, life: .20, total: .20, landed: false };
    if (flyingBlade) {
      run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle, reach: radius + 96, life: .32, total: .32, color: starStrike ? weapon.tint : undefined });
    }
    run.effects.push(arc);
    hero.attackIn = ((dual ? .22 : .29) - .11 * (run.level - 1) / (run.level + 10)) * attackCycle;
    hero.face = aimX < 0 ? -1 : 1;
    arc.landed = strike("swing", damage, (dx, dy, squared) => {
      if (squared <= 169 || ((combo || dual) && squared <= reach * reach) || (nova && squared <= novaRadius ** 2)) return true;
      const forward = aimX * dx + aimY * dy;
      if (squared <= reach * reach && forward >= swingThreshold * Math.sqrt(squared)) return true;
      return flyingBlade && forward >= 0 && forward < radius + 96 && Math.abs(aimX * dy - aimY * dx) < 18;
    });
  }

  function castUltimate() {
    if (mode !== "playing" || run.specialIn > 0) return;
    const hero = run.hero;
    const empowered = run.level >= 8;
    run.specialIn = ultimateCooldown * (1 - run.training.ultimateRecharge);
    hero.protectedFor = Math.max(hero.protectedFor, 1.35 + run.training.ultimateGuard);
    const padding = empowered ? 45 : 3;
    const { x, y } = run.camera;
    const left = Math.round(x) - padding;
    const top = Math.round(y) - padding;
    const right = left + width + padding * 2;
    const bottom = top + height + padding * 2;
    const inRange = (object) => object.x >= left && object.x <= right && object.y >= top && object.y <= bottom;
    run.arrows = run.arrows.filter((arrow) => !inRange(arrow));
    run.effects.push({ kind: "ultimate", x: hero.x, y: hero.y, life: .63, total: .63, empowered });
    announce(run.specialLabel, "ultimate", 1.65);
    const damage = (195 + run.power * (empowered ? 4.2 : 2.5)) * (1 + run.training.ultimateDamage);
    strike("ultimate", damage, (dx, dy, squared, enemy) => inRange(enemy));
    run.shake = Math.max(run.shake, 6);
    effect("ultimate");
    syncHUD();
  }

  function castRoleSkill() {
    if (mode !== "playing" || run.roleIn > 0) return;
    const hero = run.hero;
    const role = run.role;
    const angle = role.id === "wind" ? (pointerAim(hero) ?? hero.aim) : aimSwing(hero, true);
    const vx = Math.cos(angle);
    const vy = Math.sin(angle);
    const basePower = (42 + run.power * 4.6) * run.skillBoost * (1 + run.training.roleDamage);
    run.roleIn = role.cooldown * (1 - run.training.roleRecharge);
    hero.face = vx < 0 ? -1 : 1;

    if (role.id === "gunner") {
      fireExplosiveSlug(angle, basePower * 1.38);
    } else if (role.id === "wind") {
      hero.aim = angle;
      hero.fanSwingAt = run.time;
      sendWind(hero.x, hero.y, angle, { radius: 93, power: basePower * 1.20, push: 56, halfAngle: 5 * Math.PI / 12 });
      run.shake = Math.max(run.shake, 2.7);
    } else if (role.id === "guard") {
      hero.protectedFor = Math.max(hero.protectedFor, 2.7);
      run.hp = Math.min(run.maxHP, run.hp + 31);
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 4, radius: 63, life: .36, total: .36, color: role.tint });
      strike("role", basePower, (dx, dy, squared) => squared <= 63 ** 2);
    } else if (role.id === "medic") {
      hero.protectedFor = Math.max(hero.protectedFor, 1.9);
      hero.slowFor = 0;
      run.hp = Math.min(run.maxHP, run.hp + 50);
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 4, radius: 54, life: .48, total: .48, color: role.tint });
      strike("role", basePower * .88, (dx, dy, squared) => squared <= 54 ** 2, .65);
      effect("heal");
    } else if (role.id === "duelist") {
      hero.protectedFor = Math.max(hero.protectedFor, .95);
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 5, radius: 76, life: .46, total: .46, color: role.tint });
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 5, radius: 53, life: .27, total: .27, color: "#fff1fa" });
      strike("role", basePower * 1.45, (dx, dy, squared) => squared <= 76 ** 2);
    } else if (role.id === "storm" || role.id === "frost") {
      const frost = role.id === "frost";
      const boss = run.boss || run.midbosses[0];
      const targetDistance = boss ? Math.hypot(boss.x - hero.x, boss.y - hero.y) : Infinity;
      const distance = targetDistance < 129 && !pointerAttack && !hero.moving ? targetDistance : 76;
      const map = activeMap();
      const dx = limit(hero.x + vx * distance, 17, map.width - 17) - hero.x;
      const dy = limit(hero.y + vy * distance, 15, map.height - 15) - hero.y;
      const radius = frost ? 53 : 40;
      run.effects.push({ kind: frost ? "slam" : "storm", x: hero.x + dx, y: hero.y + dy,
        radius, life: .41, total: .41, color: role.tint });
      strike("role", basePower * (frost ? 1.08 : 1.18),
        (x, y) => (x - dx) ** 2 + (y - dy) ** 2 <= radius ** 2, frost ? 2.5 : .14);
    } else {
      const scout = role.id === "scout";
      const lancer = role.id === "lancer";
      const reach = scout ? 83 : lancer ? 180 : 149;
      run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle, reach, life: .38, total: .38, color: role.tint });
      strike("role", basePower * (scout ? .95 : lancer ? 1.5 : 1.15), (dx, dy) => {
        const front = dx * vx + dy * vy;
        return front >= -12 && front <= reach && Math.abs(dx * vy - dy * vx) <= (scout || lancer ? 20 : 28);
      });
      if (scout) {
        const oldX = hero.x;
        const oldY = hero.y;
        activeMap().move(hero, vx * 76, vy * 76, heroRadius);
        hero.protectedFor = Math.max(hero.protectedFor, .95);
        spray(oldX, oldY - 5, ["#d7ffea", "#8df5d7", "#a6afff"], 26, angle + Math.PI);
      }
    }
    announce(role.skill, "skill", .88);
    if (role.id !== "gunner" && role.id !== "wind") effect("skill");
    syncHUD();
  }

  function startDash(hero) {
    hero.dashIn = .7 - run.training.dashRecharge;
    hero.dashFor = .17 + run.training.dashTime;
    if (run.training.dashHaste) hero.hasteFor = .78;
    hero.protectedFor = Math.max(hero.protectedFor, .36 + run.training.dashGuard);
    run.hp = Math.min(run.maxHP, run.hp + run.training.dashHeal);
    hero.dx = Math.cos(hero.aim);
    hero.dy = Math.sin(hero.aim);
    spray(hero.x, hero.y - 2, ["#e8e1a3", "#9cd692", "#9984bf"], 13, hero.aim + Math.PI);
    if (run.level < 5 && !run.training.dashAttack) return;
    run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 4, angle: hero.aim, reach: 63, life: .19, total: .19 });
    strike("dash", run.power * 1.75, (dx, dy) => {
      const front = dx * hero.dx + dy * hero.dy;
      return front >= -10 && front < 65 && Math.abs(hero.dx * dy - hero.dy * dx) < 22;
    });
  }

  function startWindFocus(hero, map) {
    const angle = pointerAim(hero) ?? hero.aim;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    hero.aim = angle;
    if (Math.abs(dx) > .01) hero.face = Math.sign(dx);
    hero.moving = false;
    hero.dashIn = 1.85 - run.training.dashRecharge;
    hero.protectedFor = Math.max(hero.protectedFor, .36 + run.training.dashGuard);
    run.hp = Math.min(run.maxHP, run.hp + run.training.dashHeal);
    hero.windFocus = { angle, dx, dy, left: windFocusFor,
      point: clearLineDistance(map, hero.x, hero.y, dx, dy, 14, 1) };
    announce("風の一閃", "skill", .86);
    effect("wind-focus");
  }

  function advanceWindFocus(hero, map, dt) {
    const focus = hero.windFocus;
    focus.left -= dt;
    if (focus.left > 0) return;

    hero.windFocus = null;
    hero.fanSwingAt = run.time;
    if (run.training.dashHaste) hero.hasteFor = .78;
    const { dx, dy, angle } = focus;
    const advanced = run.level >= 5 || run.training.dashAttack;
    const reachBonus = 140 * run.training.dashTime + 18 * run.training.dashSpeed;
    const maxReach = (advanced ? 207 : 176) + reachBonus;
    const reach = clearLineDistance(map, hero.x, hero.y, dx, dy, maxReach, windLineHalfWidth);
    const damage = (49 + run.power * 3.5) * (advanced ? 1.24 : 1);
    if (reach > 0) {
      strike("wind", damage, (x, y) => {
        const front = x * dx + y * dy;
        return front >= 0 && front <= reach && Math.abs(y * dx - x * dy) <= windLineHalfWidth;
      }, .26, (enemy) => {
        const push = enemy.bossType ? 5 : 26;
        map.move(enemy, dx * push, dy * push);
      });
    }
    run.effects.push({ kind: "wind-line", x: hero.x, y: hero.y - 5, angle, reach, life: .31, total: .31 });
    run.shake = Math.max(run.shake, 2.8);
    effect("wind-line");
  }

  function walkerSpeed(wave) {
    return 1.5 * (24 + Math.random() * 20 + Math.min(10, (wave - 1) * .36));
  }

  const enemyTypes = {
    walker: { name: "ゾンビ", hp: () => 13, speed: walkerSpeed, reward: 100, xp: .30, hit: 2 },
    sprinter: { name: "疾走ゾンビ", hp: () => 13, speed: (wave) => walkerSpeed(wave) * 3, reward: 160, xp: 3, hit: 2 },
    rush: { name: "狂走兵", hp: () => 21, speed: () => 62 + Math.random() * 10, reward: 210, xp: 4, hit: 4 },
    shield: { name: "盾兵", hp: (r) => Math.max(102, r.power * 3.05), speed: () => 22, reward: 450, xp: 5.5, hit: 5 },
    armored: { name: "装甲ゾンビ", hp: (r) => Math.max(285 + Math.min(285, (r.wave - 1) * 6), r.power * 5.3),
      speed: () => 20 + Math.random() * 5, reward: 650, xp: 8, hit: 5 },
    archer: { name: "弓兵", hp: () => 29, speed: () => 29, reward: 250, xp: 5 },
    mage: { name: "呪術師", hp: (r) => Math.max(58, r.power * 1.36), speed: () => 25, reward: 520, xp: 15 }
  };
  const bossRoster = [
    { id: "giant", name: "装甲巨人", health: 2980, speed: 26, range: 105, attacks: ["slam", "crater"], tint: "#ffc19c" },
    { id: "hunter", name: "黒弓将", health: 2920, speed: 32, range: 177, ranged: true, attacks: ["volley", "burst"], tint: "#c3edff" },
    { id: "oracle", name: "雷獄の術王", health: 3230, speed: 29, range: 165, ranged: true, attacks: ["sigils", "curse"], tint: "#edb8ff" },
    { id: "king", name: "屍王", health: 3870, speed: 34, range: 138, attacks: ["crater", "burst"], tint: "#ffad93" }
  ];
  const midbossRoster = [
    { id: "executioner", name: "鉄塊の処刑人", health: 570, speed: 29, range: 96, attacks: ["slam", "charge"], sprite: "armored", tint: "#ffd089", armor: "#ab7254" },
    { id: "ash-archer", name: "灰弓の群長", health: 390, speed: 38, range: 153, ranged: true, attacks: ["volley", "curse"], sprite: "archer", tint: "#a4eef0", armor: "#4b898d" },
    { id: "spore-beast", name: "腐毒の培養体", health: 630, speed: 25, range: 125, ranged: true, attacks: ["spores", "burst"], sprite: "armored", tint: "#cbef8a", armor: "#72924f" },
    { id: "claw", name: "鉤爪の追跡者", health: 350, speed: 61, range: 102, attacks: ["charge", "charge", "burst"], sprite: "stalker", tint: "#ff947c", armor: "#9c4b54" },
    { id: "bellkeeper", name: "鐘楼の呪い師", health: 440, speed: 29, range: 167, ranged: true, attacks: ["curse", "sigils", "curse"], sprite: "stalker", tint: "#e2bbff", armor: "#825ca1" },
    { id: "furnace", name: "炉心の暴走体", health: 680, speed: 31, range: 115, attacks: ["burst", "crater"], sprite: "armored", tint: "#ff9b5a", armor: "#ad493a" },
    { id: "frost-warden", name: "氷棺の看守", health: 760, speed: 22, range: 106, attacks: ["frost", "slam"], sprite: "shield", tint: "#b2e7ff", armor: "#558bb0" },
    { id: "sniper", name: "亡街の狙撃手", health: 335, speed: 44, range: 184, ranged: true, attacks: ["snipe", "snipe", "volley"], sprite: "archer", tint: "#f3e8a0", armor: "#7d8151" },
    { id: "storm-armor", name: "磁嵐の機甲兵", health: 545, speed: 41, range: 130, attacks: ["sigils", "charge"], sprite: "shield", tint: "#9fb6ff", armor: "#545ca8" },
    { id: "red-priest", name: "紅月の司祭", health: 490, speed: 35, range: 141, ranged: true, attacks: ["crater", "spores", "burst"], sprite: "stalker", tint: "#ff9ecc", armor: "#9e4678" }
  ];
  const enemySchedules = [
    { kind: "rush", first: 1.3, interval: 1.05, max: 24, batch: 2 },
    { kind: "sprinter", first: .55, interval: .62, max: touchDevice ? 115 : 180, batch: touchDevice ? 8 : 12,
      opening: touchDevice ? 46 : 70, visible: touchDevice ? 26 : 40 },
    { kind: "archer", first: .85, interval: .58, max: touchDevice ? 95 : 130, batch: 5,
      opening: touchDevice ? 49 : 66, visible: 36 },
    { kind: "shield", first: .55, interval: .72, max: touchDevice ? 156 : 240, batch: touchDevice ? 12 : 18,
      opening: touchDevice ? 42 : 60, visible: touchDevice ? 22 : 34 },
    { kind: "armored", first: 1.1, interval: 1.35, max: touchDevice ? 52 : 80, batch: touchDevice ? 5 : 7,
      opening: touchDevice ? 14 : 20, visible: touchDevice ? 7 : 11 },
    { kind: "mage", first: 8, interval: 3.2, max: 10 }
  ];

  function spawnPoint(kind, visible) {
    const viewX = run.camera.x;
    const viewY = run.camera.y;
    const hero = run.hero;
    if (kind === "boss") {
      return city.openPosition(viewX + (hero.x > viewX + width / 2 ? 38 : width - 38),
        limit(hero.y + 27, viewY + 47, viewY + height - 39));
    }

    if (kind === "midboss") {
      const roomLeft = hero.x - viewX;
      const roomRight = viewX + width - hero.x;
      const side = roomLeft < 145 ? 1 : roomRight < 145 ? -1 : run.midbossIndex % 2 === 0 ? -1 : 1;
      const x = limit(hero.x + side * (110 + Math.random() * 20), 15, worldWidth - 15);
      const y = limit(hero.y + (Math.random() - .5) * 110, viewY + 29, viewY + height - 24);
      return city.openPosition(x, y);
    }

    let x;
    let y;
    if (visible) {
      x = viewX + 15 + Math.random() * (width - 30);
      y = viewY + 16 + Math.random() * (height - 32);
    } else {
      const edge = Math.floor(Math.random() * 4);
      const walker = kind === "walker";
      // Start the larger columns outside the camera, then refill the nearby lanes.
      const distance = run.waveSpawned < 29000 && Math.random() < .29 ? 187 : 49;
      const offset = walker ? 4 + Math.random() ** 1.3 * distance : -18;
      x = viewX + (edge === 0 ? -offset : edge === 1 ? width + offset : Math.random() * width);
      y = viewY + (edge === 2 ? -offset : edge === 3 ? height + offset : Math.random() * height);
    }

    // Reflect early arrivals into the city when the camera is against a border.
    const safeX = worldWidth - 15;
    const safeY = worldHeight - 15;
    x = x < 15 ? 30 - x : x > safeX ? safeX * 2 - x : x;
    y = y < 15 ? 30 - y : y > safeY ? safeY * 2 - y : y;
    const dx = x - hero.x;
    const dy = y - hero.y;
    if (dx * dx + dy * dy < 51 ** 2) {
      const inward = Math.sign(worldWidth / 2 - hero.x) || Math.sign(dx) || 1;
      x = hero.x + inward * 53;
    }
    return city.openPosition(limit(x, 15, safeX), limit(y, 15, safeY));
  }

  function spawnZombie(kind, visible = false) {
    if (run.zombies.length >= liveLimit || run.waveSpawned >= waveSize) return null;
    const major = kind === "boss";
    const midboss = kind === "midboss";
    if (major && (run.street || run.boss || run.bossLoot)) return null;
    if (midboss && run.midbosses.length >= midbossLimit) return null;
    const { x, y } = spawnPoint(kind, visible);
    const phase = Math.random() * tau;
    const spacing = Math.random();
    const lane = kind === "walker" ? (spacing < .48 ? 8 + spacing * 105 : 58 + (spacing - .48) * 335) : spacing * 17;
    const bossType = midboss ? midbossRoster[run.midbossIndex]
      : major ? bossRoster[run.bossIndex] : null;
    const type = enemyTypes[kind];
    const bonusHP = midboss ? run.wave * 31 + run.power * 5 : run.wave * 52 + run.power * 7;
    const baseHP = bossType ? bossType.health * (midboss ? 2.7 : 1) + bonusHP : type.hp(run);
    const hp = Math.round(baseHP * (major ? 2.25 : midboss ? 1.25 : 1));
    const speed = bossType ? bossType.speed : type.speed(run.wave);
    const enemy = { x, y, kind, hp, maxHP: hp, name: bossType?.name || type.name,
      reward: midboss ? 6300 : bossType ? 26000 : type.reward,
      xp: midboss ? 138 : bossType ? 290 : type.xp, hit: type?.hit, bossType,
      variant: Math.floor(Math.random() * zombieSprites.length), phase, face: 1,
      laneX: Math.cos(phase) * lane * 1.14, laneY: Math.sin(phase) * lane * .76, speed,
      walkParity: Math.floor(phase * 19) & 1, detour: 0, pathCell: -1,
      wait: .75 + Math.random() * 1.15, windup: 0, warmup: 0, stun: 0, flash: 0,
      aimX: 0, aimY: 0, targetX: 0, targetY: 0, pattern: 0, attack: "", enraged: false };
    run.zombies.push(enemy);
    run.waveSpawned++;
    if (midboss) {
      enemy.chargeFor = 0;
      run.midbosses.push(enemy);
      run.midbossIndex = (run.midbossIndex + 1) % midbossRoster.length;
      run.midbossAt = run.time + midbossInterval;
      announce("中ボス出現 ／ " + enemy.name, "boss", 1.7);
      effect("boss");
    } else if (major) {
      run.boss = enemy;
      run.bossIndex = (run.bossIndex + 1) % bossRoster.length;
      run.bossAt = Infinity;
      announce("大ボス出現 ／ " + bossType.name, "boss", 2.25);
      effect("boss");
    } else if (kind !== "walker") {
      run.enemyCounts[kind]++;
    }
    return enemy;
  }

  function updateEnemyRoles(dt) {
    if (run.waveSpawned >= waveSize) return;
    if (run.time >= run.midbossAt && run.midbosses.length < midbossLimit) spawnZombie("midboss");
    if (run.time >= run.bossAt) spawnZombie("boss");
    // Leave room for scheduled bosses even if the ordinary horde reaches capacity.
    const reservedSlots = midbossLimit - run.midbosses.length + Number(!run.boss);
    const hordeLimit = liveLimit - reservedSlots;
    if (run.zombies.length >= hordeLimit) return;
    for (const schedule of enemySchedules) {
      const { kind, interval, max, batch = 1 } = schedule;
      if (run.time < run.enemyAt[kind]) continue;
      const count = Math.min(max - run.enemyCounts[kind], batch, hordeLimit - run.zombies.length, waveSize - run.waveSpawned);
      if (count <= 0) continue;
      run.enemyAt[kind] = run.time + interval;
      for (let i = 0; i < count; i++) spawnZombie(kind);
    }

    const rate = Math.min(8700, 6400 + run.wave * 125);
    run.spawnCarry = Math.min(360, run.spawnCarry + rate * dt);
    const budget = Math.floor(run.spawnCarry);
    run.spawnCarry -= budget;
    const count = Math.min(budget, hordeLimit - run.zombies.length, waveSize - run.waveSpawned);
    for (let i = 0; i < count; i++) spawnZombie("walker");
  }

  function beginWave(wave) {
    run.wave = wave;
    run.waveSpawned = 0;
    run.waveKills = 0;
    run.spawnCarry = 0;
    run.bossAt = run.time + bossOpeningDelay;
    run.midbossAt = run.time + 6;
    run.enemyAt = Object.fromEntries(enemySchedules.map(({ kind, first }) => [kind, run.time + first]));
    if (wave % bossWaveInterval === 0) spawnZombie("boss");
    else announce("WAVE " + wave + " ／ 500,000体進軍", "start", 1.5);

    const opening = touchDevice ? 20500 : 27500;
    for (const { kind, opening: count = 0, visible = 0 } of enemySchedules) {
      for (let i = 0; i < count; i++) spawnZombie(kind, i < visible);
    }
    for (let i = run.zombies.length; i < opening; i++) {
      spawnZombie("walker", i < (touchDevice ? 3500 : 4850));
    }
    syncHUD();
  }

  function checkWave() {
    if (run.waveSpawned !== waveSize || run.waveKills !== waveSize || run.zombies.length || run.bossLoot) return;
    beginWave(run.wave + 1);
  }

  function collectBossLoot() {
    const loot = run.bossLoot;
    if (!loot) return;
    const hero = run.hero;
    if (run.time - loot.droppedAt < .24 || Math.hypot(loot.x - hero.x, loot.y - hero.y) > 21) return;
    run.bossLoot = null;
    if (!run.street) run.bossAt = run.time + bossReturnDelay;
    const reward = inventory.claimBossLoot();
    run.popups.push({ x: hero.x, y: hero.y - 35, life: 1.5,
      text: "+" + countText(reward.coins) + " COIN", color: "#ffe3a0" });
    spray(hero.x, hero.y - 4, ["#ffd272", "#fff1b6", "#d394ff"], 27, -Math.PI / 2);
    announce(reward.duplicate ? "宝箱 ＋1,000コイン・重複分は1ポイント" : "宝箱 ＋1,000コイン・" + reward.name, "loot", 2.2);
    effect("prize-legend");
  }

  function hurt(amount) {
    const hero = run.hero;
    if (mode !== "playing" || hero.protectedFor > 0) return;
    const training = run.training;
    const protection = training.armor + (run.hp <= run.maxHP / 3 ? training.lowArmor : 0);
    const damage = Math.max(1, Math.round(amount * 2 * enemyAttackMultiplier * (1 - protection)));
    const minHP = run.hp === run.maxHP ? 1 : 0;
    run.hp = Math.max(minHP, run.hp - damage);
    if (run.hp === 0) {
      finishBattle();
      return;
    }
    run.healTick = 0;
    run.regenWait = 3 - training.regenStart;
    run.flash = .35;
    run.shake = Math.max(run.shake, 2);
    hero.protectedFor = .88 + training.hurtGuard;
    effect("hurt");
  }

  function fireArrow(x, y, vx, vy, damage, kind = "arrow") {
    if (run.arrows.length >= (kind === "orb" ? 196 : 172)) return;
    run.arrows.push({ x, y, dx: vx, dy: vy, damage, kind, life: kind === "orb" ? 3.1 : 2.6 });
  }

  const attackAreas = {
    curse: { radius: 30, damage: 9, cooldown: 3.4, effect: "storm", tint: "#e9aaff", targeted: true },
    slam: { radius: 57, damage: 16, cooldown: 1.85, effect: "slam", tint: "#ffaf79" },
    crater: { radius: 46, damage: 25, cooldown: 1.85, effect: "slam", tint: "#ff936b", targeted: true },
    sigils: { radius: 33, damage: 17, cooldown: 2.5, effect: "storm", tint: "#f0b2ff",
      targeted: true, offsets: [[-48, -19], [0, 17], [48, -19]] },
    spores: { radius: 22, damage: 14, cooldown: 2.8, effect: "slam", tint: "#b4ec73",
      targeted: true, offsets: [[-29, 17], [0, -27], [29, 17]] },
    frost: { radius: 54, damage: 12, cooldown: 2.9, effect: "slam", tint: "#a2eaff", slow: 2.2 }
  };

  function markAreas(enemy) {
    const spec = attackAreas[enemy.attack];
    const { targetX: x, targetY: y } = enemy;
    if (!spec.offsets) return [{ x, y, radius: spec.radius + (enemy.enraged ? 9 : 0) }];
    const radius = spec.radius + (enemy.enraged ? 4 : 0);
    return spec.offsets.map(([dx, dy]) => ({
      x: limit(x + dx, 22, worldWidth - 22),
      y: limit(y + dy, 13, worldHeight - 13),
      radius
    }));
  }

  function finishEnemyAttack(enemy) {
    const hero = run.hero;
    const midboss = enemy.kind === "midboss";
    const major = isBoss(enemy);
    const damageScale = major ? 1.42 : midboss ? (enemy.enraged ? 1.27 : 1.10) : 1;
    let cooldown;
    if (enemy.attack === "charge") {
      enemy.chargeFor = midbossChargeDuration;
      effect("boss");
      cooldown = 1.65;
    } else if (enemy.attack === "snipe") {
      fireArrow(enemy.x, enemy.y - 5, enemy.aimX * 244, enemy.aimY * 244, 17 * damageScale);
      effect("arrow");
      cooldown = 1.9;
    } else if (enemy.attack === "arrow") {
      fireArrow(enemy.x, enemy.y - 5, enemy.aimX * 115, enemy.aimY * 115, 6);
      if (run.time - run.lastArrowSound > .22) {
        effect("arrow");
        run.lastArrowSound = run.time;
      }
      cooldown = 2.5;
    } else if (enemy.attack === "burst" || enemy.attack === "volley") {
      const radial = enemy.attack === "burst";
      const bonusShots = major && enemy.enraged ? (radial ? 4 : 2) : 0;
      const shots = (radial ? (enemy.enraged ? 18 : 12) : (enemy.enraged ? 9 : 7)) + bonusShots;
      const direction = Math.atan2(enemy.aimY, enemy.aimX);
      const speed = radial ? 101 : 142;
      for (let i = 0; i < shots; i++) {
        const angle = radial ? i / shots * tau + enemy.pattern * .22 : direction + (i / (shots - 1) - .5) * 1.08;
        fireArrow(enemy.x + Math.cos(angle) * 14, enemy.y - 7 + Math.sin(angle) * 14,
          Math.cos(angle) * speed, Math.sin(angle) * speed, (radial ? 12 : 9) * damageScale, "orb");
      }
      if (radial) run.effects.push({ kind: "slam", x: enemy.x, y: enemy.y, radius: 64, life: .42, total: .42 });
      effect(radial ? "boss" : "arrow");
      cooldown = radial ? 2.05 : 2.25;
    } else {
      const spec = attackAreas[enemy.attack];
      for (const { x, y, radius } of markAreas(enemy)) {
        run.effects.push({ kind: spec.effect, x, y, radius, life: .35, total: .35, color: spec.tint });
        if (Math.hypot(hero.x - x, hero.y - y) <= radius) {
          if (spec.slow && hero.protectedFor <= 0) hero.slowFor = spec.slow;
          const damage = spec.damage * damageScale;
          hurt(midboss ? Math.min(damage, 29) : damage);
        }
      }
      if (enemy.attack !== "curse") effect("boss");
      cooldown = spec.cooldown;
    }
    const attackInterval = major ? .74 : midboss ? .76 : 1;
    enemy.wait = cooldown * attackInterval + Math.random() * .27 - (enemy.enraged ? .38 : 0);
  }

  function updateSpecialEnemy(enemy, dx, dy, dt) {
    const distance = Math.hypot(dx, dy) || 1;
    const moveX = dx / distance;
    const moveY = dy / distance;
    const bossType = enemy.bossType;
    const ranged = enemy.kind === "archer" || enemy.kind === "mage" || bossType?.ranged;
    if (enemy.chargeFor > 0) {
      const travel = Math.min(dt, enemy.chargeFor) * midbossChargeSpeed;
      const oldX = enemy.x;
      const oldY = enemy.y;
      city.move(enemy, enemy.aimX * travel, enemy.aimY * travel);
      enemy.chargeFor -= dt;
      if (Math.hypot(enemy.x - oldX, enemy.y - oldY) < travel * .45) enemy.chargeFor = 0;
      if (Math.hypot(run.hero.x - enemy.x, run.hero.y - enemy.y) < 16) hurt(enemy.enraged ? 21 : 18);
      return;
    }
    if (Math.abs(dx) > 1) enemy.face = Math.sign(dx);
    const midboss = enemy.kind === "midboss";
    if (bossType && !enemy.enraged && enemy.hp <= enemy.maxHP * (midboss ? .6 : .5)) {
      enemy.enraged = true;
      announce(enemy.name + " ／ 狂乱", "boss", 1.5);
      effect("boss");
    }
    if (enemy.stun > 0 && !bossType) {
      enemy.stun -= dt;
      return;
    }
    if (enemy.windup > 0) {
      enemy.windup -= dt;
      if (enemy.windup <= 0) finishEnemyAttack(enemy);
      return;
    }
    enemy.wait -= dt;
    const range = bossType?.range ?? 159;
    if (enemy.wait <= 0 && distance < range) {
      if (bossType) {
        enemy.attack = bossType.attacks[enemy.pattern++ % bossType.attacks.length];
        enemy.warmup = enemy.attack === "snipe" ? (enemy.enraged ? .88 : 1.12)
          : enemy.enraged ? .67 : midboss ? .82 : 1.05;
      } else {
        enemy.attack = enemy.kind === "mage" ? "curse" : "arrow";
        enemy.warmup = enemy.attack === "curse" ? .91 : .51;
      }
      enemy.windup = enemy.warmup;
      enemy.aimX = moveX;
      enemy.aimY = moveY;
      const targeted = attackAreas[enemy.attack]?.targeted;
      enemy.targetX = targeted ? run.hero.x : enemy.x;
      enemy.targetY = targeted ? run.hero.y : enemy.y;
      return;
    }
    const forward = ranged ? (distance < 72 ? -.88 : distance > 107 ? 1 : .08) : distance < 17 ? .20 : 1;
    const shift = ranged ? Math.sin(enemy.phase) * .26 : 0;
    const speed = enemy.enraged ? enemy.speed * 1.28 : enemy.speed;
    if (forward <= 0 || distance < 18 || !city.followPath(enemy, speed * dt)) {
      city.move(enemy, (moveX * forward - moveY * shift) * speed * dt,
        (moveY * forward + moveX * shift) * speed * dt);
    }
    if (bossType && !ranged && distance < 16) hurt(midboss ? 9 : 14);
  }

  function updateZombies(dt) {
    const hero = run.hero;
    const { x: viewX, y: viewY } = run.camera;
    const lastEnemies = run.waveSpawned === waveSize && run.zombies.length < 1600;
    const laneScale = lastEnemies ? .22 : 1;
    city.preparePaths(hero);
    run.infantryPhase ^= 1;
    density.fill(0);
    for (const enemy of run.zombies) {
      const col = limit(Math.floor((enemy.x + worldInset) / cellSize), 1, gridWidth - 2);
      const row = limit(Math.floor((enemy.y + worldInset) / cellSize), 1, gridHeight - 2);
      enemy.cell = row * gridWidth + col;
      density[enemy.cell]++;
    }
    for (const enemy of run.zombies) {
      if (enemy.flash > 0) enemy.flash -= dt;
      if (enemy.fanLaunch) {
        const launch = enemy.fanLaunch;
        const step = Math.min(dt, launch.left);
        const remaining = launch.left - step;
        const distance = launch.push * ((launch.left / fanLaunchFor) ** 2 - (remaining / fanLaunchFor) ** 2);
        city.move(enemy, launch.direction.x * distance, launch.direction.y * distance);
        enemy.stun = Math.max(0, enemy.stun - step);
        launch.left = remaining;
        if (remaining <= 0) enemy.fanLaunch = null;
        continue;
      }
      const dx = hero.x - enemy.x;
      const dy = hero.y - enemy.y;
      if (enemy.hit === undefined) {
        updateSpecialEnemy(enemy, dx, dy, dt);
        if (mode === "gameover") return;
        continue;
      }
      const offscreen = enemy.kind === "walker" &&
        (enemy.x < viewX - 21 || enemy.x > viewX + width + 21 || enemy.y < viewY - 21 || enemy.y > viewY + height + 24);
      if (offscreen && enemy.walkParity !== run.infantryPhase) continue;
      const step = offscreen ? dt * 2 : dt;
      if (enemy.stun > 0) {
        enemy.stun -= step;
        continue;
      }
      const squared = dx * dx + dy * dy;
      const contactRange = enemy.kind === "walker" ? 85 : 115;
      if (squared < contactRange) {
        hurt(enemy.hit);
        if (mode === "gameover") return;
      }
      const oldX = enemy.x;
      const oldY = enemy.y;
      if (squared > 12 ** 2 && city.followPath(enemy, enemy.speed * step, lastEnemies)) {
        if (Math.abs(enemy.x - oldX) > .1) enemy.face = enemy.x < oldX ? -1 : 1;
      } else {
        const tx = dx + enemy.laneX * laneScale;
        const ty = dy + enemy.laneY * laneScale;
        const distance = Math.sqrt(tx * tx + ty * ty) || 1;
        const speed = enemy.speed * Math.min(1, distance / 13);
        const cell = enemy.cell;
        const pushX = limit((density[cell - 1] - density[cell + 1]) * .85, -18, 18);
        const pushY = limit((density[cell - gridWidth] - density[cell + gridWidth]) * .85, -18, 18);
        city.move(enemy, (tx / distance * speed + pushX) * step, (ty / distance * speed + pushY) * step);
        if (Math.abs(tx) > 2) enemy.face = tx < 0 ? -1 : 1;
      }
      if (enemy.kind === "sprinter" && squared >= contactRange && hero.protectedFor <= 0) {
        // A sprint may cross the contact circle between two position samples.
        const travelX = enemy.x - oldX;
        const travelY = enemy.y - oldY;
        const travelSquared = travelX * travelX + travelY * travelY || 1;
        const closest = limit((dx * travelX + dy * travelY) / travelSquared, 0, 1);
        const gapX = dx - travelX * closest;
        const gapY = dy - travelY * closest;
        if (gapX * gapX + gapY * gapY < contactRange) {
          hurt(enemy.hit);
          if (mode === "gameover") return;
        }
      }
    }
  }

  function updateArrows(dt) {
    const hero = run.hero;
    let kept = 0;
    for (const arrow of run.arrows) {
      arrow.x += arrow.dx * dt;
      arrow.y += arrow.dy * dt;
      arrow.life -= dt;
      if (arrow.kind === "arrow" && (city.blocked(arrow.x, arrow.y) ||
          city.blocked(arrow.x - arrow.dx * dt / 2, arrow.y - arrow.dy * dt / 2))) continue;
      if (arrow.life <= 0 || arrow.x < -12 || arrow.x > worldWidth + 12 || arrow.y < -12 || arrow.y > worldHeight + 12) continue;
      const dx = hero.x - arrow.x;
      const dy = hero.y - 5 - arrow.y;
      if (dx * dx + dy * dy < (arrow.kind === "orb" ? 112 : 65)) {
        hurt(arrow.damage);
        if (mode === "gameover") return;
      } else {
        run.arrows[kept++] = arrow;
      }
    }
    run.arrows.length = kept;
  }

  function collectItems() {
    if (run.hp >= run.maxHP) return;
    const hero = run.hero;
    run.items = run.items.filter((item) => {
      if (run.hp >= run.maxHP || Math.hypot(item.x - hero.x, item.y - hero.y) > 13) return true;
      const healed = Math.min(25 + run.training.kitHeal, run.maxHP - run.hp);
      run.hp += healed;
      run.popups.push({ x: item.x, y: item.y - 13, life: .92, text: "+" + healed + " HP", color: "#ff9abe" });
      spray(item.x, item.y - 5, ["#ffc2d4", "#f877ae", "#ffead9"], 12, -Math.PI / 2);
      effect("heal");
      return false;
    });
  }

  function update(dt) {
    if (mode !== "playing") return;
    if (run.hitStop > 0) {
      run.hitStop -= dt;
      return;
    }
    run.time += dt;
    run.specialIn = Math.max(0, run.specialIn - dt);
    run.roleIn = Math.max(0, run.roleIn - dt);
    run.powerIn = Math.max(0, run.powerIn - dt);
    const hero = run.hero;
    hero.attackIn -= dt;
    hero.dashIn -= dt;
    hero.protectedFor -= dt;
    hero.dashFor -= dt;
    hero.hasteFor = Math.max(0, hero.hasteFor - dt);
    hero.slowFor = Math.max(0, hero.slowFor - dt);
    run.flash = Math.max(0, run.flash - dt * 3.8);
    run.shake = Math.max(0, run.shake - dt * 23);
    if (run.bannerFor > 0 && (run.bannerFor -= dt) <= 0) fields.callout.hidden = true;
    const regenTime = Math.max(0, dt - run.regenWait);
    run.regenWait = Math.max(0, run.regenWait - dt);
    if (run.hp < run.maxHP) {
      run.healTick += regenTime;
      if (run.healTick >= 1) {
        run.healTick -= 1;
        const recovery = 1 + run.training.regenHeal + (run.hp <= run.maxHP / 3 ? run.training.lowRegen : 0);
        run.hp = Math.min(run.maxHP, run.hp + recovery);
      }
    }

    const direction = movement();
    hero.moving = !hero.windFocus && (direction.x !== 0 || direction.y !== 0);
    if (hero.moving) {
      hero.aim = Math.atan2(direction.y, direction.x);
      if (direction.x !== 0) hero.face = Math.sign(direction.x);
    }
    const map = activeMap();
    if ((dashRequested || pressed("ShiftLeft", "ShiftRight")) && hero.dashIn <= 0) {
      dashRequested = false;
      if (run.role.id === "wind") startWindFocus(hero, map);
      else startDash(hero);
    }

    if (hero.windFocus) {
      advanceWindFocus(hero, map, dt);
    } else if (hero.dashFor > 0) {
      const dashSpeed = run.speed * (2.8 + run.training.dashSpeed);
      map.move(hero, hero.dx * dashSpeed * dt, hero.dy * dashSpeed * dt, heroRadius);
    } else {
      const speed = run.speed * (1 + (hero.hasteFor > 0 ? run.training.dashHaste : 0)) * (hero.slowFor > 0 ? .62 : 1);
      map.move(hero, direction.x * speed * dt, direction.y * speed * dt, heroRadius);
    }
    followCamera(dt);
    if (!run.street) updateEnemyRoles(dt);
    if (specialRequested) {
      specialRequested = false;
      castUltimate();
    }
    if (roleRequested) {
      roleRequested = false;
      castRoleSkill();
    }
    if (powerRequested) {
      powerRequested = false;
      castPower();
    }
    if (!hero.windFocus && hero.attackIn <= 0 && (attackRequest || pressed("Space") || pointerAttack)) {
      swing();
      attackRequest = null;
    }
    if (run.role.id === "wind") updateWindWaves(dt);
    actPet(dt);
    if (run.street) {
      if (run.boss) {
        const fired = run.towerEncounter.update(dt, hero, hurt, effect, (phaseName) => {
          announce(run.boss.name + " ／ " + phaseName, "boss", 1.5);
          effect("boss");
        });
        if (fired) run.shake = Math.max(run.shake, 2.3);
      }
    } else {
      updateZombies(dt);
      if (mode !== "gameover") updateArrows(dt);
    }
    if (mode === "gameover") return;
    collectItems();
    collectBossLoot();
    if (!run.street) checkWave();

    for (const debris of run.debris) {
      debris.x += debris.dx * dt;
      debris.y += debris.dy * dt;
      debris.dy += 65 * dt;
    }
    for (const popup of run.popups) popup.y -= 16 * dt;
    for (const name of ["effects", "debris", "marks", "popups"]) {
      run[name] = run[name].filter((entry) => (entry.life -= dt) > 0);
    }
    run.hudIn -= dt;
    if (run.hudIn <= 0) {
      run.hudIn = .12;
      syncHUD();
    }
  }

  function makeSprite(rows, colors) {
    const sprite = document.createElement("canvas");
    sprite.width = Math.max(...rows.map((row) => row.length));
    sprite.height = rows.length;
    const pixels = sprite.getContext("2d");
    rows.forEach((row, y) => {
      Array.from(row).forEach((pixel, x) => {
        if (!colors[pixel]) return;
        pixels.fillStyle = colors[pixel];
        pixels.fillRect(x, y, 1, 1);
      });
    });
    return sprite;
  }

  const heroRows = [
    "......KKKK......",
    "....KKHHHK......",
    "...KHHHHHHKK....",
    "...KHHKHHKK....",
    "...KKHFFFSK....",
    "....KSKEFSK.....",
    "....KSFFFSK.....",
    ".....KSSSK......",
    "...KKRRRKK......",
    "..KLLLRTLLKK....",
    ".KLLPPPTPLLKK...",
    ".KLLPPPBPLLKSK..",
    ".KLLPPBPPLKKFFK.",
    "..KPPYPPPCKSKK..",
    "..KPPPPYPLK.....",
    "..KPLKPPPLK.....",
    ".KLLK.KLPLK.....",
    ".KLLK..KLLK.....",
    ".KPLK..KLPK.....",
    ".KSSK..KSSK.....",
    ".KLLKK.KLLKK....",
    ".KKKKK.KKKKK...."
  ];
  function makeHeroSprite(role, skin = {}) {
    return makeSprite(heroRows, {
      K: "#181222", H: role.hair || "#4b3a5c", F: "#ffe0ac", S: "#ad6c69", E: "#252032",
      R: skin.cape || role.cape, T: skin.armor ? skin.tint : role.tint,
      L: skin.armor || role.armor, P: "#302640", B: "#b394c7", Y: "#d6b980", C: "#751e3e"
    });
  }

  const heroSprites = Object.fromEntries(roles.map((role) => [role.id, makeHeroSprite(role)]));

  const zombieRows = [
    ".....KKKK......",
    "....KHHHHK.....",
    "...KHGGGGK.....",
    "...KGGGEEK.....",
    "...KGGGGDK.....",
    "...KDGKDK......",
    "....KDDDK......",
    "...KKTTKK......",
    "..KTTLLTTK.....",
    ".KTLTLTTTDKK...",
    ".KLLLTTTLGGGK..",
    ".KLLLTLTLKDKK..",
    "..KLLLTTLK.....",
    "..KDTTTLK......",
    "...KPPPPK......",
    "..KPPKPPK......",
    "..KPPKPPK......",
    "..KDPKKPK......",
    "..KDDK.KDK.....",
    "..KKKK.KKK....."
  ];

  const zombieSprites = [
    { H: "#83a45b", G: "#67834e", D: "#465f42", L: "#54435e", T: "#7f6685", P: "#373042" },
    { H: "#a4a865", G: "#82834b", D: "#57533b", L: "#68474e", T: "#9b5f64", P: "#463040" },
    { H: "#79a784", G: "#639075", D: "#466456", L: "#455767", T: "#677789", P: "#363541" }
  ].map((palette) => makeSprite(zombieRows, { K: "#201827", E: "#f2eea9", ...palette }));

  function drawSprite(sprite, x, y, face, scale, bob) {
    const sx = Math.round(x);
    const sy = Math.round(y) - bob;
    ctx.fillStyle = "#15101da8";
    ctx.fillRect(sx - 6 * scale, Math.round(y) - scale, 12 * scale, 3 * scale);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(face * scale, scale);
    ctx.drawImage(sprite, -Math.floor(sprite.width / 2), -sprite.height, sprite.width, sprite.height);
    ctx.restore();
  }

  function drawSpear(paint, x, y, face, scale, color) {
    paint.save();
    paint.translate(Math.round(x), Math.round(y));
    paint.scale(face * scale, scale);
    paint.rotate(-.55);
    paint.fillStyle = "#211a2b";
    paint.fillRect(4, -5, 26, 4);
    paint.fillStyle = "#aa7c66";
    paint.fillRect(5, -4, 20, 2);
    paint.fillStyle = color;
    paint.fillRect(24, -6, 5, 5);
    paint.fillRect(29, -5, 3, 3);
    paint.fillStyle = "#fffbde";
    paint.fillRect(26, -5, 4, 1);
    paint.restore();
  }

  function sword(x, y, face, scale, color = "#f6fbf4") {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(face * scale, scale);
    ctx.rotate(.28);
    ctx.fillStyle = "#1d1629";
    ctx.fillRect(4, -11, 19, 5);
    ctx.fillStyle = "#d8e3ed";
    ctx.fillRect(10, -10, 13, 3);
    ctx.fillStyle = color;
    ctx.fillRect(11, -10, 12, 1);
    ctx.fillStyle = "#e8a765";
    ctx.fillRect(8, -12, 2, 7);
    ctx.restore();
  }

  function drawUchiwa(paint, x, y, face, scale, color, swing = 0) {
    paint.save();
    paint.translate(Math.round(x), Math.round(y));
    paint.scale(face * scale, scale);
    paint.translate(7 + swing * 5, -6 - swing * 2);
    paint.rotate(-.29 + swing * 1.02);
    paint.fillStyle = "#1b2933";
    paint.fillRect(0, -2, 5, 8);
    paint.fillRect(-4, -13, 13, 3);
    paint.fillRect(-7, -11, 19, 8);
    paint.fillRect(-5, -3, 15, 3);
    paint.fillRect(-2, -1, 9, 2);
    paint.fillStyle = "#d8a873";
    paint.fillRect(1, 0, 2, 6);
    paint.fillStyle = "#7adab8";
    paint.fillRect(-4, -12, 13, 2);
    paint.fillRect(-6, -10, 17, 7);
    paint.fillRect(-4, -3, 13, 2);
    paint.fillStyle = "#daf9da";
    paint.fillRect(-4, -10, 13, 7);
    paint.fillStyle = "#b6dac1";
    paint.fillRect(-4, -10, 1, 3);
    paint.fillRect(-3, -7, 1, 3);
    paint.fillRect(-1, -5, 1, 3);
    paint.fillRect(2, -10, 1, 9);
    paint.fillRect(7, -9, 1, 4);
    paint.fillRect(5, -6, 1, 3);
    paint.fillStyle = color;
    paint.fillRect(-2, -9, 8, 2);
    paint.fillRect(0, -7, 6, 2);
    paint.fillStyle = "#f3fff0";
    paint.fillRect(-3, -10, 5, 1);
    paint.fillRect(3, -7, 3, 1);
    paint.restore();
  }

  function drawGun(paint, x, y, face, scale, color) {
    paint.save();
    paint.translate(Math.round(x), Math.round(y));
    paint.scale(face * scale, scale);
    paint.fillStyle = "#161626";
    paint.fillRect(2, -13, 22, 7);
    paint.fillRect(9, -8, 6, 5);
    paint.fillStyle = "#6a7b99";
    paint.fillRect(3, -11, 15, 4);
    paint.fillRect(10, -8, 3, 4);
    paint.fillStyle = color;
    paint.fillRect(9, -12, 14, 2);
    paint.fillStyle = "#e5f2fa";
    paint.fillRect(21, -11, 2, 4);
    paint.fillStyle = "#f1b082";
    paint.fillRect(6, -8, 4, 3);
    paint.restore();
  }

  function drawKit(item, time) {
    const x = Math.round(item.x);
    const y = Math.round(item.y + Math.sin(time * 4 + item.x) * 1.5);
    ctx.fillStyle = "#291b2daa";
    ctx.fillRect(x - 9, y + 3, 18, 4);
    ctx.fillStyle = "#f17a9a36";
    ctx.fillRect(x - 11, y - 9, 22, 16);
    ctx.fillStyle = "#2f192b";
    ctx.fillRect(x - 8, y - 6, 16, 11);
    ctx.fillStyle = "#f4d9df";
    ctx.fillRect(x - 7, y - 5, 14, 8);
    ctx.fillStyle = "#d24e74";
    ctx.fillRect(x - 1, y - 4, 2, 6);
    ctx.fillRect(x - 3, y - 2, 6, 2);
    ctx.fillStyle = "#b982a2";
    ctx.fillRect(x - 7, y + 3, 14, 1);
  }

  function drawArc(arc) {
    const progress = 1 - arc.life / .20;
    const direction = arc.angle + (progress - .45) * .76;
    const end = direction + 1.79;
    const start = direction - 1.79;
    const radius = arc.radius * (.75 + progress * .25);
    ctx.save();
    ctx.translate(Math.round(arc.x), Math.round(arc.y));
    ctx.globalAlpha = Math.max(0, Math.min(1, arc.life * 8));
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.arc(0, 0, radius - 14 + 4 * progress, end - .19, start + .48, true);
    ctx.closePath();
    ctx.fillStyle = "#8ba94ed6";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 2, start + .03, end - .13);
    ctx.strokeStyle = "#c9fa70";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1, direction - .89, end - .27);
    ctx.strokeStyle = arc.landed ? "#fcffeb" : "#eaffbc";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  const archerRows = [
    ".....KKKKK......",
    "....KHHHHHK.....",
    "...KHHHHHHHK....",
    "...KHGGGEEK.....",
    "....KGGSEK.....",
    "....KSDSK......",
    "...KKHHHKK....",
    "..KHHTTHHKK...",
    ".KHHTLHTHHGK.B.",
    ".KHHTTHHTTGKBB.",
    "..KHHHTTHTGB.BB",
    "..KHTTTHHTB..B.",
    "..KHTLLHTK..BB.",
    "..KHHHHTHK.BB..",
    "...KPPPPK..B...",
    "..KPPKPPK......",
    "..KPLKPPK......",
    "..KDDK.KDK.....",
    "..KKKK.KKK....."
  ];
  const archerSprite = makeSprite(archerRows, { K: "#28182e", H: "#8a4d8c", G: "#b4be65", E: "#fff199", S: "#798c52", D: "#625344",
    T: "#bf7db5", L: "#d5a685", P: "#53406f", B: "#f7ac6a" });

  const bossRows = [
    "..PP...........PP..",
    "..RPP.KKKKKKK.PPR..",
    "...RRKLLPPPPLKRR...",
    "....KRLLRRLLLLK....",
    "...KPLLLPLLPLLPK...",
    "...KPDDDSDDDDPK...",
    "...KDDYDDDYDDDK...",
    "....KDDDBDDDK.....",
    "..PRKDDDDBDDDKRP..",
    ".KPRRKKDDDKKRRPK.",
    "KRRRRPPLLPPRRRRRK",
    "KPPPRPPLLPPRPPPPK",
    "KPLPPRPPLPRPPLPPK",
    "KLLPPRYLPPRPPPLLK",
    "KLLPPPPPPPRPLLLLK",
    ".KKPPLRRRRPLPKK..",
    "...KPLRRRLLPK....",
    "...KRRPLPLRPK....",
    "...KLLPKKPLPK....",
    "..KPLPK..KPLPK...",
    "..KPPPK..KPPPK...",
    "..KLLPK..KPLLK...",
    "..KDDDK..KDDDK...",
    ".KKKKKK..KKKKKK.."
  ];
  const bossSprite = makeSprite(bossRows, { K: "#2f1836", L: "#563154", P: "#8b4568", R: "#bb6382", D: "#969066", Y: "#ffff98",
    B: "#593f57", S: "#b2a875" });

  const majorRows = [
    "CC....................CC",
    ".CC..................CC.",
    ".CCH..HH.CCCCCC.HH..HCC.",
    "..CHHHHHHCHHCHHHHHHHHC..",
    "..RRRARHHHACHAAARRRRR...",
    ".RRAARRAAYYYYYYAARRARR..",
    ".RARRRAAACCKKCCAAARRARR.",
    ".CRRRAAKKYKKKYKKAARRRRC.",
    "..CRRRAKKKKYKKKARRRRC...",
    "...CRAAARRRRAAAAARCC...",
    ".HCCARRRCARRACRRARACCH.",
    "CCRARRCRRRAARRRCRRARRCC",
    "CRRRCCHHARRRRHHCARRRRRC",
    "CRRCARRRARRRRARRRACRRRC",
    "CRCCARRARRRARRARRACCRRC",
    ".CRRRCCARRARRACCRRRRC..",
    ".CRRRC.CRRRRRRC.CRRRRC.",
    "..CCC.CCRARARCC.CCC....",
    ".....CCAARARACC........",
    ".....CRRACCCARRC.......",
    "....CRRRC...CRRRC......",
    "....CRAACC.CCAARC......",
    "...CRRRRRC.CRRRRRC.....",
    "...CAAAACC.CCAAAAC.....",
    "...CCCCCCC.CCCCCCC....."
  ];
  const majorSprite = makeSprite(majorRows, { C: "#2c1732", R: "#bd496d", A: "#923057", H: "#f69a6c", Y: "#ffed91", K: "#462341" });
  const towerSprite = makeSprite(majorRows, { C: "#241a3b", R: "#555891", A: "#7462aa", H: "#d299ec", Y: "#eff5ff", K: "#332c5e" });

  const shieldRows = [
    "....KKKKKK.......",
    "...KGGGGGGK......",
    "...KGDEEEGK......",
    "....KGDDDK.......",
    ".....KKKK........",
    "...KKLLLKKABAAA..",
    "..KLLHHHHKAKKHHH.",
    "..KHHLHHHKAKLHLK.",
    "..KHLHLHLKALHLHK.",
    "..KHLKLHLKAKLHLK.",
    "...KHHHHLKALHLHK.",
    "...KLLLLHKAKLHLK.",
    "....KPPPKKAAHHAA.",
    "...KPPKPPKKAAA...",
    "...KLLKLLLK.K....",
    "...KKKKKKKK......"
  ];
  const shieldSprite = makeSprite(shieldRows, { K: "#2b2035", G: "#8d9d60", D: "#687750", E: "#f9e5a1", L: "#656586",
    H: "#927eab", A: "#ddb079", B: "#fff0aa", P: "#4f405d" });

  function spritePair(sprite, scale) {
    const w = Math.round(sprite.width * scale);
    const h = Math.round(sprite.height * scale);
    return [1, -1].map((side) => {
      const tile = document.createElement("canvas");
      tile.width = w;
      tile.height = h + 2;
      const paint = tile.getContext("2d");
      paint.imageSmoothingEnabled = false;
      paint.fillStyle = "#1d1526b0";
      paint.fillRect(1, h - 1, w - 2, 3);
      paint.translate(side < 0 ? w : 0, 0);
      paint.scale(side, 1);
      paint.drawImage(sprite, 0, 0, w, h);
      return tile;
    });
  }

  const hordeSprites = zombieSprites.map((sprite) => spritePair(sprite, .64));
  const archerPair = spritePair(archerSprite, .93);
  const enemyPairs = {
    archer: archerPair,
    sprinter: spritePair(makeSprite([
      "......KKKKK....", ".....KHHHHHK...", "....KHGGGGGK...", "....KGGGEESK...", ".....KGGGSK....",
      "....KKKSSK.....", "...KCLLKSKKK...", "..KCLLLKKGKGK..", ".KGKLLLKKGGGK..", "..KKLLLTK.KK...",
      "....KPLLK......", "...KKPPKK......", "..KLPKPPLK.....", ".KLPK.KKPLK....", "KSSK....KSSK...",
      "KKK......KKK..."
    ], { K: "#291823", H: "#ffa365", G: "#aab875", E: "#fffaa9", S: "#72704e",
      C: "#ff9052", L: "#c65330", T: "#ffd18a", P: "#5d353e" }), 1.03),
    giant: spritePair(bossSprite, 1.92),
    hunter: spritePair(archerSprite, 2.05),
    oracle: spritePair(makeSprite(zombieRows, { K: "#251338", H: "#c8a4f3", G: "#a380bf", D: "#67518a",
      E: "#fff2a9", L: "#663891", T: "#9561b6", P: "#453161" }), 2.22),
    king: spritePair(majorSprite, 2.03),
    "tower-warden": spritePair(towerSprite, 2.58),
    shield: spritePair(shieldSprite, 1.02),
    armored: spritePair(makeSprite([
      "......KKKKKK......",
      ".....KHHHHHHK.....",
      "....KHAAALAAHK....",
      "....KHHEEEEHHK....",
      "....KHDDDDDDHK....",
      ".....KDDGGDK......",
      "...KKKHPGPHKKK....",
      "..KHHAALPLAAHHK...",
      ".KHAAHLLPLLHAAHK..",
      ".KHAHHALPLAHHAHK..",
      ".KKHHHALPLAHLHKK..",
      "..KDHALBEBLAHDK...",
      "..KDKHLLLLAHKDK...",
      "..KKKHAAALHK.KK...",
      "....KHPPLPHK......",
      "....KPHKKLPK......",
      "...KAAK..KAAK.....",
      "...KHHK..KHHK.....",
      "...KDDK..KDDK.....",
      "..KKKKK..KKKKK...."
    ], { K: "#202035", A: "#7da8ac", H: "#456a7d", L: "#344b64", P: "#635677",
      E: "#d7ffa3", D: "#5d6278", G: "#87996b", B: "#c79362" }), 1.27),
    rush: spritePair(makeSprite(zombieRows, { K: "#241629", H: "#d28e79", G: "#a26062", D: "#74454f",
      E: "#ffe89a", L: "#703343", T: "#b66964", P: "#4a2d48" }), .82),
    mage: spritePair(makeSprite(zombieRows, { K: "#191733", H: "#95a8e3", G: "#696aab", D: "#555680",
      E: "#f1d4ff", L: "#53478e", T: "#946eca", P: "#39315f" }), 1.07)
  };
  const midbossSilhouettes = {
    archer: { rows: archerRows, scale: 1.54 }, stalker: { rows: zombieRows, scale: 1.85 },
    armored: { rows: bossRows, scale: 1.49 }, shield: { rows: shieldRows, scale: 1.84 }
  };
  for (const chief of midbossRoster) {
    const { rows, scale } = midbossSilhouettes[chief.sprite];
    const { armor, tint } = chief;
    const colors = { K: "#241a2a", G: "#a2a179", E: "#fff5b5", D: "#737e5b", S: "#5b684f",
      H: armor, L: armor, P: "#544258", R: tint, Y: tint, B: "#d4a483", A: tint, T: tint };
    enemyPairs[chief.id] = spritePair(makeSprite(rows, colors), scale);
  }
  const depthBuckets = Array.from({ length: height + 52 }, () => []);
  const visibleTile = 7;
  const visibleCols = Math.ceil((width + 36) / visibleTile);
  const visibleSlots = new Uint8Array(visibleCols * Math.ceil((height + 52) / visibleTile));
  background.addEventListener("load", () => city.placeOriginal(background));
  if (background.complete) city.placeOriginal(background);

  function enemyTile(enemy) {
    const pair = enemy.kind === "walker" ? hordeSprites[enemy.variant] : enemyPairs[enemy.bossType?.id || enemy.kind];
    return pair[enemy.face < 0 ? 1 : 0];
  }

  function drawEnemy(enemy, tick) {
    const tile = enemyTile(enemy);
    const bob = reduceMotion ? 0 : ((tick + Math.floor(enemy.phase * 5)) & 3) < 2 ? 1 : 0;
    const x = Math.round(enemy.x - tile.width / 2);
    const y = Math.round(enemy.y) - tile.height + 2 - bob;
    if (enemy.kind === "sprinter" && enemy.stun <= 0 && !reduceMotion) {
      const wake = Math.round(enemy.x - enemy.face * (10 + bob * 2));
      ctx.fillStyle = "#ff9b537d";
      ctx.fillRect(wake - 5, Math.round(enemy.y) - 9, 7, 1);
      ctx.fillStyle = "#ffd58d70";
      ctx.fillRect(wake - 4, Math.round(enemy.y) - 5, 4, 1);
    }
    if (enemy.fanLaunch && !reduceMotion) {
      const { x: dx, y: dy } = enemy.fanLaunch.direction;
      ctx.beginPath();
      ctx.moveTo(enemy.x - dx * 15, enemy.y - dy * 15 - 7);
      ctx.lineTo(enemy.x - dx * 3, enemy.y - dy * 3 - 7);
      ctx.moveTo(enemy.x - dx * 10, enemy.y - dy * 10 - 10);
      ctx.lineTo(enemy.x, enemy.y - 10);
      ctx.strokeStyle = "#b7f6d8ad";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.drawImage(tile, x, y);
    if (enemy.kind === "archer" && enemy.windup > 0) {
      ctx.fillStyle = "#fff0a2";
      ctx.fillRect(Math.round(enemy.x + enemy.aimX * 8 - 1), Math.round(enemy.y + enemy.aimY * 8 - 7), 3, 3);
    }
    const armored = enemy.kind === "shield" || enemy.kind === "armored";
    if (enemy.kind === "midboss" || (armored && enemy.hp < enemy.maxHP)) {
      const width = armored ? 12 : 22;
      const meter = Math.ceil(width * enemy.hp / enemy.maxHP);
      const left = Math.round(enemy.x) - (width / 2 + 1);
      ctx.fillStyle = "#211727";
      ctx.fillRect(left, y - 6, width + 2, 4);
      ctx.fillStyle = armored ? "#d9c69d" : enemy.bossType.tint;
      ctx.fillRect(left + 1, y - 5, meter, 2);
    }
    if (enemy.flash > 0 && (enemy.bossType || armored)) {
      ctx.fillStyle = "#fffaad";
      ctx.fillRect(x + 5, y + 11, 4, 2);
      ctx.fillRect(x + tile.width - 6, y + 9, 3, 2);
    }
  }

  function drawRing(x, y, radius, color, line = 1) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius), 0, tau);
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  }

  function drawWindFocus(hero) {
    const focus = hero.windFocus;
    const progress = 1 - Math.max(0, focus.left) / windFocusFor;
    const x = hero.x + focus.dx * focus.point;
    const y = hero.y + focus.dy * focus.point - 5;
    const radius = reduceMotion ? 5 : 13 - 9 * progress;

    ctx.save();
    ctx.globalAlpha = .45 + .55 * progress;
    drawRing(x, y, radius, "#7bedc5", 1.5);
    ctx.fillStyle = "#a8ffdd";
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    ctx.fillStyle = "#f1fff7";
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    if (!reduceMotion) {
      for (let i = 0; i < 4; i++) {
        const angle = focus.angle + tau * i / 4 + progress;
        const distance = radius + 10 * (1 - progress);
        ctx.fillRect(Math.round(x + Math.cos(angle) * distance),
          Math.round(y + Math.sin(angle) * distance), 2, 2);
      }
    }
    ctx.restore();
  }

  function drawEffect(visual) {
    const progress = 1 - visual.life / visual.total;
    if (visual.kind === "fan-flight") {
      const glide = 1 - (1 - progress) ** 2;
      const lift = Math.sin(progress * Math.PI) * 13;
      const x = Math.round(visual.x + visual.dx * glide);
      const y = Math.round(visual.y + visual.dy * glide - lift);
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.translate(x, y);
      ctx.rotate(progress * (visual.dx < 0 ? -.87 : .87));
      ctx.drawImage(visual.tile, -Math.floor(visual.tile.width / 2), -visual.tile.height + 2);
      ctx.restore();
      return;
    }
    if (visual.kind === "wind") {
      const age = visual.total - visual.life;
      const radius = Math.max(2, visual.radius * Math.min(1, age / windExpandFor));
      const start = visual.angle - visual.halfAngle;
      const end = visual.angle + visual.halfAngle;
      const span = end - start;
      const { x, y } = visual;
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = visual.fan ? "#91eaa83a" : "#6aefcc32";
      ctx.fill();
      ctx.strokeStyle = "#a1efcf99";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, radius * .78, start, end);
      ctx.strokeStyle = "#72dfb887";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = visual.fan ? "#f2ffe4" : "#e5fff5";
      for (let i = 0; i < 5; i++) {
        const angle = start + span * (i + .13 + (reduceMotion ? 0 : progress * .20)) / 5;
        const tip = angle + span * .12;
        ctx.beginPath();
        ctx.arc(x, y, radius, angle, tip);
        ctx.lineWidth = i % 2 === 0 ? 3 : 1.5;
        ctx.stroke();
        if (!reduceMotion) {
          ctx.fillStyle = "#c8fcee";
          ctx.fillRect(Math.round(x + Math.cos(tip) * radius), Math.round(y + Math.sin(tip) * radius), 3, 2);
        }
      }
      ctx.restore();
      return;
    }
    if (visual.kind === "wind-line") {
      const reach = visual.reach;
      const width = windLineHalfWidth * (1 - progress * .65);
      ctx.save();
      ctx.translate(visual.x, visual.y);
      ctx.rotate(visual.angle);
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = "#c8ffe5";
      ctx.fillRect(-2, -2, 4, 4);
      if (reach > 0) {
        ctx.fillStyle = "#62e5b68c";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(reach * .12, -width);
        ctx.lineTo(reach * .74, -width * .65);
        ctx.lineTo(reach, 0);
        ctx.lineTo(reach * .74, width * .65);
        ctx.lineTo(reach * .12, width);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#a0ffd1";
        ctx.fillRect(0, -width * .36, reach * .94, width * .72);
        ctx.fillStyle = "#effff6";
        ctx.fillRect(0, -1, reach * .99, 2);
      }
      ctx.restore();
      return;
    }
    if (visual.kind === "slug") {
      ctx.save();
      if (progress < .34) {
        ctx.save();
        ctx.translate(visual.x, visual.y - 5);
        ctx.rotate(visual.angle);
        ctx.globalAlpha = 1 - progress / .34;
        ctx.fillStyle = "#ff955e90";
        ctx.fillRect(0, -2, visual.reach, 4);
        ctx.fillStyle = "#fff4cd";
        ctx.fillRect(0, -1, visual.reach, 2);
        if (!reduceMotion) {
          ctx.fillStyle = "#ffe1a4";
          ctx.fillRect(1, -2, 9, 4);
          ctx.fillRect(3, -4, 4, 8);
        }
        ctx.restore();
      }
      const x = visual.x + visual.impactX;
      const y = visual.y + visual.impactY;
      const wave = visual.radius * Math.sqrt(progress);
      ctx.globalAlpha = (1 - progress) * .86;
      drawRing(x, y, wave, "#ffad6b", 5);
      drawRing(x, y, wave, "#ffe6bb", 1.5);
      drawRing(x, y, wave * .71, "#fa7e5b", 2);
      if (progress < .3 && !reduceMotion) {
        const flare = 5 + 37 * progress;
        ctx.globalAlpha = 1 - progress / .3;
        ctx.fillStyle = "#ff9b5a";
        ctx.fillRect(Math.round(x - flare), Math.round(y - flare - 6), flare * 2, flare * 2);
        ctx.fillStyle = "#fff3c9";
        ctx.fillRect(Math.round(x - flare * .56), Math.round(y - flare * .56 - 6), flare * 1.12, flare * 1.12);
      }
      ctx.restore();
      return;
    }
    if (visual.kind === "tracer") {
      ctx.save();
      ctx.globalAlpha = (1 - progress) * (reduceMotion ? .78 : 1);
      ctx.translate(visual.x, visual.y);
      ctx.rotate(visual.angle);
      const flare = visual.spread > .3;
      const spread = Math.atan(visual.spread);
      const rays = [-1, -.66, -.31, 0, .31, .66, 1].map((ratio) => ratio * spread);
      for (const ray of rays) {
        ctx.save();
        ctx.rotate(ray);
        const tail = visual.reach * Math.min(.61, progress * 1.15);
        ctx.fillStyle = visual.color;
        ctx.fillRect(13 + tail, -1.6, Math.max(6, visual.reach - tail - 13), 3.2);
        ctx.fillStyle = "#fffae9";
        ctx.fillRect(14 + tail, -.5, Math.max(5, (visual.reach - tail - 13) * .72), 1);
        ctx.restore();
      }
      if (progress < .38 && !reduceMotion) {
        ctx.fillStyle = "#ffcc8b";
        ctx.fillRect(12, -4, flare ? 15 : 9, 8);
        ctx.fillStyle = "#fff3ca";
        ctx.fillRect(14, -2, flare ? 14 : 8, 4);
      }
      ctx.restore();
      return;
    }
    if (visual.kind === "arc") {
      drawArc(visual);
      return;
    }
    if (visual.kind === "spin") {
      ctx.save();
      ctx.globalAlpha = .94 * (1 - progress);
      const radius = visual.radius * (.7 + progress * .3);
      drawRing(visual.x, visual.y, radius, visual.color || "#dfff8a", 6);
      drawRing(visual.x, visual.y, radius - 7, "#b2f451", 2);
      drawRing(visual.x, visual.y, radius + 4, "#f8ffdc", 1);
      ctx.restore();
      return;
    }
    if (visual.kind === "blade") {
      ctx.save();
      ctx.translate(visual.x, visual.y);
      ctx.rotate(visual.angle);
      const forward = visual.reach * (.24 + progress * .76);
      ctx.globalAlpha = .86 * (1 - progress);
      ctx.fillStyle = visual.color || "#a2ce5c";
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(forward - 7, -11);
      ctx.lineTo(forward + 15, 0);
      ctx.lineTo(forward - 7, 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f5ffd4";
      ctx.fillRect(12, -1, Math.max(1, forward - 7), 2);
      ctx.restore();
      return;
    }
    if (visual.kind === "storm") {
      ctx.save();
      ctx.globalAlpha = .93 * (1 - progress);
      drawRing(visual.x, visual.y, visual.radius * (.55 + progress * .45), visual.color, 3);
      ctx.strokeStyle = visual.color;
      ctx.lineWidth = 4;
      for (const offset of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(visual.x + offset - 8, visual.y - 62);
        ctx.lineTo(visual.x + offset + 6, visual.y - 42);
        ctx.lineTo(visual.x + offset - 4, visual.y - 31);
        ctx.lineTo(visual.x + offset, visual.y);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (visual.kind === "slam") {
      ctx.save();
      ctx.globalAlpha = .88 * (1 - progress);
      drawRing(visual.x, visual.y, visual.radius * (.55 + progress * .47), "#ff936c", 5);
      drawRing(visual.x, visual.y, visual.radius * (.42 + progress * .53), "#ffe0b1", 1.5);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.globalAlpha = (1 - progress) * (reduceMotion ? .55 : 1);
    const radius = 18 + Math.sqrt(progress) * (visual.empowered ? 315 : 245);
    drawRing(visual.x, visual.y, radius, "#e9ff9b", 8);
    drawRing(visual.x, visual.y, radius - 11, "#b6f266", 2);
    drawRing(visual.x, visual.y, radius + 8, "#f6ffd9", 2);
    if (!reduceMotion) {
      ctx.translate(visual.x, visual.y);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 5 + .22 + progress * .17);
        const span = 90 + progress * 235;
        const stripe = (5 - i * .5) * (1 - progress);
        ctx.fillStyle = i % 2 === 0 ? "#f3ffccbf" : "#b4fc68a8";
        ctx.beginPath();
        ctx.moveTo(-span, 0);
        ctx.lineTo(-15, -stripe);
        ctx.lineTo(span, 0);
        ctx.lineTo(15, stripe);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawEnemyWarnings(warnings) {
    for (const enemy of warnings) {
      const progress = 1 - enemy.windup / enemy.warmup;
      if (enemy.attack === "charge" || enemy.attack === "snipe") {
        const reach = enemy.attack === "charge" ? midbossChargeSpeed * midbossChargeDuration : 185;
        const halfWidth = enemy.attack === "charge" ? 12 : 5;
        ctx.save();
        ctx.translate(enemy.x, enemy.y - 5);
        ctx.rotate(Math.atan2(enemy.aimY, enemy.aimX));
        ctx.fillStyle = enemy.bossType.tint + "36";
        ctx.fillRect(0, -halfWidth, reach, halfWidth * 2);
        ctx.fillStyle = enemy.bossType.tint + "a0";
        ctx.fillRect(0, -1, reach * progress, 2);
        ctx.strokeStyle = enemy.bossType.tint;
        ctx.strokeRect(0, -halfWidth, reach, halfWidth * 2);
        ctx.restore();
        continue;
      }
      if (enemy.attack === "volley") {
        ctx.save();
        ctx.translate(enemy.x, enemy.y - 7);
        ctx.rotate(Math.atan2(enemy.aimY, enemy.aimX));
        ctx.fillStyle = "#badaff35";
        ctx.strokeStyle = "#bfdcfa";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(159, -78);
        ctx.lineTo(159, 78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }
      const radial = enemy.attack === "burst";
      const color = radial ? enemy.bossType.tint : attackAreas[enemy.attack].tint;
      const areas = radial ? [{ x: enemy.x, y: enemy.y, radius: 54 }] : markAreas(enemy);
      for (const { x, y, radius } of areas) {
        ctx.fillStyle = color + "34";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, tau);
        ctx.fill();
        drawRing(x, y, radius, color, 1.25);
        drawRing(x, y, radius * progress, color, 2);
      }
    }
  }

  function drawBossLoot() {
    const loot = run.bossLoot;
    if (!loot) return;
    const x = Math.round(loot.x);
    const y = Math.round(loot.y);
    const glow = reduceMotion ? 0 : Math.sin(run.time * 5.5) * 3;
    drawRing(x, y, 17 + glow, "#ffdd8c", 2);
    ctx.fillStyle = "#fbc85c39";
    ctx.fillRect(x - 4, y - 24 - glow, 8, 24 + glow);
    ctx.fillStyle = "#2c1630";
    ctx.fillRect(x - 10, y - 11, 20, 13);
    ctx.fillStyle = "#aa5761";
    ctx.fillRect(x - 8, y - 9, 16, 9);
    ctx.fillStyle = "#ffe7a1";
    ctx.fillRect(x - 8, y - 9, 16, 2);
    ctx.fillRect(x - 7, y - 2, 14, 2);
    ctx.fillStyle = "#ffd16b";
    ctx.fillRect(x - 3, y - 6, 6, 4);
    ctx.fillStyle = "#432845";
    ctx.fillRect(x - 1, y - 5, 2, 2);
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#2a1731";
    ctx.lineWidth = 3;
    ctx.strokeText("1,000 COIN", x, y - 18 - glow);
    ctx.fillStyle = "#fff0ac";
    ctx.fillText("1,000 COIN", x, y - 18 - glow);
  }

  function drawPet() {
    const pet = run.gear.pet;
    if (pet.tier === "base") return;
    const { x, y } = petPosition();
    const sx = Math.round(x);
    const sy = Math.round(y);
    if (run.petSprite) {
      ctx.drawImage(run.petSprite, sx - 7, sy - 10, 14, 12);
      return;
    }
    if (pet.id === "phoenix") {
      ctx.fillStyle = "#482536";
      ctx.fillRect(sx - 9, sy - 8, 18, 6);
      ctx.fillStyle = "#f99267";
      ctx.fillRect(sx - 8, sy - 9, 4, 6);
      ctx.fillRect(sx + 4, sy - 9, 4, 6);
      ctx.fillRect(sx - 3, sy - 6, 6, 7);
      ctx.fillStyle = "#fff0ad";
      ctx.fillRect(sx - 5, sy - 6, 10, 3);
      ctx.fillRect(sx - 1, sy - 10, 5, 4);
      return;
    }
    ctx.fillStyle = "#261d32";
    ctx.fillRect(sx - 7, sy - 6, 15, 7);
    ctx.fillStyle = pet.tint;
    ctx.fillRect(sx - 5, sy - 5, 10, 5);
    ctx.fillRect(sx, sy - 8, 6, 5);
    ctx.fillRect(sx + 1, sy - 10, 2, 3);
    ctx.fillRect(sx + 4, sy - 9, 2, 3);
    ctx.fillRect(sx - 7, sy - 7, 3, 2);
    if (pet.id === "astral-deer") {
      ctx.fillStyle = "#f4f9ae";
      ctx.fillRect(sx + 1, sy - 12, 2, 4);
      ctx.fillRect(sx + 5, sy - 12, 2, 4);
    }
    if (pet.id === "dragon" || pet.id === "owl") {
      ctx.fillStyle = "#a1afff";
      ctx.fillRect(sx - 5, sy - 9, 5, 4);
    }
    ctx.fillStyle = "#594163";
    ctx.fillRect(sx + 4, sy - 7, 1, 1);
  }

  function drawHero(hero) {
    const x = Math.round(hero.x);
    const y = Math.round(hero.y);
    const bob = reduceMotion ? 0 : Number(Math.sin(run.time * (hero.moving ? 17 : 4)) > .1);
    const sprite = run.heroSprite;
    if (hero.windFocus) drawWindFocus(hero);
    drawRing(x, y - 2, 10.5, "#10151ad0", 3);
    const skin = run.gear.skin;
    const tint = skin.armor ? skin.tint : run.role.tint;
    drawRing(x, y - 2, 9.5, tint, 1.25);
    if (skin.aura) {
      const colors = Array.isArray(skin.aura) ? skin.aura : ["#eda3f7aa", "#a1fff1aa"];
      drawRing(x, y - 2, 12, colors[0], 1.2);
      drawRing(x, y - 2, 14, colors[1], 1);
    }
    if (hero.dashFor > 0 && !reduceMotion) {
      ctx.globalAlpha = .25;
      drawSprite(sprite, hero.x - hero.dx * 10, hero.y - hero.dy * 10, hero.face, .92, bob);
      ctx.globalAlpha = 1;
    }
    drawSprite(sprite, hero.x, hero.y, hero.face, 1, bob);
    const weaponTint = run.gear.weapon.tint;
    if (run.role.id === "gunner") drawGun(ctx, hero.x, hero.y - 1, hero.face, .94, weaponTint);
    else if (run.role.id === "lancer") drawSpear(ctx, hero.x, hero.y - 1, hero.face, .83, weaponTint);
    else if (run.role.id === "wind") {
      const progress = Math.min(1, (run.time - hero.fanSwingAt) / uchiwaSwingFor);
      const swing = reduceMotion ? 0 : Math.sin(progress * Math.PI);
      drawUchiwa(ctx, hero.x, hero.y - bob, hero.face, .92, weaponTint, swing);
    }
    else {
      if (run.role.id === "duelist") sword(hero.x, hero.y + 1, -hero.face, .75, weaponTint);
      sword(hero.x, hero.y - 1, hero.face, .97, weaponTint);
    }
    ctx.fillStyle = "#d8ff8e";
    ctx.fillRect(x - 2, y - 27 - bob, 5, 2);
    ctx.fillRect(x, y - 25 - bob, 1, 1);
  }

  function drawBackground(x, y) {
    ctx.drawImage(activeMap().canvas, x, y, width, height, 0, 0, width, height);
  }

  function drawCityMap(cameraX, cameraY) {
    const mapWidth = 63;
    const mapHeight = 39;
    const left = width - mapWidth - 13;
    const top = Math.round(height * .32);
    const scaleX = mapWidth / worldWidth;
    const scaleY = mapHeight / worldHeight;
    ctx.save();
    ctx.fillStyle = "#15101ddc";
    ctx.fillRect(left, top, mapWidth, mapHeight);
    ctx.strokeStyle = "#a896b4";
    ctx.lineWidth = 1;
    ctx.strokeRect(left + .5, top + .5, mapWidth - 1, mapHeight - 1);
    ctx.fillStyle = "#5c4d67";
    for (let i = 1; i < city.columns; i++) ctx.fillRect(Math.round(left + mapWidth * i / city.columns), top + 1, 1, mapHeight - 2);
    for (let i = 1; i < city.rows; i++) ctx.fillRect(left + 1, Math.round(top + mapHeight * i / city.rows), mapWidth - 2, 1);
    ctx.strokeStyle = "#d2b2dc";
    ctx.strokeRect(Math.round(left + cameraX * scaleX) + .5, Math.round(top + cameraY * scaleY) + .5,
      Math.floor(width * scaleX), Math.floor(height * scaleY));
    if (run.waveSpawned === waveSize && run.zombies.length <= 1200) {
      ctx.fillStyle = "#e48b99bb";
      for (const enemy of run.zombies) {
        ctx.fillRect(Math.round(left + enemy.x * scaleX), Math.round(top + enemy.y * scaleY), 1, 1);
      }
    }
    ctx.fillStyle = run.towerCleared ? "#86e9bb" : "#bcdeef";
    ctx.fillRect(Math.round(left + city.towerDoor.x * scaleX) - 2,
      Math.round(top + city.towerDoor.y * scaleY) - 2, 4, 4);
    for (const chief of run.midbosses) {
      ctx.fillStyle = chief.bossType.tint;
      ctx.fillRect(Math.round(left + chief.x * scaleX) - 1, Math.round(top + chief.y * scaleY) - 1, 3, 3);
    }
    const objective = run.bossLoot || run.boss;
    if (objective) {
      ctx.fillStyle = run.bossLoot ? "#ffce76" : "#fa91a1";
      ctx.fillRect(Math.round(left + objective.x * scaleX) - 2, Math.round(top + objective.y * scaleY) - 2, 4, 4);
    }
    ctx.fillStyle = "#d1ff8b";
    ctx.fillRect(Math.round(left + run.hero.x * scaleX) - 1, Math.round(top + run.hero.y * scaleY) - 1, 3, 3);
    ctx.restore();
  }

  const preview = Array.from({ length: 195 }, (_, index) => {
    const x = 9 + (index * 67 % (width - 18));
    const y = 58 + (index * 47 % (height - 69));
    return { x, y, face: x < width / 2 ? 1 : -1, kind: index % 39 === 0 ? "archer" : "walker",
      phase: index * .31, variant: index % hordeSprites.length, windup: 0 };
  }).filter(({ x, y }) => Math.abs(x - width / 2) > 50 || y > 111 || y < 57).sort((a, b) => a.y - b.y);

  function renderPreview(time) {
    const tick = Math.floor(time * 7);
    for (const enemy of preview) drawEnemy(enemy, tick);
    drawKit({ x: 321, y: 210 }, reduceMotion ? 0 : time);
    drawKit({ x: 121, y: 158 }, reduceMotion ? 0 : time);
    const role = roles[roleIndex];
    drawSprite(heroSprites[role.id], width / 2, 85, 1, 1.9, 0);
    if (role.id === "wind") drawUchiwa(ctx, width / 2, 82, 1, 1.7, role.tint);
    else sword(width / 2, 71, 1, 1.9);
  }

  function render(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const cameraX = Math.round(run.camera.x);
    const cameraY = Math.round(run.camera.y);
    drawBackground(cameraX, cameraY);
    if (mode === "ready" || (mode === "selecting" && pickerOrigin === "ready")) {
      renderPreview(time);
      return;
    }
    ctx.save();
    ctx.translate(-cameraX, -cameraY);
    if (run.shake > 0 && !reduceMotion) {
      ctx.translate(Math.round((Math.random() * 2 - 1) * run.shake), Math.round((Math.random() * 2 - 1) * run.shake));
    }
    for (const mark of run.marks) {
      ctx.fillStyle = "rgba(94,46,79," + Math.min(.49, mark.life * .4) + ")";
      ctx.fillRect(Math.round(mark.x - mark.size), Math.round(mark.y - 1), Math.round(mark.size * 2), 3);
    }

    const tick = Math.floor(run.time * 15);
    for (const bucket of depthBuckets) bucket.length = 0;
    visibleSlots.fill(0);
    const warnings = [];
    for (const enemy of run.zombies) {
      if (enemy.windup > 0 && enemy.attack !== "arrow") warnings.push(enemy);
      const x = enemy.x - cameraX;
      const y = enemy.y - cameraY;
      if (x < -18 || x >= width + 18 || y < -8 || y >= height + (enemy.bossType ? 50 : 21)) continue;
      const depth = Math.max(0, Math.floor(y));
      if (enemy.kind === "walker") {
        const tile = Math.floor((x + 18) / visibleTile) + Math.floor(depth / visibleTile) * visibleCols;
        if (visibleSlots[tile] >= 3) continue;
        visibleSlots[tile]++;
      }
      depthBuckets[depth].push(enemy);
    }
    for (const bucket of depthBuckets) {
      for (const enemy of bucket) drawEnemy(enemy, tick);
    }
    drawEnemyWarnings(warnings);
    if (run.street) run.towerEncounter.render(ctx, reduceMotion);
    drawBossLoot();
    for (const item of run.items) drawKit(item, reduceMotion ? 0 : run.time);
    for (const arrow of run.arrows) {
      if (arrow.kind === "orb") {
        drawRing(arrow.x, arrow.y, 3.5, "#ff8f92", 2);
        ctx.fillStyle = "#ffdf9d";
        ctx.fillRect(Math.round(arrow.x) - 1, Math.round(arrow.y) - 1, 3, 3);
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(Math.round(arrow.x), Math.round(arrow.y));
      ctx.lineTo(Math.round(arrow.x - arrow.dx * .07), Math.round(arrow.y - arrow.dy * .07));
      ctx.strokeStyle = "#ffbf78";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fff1aa";
      ctx.fillRect(Math.round(arrow.x), Math.round(arrow.y), 2, 2);
    }
    drawPet();
    drawHero(run.hero);
    for (const visual of run.effects) drawEffect(visual);
    for (const spark of run.debris) {
      ctx.globalAlpha = Math.min(1, spark.life / spark.total + .2);
      ctx.fillStyle = spark.color;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
    }
    ctx.globalAlpha = 1;
    for (const popup of run.popups) {
      ctx.font = "bold 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.globalAlpha = Math.min(1, popup.life * 3);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#24162c";
      ctx.fillStyle = popup.color;
      const x = limit(Math.round(popup.x), cameraX + 42, cameraX + width - 42);
      ctx.strokeText(popup.text, x, Math.round(popup.y));
      ctx.fillText(popup.text, x, Math.round(popup.y));
    }
    ctx.restore();
    if (!run.street) drawCityMap(cameraX, cameraY);
    if (run.flash > 0 && !reduceMotion) {
      ctx.fillStyle = "rgba(229,65,112," + run.flash * .36 + ")";
      ctx.fillRect(0, 0, width, height);
    }
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { id: event.pointerId, x: (event.clientX - rect.left) * width / rect.width,
      y: (event.clientY - rect.top) * height / rect.height };
  }

  function choiceCard(option, index, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-card " + className;
    const key = document.createElement("span");
    key.className = "choice-key";
    key.setAttribute("aria-hidden", "true");
    key.textContent = String((index + 1) % 10);
    const title = document.createElement("strong");
    title.textContent = option.name;
    const description = document.createElement("small");
    description.textContent = option.description;
    button.append(key, title, description);
    return button;
  }

  const roleCards = roles.map((role, index) => {
    const card = choiceCard(role, index, "role-card");
    card.style.setProperty("--choice-tint", role.tint);
    const portrait = document.createElement("canvas");
    portrait.width = 24;
    portrait.height = 28;
    portrait.setAttribute("aria-hidden", "true");
    const paint = portrait.getContext("2d");
    paint.imageSmoothingEnabled = false;
    paint.drawImage(heroSprites[role.id], 2, 3, 18, 23);
    if (role.id === "gunner") drawGun(paint, 8, 25, 1, .65, role.tint);
    if (role.id === "lancer") drawSpear(paint, 7, 25, 1, .57, role.tint);
    if (role.id === "wind") drawUchiwa(paint, 12, 24, 1, .56, role.tint);
    const skill = document.createElement("small");
    skill.className = "choice-skill";
    skill.textContent = role.skill;
    const stats = document.createElement("small");
    stats.className = "role-numbers";
    stats.textContent = "HP " + role.hp + " / ATK " + role.power + " / SPD " + role.speed;
    card.prepend(portrait);
    card.querySelector("strong").after(skill);
    card.append(stats);
    card.addEventListener("click", () => selectRole(index));
    byId("role-options").append(card);
    return card;
  });

  const upgradeCards = upgrades.map((option, index) => {
    const card = choiceCard(option, index, "upgrade-card");
    card.addEventListener("click", () => chooseUpgrade(index));
    byId("upgrade-options").append(card);
    return card;
  });

  function selectRole(index) {
    roleIndex = index;
    roleCards.forEach((card, cardIndex) => card.setAttribute("aria-pressed", cardIndex === index));
  }

  function showRolePicker() {
    if (mode !== "home" && mode !== "paused" && mode !== "gameover") return;
    pickerOrigin = mode;
    clearInputs();
    mode = "selecting";
    selectRole(roleIndex);
    roleDialog.showModal();
    roleCards[roleIndex].focus({ preventScroll: true });
  }

  function cancelRolePicker() {
    if (mode !== "selecting") return;
    roleDialog.close();
    mode = pickerOrigin;
    if (run.role) selectRole(roles.indexOf(run.role));
    if (document.activeElement === document.body) {
      screens[currentScreen].focus({ preventScroll: true });
    }
  }

  function setUpgradeTitle() {
    byId("upgrade-title").textContent = "強化ポイント " + countText(run.upgradePoints);
    upgradeCards[0].focus({ preventScroll: true });
  }

  function openUpgrades() {
    if (!run.upgradePoints || mode !== "playing") return;
    clearInputs();
    mode = "upgrading";
    syncMusic();
    pauseButton.hidden = true;
    touchControls.hidden = true;
    fields.status.textContent = "強化選択中";
    upgradeDialog.showModal();
    setUpgradeTitle();
    syncHUD();
  }

  function closeUpgrades() {
    if (mode !== "upgrading") return;
    upgradeDialog.close();
    enterBattle(false);
  }

  function chooseUpgrade(index) {
    if (mode !== "upgrading" || !run.upgradePoints) return;
    clearInputs();
    run.upgradePoints--;
    const choice = upgrades[index];
    choice.apply(run);
    announce(choice.name, "level", 1.55);
    if (run.upgradePoints) {
      syncHUD();
      setUpgradeTitle();
    } else {
      closeUpgrades();
    }
  }

  startButton.addEventListener("click", () => {
    if (mode === "paused") enterBattle(false);
    else showRolePicker();
  });
  inventory.connectNavigation(openScreen);
  for (const button of screenButtons) {
    button.addEventListener("click", () => openScreen(button.dataset.screen));
  }
  screenMenu.addEventListener("click", () => {
    const opening = screenMenu.getAttribute("aria-expanded") === "false";
    if (opening && mode === "playing") pauseBattle(false);
    setMenuOpen(opening);
    if (opening) screenNav.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", (event) => {
    if (!siteHeader.contains(event.target)) setMenuOpen(false);
  });
  homeDeploy.addEventListener("click", () => openScreen("battle"));
  homeRestart.addEventListener("click", showRolePicker);
  homeButton.addEventListener("click", returnHome);
  byId("close-upgrades").addEventListener("click", closeUpgrades);
  upgradeButton.addEventListener("click", openUpgrades);
  touchUpgrade.addEventListener("click", openUpgrades);
  powerButton.addEventListener("click", (event) => {
    if (mode !== "playing") return;
    powerRequested = true;
    if (event.detail > 0) powerButton.blur();
  });
  inventory.playEffects((kind) => {
    unlockSound();
    effect(kind);
  });
  pauseButton.addEventListener("click", () => pauseBattle());
  towerButton.addEventListener("click", useTowerDoor);
  byId("restart").addEventListener("click", showRolePicker);
  byId("role-cancel").addEventListener("click", cancelRolePicker);
  byId("deploy").addEventListener("click", () => {
    if (mode !== "selecting") return;
    roleDialog.close();
    enterBattle(true);
  });
  roleDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    cancelRolePicker();
  });
  upgradeDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeUpgrades();
  });
  specialButton.addEventListener("click", (event) => {
    if (mode !== "playing") return;
    specialRequested = true;
    if (event.detail > 0) specialButton.blur();
  });
  roleButton.addEventListener("click", (event) => {
    if (mode !== "playing") return;
    roleRequested = true;
    if (event.detail > 0) roleButton.blur();
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    save("sound", soundEnabled ? "on" : "off");
    syncSound();
    if (soundEnabled) {
      unlockSound();
      prepareMusic();
    }
    syncMusic();
  });
  fullscreenButton.hidden = fullscreenMenu.hidden = !document.fullscreenEnabled;
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreenButton.hidden = fullscreenMenu.hidden = true;
    }
  }
  fullscreenButton.addEventListener("click", toggleFullscreen);
  fullscreenMenu.addEventListener("click", () => {
    setMenuOpen(false);
    screenMenu.focus({ preventScroll: true });
    toggleFullscreen();
  });
  document.addEventListener("fullscreenchange", () => {
    const label = document.fullscreenElement ? "全画面を終了" : "全画面にする";
    fullscreenButton.setAttribute("aria-label", label);
    fullscreenButton.title = fullscreenMenu.textContent = label;
  });

  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (mode === "selecting" || mode === "upgrading") {
      const index = choiceKeys.indexOf(event.code);
      const choices = mode === "upgrading" ? upgradeCards : roleCards;
      if (index >= 0 && index < choices.length && !event.repeat) {
        event.preventDefault();
        if (mode === "upgrading") chooseUpgrade(index);
        else {
          selectRole(index);
          roleCards[index].focus({ preventScroll: true });
        }
      }
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    if (event.code === "Escape" && !event.repeat) {
      if (document.fullscreenElement) return;
      if (screenMenu.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        screenMenu.focus({ preventScroll: true });
      } else if (currentScreen === "battle") {
        if (mode === "playing") pauseBattle();
        else if (mode === "paused") enterBattle(false);
      } else if (currentScreen !== "home") {
        openScreen("home");
      }
      return;
    }
    if (event.code === "Enter" && !event.repeat && mode !== "playing" && !event.target.closest?.("button")) {
      if (currentScreen === "home" || currentScreen === "battle") {
        event.preventDefault();
        if (mode === "gameover") returnHome();
        else openScreen("battle");
      }
      return;
    }
    if (mode !== "playing") return;
    if (event.code === "KeyR" && !event.repeat && atTowerDoor()) {
      event.preventDefault();
      useTowerDoor();
      return;
    }
    if (!keyMap.has(event.code)) return;
    if (event.code === "Space" && event.target.closest?.(".tools, .screen-nav, .pause, .special-control, #tower-door")) return;
    event.preventDefault();
    if (event.repeat && !keys.has(event.code)) return;
    keys.add(event.code);
    if (!event.repeat && event.code === "Space") attackRequest = true;
    if (!event.repeat && event.code.startsWith("Shift")) dashRequested = true;
    if (!event.repeat && event.code === "KeyF") specialRequested = true;
    if (!event.repeat && event.code === "KeyE") roleRequested = true;
    if (!event.repeat && event.code === "KeyQ") powerRequested = true;
    if (!event.repeat && event.code === "KeyU") openUpgrades();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  const suspend = () => {
    if (mode === "playing") pauseBattle();
  };
  window.addEventListener("blur", suspend);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspend();
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (mode !== "playing" || event.button !== 0 || pointerAttack) return;
    pointerAttack = canvasPoint(event);
    attackRequest = pointerAttack;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (pointerAttack?.id === event.pointerId) pointerAttack = canvasPoint(event);
  });
  function stopPointer(event) {
    if (pointerAttack?.id === event.pointerId) pointerAttack = null;
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(name, stopPointer);

  for (const button of touchControls.querySelectorAll("button")) {
    const key = button.dataset.key;
    const activePointers = new Set();
    button.addEventListener("pointerdown", (event) => {
      if (mode !== "playing" || event.button !== 0) return;
      event.preventDefault();
      if (key === "KeyU") {
        openUpgrades();
        return;
      }
      button.setPointerCapture(event.pointerId);
      activePointers.add(event.pointerId);
      touchKeys.add(key);
      if (key === "Space") attackRequest = true;
      if (key === "ShiftLeft") dashRequested = true;
      if (key === "KeyF") specialRequested = true;
      if (key === "KeyE") roleRequested = true;
      if (key === "KeyQ") powerRequested = true;
      button.classList.add("is-held");
    });
    const release = (event) => {
      activePointers.delete(event.pointerId);
      if (activePointers.size > 0) return;
      touchKeys.delete(key);
      button.classList.remove("is-held");
    };
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(name, release);
  }

  let previous = performance.now();
  function frame(now) {
    const dt = Math.min(.045, (now - previous) / 1000);
    previous = now;
    if (mode === "playing") update(dt);
    if (!battleScreen.hidden) render(now / 1000);
    requestAnimationFrame(frame);
  }

  run = freshRun();
  selectRole(roleIndex);
  syncHUD();
  syncNavigation();
  syncSound();
  requestAnimationFrame(frame);
  if (window.requestIdleCallback) window.requestIdleCallback(prepareMusic, { timeout: 500 });
  else setTimeout(prepareMusic, 0);
})();
