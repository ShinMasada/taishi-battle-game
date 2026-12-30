(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const roles = [
    { id: "blade", name: "剣士", skill: "断空斬", description: "正面を長く斬り裂く", hp: 160, power: 29, speed: 92, cooldown: 5.7, tint: "#d9fb8b", armor: "#55446f", cape: "#f27655" },
    { id: "guard", name: "重装兵", skill: "守護衝", description: "周囲を吹き飛ばして回復", hp: 220, power: 34, speed: 78, cooldown: 8.2, tint: "#ffd497", armor: "#765834", cape: "#ebad5d" },
    { id: "scout", name: "斥候", skill: "影渡り", description: "斬り抜けて前方へ瞬間移動", hp: 135, power: 24, speed: 111, cooldown: 5.1, tint: "#a9f4df", armor: "#397067", cape: "#68ccbd" },
    { id: "storm", name: "雷術師", skill: "落雷陣", description: "離れた集団に雷を落とす", hp: 142, power: 27, speed: 88, cooldown: 6.6, tint: "#e5b9ff", armor: "#694c96", cape: "#c089ff" }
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
  let pickerOrigin = "ready";

  const canvas = byId("game");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const overlay = byId("overlay");
  const title = byId("game-title");
  const overlayTitle = byId("overlay-title");
  const overlayCopy = byId("overlay-copy");
  const startButton = byId("start");
  const pauseButton = byId("pause");
  const soundButton = byId("sound");
  const fullscreenButton = byId("fullscreen");
  const touchControls = byId("touch-controls");
  const specialButton = byId("special");
  const roleButton = byId("role-skill");
  const touchRole = byId("touch-controls").querySelector(".touch-role");
  const touchSpecial = touchControls.querySelector(".touch-special");
  const unlocks = Array.from(byId("unlocks").children, (element) => ({
    element, level: Number(element.dataset.level), name: element.lastChild.textContent.trim()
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
    bossName: byId("boss-name"), bossHP: byId("boss-hp")
  };

  const background = new Image();
  background.src = "arena.png";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const keys = new Set();
  const touchKeys = new Set();
  const keyMap = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyW",
    "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft", "ShiftRight", "KeyE", "KeyF"]);
  const ultimateCooldown = 20;
  const choiceKeys = ["Digit1", "Digit2", "Digit3", "Digit4"];
  const crowdLimit = 3400;
  const cellSize = 8;
  const worldMargin = 142;
  const worldInset = worldMargin + cellSize * 3;
  const gridWidth = Math.ceil((width + worldInset * 2) / cellSize);
  const gridHeight = Math.ceil((height + worldInset * 2 + 25) / cellSize);
  const density = new Uint16Array(gridWidth * gridHeight);
  const swingThreshold = Math.cos(1.52);
  const tau = Math.PI * 2;
  const countText = new Intl.NumberFormat("ja-JP").format;
  let mode = "ready";
  let run;
  let pointerAttack = null;
  let attackRequest = null;
  let dashRequested = false;
  let specialRequested = false;
  let roleRequested = false;
  let audioContext;
  let noiseBuffer;
  let audioBus;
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
    fields.kills.textContent = digits(kills, 3);
    fields.score.textContent = digits(score, 6);
    fields.bestScore.textContent = digits(bestScore, 6);
    fields.bestKills.textContent = countText(bestKills);
    fields.clock.textContent = digits(Math.floor(time / 60), 2) + ":" + digits(Math.floor(time % 60), 2);
    fields.power.textContent = run.power;
    fields.speed.textContent = run.speed.toFixed(run.speed % 1 === 0 ? 0 : 1);
    fields.role.textContent = role.name;
    for (const skill of unlocks) skill.element.classList.toggle("unlocked", level >= skill.level);

    syncSkill(specialButton, touchSpecial, fields.special, fields.touchSpecial, run.specialIn);
    syncSkill(roleButton, touchRole, fields.roleState, fields.touchRoleState, run.roleIn);
    fields.specialName.textContent = fields.touchSpecialName.textContent = run.specialLabel;
    fields.roleName.textContent = fields.touchRoleName.textContent = role.skill;

    const boss = run.boss || run.midboss;
    fields.boss.hidden = !boss;
    if (boss) {
      const major = boss.kind === "boss";
      const hpLeft = Math.max(0, Math.ceil(boss.hp));
      const percent = boss.hp / boss.maxHP * 100;
      fields.boss.dataset.major = major;
      fields.bossKind.textContent = major ? (boss.enraged ? "ボス戦・狂乱" : "ボス戦") : "中ボス";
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
    message.textContent = mode === "ready" ? "出撃後に使用可能" : countdown;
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
    const label = soundEnabled ? "効果音オン" : "効果音オフ";
    soundButton.setAttribute("aria-label", label);
    soundButton.title = label;
    soundButton.querySelector(".sound-label").textContent = soundEnabled ? "効果音オン" : "効果音オフ";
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
      case "arrow":
        noise("bandpass", 5400, 1750, .095, .075, 0, .010);
        break;
    }
  }

  function freshRun(role = roles[roleIndex]) {
    return {
      role, hp: role.hp, maxHP: role.hp, level: 1, xp: 0, xpNeeded: 42,
      power: role.power, speed: role.speed, kills: 0, score: 0, time: 0, flash: 0, shake: 0,
      spawnCarry: 0, bossAt: 44, midbossAt: 18, boss: null, midboss: null,
      enemyAt: Object.fromEntries(enemySchedules.map(({kind, first}) => [kind, first])),
      enemyCounts: Object.fromEntries(enemySchedules.map(({kind}) => [kind, 0])),
      hudIn: 0, bannerFor: 0, hitStop: 0, specialIn: 0, roleIn: 0, skillBoost: 1, swings: 0, healTick: 0,
      specialLabel: "天裂無双", announcementKind: "", lastArrowSound: -1,
      hero: {
        x: width / 2, y: height * .56, face: 1, aim: 0, moving: false,
        attackIn: 0, dashIn: 0, dashFor: 0, dx: 0, dy: 0, protectedFor: 0
      },
      zombies: [], arrows: [], items: [{ x: width / 2 + 55, y: height * .56 + 42 }],
      effects: [], debris: [], marks: [], popups: []
    };
  }

  function enterBattle(reset) {
    clearInputs();
    unlockSound();
    if (reset) {
      run = freshRun();
      for (let i = 0; i < crowdLimit; i++) spawnZombie("walker", i < 1180);
      announce("大群襲来", "start", 1.4);
    }
    mode = "playing";
    overlay.hidden = true;
    pauseButton.hidden = false;
    touchControls.hidden = false;
    fields.status.textContent = "戦闘中";
    syncHUD();
  }

  function pauseBattle() {
    clearInputs();
    mode = "paused";
    title.hidden = true;
    overlayTitle.hidden = false;
    overlayTitle.textContent = "一時停止";
    overlayCopy.textContent = "レベル " + run.level + "　／　" + countText(run.kills) + " 体撃破";
    byId("start-text").textContent = "戦闘に戻る";
    byId("restart").hidden = false;
    overlay.querySelector(".enter-note").hidden = true;
    pauseButton.hidden = true;
    touchControls.hidden = true;
    fields.status.textContent = "一時停止中";
    overlay.hidden = false;
    syncHUD();
    startButton.focus({ preventScroll: true });
  }

  function clearInputs() {
    keys.clear();
    touchKeys.clear();
    pointerAttack = null;
    attackRequest = null;
    dashRequested = false;
    specialRequested = false;
    roleRequested = false;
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

  function keepOnStreet(actor) {
    actor.x = limit(actor.x, 12, width - 12);
    actor.y = limit(actor.y, 49, height - 16);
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

  function aimSwing(hero, preferBoss = false) {
    const pointer = pointerAttack || (attackRequest === true ? null : attackRequest);
    if (pointer) return Math.atan2(pointer.y - hero.y, pointer.x - hero.x);
    if (hero.moving) return hero.aim;
    const boss = run.boss || run.midboss;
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

  function award(defeated, points, xp) {
    const before = run.kills;
    run.kills += defeated;
    run.score += points + (defeated - 1) * 25;
    run.xp += xp;
    const { x, y, aim } = run.hero;
    if (Math.floor(before / 130) < Math.floor(run.kills / 130) && run.items.length < 4) {
      run.items.push({ x: limit(x + Math.cos(aim) * 43, 22, width - 22), y: limit(y + Math.sin(aim) * 43, 55, height - 23) });
    }
    run.popups.push({ x, y: y - 24, life: .85, text: countText(defeated) + " K.O.", color: "#efffb0" });
    updateRecords();
    syncHUD();
  }

  function isBoss(enemy) {
    return enemy.kind === "boss" || enemy.kind === "midboss";
  }

  function strike(kind, power, intersects) {
    let defeated = 0;
    let points = 0;
    let xp = 0;
    let landed = false;
    let kept = 0;
    const zombies = run.zombies;
    const hero = run.hero;
    for (const enemy of zombies) {
      const dx = enemy.x - hero.x;
      const dy = enemy.y - hero.y;
      if (!intersects(dx, dy, dx * dx + dy * dy, enemy)) {
        zombies[kept++] = enemy;
        continue;
      }
      landed = true;
      enemy.hp -= power;
      const heavy = isBoss(enemy);
      if (enemy.hp > 0) {
        enemy.flash = .14;
        if (!heavy) enemy.stun = .14;
        zombies[kept++] = enemy;
        if (heavy || enemy.kind === "shield") spray(enemy.x, enemy.y - 10, ["#ffd3a3", "#ff8096", "#e9ff9d"], 5, Math.atan2(dy, dx));
        continue;
      }

      defeated++;
      points += enemy.reward;
      xp += enemy.kind === "walker" ? (kind === "ultimate" ? .14 : .30) : enemy.xp;
      if (heavy) {
        if (enemy.kind === "boss") {
          run.boss = null;
          run.bossAt = Math.max(run.bossAt, run.time + 41);
        } else {
          run.midboss = null;
          run.midbossAt = Math.max(run.midbossAt, run.time + 17);
        }
        announce(enemy.name + " 撃破", "boss", 2.2);
        if (run.items.length < 4) run.items.push({ x: limit(enemy.x, 22, width - 22), y: limit(enemy.y, 55, height - 23) });
      } else if (enemy.kind !== "walker") {
        run.enemyCounts[enemy.kind]--;
      }
      const sample = defeated % (kind === "ultimate" ? 13 : 5);
      if ((!heavy && sample !== 1) || enemy.x < -4 || enemy.x > width + 4 || enemy.y < 25 || enemy.y > height + 4) continue;
      spray(enemy.x, enemy.y - 6, ["#e4ff9d", "#99b85b", "#b178a7", "#ffbc81"], heavy ? 22 : 7, Math.atan2(dy, dx));
      if (run.marks.length < 117) run.marks.push({ x: enemy.x, y: enemy.y, life: 1.7, size: 2 + Math.random() * 4 });
    }
    zombies.length = kept;
    if (defeated) award(defeated, points, xp);
    if (landed) {
      run.shake = Math.max(run.shake, Math.min(4.1, 1.5 + .44 * Math.sqrt(defeated)));
      if (!reduceMotion) run.hitStop = kind === "ultimate" ? .036 : .015;
    }
    if (kind !== "ultimate") effect(landed ? "hit" : "slash", defeated);
    return landed;
  }

  function swing() {
    const hero = run.hero;
    const angle = aimSwing(hero);
    const aimX = Math.cos(angle);
    const aimY = Math.sin(angle);
    const radius = 50 + 11 * (run.level - 1) / (run.level + 8);
    const whirlwind = run.level >= 2 && ++run.swings % 3 === 0;
    const flyingBlade = whirlwind && run.level >= 3;
    const reach = whirlwind ? radius * 1.20 : radius;
    const arc = { kind: whirlwind ? "spin" : "arc", x: hero.x, y: hero.y - 5, angle, radius: reach, life: .20, total: .20, landed: false };
    if (flyingBlade) {
      run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle, reach: radius + 96, life: .32, total: .32 });
    }
    run.effects.push(arc);
    hero.attackIn = .29 - .11 * (run.level - 1) / (run.level + 10);
    hero.face = aimX < 0 ? -1 : 1;
    arc.landed = strike("swing", run.power * (whirlwind ? 1.47 : 1), (dx, dy, squared) => {
      if (squared <= 169 || (whirlwind && squared <= reach * reach)) return true;
      const forward = aimX * dx + aimY * dy;
      if (squared <= reach * reach && forward >= swingThreshold * Math.sqrt(squared)) return true;
      return flyingBlade && forward >= 0 && forward < radius + 96 && Math.abs(aimX * dy - aimY * dx) < 18;
    });
  }

  function castUltimate() {
    if (mode !== "playing" || run.specialIn > 0) return;
    const hero = run.hero;
    const empowered = run.level >= 8;
    run.specialIn = ultimateCooldown;
    hero.protectedFor = Math.max(hero.protectedFor, 1.35);
    run.arrows.length = 0;
    run.effects.push({ kind: "ultimate", x: hero.x, y: hero.y, life: .63, total: .63, empowered });
    announce(run.specialLabel, "ultimate", 1.65);
    strike("ultimate", 195 + run.power * (empowered ? 4.2 : 2.5), (dx, dy, squared, enemy) => {
      const padding = empowered ? 45 : 3;
      return enemy.x >= -padding && enemy.x <= width + padding && enemy.y >= -padding && enemy.y <= height + padding;
    });
    run.shake = Math.max(run.shake, 6);
    effect("ultimate");
    syncHUD();
  }

  function castRoleSkill() {
    if (mode !== "playing" || run.roleIn > 0) return;
    const hero = run.hero;
    const role = run.role;
    const angle = aimSwing(hero, true);
    const vx = Math.cos(angle);
    const vy = Math.sin(angle);
    const basePower = (42 + run.power * 4.6) * run.skillBoost;
    run.roleIn = role.cooldown;
    hero.face = vx < 0 ? -1 : 1;

    if (role.id === "guard") {
      hero.protectedFor = Math.max(hero.protectedFor, 2.7);
      run.hp = Math.min(run.maxHP, run.hp + 31);
      run.effects.push({ kind: "spin", x: hero.x, y: hero.y - 4, radius: 63, life: .36, total: .36, color: role.tint });
      strike("role", basePower, (dx, dy, squared) => squared <= 63 ** 2);
    } else if (role.id === "storm") {
      const boss = run.boss || run.midboss;
      const targetDistance = boss ? Math.hypot(boss.x - hero.x, boss.y - hero.y) : Infinity;
      const distance = targetDistance < 129 && !pointerAttack && !hero.moving ? targetDistance : 76;
      const dx = limit(hero.x + vx * distance, 17, width - 17) - hero.x;
      const dy = limit(hero.y + vy * distance, 46, height - 15) - hero.y;
      run.effects.push({ kind: "storm", x: hero.x + dx, y: hero.y + dy, radius: 40, life: .41, total: .41, color: role.tint });
      strike("role", basePower * 1.18, (x, y) => (x - dx) ** 2 + (y - dy) ** 2 <= 40 ** 2);
    } else {
      const scout = role.id === "scout";
      const reach = scout ? 83 : 149;
      run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 5, angle, reach, life: .38, total: .38, color: role.tint });
      strike("role", basePower * (scout ? .95 : 1.15), (dx, dy) => {
        const front = dx * vx + dy * vy;
        return front >= -12 && front <= reach && Math.abs(dx * vy - dy * vx) <= (scout ? 20 : 28);
      });
      if (scout) {
        const oldX = hero.x;
        const oldY = hero.y;
        hero.x += vx * 76;
        hero.y += vy * 76;
        keepOnStreet(hero);
        hero.protectedFor = Math.max(hero.protectedFor, .95);
        spray(oldX, oldY - 5, ["#d7ffea", "#8df5d7", "#a6afff"], 26, angle + Math.PI);
      }
    }
    announce(role.skill, "skill", .88);
    effect("skill");
    syncHUD();
  }

  function startDash(hero) {
    hero.dashIn = .7;
    hero.dashFor = .17;
    hero.protectedFor = Math.max(hero.protectedFor, .36);
    hero.dx = Math.cos(hero.aim);
    hero.dy = Math.sin(hero.aim);
    spray(hero.x, hero.y - 2, ["#e8e1a3", "#9cd692", "#9984bf"], 13, hero.aim + Math.PI);
    if (run.level < 5) return;
    run.effects.push({ kind: "blade", x: hero.x, y: hero.y - 4, angle: hero.aim, reach: 63, life: .19, total: .19 });
    strike("dash", run.power * 1.75, (dx, dy) => {
      const front = dx * hero.dx + dy * hero.dy;
      return front >= -10 && front < 65 && Math.abs(hero.dx * dy - hero.dy * dx) < 22;
    });
  }

  const enemyTypes = {
    walker: { name: "ゾンビ", hp: () => 13, speed: () => 24 + Math.random() * 20, reward: 100, xp: .30, hit: 2 },
    rush: { name: "狂走兵", hp: () => 21, speed: () => 62 + Math.random() * 10, reward: 210, xp: 4, hit: 4 },
    shield: { name: "盾兵", hp: (r) => Math.max(102, r.power * 3.05), speed: () => 22, reward: 450, xp: 12, hit: 5 },
    archer: { name: "弓兵", hp: () => 29, speed: () => 29, reward: 250, xp: 5 },
    mage: { name: "呪術師", hp: (r) => Math.max(58, r.power * 1.36), speed: () => 25, reward: 520, xp: 15 },
    midboss: { name: "装甲巨人", hp: (r) => 890 + r.power * 2.5 + Math.min(850, r.time * 3.4), speed: () => 26, reward: 8500, xp: 120 },
    boss: { name: "屍王", hp: (r) => 2540 + r.power * 11 + Math.min(1650, r.time * 2.9), speed: () => 33, reward: 26000, xp: 290 }
  };
  const enemySchedules = [
    { kind: "rush", first: 1.3, interval: 1.15, max: 18 },
    { kind: "archer", first: 2.1, interval: 1.45, max: 15 },
    { kind: "shield", first: 4.2, interval: 1.9, max: 14 },
    { kind: "mage", first: 8, interval: 3.5, max: 7 }
  ];

  function spawnPoint(kind, visible) {
    if (kind === "boss" || kind === "midboss") {
      return { x: run.hero.x > width / 2 ? 23 : width - 23, y: limit(run.hero.y + 24, 89, height - 49) };
    }
    if (visible) {
      let x = 13 + Math.random() * (width - 26);
      let y = 48 + Math.random() * (height - 64);
      const dx = x - width / 2;
      const dy = y - height * .56;
      if (dx * dx + dy * dy < 57 ** 2) {
        const angle = Math.atan2(dy, dx);
        x = width / 2 + Math.cos(angle) * 60;
        y = height * .56 + Math.sin(angle) * 60;
      }
      return { x, y };
    }
    const edge = Math.floor(Math.random() * 4);
    const walker = kind === "walker";
    const offset = walker ? 5 + Math.random() ** 1.5 * (worldMargin - 11) : -16;
    const spread = walker ? 52 : -38;
    const x = edge === 0 ? -offset : edge === 1 ? width + offset : -spread + Math.random() * (width + spread * 2);
    const y = edge === 2 ? 41 - offset : edge === 3 ? height + offset : 44 - spread / 2 + Math.random() * (height - 52 + spread);
    return { x, y };
  }

  function spawnZombie(kind, visible = false) {
    const { x, y } = spawnPoint(kind, visible);
    const phase = Math.random() * tau;
    const lane = Math.random() ** .65 * (kind === "walker" ? 57 : 17);
    const type = enemyTypes[kind];
    const hp = Math.round(type.hp(run));
    const enemy = { x, y, kind, hp, maxHP: hp, name: type.name, reward: type.reward, xp: type.xp, hit: type.hit,
      variant: Math.floor(Math.random() * zombieSprites.length), phase, face: 1,
      laneX: Math.cos(phase) * lane, laneY: Math.sin(phase) * lane, speed: type.speed(),
      wait: .75 + Math.random() * 1.15, windup: 0, warmup: 0, stun: 0, flash: 0,
      aimX: 0, aimY: 0, targetX: 0, targetY: 0, pattern: 0, attack: "", enraged: false };
    if (run.zombies.length < crowdLimit) run.zombies.push(enemy);
    else if (kind !== "walker") {
      const replace = run.zombies.findIndex((actor) => actor.kind === "walker");
      if (replace < 0) return null;
      run.zombies[replace] = enemy;
    }
    if (isBoss(enemy)) {
      run[kind] = enemy;
      announce((kind === "boss" ? "ボス戦 / " : "中ボス出現 / ") + type.name, "boss", 2.25);
      effect("boss");
    } else if (kind !== "walker") {
      run.enemyCounts[kind]++;
    }
    return enemy;
  }

  function refillHorde(dt) {
    run.spawnCarry += Math.min(620, 335 + run.time * 1.8) * dt;
    const budget = Math.floor(run.spawnCarry);
    run.spawnCarry -= budget;
    const spawnCount = Math.min(crowdLimit - run.zombies.length, budget);
    for (let i = 0; i < spawnCount; i++) spawnZombie("walker");
    for (const schedule of enemySchedules) {
      const { kind, interval, max } = schedule;
      if (run.time < run.enemyAt[kind]) continue;
      run.enemyAt[kind] = run.time + interval;
      if (run.enemyCounts[kind] < max) spawnZombie(kind);
    }
    if (run.time >= run.bossAt && !run.boss) {
      run.bossAt = run.time + 72;
      spawnZombie("boss");
    }
    if (run.time >= run.midbossAt && !run.boss && !run.midboss) {
      run.midbossAt = run.time + 37;
      spawnZombie("midboss");
    }
  }

  function hurt(amount) {
    const hero = run.hero;
    if (hero.protectedFor > 0) return;
    run.hp -= amount;
    run.flash = .35;
    run.shake = Math.max(run.shake, 2);
    hero.protectedFor = .88;
    if (run.hp <= 0) {
      run.hp = Math.round(run.maxHP * .67);
      hero.protectedFor = 3;
      announce("不屈 / 自動回復", "level");
      effect("heal");
    } else {
      effect("hurt");
    }
  }

  function fireArrow(x, y, vx, vy, damage, kind = "arrow") {
    if (run.arrows.length >= 90) return;
    run.arrows.push({ x, y, dx: vx, dy: vy, damage, kind, life: kind === "orb" ? 3.1 : 2.6 });
  }

  function finishEnemyAttack(enemy) {
    const hero = run.hero;
    if (enemy.attack === "arrow") {
      fireArrow(enemy.x, enemy.y - 5, enemy.aimX * 115, enemy.aimY * 115, 6);
      if (run.time - run.lastArrowSound > .22) {
        effect("arrow");
        run.lastArrowSound = run.time;
      }
    } else if (enemy.attack === "burst") {
      const bolts = enemy.enraged ? 18 : 12;
      for (let i = 0; i < bolts; i++) {
        const angle = i / bolts * tau + enemy.pattern * .22;
        fireArrow(enemy.x + Math.cos(angle) * 14, enemy.y - 7 + Math.sin(angle) * 14, Math.cos(angle) * 101, Math.sin(angle) * 101, 12, "orb");
      }
      run.effects.push({ kind: "slam", x: enemy.x, y: enemy.y, radius: 64, life: .42, total: .42 });
      effect("boss");
    } else {
      const radius = enemy.attack === "curse" ? 30 : enemy.attack === "crater" ? (enemy.enraged ? 57 : 46) : 53;
      const damage = enemy.attack === "curse" ? 9 : enemy.attack === "crater" ? 25 : 16;
      const x = enemy.targetX;
      const y = enemy.targetY;
      run.effects.push({ kind: enemy.attack === "curse" ? "storm" : "slam", x, y, radius, life: .35, total: .35, color: "#ff9eb5" });
      if (Math.hypot(hero.x - x, hero.y - y) <= radius) hurt(damage);
      if (enemy.attack !== "curse") effect("boss");
    }
    const cooldowns = { arrow: 2.5, curse: 3.4, burst: 2.05, crater: 1.85, slam: 1.75 };
    enemy.wait = cooldowns[enemy.attack] + Math.random() * .27 - (enemy.enraged ? .38 : 0);
  }

  function updateSpecialEnemy(enemy, dx, dy, dt) {
    const distance = Math.hypot(dx, dy) || 1;
    const moveX = dx / distance;
    const moveY = dy / distance;
    const major = enemy.kind === "boss";
    const ranged = enemy.kind === "archer" || enemy.kind === "mage";
    if (Math.abs(dx) > 1) enemy.face = Math.sign(dx);
    if (major && !enemy.enraged && enemy.hp <= enemy.maxHP * .5) {
      enemy.enraged = true;
      announce("屍王 / 狂乱", "boss", 1.5);
      effect("boss");
    }
    if (enemy.stun > 0 && !isBoss(enemy)) {
      enemy.stun -= dt;
      return;
    }
    if (enemy.windup > 0) {
      enemy.windup -= dt;
      if (enemy.windup <= 0) finishEnemyAttack(enemy);
      return;
    }
    enemy.wait -= dt;
    const range = ranged ? 159 : major ? 128 : 64;
    if (enemy.wait <= 0 && distance < range) {
      if (major) {
        enemy.attack = enemy.pattern++ % 2 === 0 ? "crater" : "burst";
        enemy.warmup = enemy.enraged ? .62 : 1.03;
      } else if (enemy.kind === "midboss") {
        enemy.attack = "slam";
        enemy.warmup = .87;
      } else {
        enemy.attack = enemy.kind === "mage" ? "curse" : "arrow";
        enemy.warmup = enemy.attack === "curse" ? .91 : .51;
      }
      enemy.windup = enemy.warmup;
      enemy.aimX = moveX;
      enemy.aimY = moveY;
      const targeted = enemy.attack === "crater" || enemy.attack === "curse";
      enemy.targetX = targeted ? run.hero.x : enemy.x;
      enemy.targetY = targeted ? run.hero.y : enemy.y;
      return;
    }
    const forward = ranged ? (distance < 72 ? -.88 : distance > 107 ? 1 : .08) : distance < 17 ? .20 : 1;
    const shift = ranged ? Math.sin(enemy.phase) * .26 : 0;
    const speed = enemy.enraged ? enemy.speed * 1.30 : enemy.speed;
    enemy.x += (moveX * forward - moveY * shift) * speed * dt;
    enemy.y += (moveY * forward + moveX * shift) * speed * dt;
    if (!ranged && distance < 16) hurt(major ? 10 : 7);
  }

  function updateZombies(dt) {
    const hero = run.hero;
    density.fill(0);
    for (const enemy of run.zombies) {
      const col = limit(Math.floor((enemy.x + worldInset) / cellSize), 1, gridWidth - 2);
      const row = limit(Math.floor((enemy.y + worldInset) / cellSize), 1, gridHeight - 2);
      enemy.cell = row * gridWidth + col;
      density[enemy.cell]++;
    }
    for (const enemy of run.zombies) {
      const dx = hero.x - enemy.x;
      const dy = hero.y - enemy.y;
      if (enemy.flash > 0) enemy.flash -= dt;
      if (enemy.hit === undefined) {
        updateSpecialEnemy(enemy, dx, dy, dt);
        continue;
      }
      if (enemy.stun > 0) {
        enemy.stun -= dt;
        continue;
      }
      const squared = dx * dx + dy * dy;
      if (squared < (enemy.kind === "walker" ? 85 : 115)) hurt(enemy.hit);
      const tx = dx + enemy.laneX;
      const ty = dy + enemy.laneY;
      const distance = Math.sqrt(tx * tx + ty * ty) || 1;
      const speed = enemy.speed * Math.min(1, distance / 13);
      const cell = enemy.cell;
      const pushX = limit((density[cell - 1] - density[cell + 1]) * .85, -18, 18);
      const pushY = limit((density[cell - gridWidth] - density[cell + gridWidth]) * .85, -18, 18);
      enemy.x += (tx / distance * speed + pushX) * dt;
      enemy.y += (ty / distance * speed + pushY) * dt;
      if (Math.abs(tx) > 2) enemy.face = tx < 0 ? -1 : 1;
    }
  }

  function updateArrows(dt) {
    const hero = run.hero;
    let kept = 0;
    for (const arrow of run.arrows) {
      arrow.x += arrow.dx * dt;
      arrow.y += arrow.dy * dt;
      arrow.life -= dt;
      if (arrow.life <= 0 || arrow.x < -12 || arrow.x > width + 12 || arrow.y < 13 || arrow.y > height + 12) continue;
      const dx = hero.x - arrow.x;
      const dy = hero.y - 5 - arrow.y;
      if (dx * dx + dy * dy < (arrow.kind === "orb" ? 112 : 65)) hurt(arrow.damage);
      else run.arrows[kept++] = arrow;
    }
    run.arrows.length = kept;
  }

  function collectItems() {
    if (run.hp >= run.maxHP) return;
    const hero = run.hero;
    run.items = run.items.filter((item) => {
      if (run.hp >= run.maxHP || Math.hypot(item.x - hero.x, item.y - hero.y) > 13) return true;
      const healed = Math.min(25, run.maxHP - run.hp);
      run.hp += healed;
      run.popups.push({ x: item.x, y: item.y - 13, life: .92, text: "+" + healed + " HP", color: "#ff9abe" });
      spray(item.x, item.y - 5, ["#ffc2d4", "#f877ae", "#ffead9"], 12, -Math.PI / 2);
      effect("heal");
      return false;
    });
  }

  function update(dt) {
    if (run.hitStop > 0) {
      run.hitStop -= dt;
      return;
    }
    run.time += dt;
    run.specialIn = Math.max(0, run.specialIn - dt);
    run.roleIn = Math.max(0, run.roleIn - dt);
    const hero = run.hero;
    hero.attackIn -= dt;
    hero.dashIn -= dt;
    hero.protectedFor -= dt;
    hero.dashFor -= dt;
    run.flash = Math.max(0, run.flash - dt * 3.8);
    run.shake = Math.max(0, run.shake - dt * 23);
    if (run.bannerFor > 0 && (run.bannerFor -= dt) <= 0) fields.callout.hidden = true;
    run.healTick += dt;
    if (run.healTick >= .5) {
      run.healTick -= .5;
      run.hp = Math.min(run.maxHP, run.hp + 2);
    }

    const direction = movement();
    hero.moving = direction.x !== 0 || direction.y !== 0;
    if (hero.moving) {
      hero.aim = Math.atan2(direction.y, direction.x);
      if (direction.x !== 0) hero.face = Math.sign(direction.x);
    }
    if ((dashRequested || pressed("ShiftLeft", "ShiftRight")) && hero.dashIn <= 0) {
      dashRequested = false;
      startDash(hero);
    }

    if (hero.dashFor > 0) {
      const dashSpeed = run.speed * 2.8;
      hero.x += hero.dx * dashSpeed * dt;
      hero.y += hero.dy * dashSpeed * dt;
    } else {
      hero.x += direction.x * run.speed * dt;
      hero.y += direction.y * run.speed * dt;
    }
    keepOnStreet(hero);
    refillHorde(dt);
    if (specialRequested) {
      specialRequested = false;
      castUltimate();
    }
    if (roleRequested) {
      roleRequested = false;
      castRoleSkill();
    }
    if (hero.attackIn <= 0 && (attackRequest || pressed("Space") || pointerAttack)) {
      swing();
      attackRequest = null;
    }
    updateZombies(dt);
    updateArrows(dt);
    collectItems();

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
    checkUpgrades();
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
  const heroSprites = Object.fromEntries(roles.map((role) => [role.id, makeSprite(heroRows, {
    K: "#181222", H: "#4b3a5c", F: "#ffe0ac", S: "#ad6c69", E: "#252032",
    R: role.cape, T: role.tint, L: role.armor, P: "#302640", B: "#b394c7", Y: "#d6b980", C: "#751e3e"
  })]));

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

  const archerSprite = makeSprite([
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
  ], { K: "#28182e", H: "#8a4d8c", G: "#b4be65", E: "#fff199", S: "#798c52", D: "#625344",
    T: "#bf7db5", L: "#d5a685", P: "#53406f", B: "#f7ac6a" });

  const bossSprite = makeSprite([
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
  ], { K: "#2f1836", L: "#563154", P: "#8b4568", R: "#bb6382", D: "#969066", Y: "#ffff98",
    B: "#593f57", S: "#b2a875" });

  const majorSprite = makeSprite([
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
  ], { C: "#2c1732", R: "#bd496d", A: "#923057", H: "#f69a6c", Y: "#ffed91", K: "#462341" });

  const shieldSprite = makeSprite([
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
  ], { K: "#2b2035", G: "#8d9d60", D: "#687750", E: "#f9e5a1", L: "#656586",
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
    midboss: spritePair(bossSprite, 1.83),
    boss: spritePair(majorSprite, 2.03),
    shield: spritePair(shieldSprite, 1.02),
    rush: spritePair(makeSprite(zombieRows, { K: "#241629", H: "#d28e79", G: "#a26062", D: "#74454f",
      E: "#ffe89a", L: "#703343", T: "#b66964", P: "#4a2d48" }), .82),
    mage: spritePair(makeSprite(zombieRows, { K: "#191733", H: "#95a8e3", G: "#696aab", D: "#555680",
      E: "#f1d4ff", L: "#53478e", T: "#946eca", P: "#39315f" }), 1.07)
  };
  const depthBuckets = Array.from({ length: height + 23 }, () => []);
  const backdrop = document.createElement("canvas");
  backdrop.width = width;
  backdrop.height = height;
  const backdropCtx = backdrop.getContext("2d");
  let backdropReady = false;
  function bakeBackdrop() {
    if (!background.naturalWidth) return;
    backdropCtx.imageSmoothingEnabled = false;
    backdropCtx.drawImage(background, 0, 0, width, height);
    backdropReady = true;
  }
  background.addEventListener("load", bakeBackdrop);
  if (background.complete) bakeBackdrop();

  function drawEnemy(enemy, tick) {
    const pair = enemy.kind === "walker" ? hordeSprites[enemy.variant] : enemyPairs[enemy.kind];
    const tile = pair[enemy.face < 0 ? 1 : 0];
    const bob = reduceMotion ? 0 : ((tick + Math.floor(enemy.phase * 5)) & 3) < 2 ? 1 : 0;
    const x = Math.round(enemy.x - tile.width / 2);
    const y = Math.round(enemy.y) - tile.height + 2 - bob;
    ctx.drawImage(tile, x, y);
    if (enemy.kind === "archer" && enemy.windup > 0) {
      ctx.fillStyle = "#fff0a2";
      ctx.fillRect(Math.round(enemy.x + enemy.aimX * 8 - 1), Math.round(enemy.y + enemy.aimY * 8 - 7), 3, 3);
    }
    if (enemy.flash > 0 && (isBoss(enemy) || enemy.kind === "shield")) {
      ctx.fillStyle = "#fffaad";
      ctx.fillRect(x + 5, y + 11, 4, 2);
      ctx.fillRect(x + tile.width - 6, y + 9, 3, 2);
    }
    if (enemy.kind === "midboss" && run.boss && enemy.hp < enemy.maxHP) {
      ctx.fillStyle = "#281421";
      ctx.fillRect(x + 2, y - 3, tile.width - 4, 3);
      ctx.fillStyle = "#ff9eab";
      ctx.fillRect(x + 2, y - 3, Math.ceil((tile.width - 4) * enemy.hp / enemy.maxHP), 2);
    }
  }

  function drawRing(x, y, radius, color, line = 1) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius), 0, tau);
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  }

  function drawEffect(visual) {
    const progress = 1 - visual.life / visual.total;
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

  function drawEnemyWarnings() {
    for (const enemy of run.zombies) {
      if (enemy.windup <= 0 || enemy.attack === "arrow") continue;
      const radius = enemy.attack === "curse" ? 30 : enemy.attack === "crater" ? (enemy.enraged ? 57 : 46) : 54;
      const color = enemy.attack === "curse" ? "#e9aaff" : "#ff9b67";
      const { targetX: x, targetY: y } = enemy;
      const progress = 1 - enemy.windup / enemy.warmup;
      ctx.fillStyle = enemy.attack === "curse" ? "#ca87fc32" : "#ff714831";
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fill();
      drawRing(x, y, radius, color, 1.25);
      drawRing(x, y, radius * progress, color, 2);
    }
  }

  function drawHero(hero) {
    const x = Math.round(hero.x);
    const y = Math.round(hero.y);
    const bob = reduceMotion ? 0 : Number(Math.sin(run.time * (hero.moving ? 17 : 4)) > .1);
    const sprite = heroSprites[run.role.id];
    drawRing(x, y - 2, 12, "#10151ad0", 3);
    drawRing(x, y - 2, 11, run.role.tint, 1.25);
    if (hero.dashFor > 0 && !reduceMotion) {
      ctx.globalAlpha = .25;
      drawSprite(sprite, hero.x - hero.dx * 11, hero.y - hero.dy * 11, hero.face, 1, bob);
      ctx.globalAlpha = 1;
    }
    drawSprite(sprite, hero.x, hero.y, hero.face, 1.15, bob);
    sword(hero.x, hero.y - 1, hero.face, 1.1, run.role.tint);
    ctx.fillStyle = "#d8ff8e";
    ctx.fillRect(x - 2, y - 30 - bob, 5, 2);
    ctx.fillRect(x, y - 28 - bob, 1, 1);
  }

  function drawBackground() {
    if (backdropReady) {
      ctx.drawImage(backdrop, 0, 0);
      return;
    }
    ctx.fillStyle = "#292234";
    ctx.fillRect(0, 0, width, height);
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
    drawSprite(heroSprites[roles[roleIndex].id], width / 2, 85, 1, 1.9, 0);
    sword(width / 2, 71, 1, 1.9);
  }

  function render(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    drawBackground();
    if (mode === "ready" || (mode === "selecting" && pickerOrigin === "ready")) {
      renderPreview(time);
      return;
    }
    ctx.save();
    if (run.shake > 0 && !reduceMotion) {
      ctx.translate(Math.round((Math.random() * 2 - 1) * run.shake), Math.round((Math.random() * 2 - 1) * run.shake));
    }
    for (const mark of run.marks) {
      ctx.fillStyle = "rgba(94,46,79," + Math.min(.49, mark.life * .4) + ")";
      ctx.fillRect(Math.round(mark.x - mark.size), Math.round(mark.y - 1), Math.round(mark.size * 2), 3);
    }

    const tick = Math.floor(run.time * 15);
    for (const bucket of depthBuckets) bucket.length = 0;
    for (const enemy of run.zombies) {
      if (enemy.x < -14 || enemy.x > width + 14 || enemy.y < 0 || enemy.y >= height + 22) continue;
      depthBuckets[Math.floor(enemy.y)].push(enemy);
    }
    for (const bucket of depthBuckets) {
      for (const enemy of bucket) drawEnemy(enemy, tick);
    }
    drawEnemyWarnings();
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
      const x = limit(Math.round(popup.x), 42, width - 42);
      ctx.strokeText(popup.text, x, Math.round(popup.y));
      ctx.fillText(popup.text, x, Math.round(popup.y));
    }
    ctx.restore();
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
    key.textContent = String(index + 1);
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
    if (mode !== "ready" && mode !== "paused") return;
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
    if (mode === "ready") startButton.focus({ preventScroll: true });
  }

  function setUpgradeTitle() {
    byId("upgrade-title").textContent = "Lv." + (run.level + 1) + " の強化を選択";
    upgradeCards[0].focus({ preventScroll: true });
  }

  function checkUpgrades() {
    if (run.xp < run.xpNeeded || mode !== "playing") return;
    clearInputs();
    mode = "upgrading";
    pauseButton.hidden = true;
    touchControls.hidden = true;
    fields.status.textContent = "レベルアップ・強化選択中";
    upgradeDialog.showModal();
    setUpgradeTitle();
    effect("level");
    syncHUD();
  }

  function chooseUpgrade(index) {
    if (mode !== "upgrading") return;
    clearInputs();
    run.xp -= run.xpNeeded;
    run.level++;
    run.xpNeeded = 42 + (run.level - 1) * 32 + Math.floor((run.level - 1) ** 2 * 3);
    const choice = upgrades[index];
    choice.apply(run);
    run.specialLabel = run.level >= 8 ? "天裂無双・極" : "天裂無双";
    const unlocked = unlocks.find((skill) => skill.level === run.level);
    announce("Lv." + run.level + " / " + (unlocked ? unlocked.name + " 解放" : choice.name), "level", 1.65);
    run.popups.push({ x: run.hero.x, y: run.hero.y - 35, life: 1, text: "LEVEL " + run.level + " UP", color: "#f8ed93" });
    syncHUD();
    if (run.xp >= run.xpNeeded) {
      setUpgradeTitle();
      return;
    }
    upgradeDialog.close();
    enterBattle(false);
  }

  startButton.addEventListener("click", () => {
    if (mode === "paused") enterBattle(false);
    else showRolePicker();
  });
  pauseButton.addEventListener("click", pauseBattle);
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
  upgradeDialog.addEventListener("cancel", (event) => event.preventDefault());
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
    if (soundEnabled) unlockSound();
  });
  fullscreenButton.hidden = !document.fullscreenEnabled;
  fullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreenButton.hidden = true;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const label = document.fullscreenElement ? "全画面を終了" : "全画面にする";
    fullscreenButton.setAttribute("aria-label", label);
    fullscreenButton.title = label;
  });

  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (mode === "selecting" || mode === "upgrading") {
      const index = choiceKeys.indexOf(event.code);
      if (index >= 0 && !event.repeat) {
        event.preventDefault();
        if (mode === "upgrading") chooseUpgrade(index);
        else {
          selectRole(index);
          roleCards[index].focus({ preventScroll: true });
        }
      }
      return;
    }
    if (event.code === "Escape" && !event.repeat) {
      if (document.fullscreenElement) return;
      if (mode === "playing") pauseBattle();
      else if (mode === "paused") enterBattle(false);
      return;
    }
    if (event.code === "Enter" && !event.repeat && mode !== "playing" && !event.target.closest?.("button")) {
      event.preventDefault();
      if (mode === "paused") enterBattle(false);
      else showRolePicker();
      return;
    }
    if (mode !== "playing" || !keyMap.has(event.code)) return;
    if (event.code === "Space" && event.target.closest?.(".tools, .pause, .special-control")) return;
    event.preventDefault();
    if (event.repeat && !keys.has(event.code)) return;
    keys.add(event.code);
    if (!event.repeat && event.code === "Space") attackRequest = true;
    if (!event.repeat && event.code.startsWith("Shift")) dashRequested = true;
    if (!event.repeat && event.code === "KeyF") specialRequested = true;
    if (!event.repeat && event.code === "KeyE") roleRequested = true;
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
      button.setPointerCapture(event.pointerId);
      activePointers.add(event.pointerId);
      touchKeys.add(key);
      if (key === "Space") attackRequest = true;
      if (key === "ShiftLeft") dashRequested = true;
      if (key === "KeyF") specialRequested = true;
      if (key === "KeyE") roleRequested = true;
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
    render(now / 1000);
    requestAnimationFrame(frame);
  }

  run = freshRun();
  selectRole(roleIndex);
  syncHUD();
  syncSound();
  render(0);
  requestAnimationFrame(frame);
})();
