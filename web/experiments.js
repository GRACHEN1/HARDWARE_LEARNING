// Supplement the original teaching diagrams. Time-domain labs reuse the exact plot function.
function enhanceLab(el) {
  const k = el.dataset.lab,
    first = el.querySelector("input"),
    original = el.querySelector(".viz,.plot");
  if (!first || !original) return;
  const pair = document.createElement("div"),
    aux = document.createElement("div");
  pair.className = "pairedLab";
  aux.className = "aux";
  original.before(pair);
  pair.append(original, aux);
  const timeline = [
    "buck",
    "bb",
    "precharge",
    "regen",
    "soft",
    "lc",
    "heat",
  ].includes(k);
  const physical = timeline || ["timing", "adc", "speed"].includes(k);
  const curve = !el.point && !el.pulse;
  aux.innerHTML =
    (physical ? '<div class="device"></div>' : "") +
    (curve ? '<div class="trace"></div>' : "") +
    '<div class="reading"></div>';
  const trace = aux.querySelector(".trace"),
    device = aux.querySelector(".device");
  if (timeline)
    el.insertAdjacentHTML(
      "beforeend",
      '<label class="phaseControl">' +
        (k === "regen"
          ? "能量进度 %"
          : el.pulse
            ? "两周期进度 %"
            : "时间进度 %") +
        '<input type="range" min="0" max="100" value="25" step=".1"><output></output></label>',
    );
  const phase = el.querySelector(".phaseControl input"),
    rad = Math.PI / 180;
  if (trace) dragTrace(trace, first);
  function draw() {
    const [x, y, z, w] = [...el.querySelectorAll("input")].map((e) => +e.value);
    const u = phase ? +phase.value / 100 : 0;
    let status = "";
    if (trace) {
      let [unit, fn, note = "", other] = {
        channel: [
          "有效过驱动 V",
          (v) => Math.max(0, v - 2.5),
          "阈值以下按零计，弱反型电流省略",
        ],
        arm: [
          "保持力矩 N·m",
          (v) => (y + 0.6) * 9.81 * 0.4 * Math.cos(v * rad),
        ],
        jacobian: [
          "肩轴力矩 N·m",
          (v) => 19.62 * 0.2 * (Math.cos(v * rad) + Math.cos((v + y) * rad)),
          "紫线为肘轴力矩",
          (v) => 19.62 * 0.2 * Math.cos((v + y) * rad),
        ],
        bearing: [
          "支座 B 反力 N",
          (v) => z * (1 + y / v),
          "紫线为支座 A，负值表示向下",
          (v) => (-z * y) / v,
        ],
        beam: [
          "端点挠度 mm",
          (v) => (z * y ** 3) / (3 * 69000 * ((30 * v ** 3) / 12)),
        ],
        twist: [
          "单侧加载总位移 mm",
          (v) => 400 * v * rad + 4000 / y,
          "先走完空程，再施加 10 N·m",
        ],
        planet: ["行星架转角 °", (v) => v / 5],
        wheel: ["偏航角速度 rad/s", (v) => (y - v) / 0.5],
        activecharge: [
          "开关频率 kHz",
          (v) => (10 * v * (48 - v)) / 48,
          "蓝条为高侧导通比例",
        ],
        limit: [
          "最大占空比 %",
          (v) => 100 - (y * v) / 1e4,
          "紫线为最小占空比",
          (v) => (z * v) / 1e4,
        ],
        pwm: [
          "最大占空比 %",
          (v) => 100 - ((y + z + w) * v) / 1e4,
          "紫线为最小占空比",
          (v) => ((y + 400) * v) / 1e4,
        ],
        park: [
          "q 轴电流 A",
          (v) => -2 * Math.sin(v * rad),
          "紫线为 d 轴电流",
          (v) => 2 * Math.cos(v * rad),
        ],
        speed: [
          "转子转速 r/min",
          (v) => ((60 * y) / v) * (1 - z / 100),
          "紫线为同步转速，极对数取整数",
          (v) => (60 * y) / v,
        ],
        system: [
          "电池侧功率 W",
          (v) => (v >= 0 ? (v * 100) / y : (v * y) / 100),
          "负值表示回馈，忽略辅助负载",
        ],
        reverse: [
          "二极管后端 V",
          (v) => Math.max(0, v - y),
          "仅计算第一行，按恒压降及电阻负载估算",
        ],
        ovp: [
          "串联开关后端 V",
          (v) => (v >= y ? 0 : v),
          "假设过压立即切断，忽略储能、迟滞与 TVS",
        ],
      }[k];
      sweepPlot(trace, {
        label: first.parentNode.firstChild.textContent,
        unit,
        fn,
        lo: +first.min,
        hi: +first.max,
        x,
        step: +first.step,
        extra: other ? [{ fn: other, color: "#bba7ff" }] : [],
      });
      status = unit + "　" + num(fn(x)) + (note ? " · " + note : "");
    }
    if (device) {
      const A = "#ffb65b",
        B = "#62e8d3",
        M = "#8eb2c9",
        D = "#254864",
        W = "#eef9ff",
        R = "#f48488";
      let g = "";
      const line = (d, c = M, width = 2) =>
        (g += `<path d="${d}" stroke="${c}" stroke-width="${width}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
      const txt = (a, b, s, c = W) =>
        (g += `<text x="${a}" y="${b}" text-anchor="middle" font-size="17" fill="${c}">${s}</text>`);
      const rect = (a, b, l, h, c = D) =>
        (g += `<rect x="${a}" y="${b}" width="${l}" height="${h}" rx="4" fill="${c}"/>`);
      const disc = (a, b, r, c) =>
        (g += `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`);
      const arrow = (a, b, l, h, c = A) => {
        const angle = Math.atan2(h - b, l - a);
        line("M" + a + " " + b + "L" + l + " " + h, c, 3);
        for (let j of [-0.5, 0.5])
          line(
            "M" +
              l +
              " " +
              h +
              "l" +
              -10 * Math.cos(angle + j) +
              " " +
              -10 * Math.sin(angle + j),
            c,
            3,
          );
      };
      const dial = (a, b, r, t, c) =>
        arrow(a, b, a + r * Math.cos(t), b - r * Math.sin(t), c);
      const cursor = (a, b, h = 208) =>
        original
          .querySelector("svg")
          .insertAdjacentHTML(
            "beforeend",
            `<path d="M${a} 10V${h}" stroke="#c9701d" stroke-dasharray="4 4"/><circle cx="${a}" cy="${b}" r="5" fill="#f19934" stroke="#fff"/>`,
          );
      const { X, Y, fn } = el.point || {};
      const v = fn?.(X * u);
      if (timeline && el.point) {
        cursor(65 + 471 * u, 208 - (168 * v) / Y);
        status =
          num(X * u) +
          (k === "regen" ? " J" : k === "heat" ? " s" : " ms") +
          " · " +
          num(v) +
          (k === "heat" ? " °C" : " V");
      }
      const cap = (level, title) => {
        rect(294, 38, 46, 135);
        let h = 127 * Math.min(1, Math.max(level, 0));
        rect(298, 169 - h, 38, h, B);
        line("M276 38V173M358 38V173", M, 5);
        txt(316, 204, title);
      };
      switch (k) {
        case "timing": {
          disc(112, 110, 89, D);
          const th = 0.00036 * x * y;
          for (let j = 0; j < 24; j++)
            disc(
              112 + 80 * Math.cos((j * Math.PI) / 12),
              110 - 80 * Math.sin((j * Math.PI) / 12),
              2,
              M,
            );
          dial(112, 110, 71, th * rad, B);
          dial(112, 110, 58, 0, A);
          txt(303, 79, "采样角度", A);
          txt(303, 112, "执行时角度", B);
          txt(303, 154, "相差 " + num(th) + "°");
          status = "沿正向旋转 · 以采样角度为零";
          break;
        }
        case "adc": {
          const ideal = 1.65 + 0.005 * x * y,
            actual = Math.min(3.3, Math.max(0, ideal));
          line("M24 72H74l9 -12 13 24 13 -24 13 24 13 -24 9 12H202", A, 3);
          if (x) arrow(x > 0 ? 48 : 174, 34, x > 0 ? 174 : 48, 34, B);
          line("M69 72V144H199M157 72V112H199");
          line("M199 87L267 129 199 170Z", B);
          line("M267 129H304");
          txt(109, 179, num(x * 5) + " mV", A);
          txt(228, 198, "×" + y);
          rect(305, 33, 51, 141);
          rect(
            310,
            169 - (128 * actual) / 3.3,
            41,
            (128 * actual) / 3.3,
            actual !== ideal ? R : B,
          );
          txt(330, 201, num(actual) + " V");
          status = "5 mΩ 分流器 · 输出偏置 1.65 V";
          break;
        }
        case "speed": {
          const turns = y / x / 10;
          disc(105, 110, 94, D);
          disc(105, 110, 62, "#0a2137");
          for (let i = 0; i < x * 2; i++)
            disc(
              105 + 77 * Math.cos((i * Math.PI) / x),
              110 - 77 * Math.sin((i * Math.PI) / x),
              Math.min(10, 31 / x),
              i % 2 ? A : B,
            );
          dial(105, 110, 86, 2 * Math.PI * turns, B);
          dial(105, 110, 55, 2 * Math.PI * turns * (1 - z / 100), A);
          txt(293, 57, "经过 0.1 s");
          txt(295, 98, "磁场 " + num(turns) + " 圈", B);
          txt(295, 139, "转子 " + num(turns * (1 - z / 100)) + " 圈", A);
          txt(295, 181, x + " 对磁极");
          break;
        }
        case "precharge": {
          const i = (54.6 - v) / x;
          line("M40 87H272M272 144H40V87", M);
          rect(95, 66, 91, 42);
          txt(141, 94, x + " Ω", A);
          txt(133, 43, "电阻电流 " + num(i) + " A");
          arrow(192, 87, 205 + (55 * i) / 5.46, 87, A);
          line("M224 87V146", M);
          rect(200, 98, 48, 34);
          txt(224, 122, "负载");
          cap(v / 54.6, "母线");
          txt(119, 189, "充电 " + num(i - y / 1000) + " A", B);
          break;
        }
        case "regen": {
          const a = 2 * Math.PI * u;
          disc(86, 103, 57, D);
          dial(86, 103, 47, a, A);
          txt(86, 192, "制动回馈", A);
          arrow(149, 103, 259, 103, B);
          txt(203, 78, num(y * u) + " J");
          cap(v / 75, "母线");
          if (v > 55) txt(212, 144, "超过 55 V", R);
          break;
        }
        case "lc": {
          const i = 48 * Math.sqrt((y * 0.001) / x) * Math.sin(2 * Math.PI * u);
          line("M28 104H61" + "q0 -30 14 -30t14 30".repeat(4) + "H267", B, 3);
          if (Math.abs(i) > 0.001)
            arrow(i > 0 ? 189 : 257, 74, i > 0 ? 257 : 189, 74, A);
          txt(146, 41, num(i) + " A", A);
          txt(138, 145, x + " mH");
          txt(138, 186, "磁能 " + num(0.5 * x * i * i) + " mJ", B);
          cap(v / 96, y + " µF");
          break;
        }
        case "soft": {
          const i = v >= 12 ? 0 : Math.max(0, Math.min(12 / x, y - z));
          txt(136, 35, "可分配电流 " + y + " A");
          rect(32, 65, 201, 21);
          rect(32, 65, 201 * Math.min(z / y, 1), 21, A);
          rect(32 + 201 * Math.min(z / y, 1), 65, (201 * i) / y, 21, B);
          txt(125, 123, "负载需求 " + z + " A", A);
          txt(125, 159, "电容电流 " + num(i) + " A", B);
          if (i > 0) arrow(239, 76, 268, 76, B);
          cap(v / 12, "输出");
          break;
        }
        case "heat": {
          const t = (v - z) / (x * y);
          rect(53, 91, 294, 21, M);
          rect(126, 56, 148, 35, "rgb(" + Math.round(90 + 160 * t) + ",88,79)");
          txt(200, 81, "结温 " + num(v) + " °C");
          for (let j = 0; j < 9; j++) rect(70 + 31 * j, 112, 13, 47, M);
          for (let j = 0; j < 3; j++)
            if (t > 0.005)
              arrow(110 + 90 * j, 162, 110 + 90 * j, 163 + 29 * t, A);
          txt(200, 26, "损耗 " + x + " W", A);
          txt(200, 216, "向环境传热 " + num((v - z) / y) + " W", B);
          break;
        }

        case "buck":
        case "bb": {
          const { ton, off, bottom, top } = el.pulse,
            t = u === 1 ? 1 - 1e-9 : (u * 2) % 1,
            on = t < ton,
            free = t >= ton && t < ton + off;
          const level = on ? t / ton : free ? 1 - (t - ton) / off : 0;
          const i = bottom + level * (top - bottom);
          cursor(
            65 + 450 * u,
            108 + 25 * (top - bottom) * (1 - 2 * level),
            151,
          );
          const h = k === "buck";
          txt(
            200,
            30,
            on
              ? "输入接通 · 电感储能"
              : free
                ? "输入断开 · 电感放能"
                : "零电流区 · 电容供电",
            on ? A : B,
          );
          line(
            "M28 76H85M123 76H166M278 76H363V164H28V76M287 76V108M276 108H298M276 118H298M287 118V164",
          );
          disc(28, 118, 16, D);
          txt(28, 123, "+", A);
          line("M85 76L123 " + (on ? 76 : 53), on ? A : M, 4);
          if (h) {
            line("M144 76V164M166 76" + "q0 -22 14 -22t14 22".repeat(4), M, 3);
            line("M132 132L144 111 156 132ZM131 110H157", free ? B : M, 3);
            if (on || free) arrow(170, 103, 270, 103, on ? A : B);
            if (free) arrow(144, 159, 144, 141, B);
          } else {
            line("M166 76H201M201 164V76M201 76H278");
            rect(183, 88, 36, 62);
            txt(201, 125, "L", B);
            line("M267 62L242 76 267 90ZM241 62V90", free ? B : M, 3);
            if (free) arrow(331, 76, 292, 76, B);
            if (on || free) arrow(162, 94, 162, 151, on ? A : B);
          }
          rect(342, 95, 42, 47);
          txt(363, 125, "R");
          txt(81, 127, h ? x + " V" : "12 V", A);
          txt(316, 143, h ? "5 V" : "−" + x + " V", B);
          rect(76, 186, 248, 12);
          rect(76, 186, (248 * i) / top, 12, on ? A : B);
          status = "电感电流 " + num(i) + " A · 条长按本次峰值归一化";
          break;
        }
      }
      device.innerHTML = `<svg role="img" aria-label="${status}" viewBox="0 0 400 220">${g}</svg>`;
    }
    aux.querySelector(".reading").textContent = status;
  }
  el.addEventListener("input", draw);
  draw();
}
