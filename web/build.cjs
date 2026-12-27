const fs = require("fs"),
  { marked } = require("./vendor/marked.js");
process.chdir(__dirname + "/..");
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "").trim();
const chapters = [
  "数学基础",
  "电路基础常识",
  "开关电源设计",
  "常见保护电路设计",
  "系统环路",
  "MOSFET 特性与选型",
  "电机驱动硬件环路设计",
  "运算放大器",
  "测试与 SI / PI",
  "FOC 控制基础",
];
const db = {},
  files = {},
  esc = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const boxes = Object.fromEntries(
  read("web/图解.txt")
    .split("\n")
    .map((line) => {
      const pos = line.indexOf(" "),
        parts = line.slice(pos + 1).split("|"),
        note = parts.pop();
      return [line.slice(0, pos), [parts.join("|"), note]];
    }),
);
const extras = Object.fromEntries(
  read("web/补图.md")
    .split(/^## /m)
    .filter(Boolean)
    .map((s) => [s.split("\n")[0], s.slice(s.indexOf("\n"))]),
);
let count = 0;
function flow(s) {
  return (
    '<div class="flow">' +
    s
      .split("|")
      .map((t) => "<span>" + esc(t) + "</span>")
      .join("") +
    "</div>"
  );
}
function add(id, title, parent, src = "") {
  if (extras[id]) src += "\n\n" + extras[id];
  if (id !== "style")
    src = src.replace(
      /\$\$([\s\S]+?)\$\$/g,
      (_, m) => '\n\n<div class="formula">' + esc(m.trim()) + "</div>\n\n",
    );
  src = src
    .replace(/^@flow (.*)$/gm, (_, s) => flow(s))
    .replace(/^@lab (\w+)/gm, '<div class="lab" data-lab="$1"></div>')
    .replace(
      /\]\(([^)\n]+\.md)\)/g,
      (_, f) => "](#" + (files[f] ?? "guide") + ")",
    );
  let html = marked
    .parse(src.replace(/(?<!~)~(?!~)/g, "～"))
    .replaceAll("<table>", '<div class="table"><table>')
    .replaceAll("</table>", "</table></div>")
    .replaceAll("<img ", '<img loading="lazy" ');
  html = html.replace(/\*\*([^*\n<>]+)\*\*/g, "<strong>$1</strong>");
  if (boxes[id]) {
    count++;
    let [steps, note] = boxes[id];
    html =
      '<section class="example"><small>图解推演</small>' +
      flow(steps) +
      "<p>" +
      note +
      "</p></section>" +
      html;
  }
  if (db[id]) throw Error(id);
  db[id] = { title, parent, html };
}
for (const f of fs.readdirSync(".").filter((f) => f.endsWith(".md")))
  files[f] =
    { "README.md": "guide", "写作规范.md": "style", "概念索引.md": "terms" }[
      f
    ] ?? "" + "零一二三四五六七八九".indexOf(f[1]);
for (let [id, title] of Object.entries({
  hw: "硬件",
  sw: "软件",
  me: "机械",
  refs: "资料索引",
}))
  add(id, title, null);
for (const [file, id] of Object.entries(files)) {
  let src = read(file)
    .replace(/^# .*\n/, "")
    .replace(
      "0.05×24 ≈ 1.2 V——相对于 24 V 母线是 5%",
      "0.02×24 ≈ 0.48 V——相对于 24 V 母线是 2%",
    )
    .replace(
      "而米勒电容就是 Q<sub>gd</sub>",
      "而米勒平台对应的栅漏电荷是 Q<sub>gd</sub>",
    )
    .replace(
      "关断时上升（L_o 放能）",
      "关断时接管电感电流并逐渐下降（L_o 放能）",
    )
    .replace(
      "Q1 为开关管（对地），L_o 为电感（接在 Q1 与输出之间）",
      "Q1 为输入侧开关，L_o 接在开关节点与公共端之间",
    )
    .replace("Q1 在输入侧对地", "Q1 在输入侧")
    .replace("(-V_{out}) = 0", "(-|V_{out}|) = 0")
    .replace("**三种工作模式**", "**三种工作模式**（表中 Vout 指幅值）")
    .replace(
      "R(1−D)²/L 给出（式 4.18）",
      "R(1−D)²/(LD) 给出（反相 Buck-Boost，区别于式 4.18 的 Boost）",
    )
    .replace("越高，反转越快被淹没", "越低，补偿越困难")
    .replace(
      "导通时间变长，电感电流的斜率变大",
      "导通时间变长，导通段电流斜率不变",
    )
    .replace("电感电流立刻换了个更陡的斜率", "电感电流的周期平均值开始上升");
  if (id === "2")
    src = src
      .replace(/^#### 1\.10\./gm, "#### 2.11.")
      .replace(/^#### 1\.11\./gm, "#### 2.12.");
  if (id === "9")
    src =
      "相关专题　[电机种类与选型](#motors) · [FOC 算法架构](#foc) · [半桥时序](#pwm)\n\n" +
      src;
  if (id === "terms")
    src =
      "## 专题入口\n\n[最短关断与掉压](#buck) · [反相变换与四开关](#bb) · [死区与采样时序](#pwm) · [极对数和转差](#motors) · [抗饱和与调制](#foc) · [中断截止时间](#isr) · [反射惯量](#gear)\n\n" +
      src;
  if (!chapters[id]) {
    add(
      id,
      { guide: "原书导读", terms: "概念索引", style: "写作规范" }[id],
      "refs",
      src,
    );
    continue;
  }
  let [intro, ...items] = ("\n" + src).split(
    /(?=^## \d+\.\d+ |^### 2\.2\.[1-4] )/m,
  );
  add(id, chapters[id], "hw", intro);
  for (const item of items) {
    let [, key, t, body] = item.match(/^#+ (\S+) ([^\n]+)\n([\s\S]*)$/);
    add(key, t, key.startsWith("2.2.") ? "2.2" : id, body);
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
        buck: "2",
        bb: "2",
        pwm: "6",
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

if (count !== 94) throw Error(count);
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
  '<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>知屿 · 工程知识库</title><link rel="stylesheet" href="web/vendor/katex.min.css"><link rel="stylesheet" href="web/main.css"><body><header></header><main></main><dialog></dialog>' +
    pages +
    "<script>const db=" +
    JSON.stringify(meta) +
    '</script><script src="web/vendor/katex.min.js"></script><script src="web/art.js"></script><script src="web/labs.js"></script><script src="web/app.js"></script></body></html>',
);
console.log(count, Object.keys(db).length);
