(() => {
  "use strict";

  const tau = Math.PI * 2;
  const limit = (value, low, high) => Math.max(low, Math.min(high, value));

  function createRoom(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext("2d");
    const center = width / 2;
    const bounds = { left: 25, right: width - 25, top: 73, bottom: height - 25 };
    const door = { x: center, y: bounds.bottom - 6 };
    const entry = { x: center, y: door.y - 29 };
    const box = (color, x, y, w, h) => {
      paint.fillStyle = color;
      paint.fillRect(x, y, w, h);
    };

    box("#141020", 0, 0, width, height);
    box("#332940", 14, 64, width - 28, height - 83);
    box("#2a233a", 17, 68, width - 34, height - 92);
    for (let row = 0; row < 12; row++) {
      for (let column = 0; column < 20; column++) {
        const x = 18 + column * 21;
        const y = 68 + row * 15;
        const fleck = (row * 37 + column * 19) % 11;
        box((row + column) % 2 === 0 ? "#342b43" : "#30293e", x, y, 20, 14);
        box("#413651", x + 1, y + 1, 18, 1);
        if (fleck < 3) {
          box("#221d30", x + 3 + fleck, y + 8, 8, 1);
          box("#575065", x + 10 + fleck, y + 10, 5, 1);
        }
      }
    }

    for (const direction of [-1, 1]) {
      const x = center + direction * 130;
      box("#1a1627", x - 5, 72, 10, height - 98);
      box("#504262", x - 3, 73, 1, height - 101);
      box("#795994", x + 2, 74, 1, height - 104);
      for (let y = 84; y < height - 31; y += 16) {
        box("#ab80be45", x - 2, y, 4, 6);
        box("#bb8cd22e", x - 7, y + 7, 14, 1);
      }
    }

    paint.save();
    paint.translate(center, 151);
    paint.scale(1, .68);
    for (const [radius, color, line] of [[84, "#574567", 2], [77, "#54436d", 1], [66, "#413555", 4]]) {
      paint.beginPath();
      paint.arc(0, 0, radius, 0, tau);
      paint.strokeStyle = color;
      paint.lineWidth = line;
      paint.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const angle = i * tau / 16;
      box("#946ea5", Math.round(Math.cos(angle) * 84) - 2, Math.round(Math.sin(angle) * 84) - 1, 5, 2);
    }
    paint.restore();
    box("#504362", center - 2, 138, 4, 26);
    box("#504362", center - 14, 149, 28, 3);
    box("#6d557d", center - 3, 147, 6, 7);

    box("#191527", 10, 16, width - 20, 49);
    box("#453650", 12, 19, width - 24, 44);
    box("#665377", 12, 19, width - 24, 3);
    box("#27213a", 20, 26, width - 40, 28);
    for (let x = 26; x < width - 29; x += 24) {
      box("#191526", x, 29, 18, 20);
      box("#3f3553", x + 2, 30, 14, 1);
      box("#504465", x + 2, 46, 14, 1);
      box(x % 3 ? "#73699e" : "#bf76ae", x + 13, 33, 2, 2);
    }
    const glow = paint.createRadialGradient(center, 44, 4, center, 44, 53);
    glow.addColorStop(0, "#b474d690");
    glow.addColorStop(1, "#57326800");
    box(glow, center - 58, 2, 116, 101);
    box("#171426", center - 35, 24, 70, 38);
    box("#77548b", center - 31, 26, 62, 3);
    box("#2d2744", center - 29, 31, 58, 26);
    box("#49426e", center - 10, 32, 20, 23);
    box("#a476cf", center - 6, 35, 12, 17);
    box("#edbbfb", center - 3, 36, 5, 13);
    box("#fce1ff", center - 1, 38, 2, 9);
    box("#5a416b", center - 38, 59, 76, 6);
    box("#8a6ca2", center - 35, 59, 70, 1);

    for (const x of [9, width - 21]) {
      box("#181522", x - 3, 58, 18, height - 73);
      box("#514161", x, 61, 12, height - 77);
      box("#332943", x + 3, 66, 9, height - 85);
      for (let y = 77; y < height - 29; y += 29) {
        box("#795f86", x, y, 12, 2);
        box("#9b638d", x + 5, y + 4, 2, 6);
      }
    }

    box("#1d182b", 10, height - 20, width - 20, 15);
    box("#524561", 15, height - 20, width - 30, 3);
    box("#274656", center - 20, height - 24, 40, 19);
    box("#56888f", center - 18, height - 24, 36, 3);
    box("#11282e", center - 16, height - 19, 32, 14);
    box("#a9eadc", center - 4, height - 18, 8, 2);
    box("#75c9c4", center - 2, height - 16, 4, 3);
    box("#75c9c4", center - 1, height - 13, 2, 2);
    for (const x of [center - 34, center + 28]) {
      box("#2f3c42", x, height - 20, 6, 14);
      box("#80bcbc", x + 1, height - 18, 3, 3);
    }

    function openPosition(x, y) {
      return { x: limit(x, bounds.left, bounds.right), y: limit(y, bounds.top, bounds.bottom) };
    }

    function move(actor, dx, dy) {
      actor.x = limit(actor.x + dx, bounds.left, bounds.right);
      actor.y = limit(actor.y + dy, bounds.top, bounds.bottom);
    }

    return { canvas, width, height, bounds, door, entry, openPosition, move, name: "雷冠塔・最上階" };
  }

  const beamLiveFor = .24;
  const beamTrailFor = .20;
  const beamColors = {
    center: { haze: "#ed36a92c", glow: "#ff58bd84", band: "#f783d5", rim: "#ffc3eb", core: "#fff0fa" },
    outer: { haze: "#694df42e", glow: "#887aff88", band: "#a49aff", rim: "#dbd3ff", core: "#f3f0ff" },
    criticalCenter: { haze: "#ff702d39", glow: "#ff884e90", band: "#ffbc75", rim: "#ffe3ad", core: "#fff8dc" },
    criticalOuter: { haze: "#f43d6b30", glow: "#f75e838c", band: "#ff8f9c", rim: "#ffc4c9", core: "#ffedf0" }
  };
  const phases = [
    { name: "", wings: 1, fanAngle: .40, beamInterval: .42, centerDamage: 17, outerDamage: 12,
      thunderCount: 14, thunderInterval: 5.15, thunderDamage: 19,
      chargeInterval: 4.15, chargeSpeed: 290, chargeDamage: 25, moveSpeed: 29 },
    { name: "暴走", wings: 2, fanAngle: .31, beamInterval: .28, centerDamage: 17, outerDamage: 12,
      thunderCount: 19, thunderInterval: 4.10, thunderDamage: 19,
      chargeInterval: 3.22, chargeSpeed: 290, chargeDamage: 25, moveSpeed: 40 },
    { name: "臨界", wings: 3, fanAngle: .26, beamInterval: .25, centerDamage: 19, outerDamage: 14,
      thunderCount: 23, thunderInterval: 3.45, thunderDamage: 22,
      chargeInterval: 2.72, chargeSpeed: 328, chargeDamage: 28, moveSpeed: 48 }
  ];

  function createEncounter(room, boss) {
    const beams = [];
    const lightning = [];
    let beamIn = .58;
    let thunderIn = 3.15;
    let chargeIn = 2.08;
    let charge = null;
    let beamNumber = 0;
    let phaseIndex = 0;
    const chamber = { left: room.bounds.left - 5, right: room.bounds.right + 5,
      top: room.bounds.top - 11, bottom: room.bounds.bottom + 5 };

    function fireBarrage(hero, phase) {
      const originX = boss.x;
      const originY = limit(boss.y - 13, chamber.top + 2, chamber.bottom - 2);
      const aim = Math.atan2(hero.y - 5 - originY, hero.x - originX);
      const parallel = ++beamNumber % 3 === 0;
      for (let lane = -phase.wings; lane <= phase.wings; lane++) {
        const spread = parallel ? lane * 26 : 0;
        const x = limit(originX - Math.sin(aim) * spread, chamber.left + 2, chamber.right - 2);
        const y = limit(originY + Math.cos(aim) * spread, chamber.top + 2, chamber.bottom - 2);
        const angle = parallel ? aim : aim + lane * phase.fanAngle;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const toWallX = ((dx < 0 ? chamber.left : chamber.right) - x) / dx;
        const toWallY = ((dy < 0 ? chamber.top : chamber.bottom) - y) / dy;
        const length = Math.min(Math.abs(dx) < .0001 ? Infinity : toWallX,
          Math.abs(dy) < .0001 ? Infinity : toWallY);
        const center = lane === 0;
        const colors = phaseIndex === 2
          ? (center ? beamColors.criticalCenter : beamColors.criticalOuter)
          : (center ? beamColors.center : beamColors.outer);
        beams.push({ x, y, dx, dy, angle, length, center, age: 0, colors,
          halfWidth: center ? 10 : 6, warning: .39 + Math.abs(lane) * .055,
          damage: center ? phase.centerDamage : phase.outerDamage });
      }
    }

    function summonThunder(hero, phase) {
      const { left, right, top, bottom } = room.bounds;
      const columns = 6;
      const rows = 4;
      const sites = Array.from({ length: columns * rows }, (_, index) => index);
      for (let i = 0; i < phase.thunderCount; i++) {
        const draw = i + Math.floor(Math.random() * (sites.length - i));
        const site = sites[draw];
        sites[draw] = sites[i];
        const x = left + 13 + (site % columns + .5) * (right - left - 26) / columns;
        const y = top + 7 + (Math.floor(site / columns) + .5) * (bottom - top - 14) / rows;
        const spot = i === 0 ? room.openPosition(hero.x, hero.y) : room.openPosition(
          x + (Math.random() - .5) * 16, y + (Math.random() - .5) * 12);
        lightning.push({ ...spot, radius: i === 0 ? 20 : 14 + i % 4, damage: phase.thunderDamage,
          time: .78 + i % 5 * .075, live: false, seed: Math.floor(Math.random() * 13) });
      }
    }

    function update(dt, hero, hurt, sound, announcePhase) {
      const hpFraction = boss.hp / boss.maxHP;
      const nextPhase = hpFraction <= .25 ? 2 : hpFraction <= .5 ? 1 : 0;
      if (nextPhase > phaseIndex) {
        phaseIndex = nextPhase;
        boss.enraged = true;
        boss.phaseName = phases[phaseIndex].name;
        announcePhase(boss.phaseName);
      }
      const phase = phases[phaseIndex];
      beamIn -= dt;
      thunderIn -= dt;
      chargeIn -= dt;
      if (beamIn <= 0) {
        beamIn += phase.beamInterval;
        fireBarrage(hero, phase);
      }
      if (thunderIn <= 0) {
        thunderIn += phase.thunderInterval;
        summonThunder(hero, phase);
      }
      const dx = hero.x - boss.x;
      const dy = hero.y - boss.y;
      const distance = Math.hypot(dx, dy);
      if (boss.flash > 0) boss.flash -= dt;
      if (Math.abs(dx) > 1) boss.face = Math.sign(dx);
      if (!charge && chargeIn <= 0) {
        chargeIn = phase.chargeInterval;
        const angle = Math.atan2(dy, dx);
        charge = { dx: Math.cos(angle), dy: Math.sin(angle), time: .68, live: false,
          speed: phase.chargeSpeed, damage: phase.chargeDamage };
      }

      if (charge) {
        charge.time -= dt;
        if (!charge.live && charge.time <= 0) {
          charge.time = .48;
          charge.live = true;
          sound("boss");
        }
        if (charge.live) {
          const step = Math.max(0, Math.min(dt, charge.time + dt)) * charge.speed;
          room.move(boss, charge.dx * step, charge.dy * step);
          if (Math.hypot(hero.x - boss.x, hero.y - boss.y) <= 19) hurt(charge.damage);
          if (charge.time <= 0) charge = null;
        }
      } else if (distance > 32) {
        const step = phase.moveSpeed * dt / distance;
        room.move(boss, dx * step, dy * step);
      }

      let fired = false;
      let beamDamage = 0;
      for (let i = beams.length - 1; i >= 0; i--) {
        const ray = beams[i];
        const previous = ray.age;
        ray.age += dt;
        const liveAge = ray.age - ray.warning;
        if (liveAge >= beamLiveFor + beamTrailFor) {
          beams.splice(i, 1);
          continue;
        }
        if (liveAge < 0 || liveAge >= beamLiveFor) continue;
        if (ray.center && previous < ray.warning) fired = true;
        const x = hero.x - ray.x;
        const y = hero.y - 5 - ray.y;
        const along = x * ray.dx + y * ray.dy;
        if (along >= 0 && along <= ray.length && Math.abs(x * ray.dy - y * ray.dx) <= ray.halfWidth) {
          beamDamage = Math.max(beamDamage, ray.damage);
        }
      }
      if (beamDamage) hurt(beamDamage);
      if (fired) sound("tower-beam");

      let thunder = false;
      for (let i = lightning.length - 1; i >= 0; i--) {
        const bolt = lightning[i];
        bolt.time -= dt;
        if (!bolt.live && bolt.time <= 0) {
          bolt.live = true;
          bolt.time = .19;
          thunder = true;
        }
        if (!bolt.live) continue;
        if (bolt.time <= 0) {
          lightning.splice(i, 1);
          continue;
        }
        if (Math.hypot(hero.x - bolt.x, hero.y - bolt.y) <= bolt.radius) hurt(bolt.damage);
      }
      if (thunder) sound("tower-thunder");
      return fired;
    }

    function line(ctx, x, y, toX, toY, color, size) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(toX, toY);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }

    function diamond(ctx, x, y, width, height, color) {
      ctx.beginPath();
      ctx.moveTo(x - width, y);
      ctx.lineTo(x, y - height);
      ctx.lineTo(x + width, y);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function drawBeam(ctx, ray, reduceMotion) {
      const { x, y, angle, length, halfWidth, colors } = ray;
      const liveAge = ray.age - ray.warning;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      if (liveAge < 0) {
        const ready = ray.age / ray.warning;
        ctx.fillStyle = colors.haze;
        ctx.fillRect(0, -halfWidth, length, halfWidth * 2);
        ctx.fillStyle = colors.glow;
        ctx.fillRect(0, -halfWidth, length, 1);
        ctx.fillRect(0, halfWidth, length, 1);
        ctx.setLineDash([6, 6]);
        line(ctx, 0, 0, length, 0, colors.rim, 1);
        ctx.setLineDash([]);
        if (ray.center) diamond(ctx, 1, 0, 6 + ready * 5, 5 + ready * 4, colors.glow);
        ctx.restore();
        return;
      }

      if (liveAge >= beamLiveFor) {
        ctx.globalAlpha *= (1 - (liveAge - beamLiveFor) / beamTrailFor) * .57;
        ctx.fillStyle = colors.glow;
        ctx.fillRect(0, -halfWidth - 2, length, halfWidth * 2 + 4);
        ctx.fillStyle = colors.rim;
        ctx.fillRect(0, -1, length, 2);
        ctx.restore();
        return;
      }

      ctx.fillStyle = colors.haze;
      ctx.fillRect(0, -halfWidth - 12, length, halfWidth * 2 + 24);
      ctx.fillStyle = colors.glow;
      ctx.fillRect(0, -halfWidth - 5, length, halfWidth * 2 + 10);
      ctx.fillStyle = colors.band;
      ctx.fillRect(0, -halfWidth, length, halfWidth * 2);
      ctx.fillStyle = colors.rim;
      ctx.fillRect(0, -halfWidth + 1, length, 1);
      ctx.fillRect(0, halfWidth - 2, length, 1);
      ctx.fillStyle = colors.core;
      ctx.fillRect(0, -halfWidth * .38, length, halfWidth * .76);
      diamond(ctx, 0, 0, halfWidth * 1.9, halfWidth * 1.7, colors.glow);
      diamond(ctx, 0, 0, halfWidth, halfWidth, colors.core);
      diamond(ctx, length - 2, 0, halfWidth * 1.7, halfWidth * 2, colors.glow);
      diamond(ctx, length - 3, 0, halfWidth * .85, halfWidth * 1.3, colors.core);

      if (!reduceMotion) {
        const travel = liveAge * 143;
        ctx.fillStyle = colors.core;
        for (let i = 0; i < 5; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const distance = Math.min(length, 4 + travel * (1 + i * .13) + i % 3 * 3);
          const sparkY = side * (halfWidth + i % 3 * 3 + travel * .45);
          ctx.fillRect(length - distance, sparkY, 2 + i % 3, 2);
          ctx.fillRect(length - distance * .86, -sparkY * .76, 2, 1);
        }
        ctx.fillStyle = colors.rim;
        const first = 12 - travel % 12;
        for (let offset = first; offset < length - 4; offset += 27) {
          ctx.fillRect(offset, -halfWidth - 2, 5, 1);
          ctx.fillRect(offset + 5, halfWidth + 1, 4, 1);
        }
      }
      ctx.restore();
    }

    function render(ctx, reduceMotion = false) {
      if (charge && !charge.live) {
        const reach = charge.speed * .48;
        const toX = boss.x + charge.dx * reach;
        const toY = boss.y + charge.dy * reach;
        line(ctx, boss.x, boss.y, toX, toY, "#f5a46538", 31);
        line(ctx, boss.x, boss.y, toX, toY, "#ffba83dd", 2);
      }
      for (const bolt of lightning) {
        ctx.beginPath();
        ctx.arc(bolt.x, bolt.y, bolt.radius, 0, tau);
        ctx.fillStyle = bolt.live ? "#b2e9fdb0" : "#70b7f039";
        ctx.fill();
        ctx.strokeStyle = bolt.live ? "#e2fbff" : "#8bd8ff";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (bolt.live) {
          ctx.beginPath();
          ctx.moveTo(bolt.x + bolt.seed - 9, 13);
          ctx.lineTo(bolt.x - 7, bolt.y * .43);
          ctx.lineTo(bolt.x + 8, bolt.y * .69);
          ctx.lineTo(bolt.x, bolt.y);
          ctx.strokeStyle = "#72c7fff0";
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.strokeStyle = "#f1fbff";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(chamber.left, chamber.top, chamber.right - chamber.left, chamber.bottom - chamber.top);
      ctx.clip();
      // Keep live cores in front of overlapping warning lines and fading afterimages.
      for (const ray of beams) {
        const age = ray.age - ray.warning;
        if (age < 0 || age >= beamLiveFor) drawBeam(ctx, ray, reduceMotion);
      }
      for (const ray of beams) {
        const age = ray.age - ray.warning;
        if (age >= 0 && age < beamLiveFor) drawBeam(ctx, ray, reduceMotion);
      }
      ctx.restore();
    }

    function clear() {
      beams.length = 0;
      lightning.length = 0;
      charge = null;
    }

    return { update, render, clear };
  }

  window.deadRushTower = { createRoom, createEncounter };
})();
