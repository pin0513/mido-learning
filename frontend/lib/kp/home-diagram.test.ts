import assert from "node:assert/strict";
import test from "node:test";
import { buildIndexes, loadCatalog } from "../content/catalog";
import { buildHomeDiagram } from "./home-diagram";
import { publicDisciplineIds } from "./home-public";
import { routeWires } from "./home-wires";

// B21 發布 ph.parts@es 後，改用它的下一階草稿 ph.feedback@jh；B22 發布 ph.feedback@jh 後，改用仍是草稿的 ph.science@sh；B23 發布哲學 sh 7 點後，改用仍是草稿的 ph.philsci@uni、ph.formal@uni。
// B24 發布哲學 uni 6 點後，這裡的哲學標題與代號也都已發布。它們只用在「只開專案管理」的檢查（沒開的學門不進圖），跟是不是草稿無關，所以照舊保留（數學的本來就是已發布標題）。
const DRAFT_TITLES = [
  "研究設計與科學方法的限制",
  "規律與關係",
  "用字母代表數：方程式",
  "形式邏輯與論證分析",
  "統計推論：用機率檢核說法",
  "從平均變化率到瞬間變化率",
  // B19 發布 pm.cpm@sh 後改用仍是草稿的大學點；B20 專案管理全部發布，改用哲學的大學草稿。
  "知識論與不確定性",
];

// B20：原本的 pm.business、pm.schedule 已發布，改用哲學草稿 ph.epistem、ph.aimind。B21：ph.parts@es 已發布，改用 ph.feedback。B22：ph.feedback@jh 已發布，改用 ph.science。B23：ph.science、ph.bias 已發布，改用 ph.philsci、ph.formal。
const DRAFT_SLUGS = ["ph.epistem", "ph.philsci", "ph.formal", "ma.pattern", "ma.algebra", "ma.stats", "ma.rate", "ph.aimind"];

// 已發布的點才有頁面連結：ph.reason@es，B11 發布的數學 es／jh 12 點，B12 發布的數學 sh 7 點，B13 發布的數學 uni 7 點，B14 發布的資訊與 AI es／jh 12 點，B15 發布的資訊與 AI sh 7 點，B16 發布的資訊與 AI uni 6 點，以及 B17 發布的專案管理 es 5 點（專案管理的點另外在第一個測試逐一檢查），B21 發布的哲學 es 5 點，B22 發布的哲學 jh 6 點，B23 發布的哲學 sh 7 點。
const PUBLISHED = new Set([
  "ph.reason@es", "ph.question@es", "ph.fact@es", "ph.know@es", "ph.fair@es", "ph.parts@es", "ph.cause@es", "ph.duty@es",
  "ph.argument@jh", "ph.fallacy@jh", "ph.evidence@jh", "ph.feedback@jh", "ph.hypothesis@jh", "ph.ethics@jh", "ph.counterfact@jh", "ph.doallow@jh",
  "ph.logic@sh", "ph.science@sh", "ph.tok@sh", "ph.bias@sh", "ph.aijudge@sh", "ph.systems@sh", "ph.ethicstheory@sh", "ph.norm@sh", "ph.freewill@sh", "ph.paternal@sh",
  "ph.epistem@uni", "ph.philsci@uni", "ph.formal@uni", "ph.applied@uni", "ph.complex@uni", "ph.aimind@uni", "ph.moralluck@uni", "ph.collective@uni",
  "ma.number@es", "ma.pattern@es", "ma.data@es", "ma.measure@es", "ma.shape@es", "ma.fraction@es",
  "ma.algebra@jh", "ma.coord@jh", "ma.prob@jh", "ma.pythag@jh", "ma.quadratic@jh", "ma.similar@jh",
  "ma.function@sh", "ma.proof@sh", "ma.rate@sh", "ma.sequence@sh", "ma.stats@sh", "ma.trig@sh", "ma.vector@sh",
  "ma.beauty@uni", "ma.derivative@uni", "ma.diffeq@uni", "ma.integral@uni", "ma.limit@uni", "ma.linalg@uni", "ma.probmodel@uni",
  "it.blocks@es", "it.data@es", "it.machine@es", "it.pattern@es", "it.safe@es", "it.steps@es",
  "it.algo@jh", "it.datatable@jh", "it.media@jh", "it.mlbasic@jh", "it.network@jh", "it.prog@jh",
  "it.analysis@sh", "it.build@sh", "it.ds@sh", "it.ethics@sh", "it.llm@sh", "it.ml@sh", "it.security@sh",
  "it.aisys@uni", "it.creative@uni", "it.governance@uni", "it.hcai@uni", "it.nn@uni", "it.swe@uni",
  "pm.goal@es", "pm.planb@es", "pm.retro@es", "pm.roles@es", "pm.sequence@es",
]);

test("四個學門都有學段總圖，專案管理 26 步全部已發布", () => {
  const model = buildHomeDiagram(loadCatalog());
  assert.deepEqual(publicDisciplineIds(), ["pm-leadership", "philosophy", "math", "it-ai"]);
  assert.deepEqual(
    model.disciplines.map((item) => [item.id, item.ready]),
    [
      ["pm-leadership", true],
      ["philosophy", true],
      ["math", true],
      ["it-ai", true],
    ],
  );
  assert.equal(model.defaultDisciplineId, "pm-leadership");
  const pm = model.diagrams.find((item) => item.id === "pm-leadership");
  assert.ok(pm);
  // B17 發布專案管理 es 5 點後，國小多了目標、分工、回顧、先後、B 計畫五步；B18 發布 jh 5 點後，國中多了甘特圖、專案、風險、會議、領導五步；B19 發布 sh 5 點後，高中多了敏捷、要徑、利害關係人、衝突、情境領導五步；B20 發布 uni 5 點後，大學多了商業論證、複雜性、AI 協作、組織行為、排程五步，專案管理 24 點全部畫出。
  assert.deepEqual(
    pm.nodes.map((node) => node.title),
    [
      "目標：我們想完成什麼？", "大事拆成小事", "分工與說到做到", "隊長怎麼讓大家一起努力？", "帶頭的人要做什麼？", "回顧：哪裡好、哪裡可以更好", "先做什麼、後做什麼", "如果下雨怎麼辦？",
      "甘特圖與里程碑", "什麼是「專案」？", "風險：可能性 × 影響", "團隊溝通與會議", "領導是行為，不是職位",
      "時間、金錢、品質的取捨",
      "敏捷與迭代", "WBS 與三點估算", "要徑：決定專案長度的那條路", "利害關係人", "衝突與協商", "情境領導",
      "商業論證與專案治理", "複雜性與不確定性", "決策、倫理與 AI 協作", "組織行為與心理安全感", "排程與資源最佳化",
      "實獲值管理（EVM）",
    ],
  );
  for (const node of pm.nodes) assert.equal(node.pageHref, `/kp/${node.id.replace("@", "/")}`, node.id);
  const pmNode = (id: string) => {
    const found = pm.nodes.find((node) => node.id === id);
    assert.ok(found, id);
    return found;
  };
  assert.equal(pmNode("pm.triangle@jh").question, "如果預算砍一半，你會犧牲時間還是品質？為什麼？");
  assert.match(pmNode("pm.triangle@jh").idea, /範疇/);
  assert.match(pmNode("pm.estimate@sh").idea, /PERT/);
  assert.match(pmNode("pm.evm@uni").idea, /CPI=EV\/AC/);
  assert.equal(pmNode("pm.estimate@sh").pageHref, "/kp/pm.estimate/sh");
  assert.deepEqual(
    pmNode("pm.breakdown@es").prerequisites.map((item) => item.title),
    ["目標：我們想完成什麼？"],
  );
  assert.deepEqual(
    pmNode("pm.triangle@jh").prerequisites.map((item) => item.title),
    ["什麼是「專案」？", "先做什麼、後做什麼"],
  );
  assert.deepEqual(pmNode("pm.lead@jh").prerequisites.map((item) => item.title), ["團隊溝通與會議", "帶頭的人要做什麼？", "隊長怎麼讓大家一起努力？"]);
  assert.equal(pmNode("pm.gantt@jh").next?.title, "要徑：決定專案長度的那條路");
  assert.deepEqual(pmNode("pm.cpm@sh").prerequisites.map((item) => item.title), ["甘特圖與里程碑", "WBS 與三點估算"]);
  assert.deepEqual(pmNode("pm.conflict@sh").prerequisites.map((item) => item.title), ["團隊溝通與會議", "利害關係人"]);
  assert.deepEqual(pmNode("pm.agile@sh").prerequisites.map((item) => item.title), ["回顧：哪裡好、哪裡可以更好", "甘特圖與里程碑"]);
  assert.equal(pmNode("pm.stakeholder@sh").pageHref, "/kp/pm.stakeholder/sh");
  assert.deepEqual(pmNode("pm.business@uni").prerequisites.map((item) => item.title), ["利害關係人", "時間、金錢、品質的取捨"]);
  assert.deepEqual(pmNode("pm.aiteam@uni").prerequisites.map((item) => item.title), ["商業論證與專案治理", "複雜性與不確定性"]);
  assert.deepEqual(pmNode("pm.evm@uni").prerequisites.map((item) => item.title), ["WBS 與三點估算", "排程與資源最佳化"]);
  assert.equal(pmNode("pm.org@uni").pageHref, "/kp/pm.org/uni");
  assert.deepEqual(
    pm.edges.map((edge) => `${edge.kind}:${edge.from}->${edge.to}`).sort(),
    [
      "ext:pm.retro@es->pm.team@jh",
      "ext:pm.risk@jh->pm.agile@sh",
      "ext:pm.team@jh->pm.agile@sh",
      "pre:pm.agile@sh->pm.complexity@uni",
      "pre:pm.breakdown@es->pm.estimate@sh",
      "pre:pm.breakdown@es->pm.roles@es",
      "pre:pm.breakdown@es->pm.sequence@es",
      "pre:pm.business@uni->pm.aiteam@uni",
      "pre:pm.complexity@uni->pm.aiteam@uni",
      "pre:pm.conflict@sh->pm.org@uni",
      "pre:pm.cpm@sh->pm.schedule@uni",
      "pre:pm.estimate@sh->pm.cpm@sh",
      "pre:pm.estimate@sh->pm.evm@uni",
      "pre:pm.estimate@sh->pm.schedule@uni",
      "pre:pm.gantt@jh->pm.agile@sh",
      "pre:pm.gantt@jh->pm.cpm@sh",
      "pre:pm.goal@es->pm.breakdown@es",
      "pre:pm.goal@es->pm.project@jh",
      "pre:pm.lead@jh->pm.style@sh",
      "pre:pm.captain@es->pm.lead@jh",
      "pre:pm.leader@es->pm.lead@jh",
      "pre:pm.planb@es->pm.risk@jh",
      "pre:pm.roles@es->pm.captain@es",
      "pre:pm.roles@es->pm.leader@es",
      "pre:pm.project@jh->pm.stakeholder@sh",
      "pre:pm.project@jh->pm.triangle@jh",
      "pre:pm.retro@es->pm.agile@sh",
      "pre:pm.risk@jh->pm.complexity@uni",
      "pre:pm.roles@es->pm.retro@es",
      "pre:pm.roles@es->pm.team@jh",
      "pre:pm.schedule@uni->pm.evm@uni",
      "pre:pm.sequence@es->pm.gantt@jh",
      "pre:pm.sequence@es->pm.planb@es",
      "pre:pm.sequence@es->pm.triangle@jh",
      "pre:pm.stakeholder@sh->pm.business@uni",
      "pre:pm.stakeholder@sh->pm.conflict@sh",
      "pre:pm.style@sh->pm.org@uni",
      "pre:pm.team@jh->pm.conflict@sh",
      "pre:pm.team@jh->pm.lead@jh",
      "pre:pm.team@jh->pm.stakeholder@sh",
      "pre:pm.triangle@jh->pm.business@uni",
      "pre:pm.triangle@jh->pm.estimate@sh",
    ].sort(),
  );
  const estimate = pmNode("pm.estimate@sh");
  assert.deepEqual(
    estimate.prerequisites.map((item) => item.title),
    ["大事拆成小事", "時間、金錢、品質的取捨"],
  );
  assert.equal(estimate.next?.title, "實獲值管理（EVM）");
  assert.deepEqual(estimate.also, ["哲學", "數學"]);
  for (const id of ["philosophy", "math", "it-ai"]) {
    const diagram = model.diagrams.find((item) => item.id === id);
    assert.ok(diagram);
    assert.ok(diagram.nodes.length > 4, id);
    for (const stage of ["es", "jh", "sh", "uni"]) {
      assert.ok(diagram.nodes.some((node) => node.stageId === stage), `${id} ${stage}`);
    }
    for (const node of diagram.nodes) {
      assert.ok(node.question.length > 0, node.id);
      const href = PUBLISHED.has(node.id) ? `/kp/${node.id.replace("@", "/")}` : null;
      assert.equal(node.pageHref, href, node.id);
    }
    assert.ok(diagram.edges.some((edge) => edge.kind === "pre"), id);
    assert.ok(diagram.edges.some((edge) => edge.kind === "ext"), id);
  }
  const blob = JSON.stringify(model);
  assert.equal(blob.includes("城市"), false);
  // B19 時這裡檢查專案管理 uni 草稿的標題不進總圖；B20 專案管理 24 點全部發布，改成檢查 24 點都畫出來、每點都有頁面。草稿不進圖的檢查在下一個測試（只開專案管理時，用哲學、數學草稿的標題和代號）。
  assert.equal(pm.nodes.length, 26);
  assert.ok(pm.nodes.every((node) => node.pageHref !== null), "pm 26 點都有頁面");
});

test("目前任務連到已畫出來的跨學門，沒畫的不帶標題", () => {
  const model = buildHomeDiagram(loadCatalog());
  assert.ok(model.task);
  assert.equal(model.task.title, "拆解與估算");
  assert.equal(model.task.steps.length, 4);
  assert.deepEqual(
    model.task.uses.map((item) => item.mention),
    ["哲學", "數學"],
  );
  const crosses = model.task.steps.flatMap((step) => step.crosses);
  const parts = crosses.find((cross) => cross.title === "部分與整體");
  const pattern = crosses.find((cross) => cross.title === "規律與關係");
  assert.ok(parts);
  assert.equal(parts.label, "哲學");
  assert.equal(parts.href, "/?d=philosophy&kp=ph.parts%40es");
  assert.ok(pattern);
  assert.equal(pattern.label, "數學");
  assert.equal(pattern.href, "/?d=math&kp=ma.pattern%40es");
  assert.equal(crosses.some((cross) => cross.label.includes("準備中")), false);

  const hidden = buildHomeDiagram(loadCatalog(), ["pm-leadership"]);
  assert.equal(hidden.disciplines.find((item) => item.id === "math")?.ready, false);
  assert.equal(hidden.diagrams.find((item) => item.id === "math")?.nodes.length, 0);
  const hiddenCrosses = hidden.task?.steps.flatMap((step) => step.crosses) ?? [];
  assert.ok(hiddenCrosses.some((cross) => cross.label === "數學 · 準備中"));
  assert.ok(hiddenCrosses.every((cross) => cross.title === null && cross.href === null));
  const blob = JSON.stringify(hidden);
  for (const title of DRAFT_TITLES) assert.equal(blob.includes(title), false, title);
  for (const slug of DRAFT_SLUGS) assert.equal(blob.includes(slug), false, slug);
  assert.equal(blob.includes("城市"), false);
  assert.equal(blob.includes("示意"), false);
});

test("虛線只拿掉實線已經到得了的，實線保持原樣", () => {
  const model = buildHomeDiagram(loadCatalog());
  const count = (id: string, kind: "pre" | "ext") =>
    model.diagrams.find((item) => item.id === id)?.edges.filter((edge) => edge.kind === kind).length ?? -1;
  // B17：pm.sequence@es 發布後，pm.breakdown@es 經 pm.sequence@es 用實線就到得了 pm.triangle@jh，主線那條虛線因此拿掉。
  // B18：國中 5 點發布後多 6 條實線；pm.reflect 路線的 pm.retro@es → pm.team@jh 不是先備（pm.team@jh 的先備是 pm.roles@es），實線也到不了，畫成虛線。
  // B19：高中 5 點發布後多 9 條實線；pm.risk 與 pm.reflect 路線接到 pm.agile@sh，但 pm.risk@jh、pm.team@jh 都不是它的先備（先備是 pm.retro@es、pm.gantt@jh），實線到不了，各畫一條虛線。
  // B20：大學 5 點發布後多 11 條實線（每點 2 條先備，加上 pm.schedule@uni → pm.evm@uni），虛線不變。
  assert.equal(count("pm-leadership", "pre"), 39);
  assert.equal(count("pm-leadership", "ext"), 3);
  const pm = model.diagrams.find((item) => item.id === "pm-leadership");
  assert.ok(pm);
  assert.equal(pm.edges.some((edge) => edge.from === "pm.breakdown@es" && edge.to === "pm.triangle@jh"), false);
  assert.equal(count("philosophy", "pre"), 46);
  assert.equal(count("philosophy", "ext"), 2);
  assert.equal(count("math", "pre"), 38);
  assert.equal(count("math", "ext"), 2);
  assert.equal(count("it-ai", "pre"), 37);
  assert.equal(count("it-ai", "ext"), 2);
  const math = model.diagrams.find((item) => item.id === "math");
  assert.ok(math);
  assert.equal(math.edges.some((edge) => edge.kind === "ext" && edge.from === "ma.number@es" && edge.to === "ma.quadratic@jh"), false);
  assert.equal(math.edges.some((edge) => edge.kind === "pre" && edge.from === "ma.pattern@es"), true);
});

test("主線只把相鄰的點往下連，跳過的先學不畫成一排垂直線", () => {
  const nodes = [
    { id: "pm.breakdown@es", x: 180, y: 40 },
    { id: "pm.triangle@jh", x: 180, y: 140 },
    { id: "pm.estimate@sh", x: 180, y: 240 },
    { id: "pm.evm@uni", x: 180, y: 340 },
  ];
  const edges = [
    { from: "pm.breakdown@es", to: "pm.triangle@jh", kind: "ext" as const },
    { from: "pm.triangle@jh", to: "pm.estimate@sh", kind: "pre" as const },
    { from: "pm.estimate@sh", to: "pm.evm@uni", kind: "pre" as const },
    { from: "pm.breakdown@es", to: "pm.estimate@sh", kind: "pre" as const },
  ];
  const { paths, joints } = routeWires(nodes, edges, "pm.estimate@sh");
  assert.equal(paths.length, 3);
  assert.equal(joints.length, 0);
  assert.equal(paths.some((path) => path.d.includes(" H ")), false);
  assert.equal(paths[0].kind, "link");
  assert.equal(paths[0].head, false);
  assert.equal(paths[0].tone, "dim");
  assert.equal(paths[1].kind, "pre");
  assert.equal(paths[1].head, true);
  assert.equal(paths[1].tone, "hi");
  assert.equal(paths[2].kind, "pre");
  assert.equal(paths[2].head, true);
  assert.equal(paths[2].tone, "hi");
  const blocked = routeWires(nodes, edges, null, { avoid: [{ left: 160, top: 150, right: 200, bottom: 230 }] });
  assert.equal(blocked.paths.length, 2);
  assert.equal(blocked.paths.some((path) => path.d.includes("V 224")), false);
  const split = routeWires(
    [
      { id: "a", x: 180, y: 40 },
      { id: "b", x: 180, y: 300 },
    ],
    [],
    null,
    { avoid: [{ left: 0, top: 140, right: 400, bottom: 180 }] },
  );
  assert.equal(split.paths.length, 2);
  assert.equal(split.paths[0].head, false);
  assert.equal(split.paths[1].head, false);
  assert.equal(split.paths[1].kind, "link");
  const claimed = routeWires(
    [
      { id: "a", x: 180, y: 40 },
      { id: "b", x: 180, y: 300 },
    ],
    [{ from: "a", to: "b", kind: "pre" }],
    null,
    { avoid: [{ left: 0, top: 140, right: 400, bottom: 180 }] },
  );
  assert.equal(claimed.paths[0].head, false);
  assert.equal(claimed.paths[1].head, true);
  assert.equal(claimed.paths[1].kind, "pre");
  assert.ok(split.paths.every((path) => !path.d.includes(" H ")));
});

test("先學的點都排在依賴它的點上面", () => {
  const model = buildHomeDiagram(loadCatalog());
  const stageRank: Record<string, number> = { es: 0, jh: 1, sh: 2, uni: 3 };
  for (const diagram of model.diagrams) {
    const index = new Map(diagram.nodes.map((node, position) => [node.id, position]));
    let previousRank = -1;
    for (const node of diagram.nodes) {
      const rank = stageRank[node.stageId] ?? 0;
      assert.ok(rank >= previousRank, `${diagram.id} ${node.id} 學段往回`);
      previousRank = rank;
    }
    for (const edge of diagram.edges) {
      if (edge.kind !== "pre") continue;
      const from = index.get(edge.from);
      const to = index.get(edge.to);
      assert.ok(from !== undefined && to !== undefined, `${diagram.id} ${edge.from}->${edge.to}`);
      assert.ok(from < to, `${diagram.id} ${edge.from} 應該在 ${edge.to} 上面`);
    }
  }
  const math = model.diagrams.find((item) => item.id === "math");
  assert.ok(math);
  const at = (stage: string) => math.nodes.filter((node) => node.stageId === stage).map((node) => node.title);
  const elementary = at("es");
  const junior = at("jh");
  assert.ok(elementary.indexOf("數感：大概有多少？") < elementary.indexOf("分數：把一個東西平分"));
  assert.ok(elementary.indexOf("數感：大概有多少？") < elementary.indexOf("規律與關係"));
  assert.ok(elementary.indexOf("數感：大概有多少？") < elementary.indexOf("測量與單位"));
  assert.ok(junior.indexOf("用字母代表數：方程式") < junior.indexOf("坐標與直線"));
  assert.ok(junior.indexOf("坐標與直線") < junior.indexOf("二次函數與拋物線"));
});

test("溝通與解決問題預設不進學門切換，打開後口語表達全線、同理與解題全線發布", () => {
  const closed = buildHomeDiagram(loadCatalog());
  assert.equal(closed.disciplines.some((item) => item.id === "soft-skills" || item.id === "language"), false);
  assert.equal(closed.branches.length, 0);
  const blob = JSON.stringify(closed);
  assert.equal(blob.includes("說話讓人聽得清楚"), false);
  assert.equal(blob.includes("說出感覺：我覺得……因為……"), false);

  const open = buildHomeDiagram(loadCatalog(), publicDisciplineIds(), true);
  assert.deepEqual(
    open.disciplines.map((item) => item.id),
    ["pm-leadership", "philosophy", "math", "it-ai", "language", "soft-skills"],
  );
  assert.equal(open.disciplines.find((item) => item.id === "language")?.ready, false);
  assert.equal(open.disciplines.find((item) => item.id === "language")?.title, "語文");
  assert.deepEqual(open.branches.map((item) => [item.id, item.ready]), [
    ["talk", true],
    ["emp", true],
    ["solve", true],
  ]);
  const talk = open.diagrams.find((item) => item.branchId === "talk");
  assert.ok(talk);
  assert.deepEqual(talk.nodes.map((node) => node.id), [
    "sk.voice@es", "sk.point@es", "sk.showtell@es", "sk.trade@es", "sk.kindlaugh@es",
    "sk.audience@jh", "sk.speech@jh", "sk.discuss@jh", "sk.pitch@jh", "sk.roomread@jh",
    "sk.consensus@sh", "sk.present@sh", "sk.qa@sh", "sk.batna@sh", "sk.setup@sh",
    "sk.persuade@uni", "sk.facilitate@uni", "sk.deal@uni", "sk.fairsale@uni", "sk.wit@uni",
  ]);
  assert.equal(talk.nodes.every((node) => node.pageHref?.startsWith("/kp/sk.")), true);
  const point = talk.nodes.find((node) => node.id === "sk.point@es");
  assert.ok(point);
  assert.equal(point.priors.some((prior) => prior.label.includes("說出理由") && prior.href), true);
  assert.equal(point.priors.some((prior) => prior.href == null && prior.label.startsWith("準備中")), false);
  // B25 發布 sk.listen@es 後，sk.discuss@jh 的先學變成可點的連結；仍是草稿的先學（sk.mediate@uni）照舊只寫「準備中」。B28 發布 sk.mediate@uni 後，這條線已沒有草稿先學。
  const discuss = talk.nodes.find((node) => node.id === "sk.discuss@jh");
  assert.ok(discuss);
  assert.ok(discuss.priors.some((prior) => prior.label.startsWith("專心聽，再說回來") && prior.href?.includes("kp=sk.listen%40es")));
  assert.equal(discuss.priors.some((prior) => prior.label.includes("準備中")), false);
  // B27 發布 sk.hardtalk@sh 後，sk.facilitate@uni 的先學全部已發布，變成可點的連結；「準備中」不能點改在下面的合成測試查。
  const facilitate = talk.nodes.find((node) => node.id === "sk.facilitate@uni");
  assert.ok(facilitate);
  assert.ok(facilitate.priors.some((prior) => prior.label.startsWith("困難對話") && prior.href?.includes("kp=sk.hardtalk%40sh")));
  assert.equal(facilitate.priors.some((prior) => prior.href == null), false);
  // B25：同理與解題各發布 3 個國小點。B26：再各發布 3 個國中點。B27：再各發布 3 個高中點，排在國中點之後；大學仍是草稿，不進圖。B28：再各發布 2 個大學點，排在高中點之後（SOFT_ORDER）。
  const emp = open.diagrams.find((item) => item.branchId === "emp");
  const solve = open.diagrams.find((item) => item.branchId === "solve");
  assert.deepEqual(emp?.nodes.map((node) => node.id), [
    "sk.feelings@es", "sk.listen@es", "sk.otherside@es", "sk.empmap@jh", "sk.imsg@jh", "sk.nvc@jh",
    "sk.hardtalk@sh", "sk.interview@sh", "sk.feedback@sh",
    "sk.coach@uni", "sk.mediate@uni",
  ]);
  assert.deepEqual(solve?.nodes.map((node) => node.id), [
    "sk.problem@es", "sk.why5@es", "sk.polya@es", "sk.pdca@jh", "sk.issuetree@jh", "sk.fishbone@jh",
    "sk.rootcause@sh", "sk.decide@sh", "sk.design@sh",
    "sk.a3@uni", "sk.hypo@uni",
  ]);
  assert.equal([...(emp?.nodes ?? []), ...(solve?.nodes ?? [])].every((node) => node.pageHref?.startsWith("/kp/sk.")), true);
  const openBlob = JSON.stringify(open);
  assert.equal(openBlob.includes("說出感覺：我覺得……因為……"), true);
  assert.equal(openBlob.includes("問五次為什麼"), true);
  // B26 發布的國中點、B27 發布的高中點標題出現；仍是草稿的標題不露出（同一條線的大學點：sk.coach@uni 的先備是 sk.interview@sh，sk.hypo@uni 的先備是 sk.rootcause@sh）。B28 發布這兩點後標題要出現；草稿標題不露出改由合成測試守住（見本檔「準備中」與草稿的合成目錄）。
  assert.equal(openBlob.includes("非暴力溝通：觀察、感受、需要、請求"), true);
  assert.equal(openBlob.includes("魚骨圖：把原因分類找"), true);
  assert.equal(openBlob.includes("困難對話：先處理情緒，再處理事情"), true);
  assert.equal(openBlob.includes("用資料找真正原因"), true);
  assert.equal(openBlob.includes("教練式對話：用提問陪對方找答案"), true);
  assert.equal(openBlob.includes("假說驅動：先猜答案，再用資料檢驗"), true);
  assert.equal(open.branches.find((item) => item.id === "talk")?.task?.title, "從開口到說服");
  assert.equal(open.disciplines.find((item) => item.id === "language")?.ready, false);
  assert.equal(open.branches.some((item) => item.disciplineId === "language"), false);
});

test("語文打開後十一條線都有點，關掉時不進圖", () => {
  const catalog = loadCatalog();
  const closed = buildHomeDiagram(catalog, publicDisciplineIds(), true, false);
  assert.equal(JSON.stringify(closed).includes("zh.punct@es"), false);
  assert.equal(closed.disciplines.find((item) => item.id === "language")?.ready, false);

  const open = buildHomeDiagram(catalog, publicDisciplineIds(), true, true);
  assert.equal(open.disciplines.find((item) => item.id === "language")?.ready, true);
  const diagrams = open.diagrams.filter((item) => item.id === "language");
  assert.deepEqual(diagrams.map((item) => item.branchId), [
    "basic", "read", "classic", "write", "practical", "ai",
    "en-talk", "en-read", "en-bench", "ja-read", "ja-talk",
  ]);
  const seen = new Set<string>();
  for (const diagram of diagrams) {
    assert.ok(diagram.nodes.length > 0 && diagram.nodes.length <= 14, `${diagram.branchId} ${diagram.nodes.length}`);
    for (const node of diagram.nodes) seen.add(node.id);
  }
  assert.equal(seen.size, 108);
  const bench = diagrams.find((item) => item.branchId === "en-bench");
  assert.ok(bench);
  assert.equal(bench.nodes.filter((node) => node.badge === "英日共用").length, 4);
  assert.equal(diagrams.find((item) => item.branchId === "basic")?.nodes.some((node) => node.badge), false);
  assert.equal(open.branches.find((item) => item.id === "en-talk")?.task?.title, "從打招呼到看圖說話");
  assert.equal(open.branches.find((item) => item.id === "basic")?.task?.id, "zh.basics");
  const talk = open.diagrams.find((item) => item.id === "soft-skills" && item.branchId === "talk");
  assert.equal(talk?.nodes[0]?.id, "sk.voice@es");
});

test("合成：先學仍是草稿時只寫「準備中」、不給連結，草稿本身不進圖", () => {
  // B27 起溝通與解決問題三條線上已沒有草稿先學；把 sk.hardtalk@sh 合成為草稿，守住 sk.facilitate@uni 的「準備中」不能點。
  const base = loadCatalog();
  const points = base.points.map((point) => (point.id === "sk.hardtalk@sh" ? { ...point, status: "draft" as const } : point));
  const catalog = { ...base, points, indexes: buildIndexes(base.taxonomy, points, base.paths) };
  const open = buildHomeDiagram(catalog, publicDisciplineIds(), true);
  const talk = open.diagrams.find((item) => item.branchId === "talk");
  const emp = open.diagrams.find((item) => item.branchId === "emp");
  assert.ok(talk && emp);
  const facilitate = talk.nodes.find((node) => node.id === "sk.facilitate@uni");
  assert.ok(facilitate);
  assert.ok(facilitate.priors.some((prior) => prior.href == null && prior.label.includes("準備中")));
  assert.equal(emp.nodes.some((node) => node.id === "sk.hardtalk@sh"), false);
  assert.equal(JSON.stringify(open).includes("困難對話：先處理情緒，再處理事情"), false);
});
