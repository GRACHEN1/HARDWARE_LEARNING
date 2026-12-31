// Show a sweep only when its shape, threshold or intersection explains the lesson.
const sweepLessons = new Set([
  "0.1","0.2","0.3","0.4","0.5","0.6","0.7","0.8","0.9","0.10","0.11",
  "1.2","1.6","1.8","2.1","2.5","2.11",
  "3.6","3.8","3.10","4.2","5.2","5.2.2","5.2.4","5.10","5.17",
  "6.2","6.4","6.6","8.2","8.3","8.5","8.10","9.3","9.5","10.4","gear"
]);
function num(v) {
  return Number(v.toPrecision(4)).toString();
}
function sweepPlot(
  host,
  { label, unit, lo, hi, x, fn, step, reference, extra = [] },
) {
  const count =
    step >= 1 && Math.round((hi - lo) / step) < 140
      ? Math.round((hi - lo) / step)
      : 160;
  const args = Array.from(
    { length: count + 1 },
    (_, i) =>
      lo +
      (hi - lo) *
        (label === "频率 kHz" && hi === 1000 ? (i / count) ** 2 : i / count),
  );
  if (x > lo && x < hi && !args.includes(x))
    args.splice(
      args.findIndex((v) => v > x),
      0,
      x,
    );
  const data = [fn, ...extra.map((e) => e.fn)].map((f) =>
    args.map((v) => f(v)),
  );
  const ys = data.flat().concat([0, fn(x)]),
    lower = Math.min(...ys),
    upper = Math.max(...ys),
    scale = upper - lower || 1;
  const X = (v) => 67 + ((v - lo) * 310) / (hi - lo),
    Y = (v) => 173 - ((v - lower) * 131) / scale;
  const fmt = (v) => (String(num(v)).length > 7 ? v.toExponential(1) : num(v));
  let html = `<svg viewBox="0 0 400 220" role="img" aria-label="${label} 与 ${unit}"><g fill="#b3c7d8" font-size="14"><text x="12" y="20" fill="#73ead9">${unit}</text>${[0, 0.5, 1].map((u) => `<text x="60" y="${178 - u * 131}" text-anchor="end">${fmt(lower + u * scale)}</text><path d="M67 ${173 - u * 131}H377" stroke="#395470" stroke-dasharray="4 3"/>`).join("")}<text x="67" y="197">${num(lo)}</text><text x="377" y="197" text-anchor="end">${num(hi)}</text><text x="222" y="213" text-anchor="middle">${label}</text></g>`;
  if (lower < 0) html += `<path d="M67 ${Y(0)}H377" stroke="#92a6bf"/>`;
  if (reference > lo && reference < hi)
    html += `<path d="M${X(reference)} 40V174" stroke="#a08dfc" stroke-dasharray="3 5"/>`;
  data.forEach((seq, j) => {
    let c = j ? extra[j - 1].color : "#59e4ce";
    html += `<polyline fill="none" stroke="${c}" stroke-width="${j ? 1.8 : 2.8}" points="${seq.map((d, i) => X(args[i]).toFixed(2) + "," + Y(d).toFixed(2)).join(" ")}"/>`;
  });
  html += `<path stroke="#ffb95f" stroke-width="1.8" stroke-dasharray="4 3" d="M${X(x)} 37V176"/><circle cx="${X(x)}" cy="${Y(fn(x))}" r="6" fill="#ffb95f" stroke="#0c2337" stroke-width="2"/></svg>`;
  host.innerHTML = html;
  host.dataset.x = num(x);
  host.dataset.y = num(fn(x));
}
function dragTrace(host, range) {
  const set = (e) => {
    let rect = host.querySelector("svg").getBoundingClientRect();
    let u = Math.max(
      0,
      Math.min(1, (((e.clientX - rect.left) / rect.width) * 400 - 67) / 310),
    );
    range.value = +range.min + u * (range.max - range.min);
    range.dispatchEvent(new Event("input", { bubbles: true }));
  };
  host.onpointerdown = (e) => {
    host.setPointerCapture(e.pointerId);
    set(e);
  };
  host.onpointermove = (e) => {
    if (host.hasPointerCapture(e.pointerId)) set(e);
  };
}
const intX = new Set(["5.6", "5.11", "8.7", "8.10"]),
  intQ = new Set(["6.7", "2.11", "8.4", "10.1"]);
function modelPlot(el, k) {
  const [label, lo, hi, unit, rule, note, control, low, high, initial] =
    models[k];
  const step = intX.has(k)
    ? 1
    : { 1.8: 1, "5.10": 0.01, 0.8: 1, 10.2: 0.1, 0.4: 0.001 }[k] ||
      Math.pow(10, Math.floor(Math.log10(hi - lo)) - 2);
  const inc = intQ.has(k)
    ? 1
    : k === "0.8"
      ? 2
      : Math.pow(10, Math.floor(Math.log10(high - low)) - 2);
  const slider = (n, low, high, s, v) =>
    `<label><span>${n}</span><input type="range" min="${low}" max="${high}" step="${s}" value="${v}"><output></output></label>`;
  const third = k === "5.10", sweep = sweepLessons.has(k);
  el.className = "bench";
  el.dataset.bench = k;
  const x0 =
    {
      "4.1": 5,
      "4.2": 100,
      "4.3": 10,
      gear: 10,
      isr: 0,
      "5.2.2": 50,
      "5.2.4": 40,
      1.8: 100,
      0.8: 40,
      "5.10": 5,
      9.3: 20,
      10.2: 10,
      2.1: 12,
      2.8: 10,
      10.4: 0.3,
      0.11: 3,
      9.5: 6,
      1.6: 10,
      8.5: 120,
      0.5: 1,
      0.6: 0.35,
      5.1: 40,
      0.1: 2,
      5.17: 5.2,
      5.9: 10,
      6.4: 3.16,
    }[k] ?? (lo + hi) / 2;
  const first = mechanism(k, x0, initial, rule(x0, initial), 0, 0.5);
  el.innerHTML = `<div class="benchHeader"><strong>${first[0]}</strong><button class="resetBench">复位</button></div><p class="benchIntro"></p><div class="${sweep ? "coupled" : "singleView"}"><div class="device"></div>${sweep ? '<div class="trace"></div>' : ""}</div><div class="meter"></div><div class="adjust">${slider(label, lo, hi, step, x0)}${slider(control, low, high, inc, initial)}${third ? slider("二极管压降 V", 0.2, 1, 0.01, 0.5) : ""}</div><div class="benchTools"><button class="runBench">▷ 扫描参数</button><button class="holdBench">Ⅱ 暂停动作</button></div><p class="observe"></p>`;
  const $ = (s) => el.querySelector(s),
    sliders = [...el.querySelectorAll("input")],
    device = $(".device"),
    trace = $(".trace"),
    run = $(".runBench"),
    hold = $(".holdBench");
  $(".benchIntro").textContent = note;
  const animated = [0.13, 0.39, 0.76].some(
    (t) => mechanism(k, x0, initial, rule(x0, initial), t, 0.5)[1] !== first[1],
  );
  let time = 0,
    moving =
      animated &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches &&
      !read("still", false),
    scanning = false,
    visible = false,
    frame = 0,
    prev = 0,
    start = 0,
    from = 0;
  let x, q, y, p, fn;
  run.hidden = !sweep;
  hold.hidden = !animated;
  $(".benchTools").hidden = !animated && !sweep;
  function paint() {
    const [title, art, focus] = mechanism(k, x, q, y, time, p);
    device.innerHTML = `<svg viewBox="0 0 400 220" role="img" aria-label="${title}">${art}</svg>`;
    device.dataset.x = num(x);
    device.dataset.y = num(y);
    if ($(".observe").textContent !== focus) $(".observe").textContent = focus;
  }
  function sync() {
    [x, q, p = 0.5] = sliders.map((s) => {
      s.nextElementSibling.textContent = s.value;
      return +s.value;
    });
    fn = (u) => rule(u, q, p);
    y = fn(x);
    const extra = third
      ? [
          { color: "#c3a6ff", fn: (v) => 0.6 * p * v },
          { color: "#79a6ff", fn: (v) => (0.6 * q * v * v) / 1000 + 0.1 },
        ]
      : k === "5.2.4"
        ? [
            { color: "#ffb357", fn: (v) => (q * v) / 100 },
            { color: "#bba7ff", fn: (v) => q / (1 - v / 100) },
          ]
        : [];
    if (trace) sweepPlot(trace, { label, unit, lo, hi, x, fn, step, extra });
    $(".meter").innerHTML =
      `<span>${label}　<b>${num(x)}</b></span><span>${unit}　<b>${num(y)}</b></span>`;
    paint();
    if (k === "5.10")
      el.closest("article")
        .querySelector('[data-scene="sync"]')
        ?.dispatchEvent(new CustomEvent("loss", { detail: [x, q, p] }));
    if (k === "1.8")
      for (const view of el
        .closest("article")
        .querySelectorAll('[data-scene="wire"],[data-scene="skin_effect"]'))
        view.dispatchEvent(new CustomEvent("copper", { detail: [x, q] }));
  }
  function cycle(now) {
    if (!visible || !(moving || scanning)) return;
    frame = requestAnimationFrame(cycle);
    if (prev && now - prev < 65) return;
    const dt = Math.min(100, now - (prev || now));
    prev = now;
    if (moving) time = (time + dt / 8000) % 1;
    if (scanning) {
      start += dt;
      const u = Math.min(1, start / 12000);
      sliders[0].value =
        lo + (hi - lo) * (0.5 + 0.5 * Math.sin(from + 2 * Math.PI * u));
      if (u >= 1) {
        stop();
        if (!moving) {
          cancelAnimationFrame(frame);
        }
      }
      sync();
    } else paint();
  }
  function update() {
    cancelAnimationFrame(frame);
    prev = 0;
    hold.textContent = moving ? "Ⅱ 暂停动作" : "▷ 播放动作";
    el.classList.toggle("halted", !moving);
    if (visible && (moving || scanning)) frame = requestAnimationFrame(cycle);
  }
  function stop() {
    scanning = false;
    run.textContent = "▷ 扫描参数";
  }
  run.onclick = () => {
    if (scanning) stop();
    else {
      scanning = true;
      start = 0;
      from = Math.asin(
        Math.max(-1, Math.min(1, (2 * (x - lo)) / (hi - lo) - 1)),
      );
      run.textContent = "Ⅱ 停在当前值";
    }
    update();
  };
  hold.onclick = () => {
    if (scanning) {
      moving = false;
    } else moving = !moving;
    stop();
    update();
  };
  $(".resetBench").onclick = () => {
    stop();
    sliders.forEach((s) => (s.value = s.defaultValue));
    time = 0;
    sync();
    update();
  };
  sliders.forEach(
    (s) =>
      (s.oninput = () => {
        if (scanning) {
          stop();
          update();
        }
        sync();
      }),
  );
  if (k === "1.8")
    el.onfrequencyChange = (i) => {
      sliders[0].value = [1, 100, 1000][i];
      stop();
      sync();
    };
  if (trace) dragTrace(trace, sliders[0]);
  let preview =
    sweep && !animated &&
    !read("still", false) &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches;
  el.addEventListener("pointerdown", () => (preview = false));
  el.addEventListener("keydown", () => (preview = false));
  const observer = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (preview && e.intersectionRatio > 0.35) {
        preview = false;
        run.click();
      }
      update();
    },
    { threshold: [0, 0.35, 0.6] },
  );
  observer.observe(el);
  activeMotion.push(() => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  });
  sync();
  update();
}
