(() => {
  "use strict";

  const districts = {
    depot: { name: "倉庫街", ground: "#302a3c", road: "#3b3448", yard: "#382e42", trim: "#5a4354", light: "#865052", type: "cargo" },
    rail: { name: "高架下", ground: "#302c3d", road: "#393449", yard: "#3b3447", trim: "#564a63", light: "#61718b", type: "rail" },
    market: { name: "旧市街", ground: "#362b3d", road: "#40364a", yard: "#432e41", trim: "#644758", light: "#aa6667", type: "stalls" },
    park: { name: "公園通り", ground: "#302d40", road: "#393449", yard: "#304146", trim: "#54706a", light: "#65968a", type: "park" },
    plaza: { name: "駅前広場", ground: "#3b3044", road: "#43384e", yard: "#493e52", trim: "#67546a", light: "#a48193", type: "plaza" },
    center: { name: "中央交差点", ground: "#382d42", road: "#42364b", yard: "#473648", trim: "#614e65", light: "#ad6d6e", type: "plaza" }
  };
  const blocks = [
    ["depot", "rail", "rail", "market", "market"],
    ["depot", "depot", "rail", "market", "plaza"],
    ["park", "park", "center", "plaza", "plaza"],
    ["park", "park", "market", "plaza", "rail"],
    ["depot", "market", "market", "market", "rail"]
  ];

  function drawProp(paint, prop) {
    paint.save();
    paint.translate(prop.x, prop.y);
    if (prop.vertical) {
      paint.translate(prop.width, 0);
      paint.rotate(Math.PI / 2);
    }
    const pixel = (color, x, y, w, h) => {
      paint.fillStyle = color;
      paint.fillRect(x, y, w, h);
    };
    if (prop.type === "tower") {
      const middle = prop.width / 2;
      pixel("#100e2090", -7, 5, 137, 73);
      pixel("#171526", 0, 0, 120, 72);
      pixel("#3b344c", 3, 2, 114, 68);
      pixel("#202339", 6, 1, 108, 29);
      pixel("#6b6988", 3, 2, 114, 3);
      pixel("#4f4d72", 6, 6, 108, 2);
      pixel("#111929", 8, 11, 104, 19);
      pixel("#32354e", 11, 13, 98, 15);
      pixel("#242438", 12, 32, 96, 38);
      pixel("#615675", 3, 30, 114, 3);
      pixel("#151525", 3, 47, 114, 2);
      pixel("#695c76", 3, 49, 114, 1);
      for (let x = 12; x < 104; x += 15) {
        pixel("#12182c", x, 14, 11, 10);
        pixel("#495070", x + 1, 14, 9, 1);
        pixel("#111725", x, 35, 10, 9);
        pixel("#161828", x, 54, 10, 11);
        if (x % 4 !== 2) {
          pixel("#86a8ce", x + 2, 36, 6, 1);
          pixel("#4c6c9b", x + 2, 37, 4, 5);
        }
      }
      for (const x of [3, 40, 77, 114]) {
        pixel("#504761", x, 33, 3, 36);
        pixel("#30273f", x + 1, 35, 2, 35);
      }
      pixel("#171525", middle - 15, 44, 30, 28);
      pixel("#715e90", middle - 12, 46, 24, 24);
      pixel("#252746", middle - 10, 49, 20, 21);
      pixel("#134056", middle - 8, 51, 16, 19);
      pixel("#3d8499", middle - 7, 53, 13, 17);
      pixel("#b4f3ee", middle - 8, 51, 16, 2);
      pixel("#72cbd2", middle - 1, 53, 2, 17);
      pixel("#171927", middle - 17, 71, 34, 3);
      pixel("#8882a1", middle - 15, 71, 30, 1);
      pixel("#52abb286", middle - 10, 74, 20, 4);
      pixel("#518a9290", middle - 16, 79, 32, 2);
      for (const x of [18, 99]) {
        pixel("#5d496f", x, 7, 5, 16);
        pixel("#8a7a9c", x, 7, 5, 2);
        pixel("#f18aa4", x + 1, 7, 2, 2);
      }
      pixel("#181529", middle - 10, 12, 20, 14);
      pixel("#8c70b1", middle - 7, 14, 14, 2);
      pixel("#ceaceb", middle - 1, 16, 5, 2);
      pixel("#ceaceb", middle - 4, 18, 7, 2);
      pixel("#ceaceb", middle - 3, 20, 3, 3);
    } else if (prop.type === "car") {
      const [body, light, dark] = prop.colors;
      pixel("#15111da0", 4, 5, 38, 21);
      for (const x of [7, 28]) {
        pixel("#17131d", x, 0, 6, 5);
        pixel("#17131d", x, 19, 6, 5);
        pixel("#514352", x + 1, 22, 4, 1);
      }
      pixel("#261b29", 0, 4, 40, 16);
      pixel("#261b29", 3, 2, 34, 20);
      pixel(dark, 2, 4, 36, 16);
      pixel(body, 3, 4, 33, 13);
      pixel(light, 4, 4, 29, 2);
      pixel("#162935", 10, 6, 19, 12);
      pixel("#547285", 12, 7, 4, 10);
      pixel("#38566b", 25, 7, 3, 10);
      pixel("#9cb4b1", 12, 7, 1, 5);
      pixel(dark, 16, 7, 9, 10);
      pixel(body, 17, 8, 7, 7);
      pixel(light, 17, 8, 5, 1);
      pixel("#d8b790", 36, 6, 2, 3);
      pixel("#bba081", 36, 15, 2, 2);
      pixel("#e18271", 2, 7, 2, 2);
      pixel("#e18271", 2, 14, 2, 2);
      pixel("#372933", 29, 13, 6, 1);
      pixel("#372933", 33, 12, 1, 1);
      pixel(light, 30, 14, 3, 1);
    } else if (prop.type === "barrier") {
      pixel("#150f1d90", 2, 3, 40, 8);
      pixel("#211a26", 0, 0, 40, 8);
      pixel("#a2684b", 1, 1, 38, 5);
      pixel("#eab579", 2, 1, 36, 2);
      for (let x = 4; x < 34; x += 8) {
        pixel("#47333d", x + 2, 1, 3, 2);
        pixel("#47333d", x, 3, 4, 3);
      }
      pixel("#6a5157", 2, 6, 36, 1);
      pixel("#d7a08a", 0, 2, 1, 3);
      pixel("#d7a08a", 39, 2, 1, 3);
    } else {
      pixel("#1713219c", 4, 8, 21, 17);
      pixel("#261e2c", 0, 8, 17, 12);
      pixel("#261e2c", 5, 4, 11, 16);
      pixel("#261e2c", 10, 11, 14, 11);
      pixel("#86707d", 2, 9, 11, 7);
      pixel("#b2a095", 5, 6, 8, 5);
      pixel("#665b69", 7, 12, 7, 6);
      pixel("#9a7d7c", 14, 12, 8, 6);
      pixel("#5d505f", 13, 17, 9, 4);
      pixel("#c2a597", 15, 12, 5, 1);
      pixel("#9c817c", 1, 21, 3, 2);
      pixel("#756372", 19, 6, 3, 3);
      pixel("#746171", 24, 20, 2, 2);
    }
    paint.restore();
  }

  function makeObstacles(width, height, tileWidth, tileHeight, columns, rows) {
    // Obstacle edges align with the path grid after adding a zombie's clearance.
    const cellSize = 16;
    const zombieRadius = 4;
    const largestRadius = 7;
    const stride = Math.ceil(width / cellSize) + 2;
    const gridHeight = Math.ceil(height / cellSize) + 2;
    const indexAt = (x, y) => ((y / cellSize | 0) + 1) * stride + (x / cellSize | 0) + 1;
    const obstacles = [];
    const nearby = Array(stride * gridHeight);
    const walls = new Uint8Array(nearby.length);
    const byWall = new Uint8Array(nearby.length);
    const next = new Int32Array(nearby.length);
    const queue = new Int32Array(nearby.length);
    const offsets = [-stride, 1, stride, -1];
    let goal = -1;
    walls.fill(1, 0, stride);
    walls.fill(1, walls.length - stride);
    for (let row = 1; row < gridHeight - 1; row++) {
      walls[row * stride] = walls[row * stride + stride - 1] = 1;
    }

    const carColors = [
      ["#ab665c", "#dd9e81", "#6f484d"],
      ["#628182", "#9fb8ad", "#374f61"],
      ["#a88860", "#d4b689", "#71565a"],
      ["#85749b", "#be9fac", "#514763"]
    ];
    const layout = [
      ["car", -.235, .08, 40, 24, false],
      ["car", .245, -.12, 40, 24, true],
      ["barrier", -.27, -.19, 40, 8, false],
      ["barrier", .275, .21, 40, 8, false],
      ["rubble", -.065, -.255, 24, 24, false],
      ["rubble", .015, .32, 24, 24, false]
    ];
    function addObstacle(type, left, top, propWidth, propHeight, inCenter, vertical = false, colors = null) {
      const right = left + (propWidth + zombieRadius * 2) / cellSize;
      const bottom = top + (propHeight + zombieRadius * 2) / cellSize;
      const x = left * cellSize + zombieRadius;
      const y = top * cellSize + zombieRadius;
      const prop = { type, x, y, width: propWidth, height: propHeight, right: x + propWidth,
        bottom: y + propHeight, vertical, colors, inCenter };
      obstacles.push(prop);
      // Include neighboring cells for the hero's larger clearance.
      for (let r = top - 1; r <= bottom; r++) {
        for (let c = left - 1; c <= right; c++) {
          const index = (r + 1) * stride + c + 1;
          byWall[index] = 1;
          (nearby[index] ??= []).push(prop);
          if (r >= top && r < bottom && c >= left && c < right) walls[index] = 1;
        }
      }
      return prop;
    }

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const variant = column + row * 3;
        const mirror = (column + row) % 2 === 0 ? 1 : -1;
        for (const [type, offsetX, offsetY, length, breadth, vertical] of layout) {
          const propWidth = vertical ? breadth : length;
          const propHeight = vertical ? length : breadth;
          const left = Math.round(((column + .5 + offsetX * mirror) * tileWidth - propWidth / 2) / cellSize);
          const top = Math.round(((row + .5 + offsetY) * tileHeight - propHeight / 2) / cellSize);
          const inCenter = column === (columns >> 1) && row === (rows >> 1);
          const colors = carColors[(variant + Number(vertical)) % carColors.length];
          addObstacle(type, left, top, propWidth, propHeight, inCenter, vertical, colors);
        }
      }
    }

    const towerBlock = addObstacle("tower", Math.round((width / 2 - 64) / cellSize),
      Math.round((height / 2 - 170) / cellSize), 120, 72, true);
    const towerDoor = { x: towerBlock.x + towerBlock.width / 2, y: towerBlock.bottom + 15 };

    function blocked(x, y, radius = 0) {
      if (x < 0 || y < 0 || x >= width || y >= height) return false;
      const props = nearby[indexAt(x, y)];
      if (!props) return false;
      for (const prop of props) {
        if (x > prop.x - radius && x < prop.right + radius && y > prop.y - radius && y < prop.bottom + radius) return true;
      }
      return false;
    }

    function openPosition(x, y) {
      if (!blocked(x, y, largestRadius)) return { x, y };
      // The layout leaves open space around each prop. Keep pickups close to where they dropped.
      for (let distance = 8; distance <= 48; distance += 8) {
        for (const [dx, dy] of [[-distance, 0], [distance, 0], [0, -distance], [0, distance]]) {
          if (!blocked(x + dx, y + dy, largestRadius)) return { x: x + dx, y: y + dy };
        }
      }
      return { x: tileWidth * columns / 2, y: tileHeight * rows / 2 };
    }

    function clip(from, to, across, radius, vertical, props) {
      if (!props || from === to) return to;
      for (const prop of props) {
        const low = (vertical ? prop.x : prop.y) - radius;
        const high = (vertical ? prop.right : prop.bottom) + radius;
        if (across <= low || across >= high) continue;
        const front = (vertical ? prop.y : prop.x) - radius;
        const back = (vertical ? prop.bottom : prop.right) + radius;
        if (from <= front && to >= front) to = front - .001;
        else if (from >= back && to <= back) to = back + .001;
      }
      return to;
    }

    function move(actor, dx, dy, radius = zombieRadius) {
      if (!dx && !dy) return;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8));
      const stepX = dx / steps;
      const stepY = dy / steps;
      let { x, y } = actor;
      for (let step = 0; step < steps; step++) {
        let targetX = Math.max(14, Math.min(width - 14, x + stepX));
        let targetY = Math.max(14, Math.min(height - 14, y + stepY));
        const start = indexAt(x, y);
        const xCell = (targetX / cellSize | 0) - (x / cellSize | 0);
        const yCell = ((targetY / cellSize | 0) - (y / cellSize | 0)) * stride;
        const from = nearby[start];
        if (from || nearby[start + xCell] || nearby[start + yCell] || nearby[start + xCell + yCell]) {
          targetX = clip(x, targetX, y, radius, false, from);
          if (xCell) targetX = clip(x, targetX, y, radius, false, nearby[start + xCell]);
          const column = (targetX / cellSize | 0) - (x / cellSize | 0);
          targetY = clip(y, targetY, targetX, radius, true, nearby[start + column]);
          if (yCell) targetY = clip(y, targetY, targetX, radius, true, nearby[start + column + yCell]);
        }
        x = targetX;
        y = targetY;
      }
      actor.x = x;
      actor.y = y;
    }

    function preparePaths(hero) {
      // The hero has more clearance than the zombies, so its cell is always reachable.
      const target = indexAt(hero.x, hero.y);
      if (goal === target) return;
      goal = target;
      next.fill(-1);
      let head = 0;
      let tail = 1;
      queue[0] = goal;
      next[goal] = goal;
      while (head < tail) {
        const index = queue[head++];
        for (const offset of offsets) {
          const neighbor = index + offset;
          if (walls[neighbor] || next[neighbor] !== -1) continue;
          next[neighbor] = index;
          queue[tail++] = neighbor;
        }
      }
    }

    function followPath(actor, step, fullRoute = false) {
      const here = indexAt(actor.x, actor.y);
      if (!fullRoute && !byWall[here] && !actor.detour) return false;
      const waypoint = next[here];
      if (waypoint < 0 || waypoint === here) return false;
      // Continue for a couple of cells past a corner before resuming the horde's loose formation.
      if (byWall[here]) actor.detour = 2;
      else if (actor.detour && actor.pathCell !== here) actor.detour--;
      actor.pathCell = here;
      const x = Math.max(14, Math.min(width - 14, (waypoint % stride - .5) * cellSize));
      const y = Math.max(14, Math.min(height - 14, ((waypoint / stride | 0) - .5) * cellSize));
      const dx = x - actor.x;
      const dy = y - actor.y;
      const scale = Math.min(1, step / (Math.sqrt(dx * dx + dy * dy) || 1));
      move(actor, dx * scale, dy * scale);
      return true;
    }

    return {
      draw(paint, centerOnly = false) {
        for (const prop of obstacles) {
          if (!centerOnly || prop.inCenter) drawProp(paint, prop);
        }
      },
      towerDoor, blocked, openPosition, move, preparePaths, followPath
    };
  }

  function createMap(tileWidth, tileHeight) {
    const columns = blocks[0].length;
    const rows = blocks.length;
    const width = columns * tileWidth;
    const height = rows * tileHeight;
    const startTileX = Math.floor(columns / 2) * tileWidth;
    const startTileY = Math.floor(rows / 2) * tileHeight;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext("2d");
    paint.imageSmoothingEnabled = false;
    const { draw: drawObstacles, ...street } = makeObstacles(width, height, tileWidth, tileHeight, columns, rows);

    function box(color, x, y, w, h) {
      paint.fillStyle = color;
      paint.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function groundMarks(x, y, w, h, random, palette, count) {
      for (let i = 0; i < count; i++) {
        const rx = x + random() * w;
        const ry = y + random() * h;
        const length = 1 + random() * 9;
        box(palette[i % palette.length], rx, ry, length, 1);
        if (i % 7 === 0) box(palette[(i + 1) % palette.length], rx + length, ry, 1, 2);
      }
    }

    function drawLot(type, x, y, w, h, palette, random) {
      box("#211b2c", x + 1, y + 3, w - 3, h - 3);
      box(palette.yard, x, y, w - 3, h - 4);
      box(palette.trim, x, y, w - 3, 2);
      box("#251d32", x + 1, y + h - 7, w - 5, 3);
      groundMarks(x + 3, y + 3, w - 8, h - 7, random, [palette.trim + "73", "#1713235e", "#b69aab22"], 70);
      if (type === "park") {
        box("#4d5559", x + 6, y + Math.floor(h * .47), w - 16, 6);
        box("#58646a", x + Math.floor(w * .46), y + 4, 5, h - 12);
        for (let i = 0; i < 10; i++) {
          const px = x + 9 + random() * (w - 24);
          const py = y + 7 + random() * (h - 21);
          if (Math.abs(px - x - w * .46) < 7 || Math.abs(py - y - h * .47) < 6) continue;
          box("#203338", px - 2, py + 2, 11, 7);
          box("#416760", px, py, 8, 7);
          box("#60938a", px + 2, py, 4, 2);
        }
        return;
      }
      if (type === "rail") {
        for (const ry of [y + 12, y + h - 16]) {
          box("#4e4356", x + 5, ry, w - 15, 1);
          box("#6c5b70", x + 5, ry + 6, w - 15, 1);
          for (let dx = 7; dx < w - 10; dx += 9) box("#353040", x + dx, ry - 1, 2, 9);
        }
      }
      for (let i = 0; i < 4; i++) {
        const px = x + 9 + (w - 20) * (i + .16) / 4 + random() * 6;
        const py = y + 8 + random() * Math.max(7, h - 27);
        if (type === "stalls" || type === "cargo") {
          box("#21182b", px + 4, py + 5, 19, 12);
          box(i % 2 === 0 ? palette.light : palette.trim, px, py, 16, 10);
          box("#231a2b", px, py + 7, 16, 3);
          for (let j = 2; j < 15; j += 4) box("#d69e8e55", px + j, py, 1, 7);
        } else {
          box(palette.trim, px, py, 1, 12);
          box("#8d758653", px, py + 12, 12, 1);
          if (i % 2 === 0) {
            box("#211c2b", px + 4, py + 3, 17, 8);
            box(palette.light, px + 2, py + 2, 14, 6);
            box("#4c495d", px + 5, py + 3, 6, 4);
          }
        }
      }
    }

    function drawBlock(column, row, palette) {
      const x = column * tileWidth;
      const y = row * tileHeight;
      const midX = x + tileWidth / 2;
      const midY = y + tileHeight / 2;
      const streetX = Math.round(tileWidth * .22);
      const streetY = Math.round(tileHeight * .235);
      let state = ((row * 37 + column * 209 + 71) * 219217) >>> 0;
      function random() {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      }
      box(palette.ground, x, y, tileWidth, tileHeight);
      box(palette.trim + "aa", x, midY - streetY - 3, tileWidth, streetY * 2 + 6);
      box(palette.trim + "aa", midX - streetX - 3, y, streetX * 2 + 6, tileHeight);
      box(palette.road, x, midY - streetY, tileWidth, streetY * 2);
      box(palette.road, midX - streetX, y, streetX * 2, tileHeight);
      groundMarks(x + 1, y + 1, tileWidth - 12, tileHeight - 4, random,
        [palette.trim + "65", "#130e2066", "#bfa7b735"], 710);

      const lotWidth = Math.floor(tileWidth / 2 - streetX - 13);
      const lotHeight = Math.floor(tileHeight / 2 - streetY - 12);
      for (const lotX of [x + 4, midX + streetX + 8]) {
        for (const lotY of [y + 4, midY + streetY + 8]) {
          drawLot(palette.type, lotX, lotY, lotWidth, lotHeight, palette, random);
        }
      }
      for (let dx = 7; dx < tileWidth - 5; dx += 25) {
        if (Math.abs(x + dx - midX) <= streetX + 12) continue;
        box("#aa99a0a1", x + dx, midY - 1, 13, 2);
      }
      for (let dy = 7; dy < tileHeight - 4; dy += 22) {
        if (Math.abs(y + dy - midY) <= streetY + 10) continue;
        box("#a795a0a1", midX - 1, y + dy, 2, 12);
      }
      for (let offset = -36; offset <= 35; offset += 8) {
        box("#cbbab983", midX + offset, midY - streetY - 1, 4, 12);
        box("#cbbab983", midX + offset, midY + streetY - 10, 4, 12);
      }
      for (let offset = -22; offset <= 23; offset += 7) {
        box("#cbbab975", midX - streetX - 2, midY + offset, 12, 3);
        box("#cbbab975", midX + streetX - 9, midY + offset, 12, 3);
      }
      for (const px of [midX - streetX - 7, midX + streetX + 6]) {
        for (const py of [midY - streetY - 7, midY + streetY + 6]) {
          box("#b371513f", px - 8, py - 8, 16, 16);
          box("#a46751", px - 3, py - 2, 7, 4);
          box("#ffc77e", px - 1, py - 1, 3, 2);
        }
      }
    }

    for (let row = 0; row < rows; row++) {
      blocks[row].forEach((type, column) => drawBlock(column, row, districts[type]));
    }
    box("#150f21", 0, 0, width, 12);
    box("#150f21", 0, height - 12, width, 12);
    box("#150f21", 0, 0, 12, height);
    box("#150f21", width - 12, 0, 12, height);
    for (let x = 16; x < width - 12; x += 23) {
      box("#4c435b", x, 11, 14, 2);
      box("#4c435b", x, height - 13, 14, 2);
    }
    for (let y = 16; y < height - 12; y += 21) {
      box("#4c435b", 11, y, 2, 13);
      box("#4c435b", width - 13, y, 2, 13);
    }

    drawObstacles(paint);

    function placeOriginal(image) {
      if (!image.naturalWidth) return;
      const tile = document.createElement("canvas");
      tile.width = tileWidth;
      tile.height = tileHeight;
      const brush = tile.getContext("2d");
      brush.imageSmoothingEnabled = false;
      brush.drawImage(image, 0, 0, tileWidth, tileHeight);
      brush.globalCompositeOperation = "destination-in";
      for (const axis of ["x", "y"]) {
        const size = axis === "x" ? tileWidth : tileHeight;
        const edge = 9 / size;
        const fade = brush.createLinearGradient(0, 0, axis === "x" ? size : 0, axis === "y" ? size : 0);
        fade.addColorStop(0, "transparent");
        fade.addColorStop(edge, "#000");
        fade.addColorStop(1 - edge, "#000");
        fade.addColorStop(1, "transparent");
        brush.fillStyle = fade;
        brush.fillRect(0, 0, tileWidth, tileHeight);
      }
      const pavement = document.createElement("canvas");
      pavement.width = 91;
      pavement.height = 72;
      const pavementPaint = pavement.getContext("2d");
      pavementPaint.imageSmoothingEnabled = false;
      pavementPaint.drawImage(image, image.naturalWidth * .36, image.naturalHeight * .43,
        image.naturalWidth * .21, image.naturalHeight * .23, 0, 0, pavement.width, pavement.height);
      const grain = paint.createPattern(pavement, "repeat");
      paint.save();
      paint.globalAlpha = .25;
      paint.globalCompositeOperation = "soft-light";
      paint.fillStyle = grain;
      paint.fillRect(14, 14, width - 28, height - 28);
      paint.restore();
      paint.drawImage(tile, startTileX, startTileY);
      drawObstacles(paint, true);
    }

    function districtAt(x, y) {
      const column = Math.max(0, Math.min(columns - 1, Math.floor(x / tileWidth)));
      const row = Math.max(0, Math.min(rows - 1, Math.floor(y / tileHeight)));
      return districts[blocks[row][column]].name;
    }

    return { canvas, width, height, columns, rows, ...street,
      startX: startTileX + tileWidth / 2, startY: startTileY + tileHeight / 2, placeOriginal, districtAt };
  }

  window.deadRushCity = { createMap };
})();
