(() => {
  "use strict";

  // Each theme supplies ten models in each of the four gacha categories.
  const themes = [
    ["common", "salvage-yard", "解体場", "#d7bc9d", "#665440", "#ad8a66"],
    ["common", "backstreet", "裏通り", "#b3dbcf", "#415a5b", "#6e9e87"],
    ["common", "rain-track", "雨の高架", "#c5dcf3", "#465674", "#7596bb"],
    ["common", "bricklane", "煉瓦通り", "#e5ada2", "#794750", "#b77760"],
    ["common", "quarantine", "検疫区", "#dbe8ad", "#575c37", "#93a763"],
    ["common", "nightshift", "夜勤班", "#d3bde3", "#514461", "#8874a7"],
    ["common", "dustworks", "粉塵工場", "#e5cea2", "#685748", "#a78467"],
    ["common", "dry-dock", "ドライドック", "#aedee1", "#35515e", "#5e9da8"],
    ["rare", "rust-river", "錆色運河", "#ffb08b", "#86473c", "#c76758"],
    ["rare", "green-signal", "青信号", "#9ff2d3", "#326b62", "#63c8a3"],
    ["rare", "ash-roof", "灰の屋上", "#dce6f4", "#515977", "#8d9bb6"],
    ["rare", "yellow-tape", "封鎖線", "#f7e39b", "#6c592e", "#c49b46"],
    ["rare", "tide-market", "潮風横丁", "#83dfdc", "#3b7182", "#82b7df"],
    ["rare", "ember-station", "残火駅", "#ffbba2", "#754563", "#c67587"],
    ["rare", "lee-harbor", "月凪港", "#c5ccff", "#494f83", "#9584d9"],
    ["epic", "thunder-block", "落雷街区", "#9defff", "#43539b", "#6d9ef5"],
    ["epic", "violet-smoke", "紫煙塔", "#ecafff", "#704484", "#bf79de"],
    ["epic", "crystal-platform", "氷晶駅", "#c5f7ff", "#547fa1", "#7ad7d5"],
    ["epic", "crimson-furnace", "紅蓮炉", "#ffc58f", "#7d3c4b", "#ef765d"],
    ["epic", "phantom-road", "幻光路", "#ccfde0", "#426b70", "#69d7ac"],
    ["epic", "deep-district", "深層区画", "#c7b4ff", "#3c3c72", "#886ae5"],
    ["legend", "dawn-shelter", "暁の避難所", "#fff0b1", "#8e6234", "#ee9b60"],
    ["legend", "polar-core", "極夜中枢", "#d2eeff", "#45467c", "#a790f0"],
    ["legend", "meteor-observatory", "流星観測所", "#faeeff", "#7d518a", "#f3a4ad"],
    ["legend", "last-rail", "終幕鉄道", "#ccffdf", "#356866", "#ffe287"]
  ];

  const grades = {
    common: { attack: 3, reach: 0, petPulse: 8.6, petRadius: 22, petHeal: 2, petCoins: .035, power: .67, cooldown: 15, distance: 81, blast: 35, guard: 1.1 },
    rare: { attack: 7, reach: 2, petPulse: 7.1, petRadius: 28, petHeal: 4, petCoins: .065, power: .87, cooldown: 13.6, distance: 115, blast: 47, guard: 1.9 },
    epic: { attack: 12, reach: 4, petPulse: 5.9, petRadius: 34, petHeal: 6, petCoins: .092, power: 1.04, cooldown: 12.9, distance: 147, blast: 59, guard: 2.7 },
    legend: { attack: 19, reach: 6, petPulse: 4.9, petRadius: 43, petHeal: 8, petCoins: .116, power: 1.20, cooldown: 12.5, distance: 171, blast: 70, guard: 3.4 }
  };

  // The edition modifies attack/range/speed separately so matching forms have different trade-offs.
  const editions = [
    [0, 0, 0], [1, -2, .02], [-1, 2, -.01], [0, 3, .04],
    [1, -1, .01], [-1, 1, -.03], [2, -3, .05], [0, 2, -.02]
  ];

  // Weapon rows end in attack, reach and interval offsets, followed by the legendary perk.
  const weapons = [
    ["saber", "軍刀", "blade", 0, 3, -.02, "star"],
    ["knife", "短剣", "knife", -1, -7, -.15, "star"],
    ["hatchet", "戦斧", "axe", 3, 0, .11, "nova"],
    ["pike", "突撃槍", "pike", 0, 12, .11, "star"],
    ["mace", "鉄槌", "hammer", 4, -4, .16, "nova"],
    ["foil", "細刺剣", "pike", -1, 5, -.09, "star"],
    ["cleaver", "幅広鉈", "axe", 2, -1, .05, "nova"],
    ["twins", "双短刀", "twins", -2, -4, -.18, "star"],
    ["scythe", "戦鎌", "scythe", 2, 8, .15, "nova"],
    ["greatblade", "大剣", "blade", 3, 6, .12, "star"]
  ];

  const skins = [
    ["scarf", "斥候服", "scarf"], ["vest", "防護ベスト", "chest"], ["hood", "フード外套", "hood"],
    ["coat", "巡回コート", "coat"], ["armor", "装甲服", "chest"], ["helmet", "戦術装束", "helmet"],
    ["medic", "医療ジャケット", "medic"], ["mantle", "旅人のマント", "coat"],
    ["ceremony", "儀礼装", "helmet"], ["runner", "軽装ユニフォーム", "scarf"]
  ];

  const pets = [
    ["dog", "番犬", "dog", { interval: -.25, stun: .34 }],
    ["cat", "野良ネコ", "cat", { interval: -.56, radius: -4 }],
    ["fox", "キツネ", "fox", { interval: .3, radius: -2, heal: true }],
    ["crow", "カラス", "bird", { interval: .25, radius: 4, storm: true }],
    ["rabbit", "ウサギ", "rabbit", { interval: .65, radius: -4, heal: true, coins: .018 }],
    ["turtle", "カメ", "turtle", { interval: .9, radius: -2, heal: true, stun: .72 }],
    ["owl", "フクロウ", "owl", { interval: .4, radius: 5, storm: true, stun: .66 }],
    ["gecko", "ヤモリ", "gecko", { interval: -.35, radius: 2, stun: .48 }],
    ["drone", "偵察ドローン", "drone", { interval: -.19, radius: 3, coins: .028 }],
    ["mole", "モグラ", "mole", { coins: .021, collector: true }]
  ];

  const powers = [
    ["needle", "閃光針", "needle", { type: "line", distance: 7, cooldown: -1.7, damage: -.05 }],
    ["cannon", "光砲", "beam", { type: "line", distance: 20, cooldown: 1.0, damage: .08 }],
    ["fork", "三叉斬", "fan", { type: "fan", distance: -6, cooldown: -.6, damage: .02 }],
    ["spray", "散光波", "fan", { type: "fan", distance: 12, cooldown: 1.1, damage: -.03 }],
    ["bolt", "遠雷印", "bolt", { type: "storm", distance: 14, radius: -9, cooldown: -.5, stun: .52 }],
    ["meteor", "隕光陣", "meteor", { type: "storm", distance: 2, radius: 0, cooldown: 2.2, damage: .06, stun: .78 }],
    ["guard", "守護膜", "shield", { type: "guard", radius: -6, cooldown: 1.1, shield: .24, damage: -.08 }],
    ["fort", "防壁印", "fort", { type: "guard", radius: 6, cooldown: 2.6, damage: -.02 }],
    ["wave", "衝撃環", "ring", { type: "ring", radius: 7, cooldown: 0, damage: .08, stun: .45 }],
    ["frost", "凍縛輪", "frost", { type: "ring", radius: 1, cooldown: -.9, damage: -.06, stun: .94 }]
  ];

  const round = (value, places = 1) => Number(value.toFixed(places));
  const signed = (number) => (number >= 0 ? "+" : "") + number;

  function mix(a, b, part) {
    const channels = [1, 3, 5].map((index) => {
      const first = parseInt(a.slice(index, index + 2), 16);
      const second = parseInt(b.slice(index, index + 2), 16);
      return Math.round(first + (second - first) * part).toString(16).padStart(2, "0");
    });
    return "#" + channels.join("");
  }

  function weaponStats(model, grade, edition, tier) {
    const [attackShift, reachShift, speedShift, perk] = model.slice(3);
    const [extraAttack, extraReach, extraSpeed] = edition;
    const attack = Math.max(1, grade.attack + attackShift + extraAttack);
    const reach = grade.reach + reachShift + extraReach;
    const speed = round(1 + speedShift + extraSpeed, 2);
    const special = tier === "legend" ? { [perk]: true } : {};
    const perkDetail = special.star ? "。通常攻撃4回目に星の一撃" : special.nova ? "。通常攻撃5回目に周囲へ衝撃波" : "";
    return { attack, reach, speed, ...special,
      detail: "攻撃力 " + signed(attack) + "・通常攻撃の射程 " + signed(reach) + "・攻撃間隔 " + Math.round(speed * 100) + "%" + perkDetail };
  }

  function skinStats(armor, cape, tint, index, tier) {
    const aura = tier === "legend" ? [tint + "c0", cape + "aa"] : undefined;
    return { armor: mix(armor, tint, .06 + index * .033), cape: mix(cape, tint, .08 + (9 - index) * .043), aura,
      detail: aura ? "キャラクターの配色が変わり、足元に光の輪をまとう" : "出撃するキャラクターの装甲とマフラーの配色を変更" };
  }

  function petStats(spec, grade, edition) {
    const [attackShift, reachShift, speedShift] = edition;
    const coinBonus = spec.coins ? round(grade.petCoins + spec.coins + attackShift * .003 + reachShift * .001, 3) : 0;
    const coinDetail = coinBonus ? "撃破コイン +" + round(coinBonus * 100, 1) + "%" : "";
    if (spec.collector) return { coinBonus, detail: coinDetail };
    const pulse = round(grade.petPulse + spec.interval + speedShift * 12, 2);
    const radius = Math.max(15, grade.petRadius + (spec.radius || 0) + reachShift);
    const heal = spec.heal ? grade.petHeal + (reachShift > 0 ? 1 : 0) : 0;
    const stun = spec.stun ? round(spec.stun + grade.petRadius * .009, 2) : undefined;
    const detail = [pulse + "秒ごとに周囲" + radius + "ドットを攻撃",
      stun ? stun + "秒足止め" : "", heal ? "命中時ライフ +" + heal : "", coinDetail].filter(Boolean).join("。");
    return { pulse, radius, heal, stun, coinBonus, petVisual: spec.storm ? "storm" : "spin", detail };
  }

  function powerStats(spec, grade, edition) {
    const [attackShift, reachShift, speedShift] = edition;
    const cooldown = round(grade.cooldown + spec.cooldown + speedShift * 15);
    const multiplier = round(grade.power + (spec.damage || 0) + attackShift * .025, 3);
    const radius = Math.round(grade.blast + (spec.radius || 0) + reachShift);
    const reach = Math.round(grade.distance + (spec.distance || 0) + reachShift * 3);
    const stun = spec.stun ? round(spec.stun + grade.blast * .008, 2) : undefined;
    const cooldownDetail = "。威力倍率 ×" + multiplier + "・再使用 " + cooldown + "秒";
    if (spec.type === "line" || spec.type === "fan") {
      const fan = spec.type === "fan";
      return { cooldown, multiplier, reach, [fan ? "fan" : "line"]: true,
        detail: (fan ? "前方三方向へ斬撃" : "前方へ一筋の斬撃") + "。射程 " + reach + "ドット" + cooldownDetail };
    }
    if (spec.type === "storm") {
      return { cooldown, multiplier, radius, targetStorm: true, targetDistance: reach, stun,
        detail: "前方" + reach + "ドット先に落雷。範囲 " + radius + "ドット・" + stun + "秒足止め" + cooldownDetail };
    }
    if (spec.type === "guard") {
      const shield = round(grade.guard + (spec.shield || 0) + attackShift * .075, 2);
      return { cooldown, multiplier, radius, shield,
        detail: "周囲" + radius + "ドットを攻撃し、" + shield + "秒間ダメージを防ぐ" + cooldownDetail };
    }
    return { cooldown, multiplier, radius, stun,
      detail: "周囲" + radius + "ドットを攻撃し、" + stun + "秒足止め" + cooldownDetail };
  }

  const catalog = themes.flatMap(([tier, theme, label, light, armor, trim], themeIndex) => {
    const grade = grades[tier];
    const edition = editions[themeIndex % editions.length];
    return Object.entries({ weapon: weapons, skin: skins, pet: pets, power: powers }).flatMap(([category, models]) =>
      models.map((model, index) => {
        const [key, name, glyph, spec] = model;
        const tint = mix(light, trim, index * .046);
        let stats;
        if (category === "weapon") stats = weaponStats(model, grade, edition, tier);
        else if (category === "skin") stats = skinStats(armor, trim, tint, index, tier);
        else if (category === "pet") stats = petStats(spec, grade, edition);
        else stats = powerStats(spec, grade, edition);
        return { id: "series-" + category + "-" + theme + "-" + key, category, tier,
          name: label + "の" + name, glyph: category + "-" + glyph, tint, trim, ...stats };
      }));
  });

  // L is a highlight, A is the theme trim, C is the base color and O is the outline.
  const glyphs = {
    "weapon-blade": "........OO.. .......OCL.. ......OCL... .....OCL.... ....OCL..... ...OCL...... ..OCL....... OOAL........ .AO......... OA..........",
    "weapon-knife": "............ ........LL.. .......OCL.. ......OCL... .....OCL.... ....OCL..... ...OAL...... ..AOO....... .AO......... ............",
    "weapon-axe": ".......OOO.. ......OCCCO. .....OCCCLCO ....OCCCLLCO ...OAOCCCO.. ..OAO.OOO... .OAO........ OAO......... .O.......... ............",
    "weapon-pike": ".........LO. ........LCO. .......LCO.. ......OCO... .....OAO.... ....OAO..... ...OAO...... ..OAO....... .OAO........ .OO.........",
    "weapon-hammer": ".....OOOOOO. ....OCCCCCCO ....OLCLCCCO ....OCCCCCCO .....OOAOOO. .....OAO.... ....OAO..... ...OAO...... ..OAO....... ..OO........",
    "weapon-twins": "..........OO OO.......OCL OCL.....OCL. .OCL...OCL.. ..OCL.OCL... ...OCLCL.... ...OACAO.... ..OOO.OOO... .AO.....OA.. O.........O.",
    "weapon-scythe": "....OOOOOO.. ...OCLCCCCO ......OOOOCO .........OCO ........OCO. .......OAO.. ......OAO... .....OAO.... ....OAO..... ...OO.......",
    "skin-scarf": "....OOOO.... ...OCCCCO... ...OLLLCO... ..OCCACCCO.. .OACAAACCAO. .OACOCCOCAO. ..OOCOOCOO.. ...OCAACO... ...OCOOCO... ....O..O....",
    "skin-chest": "....OOOO.... ...OCLLCO... ..OOOCCOOO.. .OACCCCCCAO. .OACLCCLCAO. .OACAAACCAO. ..OOOCOOOO.. ...OCCCCO... ...OCAACO... ...OO..OO...",
    "skin-hood": "....OOOO.... ...OCOOCO... ..OCOOOOCO.. ..OCCOOCCO.. .OACCCCCCAO. .OACLLCCCAO. ..OOCOOCOO.. ...OCCCCO... ...OCAACO... ...OO..OO...",
    "skin-coat": "....OOOO.... ...OCLLCO... ...OCCCCO... ..OOAAAOOO.. .OACACACCAO. .OCCACACCCO. ..OCACACCO.. ..OCACACCO.. ..OCCCCCCO.. ...OOOOOO...",
    "skin-helmet": "....OOOO.... ...OCLLCO... ..OCCCCCCO.. ..OALLLLAO.. ...OCCCCO... ..OOOAAOOO.. .OCCCCCCCCO. .OAACCCAAAO. ...OCCCCO... ...OO..OO...",
    "skin-medic": "....OOOO.... ...OCCCCO... ...OLLLCO... ..OOOCOOOO.. .OACCLCCCAO. .OCCLLLCCCO. .OACCLCCCAO. ..OOCCCCOO.. ...OCAACO... ...OO..OO...",
    "pet-dog": "............ .........OO. ........OCO. .OO...OOOCO. OCOOOOCCLOO. .OCCCCCCCO.. .OCCCCCOO... ..OOCOCO.... ...OO.OO.... ............",
    "pet-cat": "............ ......O..O.. ......COOCO. ......OCLCO. .OO..OCCLCO. OCOOOCCCCO.. OCCCCCCCO... .OCCOCCO.... ..OO.OO..... ............",
    "pet-fox": "............ ........O.O. .O.....OCOCO .CO...OCLCCO .LCOOOCCLCAO ..OCCCCCCAO. ...OCAACOO.. ....OCCO.... ....OO.O.... ............",
    "pet-bird": "............ .....OOO.O.. .....OCLCO.. ......OCO... ..OOOCOCO... .OCCCLLCO... OCLCCCCO.... .OOOOOO..... ...O.O...... ............",
    "pet-rabbit": ".......OO.O. ......OCOCO. ......OCOCO. ..OO...OCCO. .OLCOOCCLCO. ..OCCCCCCAO. ..OCCCCCOO.. ...OCAACO... ...OO.OO.... ............",
    "pet-turtle": "............ ............ ....OOOO.... ...OCCLCO... ..OCAACCLOO. .OCAAAOCCCO. .OCCCCCCOO.. ..OOOOOO.... ..OO..OO.... ............",
    "pet-owl": "............ ...O...O.... ...COOOCO... ..OCALACOO.. ..OCLOLCLO.. ..OCCACCO... ..OCLCLCO... ...OCCCO.... ...OO.OO.... ............",
    "pet-gecko": "............ ........OO.. .......OCCO. ......OCLCO. .OO..OCCOO.. .OCOOCAO.... ..OCCCCO.... ...OO.OO.... ..O....O.... ............",
    "pet-drone": "............ ..OO....OO.. .OLLCOOOLLO. ..OOACCAOO.. ...OCCCCO... ....OLLO.... ....OAAO.... ....OOOO.... ............ ............",
    "pet-mole": "............ ............ ....OOOO.... ...OCCCCO... ..OCOLLOCO.. ..OCCACCCO.. .OACCCCOCAO. .OLLOOOOLLO. ..OO....OO.. ............",
    "power-needle": "..........LL .........LLO ........LLO. .......CLO.. ......CLO... .....CLO.... ....CLO..... ...CLO...... ..CCO....... .OAO........",
    "power-beam": "........OOO. .......OLLO. ......OLLO.. .....OLLO... ....OLLO.... ...OLLO..... ..OLLO...... .OCLO....... .ACO........ .OO.........",
    "power-fan": "............ ....L.L.L... ...LC.L.CL.. ..LC.CL.CCL. ..OCCCLCCO.. ...OCCCCO... ....OCCO.... .....OO..... ............ ............",
    "power-bolt": "......OLO... .....OCLO... ....OCLO.... ...OCLO..... ..OCLLOOO... ..OCLCCLO... .....OCLO... ....OCLO.... ...OCLO..... ...OLO......",
    "power-meteor": "............ .........L.. ........L... .......LOL.. ......OLO... .....OLLO... ...OOLLCO... ..OCLLCOO... ..OCCAO..... ...OOO......",
    "power-shield": "............ ....OOOO.... ..OOCCCCOO.. .OCCLLLLCCO. .OCCCCCCCCO. ..OCCLLCCO.. ..OCCCCCCO.. ...OCAACO... ....OCCO.... .....OO.....",
    "power-fort": "............ ..OOO..OOO.. ..OLOOOOLO.. ..OLCCCCLO.. ..OCCLLCCO.. ..OCCOOCCO.. ..OCCOOCCO.. ..OLCCCCLO.. ..OOOOOOOO.. ............",
    "power-ring": "............ ....LLLL.... ..LLOOOOLL.. .LCO....OCL. .LO......OL. .LO......OL. .LCO....OCL. ..LLOOOOLL.. ....LLLL.... ............",
    "power-frost": "............ .....LL..... ..C..LL..C.. ...C.ALLC... .CCCLOOLCCC. ...C.ALLC... ..C..LL..C.. .....LL..... ............ ............"
  };
  const glyphRows = Object.fromEntries(Object.entries(glyphs).map(([key, text]) => [key, text.split(" ")]));

  function paintGlyph(rect, item, scale, x, y) {
    const rows = glyphRows[item.glyph];
    if (!rows) return false;
    const colors = { O: "#292039", L: "#fff4df", C: item.tint, A: item.trim };
    for (const [row, pixels] of rows.entries()) {
      for (let column = 0; column < pixels.length; column++) {
        const color = colors[pixels[column]];
        if (color) rect(color, x + column * scale, y + row * scale, scale, scale);
      }
    }
    return true;
  }

  function makePetSprite(item) {
    if (!glyphRows[item.glyph]) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 12;
    canvas.height = 10;
    const paint = canvas.getContext("2d");
    paintGlyph((color, x, y, width, height) => {
      paint.fillStyle = color;
      paint.fillRect(x, y, width, height);
    }, item, 1, 0, 0);
    return canvas;
  }

  window.deadRushItemSeries = { catalog, paintGlyph, makePetSprite };
})();
