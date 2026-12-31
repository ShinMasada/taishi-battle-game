(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const defeatsPerPoint = 750;
  const starterPoints = 2;
  const number = new Intl.NumberFormat("ja-JP");
  const paths = [
    { name: "攻撃", color: "#ffba9a", skills: [
      ["edge", "武器の鍛錬", "出撃時の攻撃力 +5", "attack", 5],
      ["tempo", "連撃の呼吸", "通常攻撃の間隔を7%短縮", "attackCycle", .07],
      ["footwork", "踏み込み", "通常の斬撃が7ドット先まで届く", "reach", 7],
      ["marksman", "射線の見極め", "銃士の通常弾が20ドット先まで届く", "shotReach", 20],
      ["breaker", "装甲破り", "中ボスと本ボスに与えるダメージ +14%", "heavyDamage", .14],
      ["combo", "連撃の極意", "3回目の通常攻撃の威力をさらに強化", "comboDamage", .26],
      ["focus", "急所狙い", "通常攻撃のダメージ +10%", "strikeDamage", .10],
      ["rupture", "衝撃連斬", "通常攻撃6回ごとに、周囲にも衝撃波を放つ", "freeNova", 1],
      ["reach-advanced", "追い足", "通常の斬撃がさらに5ドット先まで届く", "reach", 5],
      ["shot-advanced", "銃身調整", "銃士の通常弾がさらに14ドット先まで届く", "shotReach", 14],
      ["combo-advanced", "連撃の深化", "3回目の通常攻撃の威力をさらに強化", "comboDamage", .14],
      ["tempo-advanced", "速打ち", "通常攻撃の間隔をさらに4%短縮", "attackCycle", .04],
      ["strike-advanced", "刃の研磨", "通常攻撃のダメージ +8%", "strikeDamage", .08],
      ["breaker-advanced", "強敵の急所", "ボスに与えるダメージ +11%", "heavyDamage", .11],
      ["edge-advanced", "鍛造の極意", "出撃時の攻撃力 +4", "attack", 4],
      ["tempo-master", "攻め継ぎ", "通常攻撃の間隔をさらに3.5%短縮", "attackCycle", .035]
    ] },
    { name: "生存", color: "#f9b3bf", skills: [
      ["vigor", "頑健", "出撃時の最大ライフ +28", "health", 28],
      ["medicine", "応急処置", "回復キットの回復量 +9", "kitHeal", 9],
      ["breath", "息継ぎ", "自然回復が1秒早く始まる", "regenStart", 1],
      ["cell", "再生力", "自然回復1回につきライフ +2", "regenHeal", 2],
      ["armor", "胸甲", "受けるダメージを約12%軽減", "armor", .12],
      ["resolve", "立て直し", "被弾直後にダメージを防ぐ時間 +0.23秒", "hurtGuard", .23],
      ["defiance", "背水の構え", "ライフが3分の1以下でダメージをさらに軽減", "lowArmor", .18],
      ["renewal", "生命循環", "ライフが3分の1以下で自然回復量をさらに増加", "lowRegen", 4],
      ["vigor-advanced", "屈強", "出撃時の最大ライフ +18", "health", 18],
      ["medicine-advanced", "外傷処置", "回復キットの回復量 +7", "kitHeal", 7],
      ["breath-advanced", "呼吸の訓練", "自然回復がさらに0.45秒早く始まる", "regenStart", .45],
      ["armor-advanced", "防護板", "受けるダメージをさらに6%軽減", "armor", .06],
      ["cell-advanced", "回復の促進", "自然回復1回につきライフ +1", "regenHeal", 1],
      ["resolve-advanced", "受け身", "被弾直後にダメージを防ぐ時間 +0.14秒", "hurtGuard", .14],
      ["renewal-advanced", "緊急再生", "ライフが3分の1以下なら自然回復1回につきライフ +2", "lowRegen", 2],
      ["defiance-advanced", "護身の極意", "ライフが3分の1以下なら受けるダメージをさらに6%軽減", "lowArmor", .06]
    ] },
    { name: "機動", color: "#aef3d0", skills: [
      ["pace", "軽い足取り", "出撃時の移動速度 +8", "move", 8],
      ["reset", "身切り", "ダッシュの再使用間隔を0.14秒短縮", "dashRecharge", .14],
      ["lunge", "ロングステップ", "ダッシュの持続が0.035秒延長", "dashTime", .035],
      ["kickoff", "瞬発力", "ダッシュの移動速度を強化", "dashSpeed", .44],
      ["evade", "残像", "ダッシュ中のダメージを防ぐ時間 +0.23秒", "dashGuard", .23],
      ["drift", "余速", "ダッシュ後に短時間、移動速度 +17%", "dashHaste", .17],
      ["blade-dash", "抜け斬り", "出撃直後からダッシュで敵を斬れる", "dashAttack", 1],
      ["flow", "活力走法", "ダッシュ時にライフを3回復", "dashHeal", 3],
      ["pace-advanced", "軽装", "出撃時の移動速度 +5", "move", 5],
      ["lunge-advanced", "長い踏み込み", "ダッシュの持続が0.014秒延長", "dashTime", .014],
      ["drift-advanced", "加速の維持", "ダッシュ後の移動速度をさらに4.5%強化", "dashHaste", .045],
      ["kickoff-advanced", "強い蹴り出し", "ダッシュの移動速度をさらに強化", "dashSpeed", .2],
      ["pace-veteran", "素早い足運び", "出撃時の移動速度 +4", "move", 4],
      ["lunge-master", "駆け抜け", "ダッシュの持続がさらに0.014秒延長", "dashTime", .014],
      ["drift-master", "韋駄天", "ダッシュ後の移動速度をさらに3.5%強化", "dashHaste", .035],
      ["kickoff-master", "神速の始動", "ダッシュの移動速度をさらに強化", "dashSpeed", .14]
    ] },
    { name: "技術", color: "#c6b3ff", skills: [
      ["discipline", "技の構え", "役職スキルの再使用間隔を12%短縮", "roleRecharge", .12],
      ["mastery", "役職の熟練", "役職スキルのダメージ +18%", "roleDamage", .18],
      ["attune", "能力の調律", "装備した特殊能力の再使用間隔を12%短縮", "powerRecharge", .12],
      ["overload", "能力増幅", "装備した特殊能力のダメージ +20%", "powerDamage", .20],
      ["meditate", "奥義の集中", "必殺技の再使用間隔を13%短縮", "ultimateRecharge", .13],
      ["cataclysm", "奥義の極み", "必殺技のダメージ +21%", "ultimateDamage", .21],
      ["aura", "奥義の加護", "必殺技発動時にダメージを防ぐ時間 +0.5秒", "ultimateGuard", .50],
      ["binding", "拘束技法", "特殊能力による足止めが40%長く続く", "statusTime", .40],
      ["role-damage-advanced", "技の練磨", "役職スキルのダメージ +10%", "roleDamage", .1],
      ["power-damage-advanced", "能力の錬成", "装備した特殊能力のダメージ +11%", "powerDamage", .11],
      ["role-recharge-advanced", "技の切り替え", "役職スキルの再使用間隔をさらに7%短縮", "roleRecharge", .07],
      ["power-recharge-advanced", "能力の回転", "装備した特殊能力の再使用間隔をさらに6%短縮", "powerRecharge", .06],
      ["ultimate-damage-advanced", "必殺の鍛錬", "必殺技のダメージ +13%", "ultimateDamage", .13],
      ["binding-advanced", "足止めの極意", "特殊能力による足止めがさらに20%長く続く", "statusTime", .2],
      ["ultimate-recharge-advanced", "奥義の継承", "必殺技の再使用間隔をさらに8%短縮", "ultimateRecharge", .08],
      ["ultimate-guard-advanced", "奥義の守り", "必殺技発動時にダメージを防ぐ時間 +0.3秒", "ultimateGuard", .3]
    ] },
    { name: "相棒", color: "#a7e5f8", skills: [
      ["greet", "出撃の合図", "攻撃するペットの初回攻撃が0.65秒早まる", "petOpen", .65],
      ["rhythm", "息の合う相棒", "ペットの攻撃間隔を12%短縮", "petCycle", .12],
      ["scope", "広い見張り", "ペットの攻撃範囲 +7ドット", "petRadius", 7],
      ["claws", "相棒の鍛錬", "ペットの攻撃ダメージ +21%", "petDamage", .21],
      ["bond", "癒やしの絆", "ペットの攻撃が当たるとライフ +4", "petHeal", 4],
      ["pace-break", "連携足止め", "ペットの攻撃で敵の足を止める時間 +0.38秒", "petStun", .38],
      ["find", "戦利品の嗅覚", "ペットを連れていると獲得コイン +7.5%", "petCoin", .075],
      ["chorus", "共鳴", "ペットの3回目の攻撃が広範囲に広がる", "petEcho", 1],
      ["pet-open-advanced", "待機命令", "攻撃するペットの初回攻撃がさらに0.22秒早まる", "petOpen", .22],
      ["pet-scope-advanced", "見張りの強化", "ペットの攻撃範囲 +6ドット", "petRadius", 6],
      ["pet-rhythm-advanced", "連携の呼吸", "ペットの攻撃間隔をさらに6.5%短縮", "petCycle", .065],
      ["pet-claws-advanced", "攻撃の訓練", "ペットの攻撃ダメージ +12%", "petDamage", .12],
      ["pet-pace-advanced", "追い込み訓練", "ペットの攻撃で敵の足を止める時間 +0.14秒", "petStun", .14],
      ["pet-bond-advanced", "深い絆", "ペットの攻撃が当たるとライフをさらに2回復", "petHeal", 2],
      ["pet-find-advanced", "探索の達人", "ペットを連れていると獲得コイン +3.5%", "petCoin", .035],
      ["pet-damage-master", "連携の極意", "ペットの攻撃ダメージ +9%", "petDamage", .09]
    ] },
    { name: "補給", color: "#f4d99b", skills: [
      ["study", "実戦記録", "撃破で得る経験値 +13%", "xp", .13],
      ["pay", "撃破報酬", "獲得コイン +5.8%", "coin", .058],
      ["chief-study", "強敵の研究", "中ボス・本ボスの経験値 +33%", "chiefXp", .33],
      ["scorebook", "戦果報告", "撃破スコア +12%", "score", .12],
      ["spare", "予備キット", "出撃時に回復キットを1個追加", "openingKit", 1],
      ["preparation", "周到な準備", "出撃時に戦闘用の強化ポイント +1", "openingPoint", 1],
      ["recovery", "成長の活力", "戦闘中にレベルが上がるたびにライフ +8", "levelHeal", 8],
      ["surge", "飛躍の加護", "戦闘中のレベルアップ直後、0.7秒間ダメージを防ぐ", "levelGuard", .7],
      ["study-advanced", "戦術ノート", "撃破で得る経験値 +7%", "xp", .07],
      ["pay-advanced", "追加手当", "獲得コイン +2.7%", "coin", .027],
      ["chief-study-advanced", "討伐記録", "ボスの経験値 +17%", "chiefXp", .17],
      ["scorebook-advanced", "作戦の成果", "撃破スコア +8%", "score", .08],
      ["recovery-advanced", "成長の回復", "戦闘中にレベルが上がるたびにライフ +5", "levelHeal", 5],
      ["preparation-advanced", "出撃前訓練", "出撃時に戦闘用の強化ポイントをさらに1つ追加", "openingPoint", 1],
      ["surge-advanced", "成長の盾", "戦闘中のレベルアップ直後にダメージを防ぐ時間 +0.35秒", "levelGuard", .35],
      ["supply-aid-advanced", "救急品の補充", "回復キットの回復量 +5", "kitHeal", 5]
    ] }
  ];

  const prerequisites = [[], [0], [0], [1], [2], [3], [4], [5, 6], [7], [7], [8], [9], [10], [11], [12], [13]];
  const costs = [1, 1, 1, 2, 2, 3, 3, 4, 3, 3, 4, 4, 5, 5, 6, 6];
  const rows = [
    { path: "root", indices: [0] },
    { path: "fork", indices: [1, 2] },
    { path: "parallel", indices: [3, 4] },
    { path: "parallel", indices: [5, 6] },
    { path: "join", indices: [7] },
    { path: "fork", indices: [8, 9] },
    { path: "parallel", indices: [10, 11] },
    { path: "parallel", indices: [12, 13] },
    { path: "parallel", indices: [14, 15] }
  ];
  const branches = paths.map((path) => ({
    ...path,
    skills: path.skills.map(([id, name, detail, stat, amount], index) => ({
      id, name, detail, stat, amount, cost: costs[index],
      needs: prerequisites[index].map((parent) => path.skills[parent][0])
    }))
  }));
  const catalog = branches.flatMap((branch) => branch.skills);
  const known = new Map(catalog.map((node) => [node.id, node]));
  const base = Object.fromEntries(catalog.map(({ stat }) => [stat, 0]));

  function natural(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function earned(progress) {
    return starterPoints + Math.floor(progress.kills / defeatsPerPoint) + progress.bossPoints;
  }

  function points(progress) {
    const spent = progress.learned.reduce((total, id) => total + (known.get(id)?.cost || 0), 0);
    return earned(progress) - spent;
  }

  function restore(data) {
    const progress = { kills: natural(data?.kills), bossPoints: natural(data?.bossPoints), learned: [] };
    const requested = new Set(Array.isArray(data?.learned) ? data.learned : []);
    let remaining = earned(progress);
    for (const node of catalog) {
      if (requested.has(node.id) && remaining >= node.cost && node.needs.every((id) => progress.learned.includes(id))) {
        progress.learned.push(node.id);
        remaining -= node.cost;
      }
    }
    return progress;
  }

  function purchase(progress, id) {
    const node = known.get(id);
    if (!node || progress.learned.includes(id) || points(progress) < node.cost) return false;
    if (!node.needs.every((required) => progress.learned.includes(required))) return false;
    progress.learned.push(id);
    return true;
  }

  function modifiers(progress) {
    const values = { ...base };
    for (const id of progress.learned) {
      const { stat, amount } = known.get(id);
      values[stat] += amount;
    }
    return values;
  }

  function mount(read, buy) {
    const screen = byId("skill-screen");
    const graph = byId("skill-graph");
    const action = byId("learn-skill");
    const feedback = byId("skill-feedback");
    let branchIndex = 0;
    let selected = branches[branchIndex].skills[0];

    const tabs = branches.map((branch, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tool";
      button.style.setProperty("--branch-color", branch.color);
      button.addEventListener("click", () => {
        branchIndex = index;
        selected = branch.skills.find((node) => !read().learned.includes(node.id)) || branch.skills[0];
        feedback.textContent = "";
        render();
      });
      byId("skill-tabs").append(button);
      return button;
    });

    function state(node, progress) {
      if (progress.learned.includes(node.id)) return "learned";
      return node.needs.every((id) => progress.learned.includes(id)) ? "available" : "locked";
    }

    function updateBadge() {
      byId("home-skill-points").textContent = number.format(points(read()));
    }

    function render() {
      const progress = read();
      const branch = branches[branchIndex];
      const available = points(progress);
      updateBadge();
      screen.style.setProperty("--branch-color", branch.color);
      byId("skill-points").textContent = number.format(available);
      byId("skill-summary").textContent = progress.learned.length + " / " + catalog.length
        + " 習得　／　累計撃破 " + number.format(progress.kills) + "体";
      tabs.forEach((button, index) => {
        const current = branches[index];
        const learned = current.skills.filter((node) => progress.learned.includes(node.id)).length;
        button.textContent = current.name + " " + learned + "/" + current.skills.length;
        button.setAttribute("aria-pressed", index === branchIndex);
      });

      graph.replaceChildren(...rows.map(({ path, indices }) => {
        const row = document.createElement("div");
        row.className = "tree-row";
        row.dataset.path = path;
        for (const index of indices) {
          const node = branch.skills[index];
          const button = document.createElement("button");
          button.className = "skill-node";
          button.type = "button";
          button.dataset.skill = node.id;
          button.dataset.state = state(node, progress);
          button.setAttribute("aria-pressed", node === selected);
          const title = document.createElement("strong");
          title.textContent = node.name;
          const badge = document.createElement("small");
          badge.textContent = button.dataset.state === "learned" ? "習得済み" : node.cost + "ポイント" + (button.dataset.state === "locked" ? "・未解放" : "");
          button.append(title, badge);
          button.addEventListener("click", () => {
            selected = node;
            feedback.textContent = "";
            for (const card of graph.querySelectorAll(".skill-node")) {
              card.setAttribute("aria-pressed", card === button);
            }
            renderDetail(read());
          });
          row.append(button);
        }
        return row;
      }));
      renderDetail(progress);
    }

    function renderDetail(progress) {
      const current = state(selected, progress);
      byId("selected-skill").textContent = selected.name;
      byId("selected-effect").textContent = selected.detail + "。";
      const missing = selected.needs.filter((id) => !progress.learned.includes(id));
      byId("selected-condition").textContent = current === "learned" ? "習得済み。次の出撃に反映されます。"
        : missing.length ? "先に習得するスキル　" + missing.map((id) => known.get(id).name).join("、")
        : points(progress) < selected.cost ? "ポイントが不足しています。" : selected.cost + "ポイント消費します。";
      action.disabled = current !== "available" || points(progress) < selected.cost;
      action.textContent = current === "learned" ? "習得済み" : "習得する";
    }

    function refresh() {
      feedback.textContent = "";
      render();
    }
    action.addEventListener("click", () => {
      if (!buy(selected.id)) return;
      feedback.textContent = selected.name + " を習得しました。";
      render();
      graph.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    });

    updateBadge();
    return { updateBadge, refresh };
  }

  window.deadRushTraining = { restore, purchase, modifiers, mount };
})();
