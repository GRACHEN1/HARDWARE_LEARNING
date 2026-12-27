const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const ids = Object.keys(db),
  domains = ["hw", "sw", "me"],
  featured = ["buck", "bb", "pwm", "foc", "motors", "isr", "gear"];
const children = (id) =>
  ids
    .filter((k) => db[k].parent === id)
    .sort((a, b) => +featured.includes(b) - +featured.includes(a));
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
let saves = read("saved", []),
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
    `<div class="wrap bar"><a class="logo" href="#home"><svg width="36" height="36" viewBox="0 0 36 36"><path d="M2 11 18 3l16 8-16 8Z" fill="#129880"/><path d="M2 18l5-2.5L18 21l11-5.5 5 2.5-16 8Z" fill="#41b69c"/><path d="M2 25l5-2.5L18 28l11-5.5 5 2.5-16 8Z" fill="#116f62"/></svg>知屿</a><nav>${["home", "all", "saved"].map((k) => `<a href="#${k}" class="${current == k ? "active" : ""}">${title(k)}</a>`).join("")}</nav><button class="search" onclick="findPage()">${icon("search", 17)}<span>搜索知识点</span><kbd>/</kbd></button><button id="theme" aria-label="切换主题" onclick="dark=!dark;theme()"></button></div><i id="progress"></i>`;
  theme();
}
function row(k, subtitle = "") {
  return `<a href="#${k}" class="row"><div><strong>${title(k)}</strong><small>${subtitle || trail(k).slice(0, -1).map(title).join("　/　")}</small></div>${icon("arrow", 18)}</a>`;
}
const desc = [
  "从电路基础到开关电源与电机驱动",
  "从实时调度到 FOC 控制算法",
  "从电机选型到传动与负载分析",
];
function home() {
  let last = read("last", ""),
    resume = db[last];
  return `<div class="wrap home"><section class="hero"><div><label>ENGINEERING LIBRARY</label><h1>我的工程知识库<span>.</span></h1><p>从电路到代码，从算法到机械，记录每一次工程探索。</p><div class="actions"><a class="btn" href="#all">浏览知识目录 ${icon("arrow", 18)}</a><a class="outline" href="#${resume ? last : "guide"}" title="${resume ? title(last) : "原书导读"}">${icon("book", 18)}${resume ? "继续阅读" : "阅读指南"}</a></div></div>${illustration()}</section>
<div class="sectiontitle"><h2>知识领域</h2><a href="#terms">概念索引 ${icon("arrow", 16)}</a></div>
<div class="domains">${domains.map((k, i) => `<a href="#${k}" class="domain ${k}"><div class="symbol">${icon(k, 29)}</div><div><h3>${title(k)} <em>${["Hardware", "Software", "Mechanics"][i]}</em></h3><p>${desc[i]}</p></div>${icon("up", 18)}</a>`).join("")}</div>
<div class="sectiontitle"><h2>专题精读</h2><a href="#all">全部章节 ${icon("arrow", 16)}</a></div>
<div class="picks">${featured.map((k, i) => `<a href="#${k}"><b>0${i + 1}</b><div><strong>${title(k)}</strong><small>${["伏秒平衡、占空比上限与掉压", "反相变换、器件应力与四开关调制", "开关延迟、死区与 ADC 采样窗口", "从三相采样到双 PI 与 SVPWM", "磁场、转差与轴端转矩", "采样、计算与同步装载", "从动能到加速转矩"][i]}</small></div>${icon("arrow", 17)}</a>`).join("")}</div></div>`;
}
function branch(k) {
  const links = db[k].heads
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
    peers = children(db[k].parent),
    next = peers[peers.indexOf(k) + 1];
  return `<div class="layout"><aside><a class="directory" href="#all">${icon("menu", 17)} 知识目录</a>${[...domains, "refs"].map(branch).join("")}</aside><div class="paper">${crumbs(k)}<div class="headline"><h1>${title(k)}</h1><button id="save" onclick="toggle()"></button></div><details id="mobile"><summary>本页目录</summary></details><article></article>${kids.length ? `<h2>下级目录</h2>${kids.map((x) => row(x, children(x).length ? children(x).length + " 个子主题" : /^\d/.test(x) ? "第 " + x + " 节" : "专题精读")).join("")}` : ""}${next ? `<footer>下一篇${row(next)}</footer>` : ""}<a href="#" onclick="window.scrollTo({top:0,behavior:'smooth'});return false" class="top">↑ 返回顶部</a></div><aside class="toc"></aside></div>`;
}
function go(i) {
  let h = $("article").querySelectorAll("h2,h3,h4")[i];
  if (h)
    h.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
}
function render() {
  modal.close();
  let [k, n] = location.hash.slice(1).split("~");
  current = db[k] || k == "all" || k == "saved" ? k : "home";
  document.title = title(current) + " · 知屿工程知识库";
  header();
  main.innerHTML =
    current == "home"
      ? home()
      : current == "all"
        ? `<div class="wrap list"><label>LIBRARY INDEX</label><h1>知识目录</h1><div class="tree">${[...domains, "refs"].map(branch).join("")}</div></div>`
        : current == "saved"
          ? `<div class="wrap list"><h1>我的收藏</h1>${saves.length ? saves.map((x) => row(x)).join("") : '<p>阅读时点击标题旁的「收藏」，就能在这里找到文章。</p><a class="btn" href="#all">浏览知识目录</a>'}</div>`
          : reader(current);
  window.scrollTo(0, 0);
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
    if (toc) {
      $(".toc").innerHTML = "<b>本页目录</b>" + toc;
      $("#mobile").insertAdjacentHTML("beforeend", toc);
    } else $("#mobile").hidden = true;
    $("aside .here")?.scrollIntoView({ block: "nearest" });
    window.scrollTo(0, 0);
    if (n !== undefined) {
      a.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
      go(+n);
      Promise.allSettled(
        Array.from(a.querySelectorAll("img"), (i) => i.decode()),
      ).then(() => {
        if (location.hash === "#" + k + "~" + n) go(+n);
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
    go(+link.hash.split("~")[1]);
  } else if (link.hash === location.hash && link.origin === location.origin)
    window.scrollTo(0, 0);
});
window.addEventListener("hashchange", render);
window.addEventListener("scroll", progress, { passive: true });
render();
