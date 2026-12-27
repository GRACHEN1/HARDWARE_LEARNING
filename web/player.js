let activeMotion = [];
function clearMotion() {
  activeMotion.splice(0).forEach((stop) => stop());
}
function mountScene(el) {
  const key = el.dataset.scene,
    initial = motionScene(key, 0, 0);
  if (!initial) throw Error(key);
  const { title, labels, period, live } = initial;
  const paired = key === "wire" || key === "skin_effect";

  let manual = false,
    i = paired ? 1 : 0,
    time = 0,
    last = 0,
    handle,
    paused =
      read("still", false) ||
      matchMedia("(prefers-reduced-motion:reduce)").matches,
    visible = false;
  el.innerHTML = `<div class="scenehead"><strong>${title}</strong><button class="pauseMotion"></button></div><div class="screen"></div><div class="modes">${labels.map((l) => `<button>${l}</button>`).join("")}</div><p></p>`;
  const svg = el.querySelector(".screen"),
    modes = [...el.querySelectorAll(".modes button")],
    control = el.querySelector(".pauseMotion"),
    caption = el.querySelector("p");
  let seek;
  if (
    live &&
    [
      "low",
      "high",
      "lcfilter",
      "pifilter",
      "wire",
      "nearwire",
      "crosscap",
      "store",
      "ramp",
      "sample",
      "startup",
      "spring",
      "lcEnergy",
      "core",
      "relay",
      "junction",
      "avalanche",
      "recover",
      "miller",
      "gate",
      "injection",
      "highgate",
      "rotorLag",
      "servo",
      "motor",
      "skin_effect",
    ].includes(key)
  ) {
    seek = document.createElement("input");
    seek.type = "range";
    seek.min = 0;
    seek.max = 999;
    seek.value = 0;
    seek.setAttribute("aria-label", "拖动暂停，逐帧查看" + title);
    seek.title = "拖动暂停，逐帧查看";
    seek.addEventListener("input", () => {
      paused = true;
      time = (period * Number(seek.value)) / 1000;
      paint(false);
      update();
    });
    el.querySelector(".screen").append(seek);
  }
  const canvas = document.createElement("div");
  svg.prepend(canvas);
  function paint(full) {
    if (seek) seek.value = Math.round((time / period) * 1000);
    const scene = motionScene(key, i, time / period);
    canvas.innerHTML = `<svg viewBox="0 0 480 266" role="img" aria-label="${title} · ${labels[i]}">${scene.art}</svg>`;
    if (paused || !visible) canvas.firstChild.pauseAnimations();
    if (full) {
      caption.textContent = scene.note[i];
      modes.forEach((m, n) => m.setAttribute("aria-pressed", n === i));
      control.textContent = paused ? "▷ 播放" : "Ⅱ 暂停";
    }
  }
  function frame(now) {
    if (!visible || paused) return;
    handle = requestAnimationFrame(frame);
    if (last && now - last < 42) return;
    time += Math.min(80, now - (last || now)) / 1000;
    last = now;
    if (time >= period) {
      time = 0;
      if (!live && !manual) {
        i = (i + 1) % labels.length;
        paint(true);
      }
    }
    if (live) paint(false);
  }
  function update() {
    cancelAnimationFrame(handle);
    last = 0;
    control.textContent = paused ? "▷ 播放" : "Ⅱ 暂停";
    if (visible && !paused) {
      canvas.firstChild.unpauseAnimations();
      handle = requestAnimationFrame(frame);
    } else canvas.firstChild.pauseAnimations();
  }
  control.onclick = () => {
    paused = !paused;
    update();
  };
  modes.forEach(
    (btn, j) =>
      (btn.onclick = () => {
        manual = true;
        i = j;
        if (!seek) time = 0;
        paint(true);
        update();
        if (paired)
          el.dispatchEvent(
            new CustomEvent("frequency", { bubbles: true, detail: j }),
          );
      }),
  );
  if (paired)
    el.addEventListener("pair", (e) => {
      i = e.detail;
      paint(true);
      update();
    });
  if (!live) {
    const auto = document.createElement("button");
    auto.className = "auto";
    auto.textContent = "自动切换";
    auto.setAttribute("aria-pressed", "true");
    modes.forEach((btn) =>
      btn.addEventListener("click", () =>
        auto.setAttribute("aria-pressed", "false"),
      ),
    );
    auto.onclick = () => {
      auto.setAttribute("aria-pressed", "true");
      manual = false;
      paused = false;
      time = 0;
      update();
    };
    el.querySelector(".modes").append(auto);
  }
  if (labels.length === 1) el.querySelector(".modes").hidden = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  });
  for (let j = 0; j < labels.length; j++) {
    const tmp = caption.cloneNode();
    tmp.textContent = motionScene(key, j, 0).note[j];
    tmp.setAttribute("aria-hidden", "true");
    caption.after(tmp);
  }
  paint(true);
  io.observe(el);
  activeMotion.push(() => {
    io.disconnect();
    cancelAnimationFrame(handle);
  });
}
function animatePlot(el) {
  const trace =
    el.querySelector("svg .mark")?.previousElementSibling ||
    el.querySelector("svg polyline:last-of-type");
  if (trace?.tagName === "polyline") trace.classList.add("drawing");
}
function playback(el) {
  const slider = el.querySelector("input[type=range]"),
    svg = el.querySelector("svg");
  if (!svg) return;
  const btn = document.createElement("button");
  btn.className = "demo";
  let frame = 0,
    last = 0,
    playing = false,
    start = 0,
    initial;
  if (slider) {
    btn.textContent = "▷ 演示参数变化";
    const advance = (now) => {
      if (!playing) return;
      if (now - start > 10000) {
        slider.value = initial;
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        end();
        return;
      }
      frame = requestAnimationFrame(advance);
      if (now - last < 70) return;
      last = now;
      let a = (now - start) / 10000;
      const mid = (Number(slider.min) + Number(slider.max)) / 2,
        amp = (slider.max - slider.min) / 2;
      slider.value =
        mid +
        amp *
          Math.sin(
            Math.asin(Math.max(-1, Math.min(1, (initial - mid) / amp))) +
              a * Math.PI * 2,
          );
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    };
    function end() {
      cancelAnimationFrame(frame);
      playing = false;
      btn.textContent = "▷ 演示参数变化";
    }
    btn.onclick = () => {
      if (playing) end();
      else {
        initial = +slider.value;
        playing = true;
        btn.textContent = "Ⅱ 停在当前值";
        start = performance.now();
        advance(start);
      }
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.target.tagName === "INPUT") end();
    });
    activeMotion.push(end);
    (el.querySelector(".calculation") || el).append(btn);
  } else {
    el.classList.add("circuitWalk");
    let rows = el.querySelectorAll("svg path,svg rect");
    rows.forEach((v, i) => (v.style.animationDelay = i * 0.33 + "s"));
    btn.textContent = "Ⅱ 暂停标示";
    btn.onclick = () => {
      el.classList.toggle("freeze");
      btn.textContent = el.classList.contains("freeze")
        ? "▷ 继续标示"
        : "Ⅱ 暂停标示";
    };
    el.append(btn);
  }
}
function installMotion(a) {
  function syncFreq(event) {
    a.querySelectorAll(
      '[data-scene="wire"],[data-scene="skin_effect"]',
    ).forEach((el) => {
      if (el !== event.target)
        el.dispatchEvent(new CustomEvent("pair", { detail: event.detail }));
    });
  }
  a.addEventListener("frequency", syncFreq);
  activeMotion.push(() => a.removeEventListener("frequency", syncFreq));
  a.querySelectorAll("[data-scene]").forEach(mountScene);
  a.querySelectorAll('.lab:not([data-lab="switch"]),.calculation').forEach(
    (el) => {
      animatePlot(el);
      playback(el);
    },
  );
  a.querySelectorAll(".formula").forEach((el) => {
    if (el.scrollWidth > el.clientWidth + 2) {
      el.tabIndex = 0;
      el.setAttribute("aria-label", "公式，左右滚动查看");
      el.insertAdjacentHTML(
        "afterend",
        '<small class="mathhint">左右滑动查看完整公式 ↔</small>',
      );
    }
  });
}
