(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const training = window.deadRushTraining;
  const itemSeries = window.deadRushItemSeries;
  const storageKey = "dead-rush.inventory.v1";
  const prices = { common: 10, rare: 20, epic: 35, legend: 60 };
  const bossCoinReward = 1000;
  const categories = { weapon: "武器", skin: "スキン", pet: "ペット", power: "特殊能力" };
  const tiers = {
    base: { name: "初期装備", color: "#c7b8d7" },
    common: { name: "ノーマル", color: "#c3e9dc" },
    rare: { name: "レア", color: "#a4e5ff" },
    epic: { name: "エピック", color: "#eeb5ff" },
    legend: { name: "レジェンド", color: "#ffd979" }
  };
  const tierOrder = Object.keys(tiers);
  const equipmentPageSize = 20;

  const catalog = [
    { id: "service", category: "weapon", tier: "base", name: "制式刀", detail: "出撃時の標準装備", tint: "#d7e3e9", attack: 0, reach: 0 },
    { id: "pipe", category: "weapon", tier: "common", name: "街角の鉄パイプ", detail: "攻撃力 +2。通常攻撃が少し遠くまで届く", tint: "#bdcfcb", attack: 2, reach: 4 },
    { id: "bench-knife", category: "weapon", tier: "common", name: "整備ナイフ", detail: "攻撃力 +1。短い刃で素早く攻撃", tint: "#bfdbdd", attack: 1, reach: -4, speed: .88 },
    { id: "fire-forged", category: "weapon", tier: "common", name: "焼鉄の刃", detail: "攻撃力 +4。攻撃範囲も少し上昇", tint: "#d9b587", attack: 4, reach: 1 },
    { id: "street-pike", category: "weapon", tier: "common", name: "街守りの槍", detail: "構え直しは遅いが通常攻撃が遠くまで届く", tint: "#cccf9f", attack: 0, reach: 9, speed: 1.15 },
    { id: "brass-foil", category: "weapon", tier: "rare", name: "真鍮の刺突剣", detail: "攻撃力 +7。通常攻撃が少し速くなる", tint: "#f1cb91", attack: 7, reach: 3, speed: .93 },
    { id: "jade-axe", category: "weapon", tier: "rare", name: "翡翠の戦斧", detail: "攻撃力 +10。重い斬撃が遠くまで届く", tint: "#a8edc3", attack: 10, reach: 8, speed: 1.11 },
    { id: "blueglass", category: "weapon", tier: "rare", name: "蒼硝子の刀", detail: "攻撃力 +8。通常攻撃の範囲と速さを強化", tint: "#acdbf8", attack: 8, reach: 4, speed: .95 },
    { id: "cobalt-piercer", category: "weapon", tier: "epic", name: "群青の穿槍", detail: "攻撃力 +12。通常攻撃が大きく伸びる", tint: "#9db7fa", attack: 12, reach: 13, speed: 1.06 },
    { id: "rose-armorblade", category: "weapon", tier: "epic", name: "薔薇紋の鎧裂き", detail: "攻撃力 +15。広い範囲に重い一撃", tint: "#f1aaca", attack: 15, reach: 7, speed: 1.13 },
    { id: "mist-twins", category: "weapon", tier: "epic", name: "霞切りの双短剣", detail: "攻撃力 +11。短い刃で高速連撃", tint: "#c9f1ec", attack: 11, reach: -3, speed: .77 },
    { id: "sunrise-bayonet", category: "weapon", tier: "legend", name: "夜明けの銃剣", detail: "攻撃力 +22。通常攻撃4回ごとに星の一撃", tint: "#ffdf9a", attack: 22, reach: 8, speed: .91, star: true },
    { id: "hatchet", category: "weapon", tier: "common", name: "鉄の鉈", detail: "攻撃力 +3、通常攻撃が少し広がる", tint: "#c0d6cb", attack: 3, reach: 2 },
    { id: "foil", category: "weapon", tier: "common", name: "鋼の細剣", detail: "攻撃力 +2、通常攻撃が遠くまで届く", tint: "#d4e6ed", attack: 2, reach: 5, speed: .97 },
    { id: "salvage", category: "weapon", tier: "common", name: "修理刀", detail: "攻撃力 +4", tint: "#bcc9a6", attack: 4, reach: 0 },
    { id: "slate", category: "weapon", tier: "common", name: "黒曜のナイフ", detail: "攻撃力 +2。短い刃で素早く連撃", tint: "#b2afdb", attack: 2, reach: -2, speed: .94 },
    { id: "glacier-axe", category: "weapon", tier: "rare", name: "霜鉄の斧", detail: "攻撃力 +9。攻撃は重いが広く届く", tint: "#a4e9f4", attack: 9, reach: 5, speed: 1.08 },
    { id: "swift-edge", category: "weapon", tier: "rare", name: "迅雷の刺剣", detail: "攻撃力 +6。通常攻撃の間隔が短くなる", tint: "#fae1bd", attack: 6, reach: 4, speed: .88 },
    { id: "thunder-lance", category: "weapon", tier: "epic", name: "雷紋の槍", detail: "攻撃力 +13。通常攻撃がさらに遠くまで届く", tint: "#a2eaff", attack: 13, reach: 10 },
    { id: "sky-wolves", category: "weapon", tier: "legend", name: "天狼の双剣", detail: "攻撃力 +17。素早く攻撃し、4回目に星の一撃", tint: "#e2ffb1", attack: 17, reach: 4, speed: .84, star: true },
    { id: "ember", category: "weapon", tier: "rare", name: "焔の短剣", detail: "攻撃力 +8。短い刃で素早く連撃", tint: "#ff9973", attack: 8, reach: -3, speed: .91 },
    { id: "moon", category: "weapon", tier: "epic", name: "月影の長刀", detail: "攻撃力 +12、斬撃が少し遠くまで届く", tint: "#c8bbff", attack: 12, reach: 5 },
    { id: "star", category: "weapon", tier: "legend", name: "星喰いの剣", detail: "攻撃力 +18。通常攻撃4回ごとに星の一撃", tint: "#ffe17b", attack: 18, reach: 3, star: true },
    { id: "amber", category: "weapon", tier: "rare", name: "琥珀の長剣", detail: "攻撃力 +6。通常攻撃が遠くまで届く", tint: "#ffbd79", attack: 6, reach: 9, speed: 1.03 },
    { id: "dawn", category: "weapon", tier: "epic", name: "黎明の双刃", detail: "攻撃力 +10。通常攻撃の間隔が短くなる", tint: "#b8ffdf", attack: 10, reach: 1, speed: .82 },
    { id: "inferno", category: "weapon", tier: "legend", name: "紅蓮の大鎌", detail: "攻撃力 +20。通常攻撃5回ごとに炎の輪を発生", tint: "#ff9a74", attack: 20, reach: 4, nova: true },
    { id: "uniform", category: "skin", tier: "base", name: "標準戦装", detail: "役職の標準カラー", tint: "#c7b8d7" },
    { id: "harbor-vest", category: "skin", tier: "common", name: "港の作業着", detail: "褐色のベストと紺のマフラー", tint: "#dbbf9d", armor: "#856849", cape: "#515d88" },
    { id: "rain-cloth", category: "skin", tier: "common", name: "雨待ちの外套", detail: "藍灰色の外套と白のマフラー", tint: "#d3e6f2", armor: "#53687e", cape: "#cddeeb" },
    { id: "brick-cloth", category: "skin", tier: "common", name: "煉瓦色の上着", detail: "赤茶の上着と黒紫のマフラー", tint: "#df9e8c", armor: "#975946", cape: "#56455f" },
    { id: "moss-uniform", category: "skin", tier: "common", name: "苔色の戦装", detail: "深緑の戦装と黄土色のマフラー", tint: "#b4d2a1", armor: "#526d49", cape: "#bc9153" },
    { id: "night-courier", category: "skin", tier: "rare", name: "夜便の外套", detail: "紫紺の外套に青い縁取り", tint: "#bccbff", armor: "#54527c", cape: "#629bce" },
    { id: "copper-scout", category: "skin", tier: "rare", name: "赤銅の旅装", detail: "赤銅の装甲と水色のマフラー", tint: "#fbc39a", armor: "#9c644b", cape: "#78bed1" },
    { id: "mint-watch", category: "skin", tier: "rare", name: "薄荷の衛兵服", detail: "青緑の戦装と白い肩当て", tint: "#b4f3da", armor: "#428370", cape: "#d0e4d4" },
    { id: "violet-parade", category: "skin", tier: "epic", name: "菫色の礼装", detail: "紫の礼服と朱色のマフラー", tint: "#e0bdff", armor: "#82559d", cape: "#df8272" },
    { id: "opal-plating", category: "skin", tier: "epic", name: "薄明黒曜鎧", detail: "黒に近い青紫の鎧に虹色の差し色", tint: "#c8dcff", armor: "#3d4368", cape: "#ad93f1" },
    { id: "frost-vessel", category: "skin", tier: "epic", name: "凍港の装甲", detail: "氷色の装甲と群青のマフラー", tint: "#bcf3ff", armor: "#80a9be", cape: "#5775c6" },
    { id: "sunburst-coat", category: "skin", tier: "legend", name: "天日装甲", detail: "琥珀の装甲と火輪のオーラ", tint: "#ffe0a4", armor: "#c08f48", cape: "#e96f65", aura: ["#ffe18fc0", "#fa9870ac"] },
    { id: "engineer", category: "skin", tier: "common", name: "工兵ジャケット", detail: "黄土色の上着と革色のマフラー", tint: "#e2c394", armor: "#8c6850", cape: "#aa7c57" },
    { id: "dusk-cloak", category: "skin", tier: "common", name: "黄昏の外套", detail: "赤紫の外套と墨色のマフラー", tint: "#ddb5ca", armor: "#714f67", cape: "#504260" },
    { id: "snow-camo", category: "skin", tier: "common", name: "雪原迷彩", detail: "雪色の装甲と薄青のマフラー", tint: "#edf3fa", armor: "#9caab7", cape: "#7facc9" },
    { id: "alley", category: "skin", tier: "common", name: "路地裏パーカー", detail: "紺色の上着と緑のマフラー", tint: "#bae9dc", armor: "#445a78", cape: "#5aab98" },
    { id: "indigo", category: "skin", tier: "rare", name: "藍の旅装", detail: "藍色の戦装と金のマフラー", tint: "#b8b7ff", armor: "#4e5189", cape: "#d2aa64" },
    { id: "ember-coat", category: "skin", tier: "rare", name: "熾火の戦装", detail: "くすんだ黒鉄に朱色の差し色", tint: "#ffc085", armor: "#504b61", cape: "#d67458" },
    { id: "moon-plate", category: "skin", tier: "epic", name: "月白装甲", detail: "青白い鎧にラベンダー色のマフラー", tint: "#d2eaff", armor: "#9babc8", cape: "#ad8ccb" },
    { id: "nebula", category: "skin", tier: "legend", name: "星雲の鎧", detail: "群青の鎧と赤紫の星雲オーラ", tint: "#e6aaff", armor: "#5a579b", cape: "#ed89de", aura: ["#eab0ffbd", "#aa87ff96"] },
    { id: "night", category: "skin", tier: "rare", name: "夜戦迷彩", detail: "深緑の装甲と青緑のマフラー", tint: "#9ff5be", armor: "#3f6b60", cape: "#4da8a2" },
    { id: "crimson", category: "skin", tier: "epic", name: "深紅装甲", detail: "深紅の装甲と炎色のマフラー", tint: "#ff9eb4", armor: "#8f3d55", cape: "#ff726c" },
    { id: "silver", category: "skin", tier: "legend", name: "白銀の残光", detail: "白銀の戦装と虹色の足元オーラ", tint: "#f3edff", armor: "#b6aad6", cape: "#b9f9f8", aura: true },
    { id: "dunes", category: "skin", tier: "rare", name: "砂塵の外套", detail: "金茶の装甲と朱色のマフラー", tint: "#f4c485", armor: "#967445", cape: "#db7657" },
    { id: "mist", category: "skin", tier: "epic", name: "霞の礼装", detail: "霧色の装甲と水色のマフラー", tint: "#b6d8ff", armor: "#5f759b", cape: "#6bacc7" },
    { id: "aurora", category: "skin", tier: "legend", name: "極光の鎧", detail: "紫の鎧に、極光をまとった足元の輪", tint: "#dbc4ff", armor: "#8656b0", cape: "#71e0ad", aura: ["#89f6a9bb", "#cea8ffbb"] },
    { id: "no-pet", category: "pet", tier: "base", name: "ペットなし", detail: "ペットを外して出撃", tint: "#b2a0c4" },
    { id: "pocket-mouse", category: "pet", tier: "common", name: "ポケットネズミ", detail: "撃破で得られるコイン +3.5%", tint: "#d6c2be", coinBonus: .035 },
    { id: "paper-crane", category: "pet", tier: "common", name: "紙翼ツル", detail: "ときどき足元の敵に羽ばたく", tint: "#e0e9e4", pulse: 9, radius: 23 },
    { id: "beetle", category: "pet", tier: "common", name: "樹皮のカブトムシ", detail: "小さな衝撃波で近くの敵を足止め", tint: "#b4a890", pulse: 8, radius: 19, stun: .38 },
    { id: "dock-dog", category: "pet", tier: "common", name: "港の黒いぬ", detail: "撃破で得られるコイン +4.5%", tint: "#a8b1c2", coinBonus: .045 },
    { id: "wind-ferret", category: "pet", tier: "rare", name: "風切りイタチ", detail: "素早い輪で近くの敵を攻撃", tint: "#d7ddae", pulse: 6.2, radius: 26 },
    { id: "moss-turtle", category: "pet", tier: "rare", name: "苔甲のカメ", detail: "攻撃を当てるとライフを4回復", tint: "#b4da9b", pulse: 7.6, radius: 27, heal: 4 },
    { id: "copper-crow", category: "pet", tier: "rare", name: "銅羽のカラス", detail: "撃破で得られるコイン +9%", tint: "#cfb5a0", coinBonus: .09 },
    { id: "moon-owl", category: "pet", tier: "epic", name: "月面フクロウ", detail: "広い範囲に光を落として足止め", tint: "#dae2ff", pulse: 5.9, radius: 37, stun: 1.23, petVisual: "storm" },
    { id: "shimmer-crab", category: "pet", tier: "epic", name: "照り潮ガニ", detail: "周囲を攻撃し、撃破で得られるコイン +9%", tint: "#f9ad8c", pulse: 5.3, radius: 32, coinBonus: .09 },
    { id: "silver-gecko", category: "pet", tier: "epic", name: "白銀のヤモリ", detail: "攻撃を当てるとライフを7回復", tint: "#cfe9df", pulse: 5.7, radius: 32, heal: 7 },
    { id: "sky-whale", category: "pet", tier: "legend", name: "空泳ぐクジラ", detail: "広い雷の波で敵を足止めし、命中するたびライフを回復", tint: "#ace5ff", pulse: 4.5, radius: 48, stun: 1.05, heal: 10, petVisual: "storm" },
    { id: "rookie-dog", category: "pet", tier: "common", name: "こいぬ", detail: "撃破で得られるコイン +3.5%", tint: "#eac095", coinBonus: .035 },
    { id: "raven-chick", category: "pet", tier: "common", name: "小さなカラス", detail: "ときどきすぐ近くの敵を攻撃", tint: "#a3afd4", pulse: 9.6, radius: 19 },
    { id: "alley-cat", category: "pet", tier: "common", name: "路地ねこ", detail: "ときどき近くの敵をひっかく", tint: "#f4dcc1", pulse: 8.5, radius: 22 },
    { id: "bat", category: "pet", tier: "common", name: "ちびコウモリ", detail: "近い敵を攻撃して少しだけ足を止める", tint: "#ceb4dd", pulse: 9.2, radius: 20, stun: .42 },
    { id: "med-rabbit", category: "pet", tier: "rare", name: "癒やしウサギ", detail: "攻撃が当たるとライフを5回復", tint: "#f0c8ce", pulse: 7.3, radius: 24, heal: 5 },
    { id: "squirrel", category: "pet", tier: "rare", name: "銅貨リス", detail: "撃破で得られるコイン +11%", tint: "#e4ad7b", coinBonus: .11 },
    { id: "frost-fox", category: "pet", tier: "epic", name: "霜角キツネ", detail: "周囲を氷で攻撃して足止め", tint: "#b8eaff", pulse: 5.8, radius: 35, stun: 1.58, petVisual: "storm" },
    { id: "astral-deer", category: "pet", tier: "legend", name: "星角鹿", detail: "光で攻撃してライフを回復。獲得コイン +8%", tint: "#d5ffd1", pulse: 4.4, radius: 45, heal: 9, coinBonus: .08, petVisual: "storm" },
    { id: "hound", category: "pet", tier: "rare", name: "コインハウンド", detail: "撃破で得られるコイン +10%", tint: "#ffcf95", coinBonus: .10 },
    { id: "fox", category: "pet", tier: "epic", name: "火の小狐", detail: "火の輪で攻撃。獲得コイン +3%", tint: "#ffa27b", pulse: 4.3, radius: 30, coinBonus: .03 },
    { id: "dragon", category: "pet", tier: "legend", name: "幻光竜", detail: "光を放って攻撃。獲得コイン +7%", tint: "#b2fff2", pulse: 3.8, radius: 45, coinBonus: .07 },
    { id: "owl", category: "pet", tier: "rare", name: "夜ふくろう", detail: "近くの敵を攻撃し、しばらく足を止める", tint: "#bdcaff", pulse: 5, radius: 27, stun: 1.05, petVisual: "storm" },
    { id: "mole", category: "pet", tier: "epic", name: "金鉱モグラ", detail: "撃破で得られるコイン +16%", tint: "#edb692", coinBonus: .16 },
    { id: "phoenix", category: "pet", tier: "legend", name: "流星フェニックス", detail: "炎で攻撃し、命中するとライフを回復", tint: "#ffaf79", pulse: 5.3, radius: 43, heal: 8 },
    { id: "no-power", category: "power", tier: "base", name: "特殊能力なし", detail: "追加能力を外して出撃", tint: "#b2a0c4" },
    { id: "small-flare", category: "power", tier: "common", name: "小さな光弾", detail: "短い光弾を正面へ放つ", tint: "#f0e0b5", cooldown: 13.5, line: true, reach: 83, multiplier: .67 },
    { id: "bristle-wave", category: "power", tier: "common", name: "針葉の輪", detail: "自分の周りに小さな輪を放ち、足止め", tint: "#cbefa9", cooldown: 14, radius: 38, stun: .83, multiplier: .52 },
    { id: "paper-shell", category: "power", tier: "common", name: "護り札", detail: "周囲に衝撃波。約1.2秒間ダメージを防ぐ", tint: "#f3cfa7", cooldown: 17, radius: 33, shield: 1.2, multiplier: .53 },
    { id: "tip-spark", category: "power", tier: "common", name: "火花の印", detail: "少し先に小さな落雷を発生させる", tint: "#f4bd9f", cooldown: 13, targetStorm: true, radius: 25, targetDistance: 59, multiplier: .63 },
    { id: "blue-ring", category: "power", tier: "rare", name: "青波の環", detail: "周囲の敵を巻き込んでしばらく足を止める", tint: "#a8daf8", cooldown: 12, radius: 65, stun: 1.48, multiplier: .86 },
    { id: "gentle-lattice", category: "power", tier: "rare", name: "雪紋の結界", detail: "周囲を攻撃し、2.3秒間ダメージを防ぐ", tint: "#dcf3fe", cooldown: 14, shield: 2.3, radius: 65, multiplier: .88 },
    { id: "prism-ray", category: "power", tier: "rare", name: "分光弾", detail: "正面へ遠くまで届く一筋の斬撃", tint: "#dec4ff", cooldown: 12, line: true, reach: 132, multiplier: .91 },
    { id: "blossom-brand", category: "power", tier: "epic", name: "風花の刻印", detail: "遠くの群れに落雷し、足を止める", tint: "#f4bee7", cooldown: 12.9, targetStorm: true, radius: 55, targetDistance: 107, stun: 1.28, multiplier: 1.03 },
    { id: "polar-veil", category: "power", tier: "epic", name: "極夜の盾", detail: "強い衝撃波を出し、3.7秒間ダメージを防ぐ", tint: "#c0d4fb", cooldown: 14.8, radius: 76, shield: 3.7, multiplier: 1.01 },
    { id: "glass-blades", category: "power", tier: "epic", name: "硝翼の斬撃", detail: "前方の広い範囲を三方向から斬る", tint: "#b4efde", cooldown: 11.7, fan: true, reach: 153, multiplier: 1.09 },
    { id: "crimson-comet", category: "power", tier: "legend", name: "紅星墜落", detail: "遠くの地点に大きな雷を落とし、敵を足止め", tint: "#ffb698", cooldown: 16.5, targetStorm: true, radius: 78, targetDistance: 135, stun: 2.25, multiplier: 1.23 },
    { id: "cold-snap", category: "power", tier: "common", name: "小氷輪", detail: "足元に氷の輪を出し、短く足止め", tint: "#bdeafe", cooldown: 13, radius: 44, stun: .56, multiplier: .62 },
    { id: "veil", category: "power", tier: "common", name: "防護膜", detail: "小さな衝撃波を出し、約1秒間ダメージを防ぐ", tint: "#c4efd2", cooldown: 16, radius: 45, shield: 1, stun: .38, multiplier: .57 },
    { id: "debris-wave", category: "power", tier: "common", name: "砕石波", detail: "周囲の敵を攻撃して少し足を止める", tint: "#eac7a2", cooldown: 14, radius: 54, stun: .32, multiplier: .68 },
    { id: "short-spark", category: "power", tier: "common", name: "短雷", detail: "少し離れた敵の足元に雷を落とす", tint: "#dbcbff", cooldown: 14, radius: 28, targetDistance: 67, targetStorm: true, multiplier: .61 },
    { id: "ironwind", category: "power", tier: "rare", name: "鉄風弾", detail: "近くの群れに三方向の斬撃を放つ", tint: "#c1eedc", cooldown: 12.5, fan: true, reach: 105, multiplier: .93 },
    { id: "safeguard", category: "power", tier: "rare", name: "防衛の陣", detail: "周囲を攻撃し、約2秒間ダメージを防ぐ", tint: "#e3f4b6", cooldown: 14, shield: 2, radius: 73, stun: .84, multiplier: .89 },
    { id: "thunder-seal", category: "power", tier: "epic", name: "雷球陣", detail: "離れた場所に雷を落とし、生き残った敵を足止め", tint: "#bba6ff", cooldown: 13.5, targetStorm: true, radius: 53, targetDistance: 93, stun: 1.75 },
    { id: "aurora-field", category: "power", tier: "legend", name: "極光障壁", detail: "広い範囲を攻撃し、4.5秒間ダメージを防ぐ", tint: "#b2fff1", cooldown: 15, shield: 4.5, radius: 94, multiplier: 1.19 },
    { id: "frost", category: "power", tier: "rare", name: "氷結の輪", detail: "周囲を攻撃し、生き残った敵の足を止める", tint: "#a6ecff", cooldown: 10 },
    { id: "bolt", category: "power", tier: "epic", name: "稲妻弾", detail: "正面を貫く雷撃。離れた敵まで届く", tint: "#dcc2ff", cooldown: 11 },
    { id: "gravity", category: "power", tier: "legend", name: "重力崩壊", detail: "敵を広く攻撃し、周囲の敵を引き寄せる", tint: "#ffdaa1", cooldown: 14 },
    { id: "aegis", category: "power", tier: "rare", name: "鉄壁結界", detail: "近くの敵を攻撃し、約3秒間ダメージを防ぐ", tint: "#c9f6b0", cooldown: 13, shield: 3 },
    { id: "echo", category: "power", tier: "epic", name: "反響刃", detail: "三方向に斬撃を飛ばして前方を攻撃", tint: "#b4ecff", cooldown: 12, fan: true },
    { id: "eclipse", category: "power", tier: "legend", name: "日食の嵐", detail: "前方の離れた敵に大きな雷の嵐を落とす", tint: "#f8becf", cooldown: 15, targetStorm: true }
  ];

  catalog.push(...itemSeries.catalog);
  const byItem = new Map(catalog.map((item) => [item.id, item]));
  const itemNames = new Map(catalog.map((item) => [item.id, normalizeItemName(item.name)]));
  const itemsByCategory = Object.fromEntries(Object.keys(categories).map((category) =>
    [category, catalog.filter((item) => item.category === category)]));
  const starter = { weapon: "service", skin: "uniform", pet: "no-pet", power: "no-power" };
  const lootByTier = Object.fromEntries(tierOrder.filter((tier) => tier !== "base").map((tier) =>
    [tier, catalog.filter((item) => item.tier === tier)]));
  const lootCount = Object.values(lootByTier).reduce((total, items) => total + items.length, 0);
  const banners = {
    standard: { name: "通常ガチャ", cost: 100, tint: "#e1c0ed", rates: { common: 80, rare: 16, epic: 3.5, legend: .5 } },
    rare: { name: "レアガチャ", cost: 250, tint: "#abe4ff", rates: { rare: 80, epic: 18, legend: 2 } },
    premium: { name: "特選ガチャ", cost: 500, tint: "#ffe18f", rates: { epic: 90, legend: 10 } }
  };
  const digits = new Intl.NumberFormat("ja-JP");
  const wallet = byId("wallet-coins");
  const gachaWallet = byId("gacha-coins");
  const gachaScreen = byId("gacha-screen");
  const gachaResult = byId("gacha-result");
  const stage = byId("gacha-stage");
  const picture = byId("gacha-picture");
  const pullButton = byId("gacha-pull");
  const tenButton = byId("gacha-pull-ten");
  const batch = byId("gacha-batch");
  const results = byId("gacha-results");
  const equipReward = byId("gacha-equip");
  const bannerTabs = byId("gacha-banners");
  const equipmentSearch = byId("equipment-search");
  const equipmentOwned = byId("equipment-owned");
  const equipmentItems = byId("equipment-items");
  const equipmentPrev = byId("equipment-prev");
  const equipmentNext = byId("equipment-next");
  const motionReduced = matchMedia("(prefers-reduced-motion: reduce)");
  let profile = readProfile();
  let activeBanner = profile.lastBanner;
  let selectedCategory = "weapon";
  let equipmentPage = 0;
  let pending = null;
  let currentReward = null;
  let revealTimer = 0;
  let feedback = () => {};
  let navigate = () => {};
  stage.tabIndex = -1;
  gachaResult.tabIndex = -1;

  function validCoins(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function readProfile() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      saved = null;
    }
    const owned = new Set(Object.values(starter));
    if (Array.isArray(saved?.owned)) {
      for (const id of saved.owned) if (byItem.has(id)) owned.add(id);
    }
    const equipped = { ...starter };
    for (const category of Object.keys(categories)) {
      const id = saved?.equipped?.[category];
      if (owned.has(id) && byItem.get(id)?.category === category) equipped[category] = id;
    }
    const history = saved?.lastPull;
    const lastPull = Array.isArray(history) && [1, 10].includes(history.length)
      ? history.map((entry) => {
        const item = byItem.get(entry?.id);
        if (!item || item.tier === "base" || !owned.has(item.id)) return null;
        return { item, refund: entry.refund === prices[item.tier] ? entry.refund : 0 };
      }).filter(Boolean) : [];
    return { coins: validCoins(saved?.coins), owned, equipped,
      lastPull: lastPull.length === history?.length ? lastPull : [],
      lastBanner: Object.hasOwn(banners, saved?.lastBanner) ? saved.lastBanner : "standard",
      training: training.restore(saved?.training) };
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        coins: profile.coins, owned: Array.from(profile.owned), equipped: profile.equipped,
        lastPull: profile.lastPull.map(({ item, refund }) => ({ id: item.id, refund })), lastBanner: profile.lastBanner,
        training: profile.training
      }));
    } catch {
      // The in-memory inventory is still usable when browser storage is unavailable.
    }
  }

  function syncWallet() {
    wallet.textContent = gachaWallet.textContent = digits.format(profile.coins);
    for (const [button, count] of [[pullButton, 1], [tenButton, 10]]) {
      const insufficient = profile.coins < banners[activeBanner].cost * count;
      button.disabled = Boolean(pending) || insufficient;
      button.title = insufficient ? "戦闘でコインを集めると引けます" : "";
    }
    for (const button of bannerTabs.children) button.disabled = Boolean(pending);
  }

  function recordBattle({ defeated, coins, bossPoints }) {
    profile.training.kills += defeated;
    profile.training.bossPoints += bossPoints;
    if (coins > 0) profile.coins = Math.min(Number.MAX_SAFE_INTEGER, profile.coins + coins);
    persist();
    if (coins > 0) syncWallet();
    trainingView.updateBadge();
  }

  function claimBossLoot() {
    const item = drawPull("rare");
    const duplicate = profile.owned.has(item.id);
    profile.owned.add(item.id);
    if (duplicate) profile.training.bossPoints++;
    profile.coins = Math.min(Number.MAX_SAFE_INTEGER, profile.coins + bossCoinReward);
    persist();
    syncWallet();
    trainingView.updateBadge();
    return { coins: bossCoinReward, name: item.name, duplicate };
  }

  function loadout() {
    return Object.fromEntries(Object.entries(profile.equipped).map(([type, id]) => [type, byItem.get(id)]));
  }

  function drawIcon(canvas, item, open = false) {
    const draw = canvas.getContext("2d");
    draw.imageSmoothingEnabled = false;
    draw.clearRect(0, 0, 40, 32);
    function rect(color, x, y, w, h) {
      draw.fillStyle = color;
      draw.fillRect(x, y, w, h);
    }
    if (!item) {
      rect("#2a182b", 4, 11, 32, 18);
      rect("#774659", 6, 15, 28, 11);
      rect("#ab6252", 6, 15, 28, 4);
      rect("#dd9962", 7, 15, 3, 11);
      rect("#dd9962", 30, 15, 3, 11);
      rect("#f5bd71", 7, 24, 26, 2);
      const top = open ? 3 : 8;
      rect("#2a182b", 5, top, 30, 8);
      rect("#9f5c55", 7, top + 1, 26, 6);
      rect("#ffcd82", 8, top + 1, 24, 2);
      rect("#f3b573", 9, top + 2, 4, 5);
      rect("#f3b573", 27, top + 2, 4, 5);
      if (open) {
        rect("#ffee9d", 11, 12, 18, 3);
        rect("#fff8cf", 16, 11, 8, 6);
      }
      rect("#352235", 16, 14, 8, 8);
      rect("#ffd68b", 17, 15, 6, 6);
      rect("#825057", 19, 17, 2, 3);
      return;
    }

    const color = item.tint;
    const edge = "#342441";
    rect("#a381b42e", 7, 25, 26, 3);
    if (itemSeries.paintGlyph(rect, item, 2, 8, 6)) return;
    if (item.category === "weapon") {
      if (item.id === "sky-wolves") {
        for (let i = 0; i < 15; i++) {
          rect(edge, 9 + i, 7 + i, 5, 5);
          rect(edge, 26 - i, 7 + i, 5, 5);
        }
        for (let i = 0; i < 14; i++) {
          rect(color, 10 + i, 8 + i, 2, 2);
          rect("#f9efb5", 27 - i, 8 + i, 2, 2);
        }
        rect("#bf9979", 20, 22, 7, 2);
        rect("#bf9979", 11, 22, 7, 2);
        rect("#b2bc79", 25, 24, 3, 4);
        rect("#b2bc79", 11, 24, 3, 4);
        return;
      }
      if (item.nova) {
        for (let i = 0; i < 17; i++) rect(i % 2 ? "#b5876e" : "#fde6a5", 10 + i, 26 - i, 4, 3);
        rect(edge, 16, 5, 20, 5);
        rect(color, 18, 6, 16, 3);
        rect("#ffe3aa", 22, 5, 12, 2);
        rect(color, 30, 9, 4, 6);
        rect(edge, 28, 13, 4, 4);
        return;
      }
      for (let i = 0; i < 14; i++) {
        rect(edge, 15 + i, 18 - i, 6, 6);
        rect(color, 16 + i, 18 - i, 4, 4);
        rect("#fff8de", 18 + i, 18 - i, 1, 2);
      }
      rect(edge, 9, 19, 11, 4);
      rect("#e0ac68", 10, 20, 10, 2);
      rect("#987597", 12, 21, 3, 6);
      rect(color, 9, 25, 4, 3);
    } else if (item.category === "skin") {
      rect(edge, 10, 8, 20, 17);
      rect(edge, 7, 11, 26, 10);
      rect(item.armor || "#66547f", 10, 10, 20, 11);
      rect(color, 8, 12, 6, 8);
      rect(color, 26, 12, 6, 8);
      rect(color, 14, 19, 12, 5);
      rect("#382740", 15, 9, 10, 9);
      rect(item.cape || color, 16, 17, 8, 3);
      rect("#c9d4ef", 14, 7, 12, 2);
    } else if (item.category === "pet") {
      if (item.tier === "base") {
        rect(color, 17, 13, 6, 6);
        rect(color, 15, 15, 10, 2);
        return;
      }
      if (item.id === "astral-deer") {
        rect(edge, 8, 17, 19, 9);
        rect(color, 10, 18, 15, 5);
        rect(edge, 24, 10, 9, 13);
        rect(color, 25, 11, 7, 9);
        rect("#f4f9ae", 23, 6, 2, 7);
        rect("#f4f9ae", 31, 5, 2, 7);
        rect("#f4f9ae", 21, 4, 2, 3);
        rect("#f4f9ae", 33, 3, 2, 3);
        rect("#738a64", 28, 14, 2, 2);
        rect(color, 13, 23, 2, 4);
        rect(color, 22, 23, 2, 4);
        return;
      }
      if (item.id === "phoenix") {
        rect(edge, 4, 5, 8, 11);
        rect(edge, 28, 5, 8, 11);
        rect(edge, 9, 11, 22, 10);
        rect(edge, 16, 8, 10, 15);
        rect("#f77c56", 6, 6, 4, 10);
        rect("#f77c56", 30, 6, 4, 10);
        rect(color, 9, 10, 6, 8);
        rect(color, 25, 10, 6, 8);
        rect("#ffe6a4", 13, 13, 14, 5);
        rect(color, 17, 11, 7, 11);
        rect("#ffe6a4", 17, 8, 8, 7);
        rect("#f77c56", 20, 5, 3, 5);
        rect("#fff4c5", 23, 12, 5, 2);
        rect(edge, 22, 11, 2, 2);
        rect("#f77c56", 15, 20, 4, 5);
        rect("#f49563", 21, 20, 4, 7);
        rect("#ffe4a9", 18, 20, 4, 5);
        return;
      }
      if (item.id === "owl") {
        rect(edge, 11, 9, 18, 13);
        rect(edge, 13, 6, 5, 7);
        rect(edge, 22, 6, 5, 7);
        rect(color, 13, 10, 14, 11);
        rect("#e3eaff", 14, 8, 4, 6);
        rect("#e3eaff", 22, 8, 4, 6);
        rect("#ffed9e", 15, 13, 3, 3);
        rect("#ffed9e", 22, 13, 3, 3);
        rect(edge, 19, 16, 2, 2);
        rect("#e2c490", 14, 21, 4, 2);
        rect("#e2c490", 22, 21, 4, 2);
        return;
      }
      rect(edge, 9, 12, 21, 11);
      rect(color, 10, 14, 18, 7);
      rect(edge, 23, 9, 10, 11);
      rect(color, 24, 10, 8, 9);
      rect(color, 24, 7, 3, 5);
      rect(color, 29, 6, 3, 5);
      rect("#fff6d8", 29, 13, 2, 2);
      rect(edge, 27, 13, 2, 2);
      rect(color, 12, 21, 3, 3);
      rect(color, 23, 21, 3, 3);
      rect(color, 7, 11, 4, 6);
      if (item.id === "dragon") {
        rect("#a9bdfc", 12, 10, 7, 5);
        rect("#e3fffb", 12, 8, 4, 3);
        rect(color, 32, 12, 3, 2);
      } else if (item.id === "fox") {
        rect("#fff2cc", 7, 10, 4, 3);
        rect("#fff2cc", 26, 17, 6, 2);

      } else if (item.id === "mole") {
        rect("#ffda84", 23, 9, 10, 4);
        rect("#fff6ce", 29, 10, 3, 2);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        rect(edge, 17 - i, 7 + i, 12, 4);
        rect(color, 18 - i, 8 + i, 10, 2);
        rect(edge, 20 - i, 15 + i, 11, 4);
        rect(color, 21 - i, 16 + i, 8, 2);
      }
      rect("#fffae4", 17, 13, 9, 2);
    }
  }

  function icon(item) {
    const canvas = document.createElement("canvas");
    canvas.width = 40;
    canvas.height = 32;
    canvas.className = "loot-picture";
    canvas.setAttribute("aria-hidden", "true");
    drawIcon(canvas, item);
    return canvas;
  }

  function renderLoadout() {
    const slots = byId("home-loadout");
    for (const [category, item] of Object.entries(loadout())) {
      let button = Array.from(slots.children).find((node) => node.dataset.category === category);
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "loadout-slot";
        button.dataset.category = category;
        const label = document.createElement("span");
        const type = document.createElement("small");
        type.textContent = categories[category];
        label.append(type, document.createElement("strong"));
        button.append(icon(item), label);
        button.addEventListener("click", () => openEquipment(category));
        slots.append(button);
      }
      if (button.dataset.item === item.id) continue;
      button.dataset.item = item.id;
      button.style.setProperty("--tier", tiers[item.tier].color);
      button.querySelector("strong").textContent = item.name;
      drawIcon(button.querySelector("canvas"), item);
    }
  }

  function equip(item) {
    if (!profile.owned.has(item.id)) return false;
    profile.equipped[item.category] = item.id;
    persist();
    renderLoadout();
    return true;
  }

  function normalizeItemName(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) - 0x60));
  }

  function renderEquipment() {
    for (const filter of byId("equipment-filters").children) {
      filter.setAttribute("aria-pressed", filter.dataset.category === selectedCategory);
    }
    const current = profile.equipped[selectedCategory];
    const all = itemsByCategory[selectedCategory];
    const terms = normalizeItemName(equipmentSearch.value).trim().split(/\s+/).filter(Boolean);
    const items = all.filter((item) => (!equipmentOwned.checked || profile.owned.has(item.id)) &&
      terms.every((term) => itemNames.get(item.id).includes(term)))
      .sort((a, b) => Number(b.id === current) - Number(a.id === current) ||
        Number(profile.owned.has(b.id)) - Number(profile.owned.has(a.id)) ||
        Number(Boolean(b.glyph)) - Number(Boolean(a.glyph)));
    const ownedCount = all.filter((item) => profile.owned.has(item.id)).length;
    byId("equipment-count").textContent = "所持 " + digits.format(ownedCount) + " / " + digits.format(all.length);
    const pages = Math.max(1, Math.ceil(items.length / equipmentPageSize));
    equipmentPage = Math.max(0, Math.min(equipmentPage, pages - 1));
    byId("equipment-page").textContent = items.length
      ? digits.format(items.length) + "件 ／ " + (equipmentPage + 1) + " / " + pages + "ページ" : "0件";
    equipmentPrev.disabled = equipmentPage === 0;
    equipmentNext.disabled = equipmentPage >= pages - 1;

    const offset = equipmentPage * equipmentPageSize;
    const cards = items.slice(offset, offset + equipmentPageSize).map((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "choice-card";
      card.style.setProperty("--tier", tiers[item.tier].color);
      const owned = profile.owned.has(item.id);
      const active = profile.equipped[item.category] === item.id;
      card.disabled = !owned;
      card.dataset.item = item.id;
      card.setAttribute("aria-pressed", active);
      const badge = document.createElement("small");
      badge.className = "loot-tier";
      badge.textContent = tiers[item.tier].name + " · " + (active ? "装備中" : owned ? "所持" : "未入手");
      const name = document.createElement("strong");
      name.textContent = item.name;
      const detail = document.createElement("small");
      detail.textContent = item.detail;
      card.append(icon(item), badge, name, detail);
      card.addEventListener("click", () => {
        if (!equip(item)) return;
        const wasOnLaterPage = equipmentPage > 0;
        equipmentPage = 0;
        renderEquipment();
        if (wasOnLaterPage) equipmentItems.scrollIntoView({ block: "start" });
        const equippedCard = equipmentItems.querySelector('[aria-pressed="true"]');
        equippedCard?.focus({ preventScroll: true });
        byId("equipment-status").textContent = item.name + " を装備しました。";
      });
      return card;
    });
    if (!cards.length) {
      const empty = document.createElement("p");
      empty.className = "equipment-empty";
      empty.textContent = "条件に合うアイテムがありません。";
      cards.push(empty);
    }
    equipmentItems.replaceChildren(...cards);
  }

  function updateEquipmentFilter() {
    equipmentPage = 0;
    byId("equipment-status").textContent = "";
    renderEquipment();
  }

  function moveEquipmentPage(step) {
    equipmentPage += step;
    byId("equipment-status").textContent = "";
    renderEquipment();
    equipmentItems.scrollIntoView({ block: "start" });
  }

  function openEquipment(category) {
    selectedCategory = category;
    equipmentSearch.value = "";
    equipmentOwned.checked = false;
    equipmentPage = 0;
    navigate("equipment");
  }

  function prepareScreen(screen) {
    if (screen === "gacha") syncWallet();
    if (screen === "equipment") {
      byId("equipment-status").textContent = "";
      renderEquipment();
    }
    if (screen === "skill") trainingView.refresh();
  }

  function drawPull(bannerId = activeBanner) {
    let roll = Math.random() * 100;
    for (const [tier, weight] of Object.entries(banners[bannerId].rates)) {
      if (roll < weight) {
        const items = lootByTier[tier];
        return items[Math.floor(Math.random() * items.length)];
      }
      roll -= weight;
    }
    return lootByTier.legend[0];
  }

  function syncBanner() {
    const banner = banners[activeBanner];
    gachaScreen.dataset.banner = activeBanner;
    byId("gacha-rates").textContent = "1回ごと　" + Object.entries(banner.rates)
      .map(([tier, chance]) => tiers[tier].name + " " + chance + "%").join(" ／ ");
    pullButton.textContent = "1回引く · " + digits.format(banner.cost);
    tenButton.textContent = "10連引く · " + digits.format(banner.cost * 10);
    for (const button of bannerTabs.children) button.setAttribute("aria-pressed", button.dataset.banner === activeBanner);
    syncWallet();
  }

  function resetResult() {
    currentReward = null;
    gachaScreen.dataset.pullSize = "single";
    stage.dataset.phase = "idle";
    stage.dataset.tier = "base";
    stage.setAttribute("aria-busy", "false");
    batch.hidden = true;
    equipReward.hidden = true;
    byId("gacha-rarity").textContent = "";
    byId("gacha-name").textContent = "コインで宝箱を開けよう";
    byId("gacha-detail").textContent = "コインは敵の撃破とボスの宝箱で入手できます。";
    drawIcon(picture, null);
  }

  function setReward(entry) {
    currentReward = entry;
    const { item, refund } = entry;
    const rarity = tiers[item.tier];
    stage.dataset.tier = item.tier;
    drawIcon(picture, item);
    byId("gacha-rarity").textContent = rarity.name + " ／ " + categories[item.category];
    byId("gacha-rarity").style.color = rarity.color;
    byId("gacha-name").textContent = item.name;
    byId("gacha-detail").textContent = refund ? item.detail + " ／ 重複 +" + refund + "コイン" : item.detail;
    equipReward.hidden = profile.equipped[item.category] === item.id;
    equipReward.textContent = "装備する";
    equipReward.disabled = false;
  }

  function highestReward(entries) {
    let best = entries[0];
    for (const entry of entries) {
      if (tierOrder.indexOf(entry.item.tier) > tierOrder.indexOf(best.item.tier)) best = entry;
    }
    return best;
  }

  function renderResults(entries, animate) {
    const isTen = entries.length === 10;
    const best = highestReward(entries);
    gachaScreen.dataset.pullSize = isTen ? "ten" : "single";
    stage.dataset.phase = animate ? "revealed" : "settled";
    stage.setAttribute("aria-busy", "false");
    setReward(best);
    batch.hidden = !isTen;
    results.replaceChildren();
    results.dataset.animate = animate;
    if (isTen) {
      const refunds = entries.reduce((total, { refund }) => total + refund, 0);
      const newCount = entries.filter((entry) => !entry.refund).length;
      const legendary = entries.filter(({ item }) => item.tier === "legend").length;
      byId("gacha-batch-summary").textContent = "10連の結果　新規 " + newCount + "件"
        + (legendary ? " ／ レジェンド " + legendary + "件" : "")
        + (refunds ? " ／ 重複還元 +" + refunds + "コイン" : "");
      const cards = entries.map((entry, index) => {
        const { item, refund } = entry;
        const card = document.createElement("button");
        card.type = "button";
        card.className = "gacha-card";
        card.style.setProperty("--delay", index * 65 + "ms");
        card.style.setProperty("--tier", tiers[item.tier].color);
        card.dataset.new = !refund;
        card.dataset.tier = item.tier;
        card.setAttribute("aria-pressed", entry === best);
        const rarity = document.createElement("small");
        rarity.textContent = tiers[item.tier].name;
        const label = document.createElement("strong");
        label.textContent = item.name;
        const state = document.createElement("span");
        state.className = "gacha-card-state";
        state.textContent = refund ? "重複 +" + refund : "新規入手";
        card.append(icon(item), rarity, label, state);
        card.addEventListener("click", () => {
          for (const sibling of results.children) sibling.setAttribute("aria-pressed", sibling === card);
          if (currentReward !== entry) {
            stage.dataset.phase = "settled";
            setReward(entry);
          }
        });
        return card;
      });
      results.replaceChildren(...cards);
    }
    syncWallet();
  }

  function reveal() {
    if (!pending) return;
    window.clearTimeout(revealTimer);
    const entries = pending;
    pending = null;
    renderResults(entries, !motionReduced.matches);
    if (!gachaScreen.hidden && (document.activeElement === stage || document.activeElement === document.body)) {
      gachaResult.focus({ preventScroll: true });
    }
    feedback(highestReward(entries).item.tier === "legend" ? "prize-legend" : "prize");
  }

  function pull(count) {
    const bannerId = activeBanner;
    const cost = banners[bannerId].cost * count;
    if (pending || profile.coins < cost) return;
    const entries = [];
    profile.coins -= cost;
    for (let i = 0; i < count; i++) {
      const item = drawPull(bannerId);
      const refund = profile.owned.has(item.id) ? prices[item.tier] : 0;
      profile.coins += refund;
      profile.owned.add(item.id);
      entries.push({ item, refund });
    }
    profile.lastPull = entries;
    profile.lastBanner = bannerId;
    persist();

    pending = entries;
    gachaScreen.dataset.pullSize = count === 10 ? "ten" : "single";
    batch.hidden = true;
    stage.focus({ preventScroll: true });
    syncWallet();
    equipReward.hidden = true;
    byId("gacha-rarity").textContent = "";
    byId("gacha-name").textContent = count === 10 ? "10連の宝箱を開封中" : "宝箱を開封中";
    byId("gacha-detail").textContent = "";
    stage.setAttribute("aria-busy", "true");
    stage.dataset.phase = "charging";
    stage.dataset.tier = "base";
    drawIcon(picture, null);
    feedback("chest");
    if (motionReduced.matches) {
      reveal();
      return;
    }
    const best = highestReward(entries);
    revealTimer = window.setTimeout(() => {
      stage.dataset.phase = "burst";
      stage.dataset.tier = best.item.tier;
      drawIcon(picture, null, true);
      revealTimer = window.setTimeout(reveal, best.item.tier === "legend" ? 440 : 370);
    }, count === 10 ? 880 : 730);
  }

  for (const [category, name] of Object.entries(categories)) {
    const filter = document.createElement("button");
    filter.className = "tool";
    filter.type = "button";
    filter.dataset.category = category;
    filter.textContent = name;
    filter.addEventListener("click", () => {
      selectedCategory = category;
      updateEquipmentFilter();
    });
    byId("equipment-filters").append(filter);
  }

  equipmentSearch.addEventListener("input", updateEquipmentFilter);
  equipmentSearch.addEventListener("keydown", (event) => {
    if (event.isComposing) event.stopPropagation();
  });
  equipmentOwned.addEventListener("change", updateEquipmentFilter);
  equipmentPrev.addEventListener("click", () => moveEquipmentPage(-1));
  equipmentNext.addEventListener("click", () => moveEquipmentPage(1));

  const particles = byId("gacha-particles");
  for (let i = 0; i < 44; i++) {
    const spark = document.createElement("b");
    const angle = i * 2.39996;
    const radius = 43 + (i * 13 % 73);
    spark.style.setProperty("--x", Math.round(Math.cos(angle) * radius * 1.65) + "px");
    spark.style.setProperty("--y", Math.round(Math.sin(angle) * radius) + "px");
    spark.style.setProperty("--size", 3 + (i % 4) + "px");
    spark.style.setProperty("--delay", (i * 17 % 125) + "ms");
    particles.append(spark);
  }

  for (const [id, banner] of Object.entries(banners)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gacha-banner";
    button.dataset.banner = id;
    button.style.setProperty("--banner-tint", banner.tint);
    const name = document.createElement("strong");
    name.textContent = banner.name;
    const price = document.createElement("span");
    price.textContent = digits.format(banner.cost) + "コイン / 1回";
    button.append(name, price);
    button.addEventListener("click", () => {
      if (pending || id === activeBanner) return;
      activeBanner = id;
      syncBanner();
      if (profile.lastBanner === id && profile.lastPull.length) renderResults(profile.lastPull, false);
      else resetResult();
    });
    bannerTabs.append(button);
  }

  byId("home-gacha").addEventListener("click", () => navigate("gacha"));
  byId("open-skill-tree").addEventListener("click", () => navigate("skill"));
  for (const id of ["gacha-close", "equipment-close", "close-skill-tree"]) {
    byId(id).addEventListener("click", () => navigate("home"));
  }
  pullButton.addEventListener("click", () => pull(1));
  tenButton.addEventListener("click", () => pull(10));
  equipReward.addEventListener("click", () => {
    if (!currentReward || !equip(currentReward.item)) return;
    equipReward.disabled = true;
    equipReward.textContent = "装備中";
  });

  const catalogLabel = "ガチャ対象 " + digits.format(lootCount) + "種類";
  byId("gacha-count").textContent = byId("home-gacha-count").textContent = catalogLabel;
  syncBanner();
  drawIcon(byId("home-chest"), null);
  drawIcon(picture, null);
  if (profile.lastPull.length) renderResults(profile.lastPull, false);
  renderLoadout();
  syncWallet();

  const trainingView = training.mount(() => profile.training, (id) => {
    if (!training.purchase(profile.training, id)) return false;
    persist();
    return true;
  });

  window.deadRushInventory = {
    recordBattle, claimBossLoot, loadout, prepareScreen, finishReveal: reveal,
    connectNavigation(callback) { navigate = callback; },
    modifiers() { return training.modifiers(profile.training); },
    playEffects(callback) { feedback = callback; }
  };
})();
