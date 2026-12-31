const fs = require("fs"),
  { marked } = require("./vendor/marked.js");
process.chdir(__dirname + "/..");
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "").trim();
const circuit = require("./circuits.cjs");
const chapters = [
  "数学基础",
  "电路基础常识",
  "运算放大器",
  "MOSFET 特性与选型",
  "IGBT 原理、选型与驱动",
  "开关电源设计",
  "系统环路",
  "常见保护电路设计",
  "测试与 SI / PI",
  "电机驱动硬件环路设计",
  "FOC 控制基础",
];
const db = {},
  files = {},
  esc = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const lines = (file) =>
  Object.fromEntries(
    read(file)
      .split("\n")
      .map((line) => [line.split(" ")[0], line.slice(line.indexOf(" ") + 1)]),
  );
const leads = lines("web/导语.txt"),
  notes = lines("web/算例.txt");
const covered = new Set(
  "buck_circuit boost_circuit buckboost_circuit flyback_circuit user_forward_circuit user_pushpull_circuit user_halfbridge_circuit fullbridge_circuit pfc_basic_circuit boost_pfc_circuit llc_schematic si_return_path".split(
    " ",
  ),
);
// These figures are the subject of the text. Show the actual connections,
 // block diagrams and data sheets where the reader needs them.
const inlineFigures = new Set([
  "opamp_ideal_model","opamp_inverting","opamp_noninverting","opamp_differential","ads1115_block",
  "mos_datasheet_p1","mos_datasheet_p2","mos_datasheet_p3","mos_datasheet_p4",
  "ldo_block_diagram","pfc_control_block","pfc_llc_architecture","llc_equivalent_circuit",
  "llc_integrated_transformer","fpe_loop_block_diagram_v2","fpe_small_signal_model_v2",
  "foc_block","rcd_clamp_circuit","boost_pfc_circuit","si_return_path"
]);
function scene(key) {
  return '<section class="scene" data-scene="' + key + '"></section>';
}
// Shared illustrations have one canonical page. Keep source images and link to that lesson.
const owners = {
  shared: "1.1",
  store: "1.2",
  core: "1.3",
  shunt: "1.4",
  pi: "8.6",
  opamp: "2.1",
  feedback: "2.3",
  drive: "2.6",
  kelvin: "sensing",
  leak: "2.9",
  sample: "2.11",
  resistor: "7.3",
  motor: "foc",
  inverter: "foc",
  foc_svpwm: "10.2",
  foc_block: "foc",
  foc_deadtime: "10.3",
  rotorLag: "10.3",
  dead: "pwm",
  buck: "5.2.1",
  compare: "5.2.4",
  four: "5.2.3",
  linear: "5.4",
  sync: "5.10",
  miller: "3.4",
  heat: "validation",
  probe: "5.14",
  avalanche: "3.10",
  gate: "9.3",
  injection: "9.4",
  lcEnergy: "6.7",
  servo: "6.1",
  delay: "6.3",
  phasor: "0.3",
  spring: "0.6",
};
let count = 0;
function add(id, title, parent, src = "") {
  if (id === "7")
    src +=
      "\n\n[配电与回馈](#energy) · [MOSFET 工作原理](#3.1) · [整机故障验证](#validation)";
  if (id !== "style")
    src = src.replace(
      /\$\$([\s\S]+?)\$\$/g,
      (_, m) => '\n\n<div class="formula">' + esc(m.trim()) + "</div>\n\n",
    );
  src = src
    .replace(/^<!--circuit (\w+)-->$/gm, (_, key) => "\n" + circuit(key) + "\n")
    .replace(/^<!--scene (\w+)-->$/gm, (_, key) => "\n" + scene(key) + "\n")
    .replace(/^@lab (\w+)/gm, '<div class="lab" data-lab="$1"></div>')
    .replace(
      /\]\(([^)#\n]+\.md)(#[\w-]+)?\)/g,
      (raw, f, fragment) => {
        if (!Object.hasOwn(files, f)) return raw;
        const to = fragment ? anchors.get(f + fragment) : files[f];
        if (!to) throw Error("找不到章节锚点 " + f + fragment);
        return "](#" + to + ")";
      },
    );
  let html = marked
    .parse(src.replace(/(?<!~)~(?!~|(?:drive|\d+)\))/g, "～"))
    .replaceAll("<table>", '<div class="table"><table>')
    .replaceAll("</table>", "</table></div>")
    .replaceAll("<img ", '<img loading="lazy" ');
  html = html.replace(/\*\*([^*\n<>]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(
    /<p>(<img [^>]*?src="images\/([\w-]+)\.\w+"[^>]*>)<\/p>/g,
    (_, img, name) => {
      // Side-by-side diagrams accompany the existing lesson animation.
      if (img.includes('title="对照图"')) return img;
      const alt = img.match(/alt="([^"]*)"/)?.[1] || "参考图";
      if (inlineFigures.has(name))
        return '<figure class="sourceFigure">' + img + '<figcaption>' + alt + ' · 点击放大</figcaption></figure>';
      return (
        (covered.has(name)
          ? ""
          : scene(name === "foc_motor" ? "motor" : name)) +
        '<details class="reference"><summary>原始资料 · ' +
        alt +
        "</summary>" +
        img +
        "</details>"
      );
    },
  );
  if (leads[id]) html = '<p class="lead">' + esc(leads[id]) + "</p>" + html;
  if (notes[id] && !id.startsWith("7.")) {
    count++;
    html += '<p class="case">' + esc(notes[id]) + "</p>";
  }
  if (db[id]) throw Error(id);
  db[id] = { title, parent, html };
}
// Map Markdown anchors to the same article and heading indices as app.js.
const anchors = new Map();
const chapterStart = /^## \d+\.\d+ |^### 5\.2\.[1-4] /;
const splitArticle = new RegExp("(?=" + chapterStart.source + ")", "m");
const sources = {};
for (const f of fs.readdirSync(".").filter((f) => f.endsWith(".md"))) {
  const chapter = /^第([零一二三四五六七八九十])章-/.exec(f);
  const id = chapter
    ? String("零一二三四五六七八九十".indexOf(chapter[1]))
    : { "README.md": "guide", "写作规范.md": "style", "概念索引.md": "terms" }[f];
  if (!id) continue;
  files[f] = id;
  const src = read(f);
  if (!chapter) {
    sources[f] = src;
    continue;
  }
  let page = id, heading = 0;
  const pending = [];
  sources[f] = src.replace(/^<a id="([\w-]+)"><\/a>\s*|^#{2,4} .+$/gm, (line, anchor, offset) => {
    if (anchor) {
      // Anchors inside a merged discussion belong to its current section.
      if (id === "2" && /^sec-2-\d+-/.test(anchor) &&
          !/^(?:<a id="[^"]+"><\/a>\s*)*### /.test(src.slice(offset+line.length))) {
        anchors.set(f + "#" + anchor, heading ? page + "~" + (heading-1) : page);
        return "";
      }
      pending.push(f + "#" + anchor);
      return "";
    }
    let target;
    if (chapterStart.test(line)) {
      page = target = line.split(" ")[1];
      heading = 0;
    } else target = page + "~" + heading++;
    for (const key of pending.splice(0)) {
      if (anchors.has(key)) throw Error("重复章节锚点 " + key);
      anchors.set(key, target);
    }
    return line;
  });
  if (pending.length) throw Error("锚点后缺少标题 " + pending.join(", "));
}
for (let [id, title] of Object.entries({
  hw: "硬件",
  sw: "软件",
  me: "机械",
  refs: "资料索引",
}))
  add(id, title, null);
for (const [file, id] of Object.entries(files)) {
  let src = sources[file]
    .replace(/^<!--lab (\w+)-->$/gm, "@lab $1")
    .replace(/^# .*\n/, "");
  if (id === "guide")
    src = src.replaceAll("](https://grachen1.github.io/HARDWARE_LEARNING/#", "](#");
  if (id === "10")
    src =
      "相关专题　[电机种类与选型](#motors) · [绕组与磁链](#winding) · [定子铁耗](#iron-loss) · [FOC 算法架构](#foc) · [半桥时序](#pwm)\n\n" +
      src;
  if (id === "terms")
    src =
      "## 机器人架构与电源保护\n\n[整机设计](#architecture) · [防反接](#7.1) · [过压](#7.2) · [电阻预充](#7.3) · [电感预充](#7.4) · [软启动](#7.5) · [传动](#transmission) · [支承](#structure)\n\n## 专题入口\n\n[最短关断与掉压](#5.2.1) · [反相变换与四开关](#5.2.3) · [死区与采样时序](#pwm) · [极对数和转差](#motors) · [抗饱和与调制](#foc) · [中断截止时间](#isr) · [反射惯量](#gear)\n\n" +
      src;
  if (!chapters[id]) {
    add(
      id,
      { guide: "阅读指南", terms: "概念索引", style: "写作规范" }[id],
      "refs",
      src,
    );
    continue;
  }
  let [intro, ...items] = ("\n" + src).split(splitArticle);
  add(id, chapters[id], "hw", intro);
  for (const item of items) {
    let [, key, t, body] = item.match(/^#+ (\S+) ([^\n]+)\n([\s\S]*)$/);
    add(key, t, key.startsWith("5.2.") ? "5.2" : id, body);
  }
}
for (let file of ["专题", "跨学科"])
  for (let item of read("web/" + file + ".md")
    .split(/^## /m)
    .filter(Boolean)) {
    let [, id, title, body] = item.match(/^(\S+) (.+)\n([\s\S]*)$/);
    add(
      id,
      title,
      {
        pwm: "9",
        motors: "me",
        foc: "sw",
        gear: "me",
        isr: "sw",
      }[id],
      body,
    );
  }
// Optional articles are connected by parent ID, independently of file order.
if (fs.existsSync("web/notes")) {
  for (const path of fs
    .readdirSync("web/notes", { recursive: true })
    .filter((p) => p.endsWith(".md"))
    .sort()) {
    const id = require("path").basename(path, ".md");
    const m = read("web/notes/" + path).match(
      /^# (.+)\nparent: ([\w.-]+)\n([\s\S]+)/,
    );
    if (
      !m ||
      !/^[a-z][a-z0-9-]*$/.test(id) ||
      ["home", "all", "saved"].includes(id)
    )
      throw Error("检查文章名和前两行 " + path);
    add(id, m[1], m[2], m[3]);
  }
}
for (const id of Object.keys(db)) {
  let seen = new Set();
  for (let k = id; k !== null; k = db[k].parent) {
    if (seen.has(k) || !Object.hasOwn(db, k))
      throw Error("无效上级 " + id + " → " + k);
    seen.add(k);
  }
}

// Keep focused application notes in their parent articles. Old URLs still resolve.
for (const id of ["timer-clock", "duty-cycle"]) {
  const item = db[id];
  db[item.parent].html +=
    "<h3>" +
    item.title +
    "</h3>" +
    item.html
      .replaceAll("<h3>", "<p><strong>")
      .replaceAll("</h3>", "</strong></p>");
  delete db[id];
}
for (const [id, item] of Object.entries(db)) {
  let slot = false;
  const place = "<section data-model-place></section>";
  item.html = item.html.replace(
    /<section class="scene" data-scene="(\w+)"><\/section>/g,
    (full, key) => {
      const to = owners[key];
      if (!to || to === id) return full;
      const link =
        '<a class="seeAlso" href="#' +
        to +
        '">查看原理演示 · ' +
        esc(db[to].title) +
        " ↗</a>";
      if (slot || ["motors", "pwm", "foc", "network"].includes(id)) return link;
      slot = true;
      return link + place;
    },
  );
  if (id === "1.8")
    item.html = item.html.replace(scene("wire"), scene("wire") + place);
  if (["gear", "isr", "5.2.2", "5.2.4"].includes(id))
    item.html = item.html.replace(
      /<section class="scene"[^>]+><\/section>/,
      (m) => m + place,
    );
}
if (count !== Object.keys(notes).length) throw Error("算例与文章编号不匹配");
for (const key of Object.keys(leads))
  if (!db[key]) throw Error("导语找不到对应文章 " + key);
for (const [key, item] of Object.entries(db)) {
  if (/<!--scene |@flow |@lab |图解推演/.test(item.html))
    throw Error("未处理的插图 " + key);
}
const mark = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0b2033"/><path d="M9 6v20m14-19L10 18m4-3 9 10" stroke="#59e4ce" fill="none" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="7" r="3" fill="#ffb357"/></svg>',
);
let pages = "",
  meta = {};
for (let [key, { title, parent, html }] of Object.entries(db)) {
  meta[key] = {
    title,
    parent,
    heads: [...html.matchAll(/<h[234]>(.*?)<\/h[234]>/g)].map((m) =>
      m[1].replace(/<[^>]+>/g, ""),
    ),
  };
  pages += '<template id="p-' + key + '">' + html + "</template>\n";
}
fs.writeFileSync(
  "index.html",
  '<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>kinet · 机器人工程知识库</title><link rel="icon" href="data:image/svg+xml,' +
    mark +
    '"><link rel="stylesheet" href="web/vendor/katex.min.css"><link rel="stylesheet" href="web/main.css"><link rel="stylesheet" href="web/companion.css"><body><header></header><main></main><dialog></dialog><template id="naiwa">' +
    [0,1,2,3].map(i => '<img alt="" draggable="false" src="data:image/webp;base64,' +
      fs.readFileSync("images/partner" + i + ".webp").toString("base64") + '">').join("") +
    '</template>' +
    pages +
    "<script>const db=" +
    JSON.stringify(meta).replaceAll("<", "\\u003c") +
    '</script><script src="web/vendor/katex.min.js"></script><script src="web/art.js"></script><script src="web/models.js"></script><script src="web/physical.js"></script><script src="web/bench.js"></script><script src="web/engineering.js"></script><script src="web/labs.js"></script><script src="web/waves.js"></script><script src="web/matter.js"></script><script src="web/signals.js"></script><script src="web/motion.js"></script><script src="web/experiments.js"></script><script src="web/stages.js"></script><script src="web/player.js"></script><script src="web/foc.js"></script><script src="web/app.js"></script><script src="web/naiwa.js"></script><script src="web/companion.js"></script></body></html>',
);
const html = fs.readFileSync("index.html", "utf8");
fs.writeFileSync(
  "index.html",
  html.replace(
    /(web\/[a-z]+\.(?:js|css))"/g,
    (_, file) =>
      file +
      "?v=" +
      require("crypto")
        .createHash("sha256")
        .update(fs.readFileSync(file))
        .digest("hex")
        .slice(0, 10) +
      '"',
  ),
);
console.log(count, Object.keys(db).length);
