const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const ids = Object.keys(db),
  domains = ["hw", "sw", "me"],
  featured = [
    "architecture",
    "7",
    "4",
    "kinematics",
    "transmission",
    "structure",
    "energy",
    "sensing",
    "network",
    "validation",
    "mobile",
    "5.2.1",
    "5.2.3",
    "pwm",
    "foc",
    "motors",
    "gear",
    "isr",
  ];
const aliases = {
  buck: "5.2.1",
  bb: "5.2.3",
  "timer-clock": "pwm",
  "duty-cycle": "gear",
};
const syllabus = {
  hw: [
    "architecture",
    "0", "1", "2", "3", "4",
    "5", "6", "energy", "7",
    "8", "sensing", "9", "10", "network",
    "validation",
  ],
  me: ["kinematics", "structure", "transmission", "motors", "gear", "mobile"],
  transmission: ["planetary", "harmonic", "cycloid"],
  motors: ["flux-path", "winding", "iron-loss"],
  sw: ["isr", "foc"],
  refs: ["guide", "terms", "style"],
  9: ["9.1", "9.2", "9.3", "9.4", "9.5", "pwm", "9.6"],
};
const children = (id) => {
  const ordered = syllabus[id] || [];
  return [
    ...ordered,
    ...ids.filter((k) => db[k].parent === id && !ordered.includes(k)),
  ];
};
const walk = (k) => [k, ...children(k).flatMap(walk)];
const stages = [
  ["01", "设计输入", "architecture"],
  [
    "02",
    "运动与载荷",
    "kinematics",
    "structure",
    "transmission",
    "motors",
    "gear",
    "mobile",
  ],
  ["03", "基础与器件", "0", "1", "2", "3", "4"],
  ["04", "供电与保护", "5", "6", "energy", "7"],
  ["05", "测试与驱动", "8", "sensing", "9"],
  ["06", "控制与交付", "10", "foc", "isr", "network", "validation"],
];
const sequence = stages.flatMap((s) => s.slice(2).flatMap(walk));
function course() {
  return (
    '<div class="course">' +
    stages
      .map(
        ([n, name, ...parts]) =>
          "<section><b>" +
          n +
          "　" +
          name +
          "</b>" +
          parts
            .map((k) => '<a href="#' + k + '">' + title(k) + "</a>")
            .join("") +
          "</section>",
      )
      .join("") +
    "</div>"
  );
}

function trail(id) {
  return db[id] ? [...trail(db[id].parent), id] : [];
}
const title = (k) =>
  db[k]?.title || { home: "首页", all: "知识目录", saved: "我的收藏" }[k];
const page = (k) => document.getElementById("p-" + k).content;
const plain = (k) => page(k).textContent;
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem("isle." + k)) ?? d;
  } catch {
    return d;
  }
}
function write(k, v) {
  try {
    localStorage.setItem("isle." + k, JSON.stringify(v));
  } catch {}
}
// Move saved article numbers only once when upgrading the ten-chapter edition.
if (!read("igbtOrder", false)) {
  const remap = (id) => id.replace(/^([0-9])(?=\.|$)/, (_, key) =>
    String([0, 1, 5, 7, 6, 3, 9, 2, 8, 10][key]));
  write("saved", read("saved", []).map(remap));
  write("last", remap(read("last", "")));
  write("igbtOrder", true);
}
let saves = read("saved", [])
    .map((k) => aliases[k] || k)
    .filter((k) => db[k]),
  dark = read("dark", false),
  current,
  spot;
function theme() {
  document.body.classList.toggle("dark", dark);
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  write("dark", dark);
}
function header() {
  $("header").innerHTML =
    `<div class="wrap bar"><a class="logo" href="#home"><svg width="32" height="32" viewBox="0 0 36 36"><path d="M6 4v28h6V4zm8 14L26 4h8L22 18l12 14h-8z" fill="currentColor"/><circle cx="9" cy="18" r="5" fill="#ef702d" stroke="var(--card)" stroke-width="2"/></svg>kinet</a><nav>${["home", "all", "saved"].map((k) => `<a href="#${k}" class="${current == k ? "active" : ""}">${title(k)}</a>`).join("")}</nav><button class="search" onclick="findPage()">${icon("search", 17)}<span>搜索知识点</span><kbd>/</kbd></button><button id="theme" aria-label="切换主题" onclick="dark=!dark;theme()"></button></div><i id="progress"></i>`;
  theme();
}
function row(k, subtitle = "") {
  return `<a href="#${k}" class="row"><div><strong>${title(k)}</strong><small>${subtitle || trail(k).slice(0, -1).map(title).join("　/　")}</small></div>${icon("arrow", 18)}</a>`;
}
const desc = [
  "配电保护、关节驱动与传感器",
  "从实时调度到 FOC 控制算法",
  "关节减速器、电机磁路、支承与底盘",
];
function home() {
  let last = aliases[read("last", "")] || read("last", ""),
    resume = db[last];
  return `<div class="wrap home"><section class="hero"><canvas aria-hidden="true"></canvas><button class="pause"></button><div><label>ROBOTICS  /  ENGINEERING</label><h1>机器人工程知识库<span>.</span></h1><p>从末端负载反推关节设计，贯通传动、供电与控制。</p><div class="actions"><a class="btn" href="#architecture">从整机架构开始 ${icon("arrow", 18)}</a><a class="outline" href="#${resume ? last : "all"}" title="${resume ? title(last) : "学习路线"}">${icon("book", 18)}${resume ? "继续阅读" : "学习路线"}</a></div></div>${illustration()}</section>
<div class="sectiontitle"><h2>知识领域</h2><a href="#terms">概念索引 ${icon("arrow", 16)}</a></div>
<div class="domains">${domains.map((k, i) => `<a href="#${k}" class="domain ${k}"><div class="symbol">${icon(k, 29)}</div><div><h3>${title(k)} <em>${["Hardware", "Software", "Mechanics"][i]}</em></h3><p>${desc[i]}</p></div>${icon("up", 18)}</a>`).join("")}</div>
<div class="sectiontitle"><h2>专题精读</h2><a href="#all">全部章节 ${icon("arrow", 16)}</a></div>
<div class="picks">${featured.map((k, i) => `<a href="#${k}"><b>${String(i + 1).padStart(2, "0")}</b><div><strong>${title(k)}</strong><small>${["用一台俯仰关节串起力、电与控制", "防反接、过压、两种预充和软启动", "运动学、奇异位置与力矩映射", "行星、谐波、摆线与传动误差", "轴承反力、结构挠度与装配误差", "电池边界、支路压降与再生制动", "电流采样、编码器与力传感", "总线负载、分布式时钟与回流", "温升、故障响应与停止距离", "差速转向、坡道与牵引力", "伏秒平衡、占空比上限与掉压", "反相变换、器件应力与四开关调制", "开关延迟、死区与 ADC 采样窗口", "从三相采样到双 PI 与 SVPWM", "轴向磁通、绕组磁链与定子铁耗", "从动能到加速转矩", "采样、计算与同步装载"][i]}</small></div>${icon("arrow", 17)}</a>`).join("")}</div></div>`;
}
function branch(k) {
  const links = (current === "all" && !children(k).length ? db[k].heads : [])
    .map((h, i) => '<a href="#' + k + "~" + i + '">' + h + "</a>")
    .join("");
  let kids = children(k),
    a = `<a class="${current === k ? "here" : ""}" href="#${k}">${/^\d+\./.test(k) ? k + " " : ""}${title(k)}</a>`;
  return kids.length || links
    ? `<details ${(trail(current).includes(k) && (k !== current || kids.length)) || (current === "all" && domains.includes(k)) ? "open" : ""}><summary>${a}</summary><div>${kids.map(branch).join("") + links}</div></details>`
    : a;
}
function crumbs(k) {
  return `<div class="crumb"><a href="#home">首页</a> / <a href="#all">知识目录</a>${trail(
    k,
  )
    .slice(0, -1)
    .map((p) => ` / <a href="#${p}">${title(p)}</a>`)
    .join("")}</div>`;
}
function bookmark() {
  let on = saves.includes(current);
  $("#save").innerHTML = icon("save", 17) + (on ? "已收藏" : "收藏");
  $("#save").classList.toggle("on", on);
}
function toggle() {
  saves = saves.includes(current)
    ? saves.filter((k) => k !== current)
    : [current, ...saves];
  write("saved", saves);
  bookmark();
}
function reader(k) {
  let kids = children(k),
    index = sequence.indexOf(k),
    next = index >= 0 ? sequence[index + 1] : null,
    prev = index > 0 ? sequence[index - 1] : null;
  return `<div class="layout"><aside><a class="directory" href="#all">${icon("menu", 17)} 知识目录</a>${[...domains, "refs"].map(branch).join("")}</aside><div class="paper">${crumbs(k)}<div class="headline"><h1>${title(k)}</h1><button id="save" onclick="toggle()"></button></div><details id="mobile"><summary>本页目录</summary></details><article></article>${kids.length ? `<h2>本章内容</h2>${kids.map((x) => row(x, children(x).length ? children(x).length + " 个子主题" : /^\d/.test(x) ? "第 " + x + " 节" : "专题精读")).join("")}` : ""}${next ? `<footer>${prev ? row(prev, "上一篇") : ""}${row(next, "继续阅读　→")}</footer>` : prev ? row(prev, "上一篇") : ""}<a href="#" onclick="window.scrollTo({top:0,behavior:'smooth'});return false" class="top">↑ 返回顶部</a></div><aside class="toc"></aside></div>`;
}
function go(i) {
  const lab = /^lab(\d+)$/.exec(i);
  let h =
    i === "drive"
      ? $(".focLab")
      : lab
        ? $("article").querySelectorAll(".bench,.lab")[Number(lab[1])]
        : $("article").querySelectorAll("h2,h3,h4")[i];
  if (h)
    h.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
}
function render() {
  clearMotion();
  modal.close();
  let [k, n] = location.hash.slice(1).split("~");
  k = aliases[k] || k;
  current = db[k] || k == "all" || k == "saved" ? k : "home";
  document.title = title(current) + " · kinet 机器人工程知识库";
  header();
  main.innerHTML =
    current == "home"
      ? home()
      : current == "all"
        ? `<div class="wrap list"><label>LIBRARY INDEX</label><h1>机器人工程学习路线</h1>${course()}<h2>按领域查阅</h2><div class="tree">${[...domains, "refs"].map(branch).join("")}</div></div>`
        : current == "saved"
          ? `<div class="wrap list"><h1>我的收藏</h1>${saves.length ? saves.map((x) => row(x)).join("") : '<p>阅读时点击标题旁的「收藏」，就能在这里找到文章。</p><a class="btn" href="#all">浏览知识目录</a>'}</div>`
          : reader(current);
  window.scrollTo(0, 0);
  if (current === "home") atmosphere();
  let a = $("article");
  if (a) {
    bookmark();
    if (plain(k).trim()) write("last", k);
    a.append(page(k).cloneNode(true));
    a.querySelectorAll(".formula").forEach((el) =>
      katex.render(el.textContent, el, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      }),
    );
    a.querySelectorAll(".lab").forEach(lab);
    installMotion(a);
    if (a.querySelector(".focLab")) mountDrive(a.querySelector(".focLab"));
    if (models[k]) {
      let chart =
        a.querySelector("[data-model-place]") ||
        document.createElement("section");
      if (!chart.isConnected) a.append(chart);
      modelPlot(chart, k);
    }
    a.querySelectorAll("figure.drawing").forEach((figure) => {
      const pane = figure.querySelector("div");
      const toggle = document.createElement("button");
      toggle.className = "diagramZoom";
      toggle.type = "button";
      toggle.textContent = pane.querySelector("svg").getAttribute("aria-label");
      const action = document.createElement("span");
      toggle.append(action);
      figure.prepend(toggle);
      function zoom(on) {
        figure.classList.toggle("zoomed", on);
        toggle.setAttribute("aria-expanded", String(on));
        action.textContent = on ? "左右滑动 · 缩小" : "放大图纸 ＋";
        pane.scrollLeft = 0;
      }
      toggle.onclick = () => zoom(!figure.classList.contains("zoomed"));
      pane.onclick = () => {
        if (toggle.offsetWidth && !figure.classList.contains("zoomed")) zoom(true);
      };
      zoom(false);
    });
    a.querySelectorAll("img").forEach((im) => {
      im.onclick = () => {
        modal.innerHTML =
          '<button class="close" onclick="modal.close()">关闭 ×</button>';
        modal.append(im.cloneNode());
        modal.showModal();
      };
    });
    let toc = Array.from(a.querySelectorAll("h2,h3,h4"))
      .map(
        (h, i) =>
          `<a href="#${k}~${i}" data-idx="${i}" class="${h.tagName}">${h.textContent}</a>`,
      )
      .join("");
    const demos = [...a.querySelectorAll(".bench,.lab")]
      .map(
        (el, j) =>
          '<a class="demoLink" href="#' +
          k +
          "~lab" +
          j +
          '">▶ ' +
          el
            .querySelector(".benchHeader strong,small")
            .textContent.replace("交互图解 · ", "") +
          "</a>",
      )
      .join("");
    if (demos)
      toc =
        '<div class="demoLinks">' +
        (k === "foc"
          ? '<a class="demoLink" href="#foc~drive">▶ FOC 全流程联动</a>'
          : "") +
        demos +
        "</div>" +
        toc;
    if (toc) {
      $(".toc").innerHTML = "<b>本页目录</b>" + toc;
      $("#mobile").insertAdjacentHTML("beforeend", toc);
    } else $("#mobile").hidden = true;
    $("aside .here")?.scrollIntoView({ block: "nearest" });
    window.scrollTo(0, 0);
    if (n !== undefined) {
      a.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
      go(n);
      Promise.allSettled(
        Array.from(a.querySelectorAll("img"), (i) => i.decode()),
      ).then(() => {
        if (location.hash === "#" + k + "~" + n) go(n);
      });
    }
  }
  progress();
}
function progress() {
  let max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width =
    $("article") && max > 0 ? (100 * scrollY) / max + "%" : "0";
  let heads = $("article")?.querySelectorAll("h2,h3,h4");
  if (heads) {
    let i = Array.from(heads).findLastIndex(
      (h) => h.getBoundingClientRect().top < 150,
    );
    if (i !== spot || !$(".toc .here")) {
      spot = i;
      $(".toc .here")?.classList.remove("here");
      let el = $('.toc [data-idx="' + i + '"]');
      if (el) {
        el.classList.add("here");
        let side = $(".toc");
        if (
          el.offsetTop > side.scrollTop + side.clientHeight - 60 ||
          el.offsetTop < side.scrollTop
        )
          side.scrollTop = el.offsetTop - 75;
      }
    }
  }
}
function findPage() {
  modal.innerHTML =
    '<div class="query"><input placeholder="搜索章节、公式或正文…" aria-label="搜索"><button onclick="modal.close()">关闭</button></div><div id="results"></div>';
  let input = modal.querySelector("input");
  input.oninput = () => {
    let q = input.value.toLowerCase().trim();
    let hits = q
      ? ids
          .filter(
            (k) =>
              title(k).toLowerCase().includes(q) ||
              plain(k).toLowerCase().includes(q),
          )
          .sort(
            (a, b) =>
              Number(title(b).toLowerCase().includes(q)) -
              Number(title(a).toLowerCase().includes(q)),
          )
      : featured;
    $("#results").innerHTML =
      hits.map((k) => row(k)).join("") || "<p>没有匹配的条目</p>";
  };
  input.oninput();
  modal.showModal();
  input.focus();
}
window.addEventListener("keydown", (e) => {
  if (e.key == "/" && !modal.open) {
    e.preventDefault();
    findPage();
  }
});
document.addEventListener("click", (e) => {
  let link = e.target.closest("a");
  if (!link) return;
  modal.close();
  if (link.hash.startsWith("#" + current + "~") && $("article")) {
    e.preventDefault();
    $("#mobile").open = false;
    history.replaceState(null, "", link.hash);
    go(link.hash.split("~")[1]);
  } else if (link.hash === location.hash && link.origin === location.origin)
    window.scrollTo(0, 0);
});
window.addEventListener("hashchange", render);
window.addEventListener("scroll", progress, { passive: true });
render();
