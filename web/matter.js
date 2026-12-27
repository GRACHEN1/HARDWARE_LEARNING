// Round solid wire: J(r)/J(a) = J0((1-j)r/delta) / J0((1-j)a/delta).
// The clock is phase, not real time. Each comparison normalizes to the surface amplitude.
const wireMemo = new Map();
function copperProfile(f, radius = 0.5) {
  const cacheKey = f + "/" + radius;
  if (wireMemo.has(cacheKey)) return wireMemo.get(cacheKey);
  const depth = 1000 * Math.sqrt(1.72e-8 / (Math.PI * 4e-7 * Math.PI * f));
  function bessel(radius) {
    let x = 1,
      y = 0,
      re = 1,
      im = 0;
    for (let k = 1; k <= 48; k++) {
      const step = (radius / depth) ** 2 / (2 * k * k);
      [x, y] = [-y * step, x * step];
      re += x;
      im += y;
      if (Math.hypot(x, y) < 1e-15) break;
    }
    return [re, im];
  }
  const [ar, ai] = bessel(radius),
    den = ar * ar + ai * ai;
  const data = Array.from({ length: 41 }, (_, i) => {
    const [u, v] = bessel((i * radius) / 40);
    return [(u * ar + v * ai) / den, (v * ar - u * ai) / den];
  });
  const result = { depth, data };
  wireMemo.set(cacheKey, result);
  if (wireMemo.size > 64) wireMemo.delete(wireMemo.keys().next().value);
  return result;
}
function matterScene(key, state, t, h) {
  const {
    a,
    b,
    m,
    w,
    r,
    violet,
    path,
    box,
    tx,
    dot,
    arrow,
    coil,
    cap,
    src,
    load,
    wave,
    F,
  } = h;
  const { sin, cos, exp, abs, min, max, sqrt } = Math;
  const TA = F * t,
    ac = cos(TA),
    hi = state > 0;
  let title,
    labels,
    note,
    art = "",
    period = 6;
  const H = (name, l, n) => {
    title = name;
    labels = l;
    note = n;
  };
  const fade = (alpha, s) =>
    `<g opacity="${Math.max(0, Math.min(1, alpha))}">${s}</g>`;
  const ring = (x, y, R, c, width = 1.6, dash = "") =>
    `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  const sign = (x, y, I) => tx(x, y + 6, I > 0 ? "⊙" : "⊗", I > 0 ? a : b, 23);
  // A train of chevrons denotes conventional current, never individual electron speed.
  const stream = (x, y, X, Y, i, c = a, shift = t * 4) => {
    const d = Math.hypot(X - x, Y - y),
      n = Math.max(1, Math.floor(d / 34));
    if (abs(i) < 0.015) return "";
    return fade(
      min(1, abs(i) * 1.2),
      `<g transform="translate(${x} ${y}) rotate(${(Math.atan2(Y - y, X - x) * 360) / F})">` +
        repeat(n, (j) => {
          let u =
            6 + (((shift * (i > 0 ? 1 : -1) + j + 100 * n) % n) / n) * (d - 12);
          return path(
            "M" +
              (u - 5 * Math.sign(i)) +
              " -4L" +
              u +
              " 0l" +
              -5 * Math.sign(i) +
              " 4",
            c,
            2.8,
          );
        }) +
        "</g>",
    );
  };
  const plus = (x, y, pol, c) => tx(x, y + 5, pol > 0 ? "+" : "−", c, 17);
  const plates = (x, y, charge, space = 58) => {
    const left = x - space / 2,
      right = x + space / 2;
    return (
      box(left - 6, y - 47, 7, 94, "#8aaec3", 2) +
      box(right, y - 47, 7, 94, "#8aaec3", 2) +
      repeat(5, (i) =>
        fade(
          min(1, max(0, abs(charge) * 5 - i)),
          plus(left - 15, y - 36 + i * 18, charge, a) +
            plus(right + 15, y - 36 + i * 18, -charge, b),
        ),
      ) +
      fade(
        abs(charge),
        repeat(3, (j) =>
          charge > 0
            ? arrow(
                left + 6,
                y - 26 + j * 26,
                right - 6,
                y - 26 + j * 26,
                violet,
              )
            : arrow(
                right - 6,
                y - 26 + j * 26,
                left + 6,
                y - 26 + j * 26,
                violet,
              ),
        ),
      )
    );
  };
  const [freq, diameter] = h.copper || [[1, 100, 1000][state], 1],
    radius = diameter / 2;
  if (key === "skin_effect") {
    H(
      "同一截面 · 从外表面扫到轴心",
      ["1 kHz", "100 kHz", "1 MHz"],
      [
        "整个截面的电流密度幅值相近。",
        "表层的幅值较高，向内逐渐减小。",
        "外层很薄，中心的电流密度幅值只占表面的约 0.4%。",
      ],
    );
    const { data, depth } = copperProfile(freq * 1000, radius);
    const value = (u) => {
      const k = (1 - u) * 40,
        i = Math.min(39, Math.floor(k)),
        dx = k - i;
      return (
        Math.hypot(...data[i]) * (1 - dx) + Math.hypot(...data[i + 1]) * dx
      );
    };
    art =
      tx(142, 24, "相对电流密度幅值", b, 16) +
      path("M65 46V203H447") +
      tx(33, 51, "1.0") +
      tx(36, 208, "0") +
      tx(76, 225, "表面") +
      tx(424, 225, "轴心");
    for (let j = 1; j < 4; j++)
      art += path("M65 " + (203 - j * 39.25) + "H447", m, 0.8, "3 5");
    art += wave(value, 65, 203, 382, 157, b);
    if (depth < radius)
      art +=
        path("M" + (65 + (depth * 382) / radius) + " 46V203", m, 1.5, "5 5") +
        tx(65 + (depth * 382) / radius, 39, "δ", m);
    art +=
      dot(65 + t * 382, 203 - value(t) * 157, 6, a) +
      tx(
        249,
        252,
        "深度 " +
          (t * radius).toFixed(3) +
          " mm　幅值 " +
          (value(t) * 100).toFixed(1) +
          "%",
        w,
        16,
      );
  } else if (key === "wire") {
    H(
      "圆铜线 · 电流在截面上怎样分布",
      ["1 kHz", "100 kHz", "1 MHz"],
      [
        "半径小于集肤深度。表层和中心几乎同时换向，大部分截面都在导电。",
        "外圈先换向，中心响应滞后。短时间内，内外层甚至会出现相反方向的局部电流。",
        "只有靠近表面的窄环保持较高电流密度。看右侧纵切面，比较表层与轴线附近的箭头。",
      ],
    );
    const { depth, data } = copperProfile(freq * 1000, radius);
    const J = (i) => data[i][0] * ac - data[i][1] * sin(TA),
      strength = (i) => Math.hypot(...data[i]);
    const color = (v) => (v > 0 ? a : b);
    art =
      tx(118, 23, "横截面 · 直径 " + diameter + " mm") +
      tx(350, 23, "沿轴剖开看电流");
    art += dot(118, 128, 90, "#071726") + box(249, 38, 207, 180, "#071726", 4);
    for (let i = 40; i >= 0; i--) {
      const v = J(i),
        dy = 2.2 * i;
      art += fade(
        abs(v) * 0.8,
        ring(118, 128, 0.8 + dy, color(v), 2.4) +
          path(
            "M250 " + (128 - dy) + "H455 M250 " + (128 + dy) + "H455",
            color(v),
            2.4,
          ),
      );
    }
    art +=
      ring(118, 128, 90, "#e3a56c", 2) +
      path("M248 38H457M248 218H457", "#e3a56c", 2);
    for (let i of [-39, -35, -28, -17, 0, 17, 28, 35, 39]) {
      let v = J(abs(i)),
        y = 128 + 2.2 * i;
      art += stream(
        254,
        y,
        451,
        y,
        v,
        w,
        (data[abs(i)][0] * sin(TA) + data[abs(i)][1] * cos(TA)) * 2,
      );
    }
    if (depth < radius)
      art += ring(118, 128, 90 * (1 - depth / radius), w, 1.2, "3 4");
    art +=
      box(62, 113, 112, 28, "#0c2136", 8) +
      tx(118, 133, "δ " + depth.toFixed(3) + " mm", w, 16);
    art +=
      tx(115, 248, "橙 ⊙ 向外　青 ⊗ 向内", w, 15) +
      tx(352, 248, "中心幅值 " + (strength(0) * 100).toFixed(1) + " %", w, 16);
  } else if (key === "nearwire") {
    H(
      "两根导线 · 改变相邻电流的方向",
      ["反向电流", "同向电流", "拉开距离"],
      [
        "去程和回程反向时，两根线之间的磁场相加。高频电流更集中在彼此靠近的表面。",
        "电流同向时，间隙中的磁场部分抵消，电流更集中在两根导线各自的外侧。",
        "仍保持反向电流。增大中心距，邻线在本线表面产生的磁场减弱，周向分布趋于均匀。",
      ],
    );
    const sep = state === 2 ? 139 : 78;
    art += tx(240, 26, "⊙ 出纸面　⊗ 入纸面　亮度表示相对强弱", m, 15);
    for (let j of [-1, 1]) {
      const X = 240 + j * sep,
        I = ac * (j === 1 && state !== 1 ? -1 : 1);
      art += dot(X, 133, 63, "#102236") + ring(X, 133, 64, "#c5936d", 2);
      for (let i = 0; i < 48; i++) {
        const u = (F * i) / 48,
          k =
            1 +
            (state === 2 ? 0.14 : 0.83) * cos(u) * j * (state === 1 ? 1 : -1);
        art += fade(
          0.13 + 0.46 * k * abs(I),
          dot(X + 55 * cos(u), 133 + 55 * sin(u), 4.4 + 2 * k, I >= 0 ? a : b),
        );
      }
      art += fade(abs(I), sign(X, 133, I));
      const dy = I > 0 ? -1 : 1;
      art += fade(
        abs(I),
        path(
          "M" + (X - 44) + " 133a44 44 0 1 1 88 0a44 44 0 1 1 -88 0",
          violet,
          1.4,
          "4 4",
        ) + arrow(X + 44, 133 - 9 * dy, X + 44, 133 + 9 * dy, violet),
      );
    }
    art += tx(
      240,
      241,
      ["间隙侧电流密度较大", "外侧电流密度较大", "间距增大，周向差异减小"][
        state
      ],
      w,
    );
  } else if (key === "crosscap") {
    H(
      "寄生电容 · 两条铜线之间的电场",
      ["相邻长线", "减小重叠", "放慢边沿"],
      [
        "上方铜线电压改变，两侧表面电荷重新分布。下方导体的电荷经回路流动，受扰端出现瞬态电流。",
        "重叠面积缩小，互电容降低。在相同电压变化率下，受扰端需要重新分配的电荷减少。",
        "保持原来的几何结构，拉长电压变化时间。每次转移的总电荷相近，电流峰值降低。",
      ],
    );
    const L = state === 1 ? 115 : 288,
      d = state === 2 ? 0.36 : 0.12;
    const p = t < 0.5 ? t : t - 0.5,
      dir = t < 0.5 ? 1 : -1,
      phase = min(1, p / d);
    const v = 0.5 - dir * 0.5 * cos(phase * Math.PI),
      I = (((dir * sin(phase * Math.PI) * 0.12) / d) * L) / 288;
    art +=
      tx(108, 26, "开关节点", a) +
      tx(356, 26, "电压 " + (v * 12).toFixed(1) + " V", w);
    art +=
      box(40, 52, 362, 16, "#a76e44", 3) +
      box(94, 156, L, 16, "#99734f", 3) +
      path("M" + (94 + L) + " 164H435V217H96", m, 2) +
      box(419, 176, 32, 29, "#476984") +
      tx(435, 196, "R");
    for (let j = 0; j < Math.round(L / 29); j++) {
      let x = 106 + j * 29;
      art += fade(
        v,
        plus(x, 80, 1, a) + arrow(x, 96, x, 127, violet) + plus(x, 142, -1, b),
      );
    }
    art += stream(95, 164, 433, 164, I, b) + stream(431, 217, 99, 217, I, b);
    art +=
      tx(70, 192, "受扰线", b) +
      tx(
        247,
        249,
        "耦合电流　" +
          (abs(I) < 0.001
            ? "接近零"
            : (I > 0 ? "→ " : "← ") + Math.round(abs(I) * 100) + " % 峰值"),
        b,
      );
  } else if (["store", "ramp", "sample", "startup"].includes(key)) {
    const sample = key === "sample",
      ramp = key === "ramp" || key === "startup";
    H(
      sample
        ? "采样保持 · 开关断开时留下多少电荷"
        : ramp
          ? "恒流充电 · 为什么电压呈斜坡"
          : "极板电荷 · 从充电到放电",
      sample
        ? ["采集 1τ", "采集 5τ", "采集 9τ"]
        : ramp
          ? ["原电流", "电流加倍", "电容加倍"]
          : ["充电", "开路保持", "接入负载"],
      sample
        ? [
            "接通一倍时间常数，采样电容只建立到约 63%。开关断开后，转换器读到的是这个偏低的值。",
            "同样的源阻抗，延长采集时间，极板电荷更接近目标，误差约为满阶跃的 0.67%。",
            "保持到九倍时间常数后，满阶跃残差约为 0.0123%。12 位精度的半个码还要稍长一点。",
          ]
        : ramp
          ? [
              "电流从一侧流入，另一侧流出，绝缘层内的电场逐渐增强。此处到目标电压后停止充电。",
              "每秒送入的电荷加倍，同一个电容更快达到目标电压。",
              "电流保持原值。相同时间内送入的电荷相同，电容加倍后电压上升速度减半。",
            ]
          : [
              "开始时极板压差小，电阻上压差大。随着极板上异号电荷积累，电场增强，回路电流逐渐减小。",
              "关断前已充满。理想绝缘层隔开两块极板，外部没有闭合通路，已有电荷保留。",
              "断开电源后接入负载。两侧多余电荷经外部回路逐渐中和，电场和电流一起减弱。",
            ],
    );
    const dis = !sample && !ramp && state === 2,
      hold = !sample && !ramp && state === 1;
    const run = sample ? t < 0.68 : ramp ? t * [1, 2, 0.5][state] < 0.8 : !hold;
    const x = sample ? min(t / 0.68, 1) * [1, 5, 9][state] : t * 5;
    const v = hold
      ? 1
      : dis
        ? exp(-x)
        : ramp
          ? min(1, (t * [1, 2, 0.5][state]) / 0.8)
          : 1 - exp(-x);
    const I = !run ? 0 : dis ? -v : ramp ? [0.5, 1, 0.5][state] : exp(-x);
    const q = state === 2 && ramp ? v * 2 : v;
    art +=
      path("M55 154V49H128 M173 49H412V154H275 M205 154H55", m, 2.6) +
      box(220, 37, 77, 24, "#33536b") +
      tx(258, 55, ramp ? "限流" : "R") +
      dot(128, 49) +
      dot(173, 49) +
      path(run ? "M128 49H173" : "M128 49L168 24", b, 3);
    art += dis
      ? box(41, 82, 28, 41, "#925839") + tx(55, 109, "R")
      : dot(55, 103, 22, "#284968") +
        (ramp
          ? arrow(55, 116, 55, 90, b)
          : tx(55, 100, "+", w, 17) + tx(55, 118, "−", w, 17));
    art +=
      plates(240, 154, -v) +
      tx(
        240,
        91,
        sample
          ? run
            ? "采集"
            : "保持"
          : hold
            ? "断开"
            : dis
              ? "电场减弱"
              : run
                ? "充电中"
                : "达到目标",
        w,
      );
    art +=
      stream(62, 49, 123, 49, I) +
      stream(302, 49, 409, 49, I) +
      stream(411, 53, 411, 151, I) +
      stream(406, 154, 286, 154, I) +
      stream(194, 154, 60, 154, I, b) +
      stream(55, 149, 55, 126, I, b);
    art += tx(
      240,
      236,
      "电容电压 " +
        (100 * v).toFixed(1) +
        " %  ·  " +
        (sample
          ? "采样开关" + (run ? "闭合" : "断开")
          : ramp
            ? "相对电荷 " + q.toFixed(2)
            : "回路电流 " + (100 * abs(I)).toFixed(1) + " %"),
    );
  } else if (key === "spring") {
    H(
      "质量块与弹簧 · 能量如何来回交换",
      ["小阻尼", "较强阻尼", "临界阻尼"],
      [
        "放开右侧受拉的弹簧。小车经过平衡点时仍有速度，继续压缩弹簧，动能又转回弹性势能。",
        "阻尼器把一部分机械能变成热。返回平衡点时速度较低，越过平衡点的距离缩短。",
        "从静止释放的理想临界阻尼系统不越过平衡点，机械能最终耗散在阻尼器中。",
      ],
    );
    const z = [0.055, 0.42, 1][state],
      u = t * 16,
      k = sqrt(1 - z * z),
      v = exp(-z * u),
      s = k ? v * (cos(k * u) + (z * sin(k * u)) / k) : v * (1 + u),
      vel = k ? (-v * sin(k * u)) / k : -u * v;
    const X = 267 + 123 * s;
    art +=
      box(29, 40, 18, 112, "#5a768c") +
      path("M35 155H458M267 26V159", m, 2, "4 4") +
      tx(265, 20, "平衡点", m, 14);
    art += path(
      "M47 69H59" +
        repeat(
          16,
          (i) =>
            "L" + (59 + ((i + 1) * (X - 113)) / 17) + " " + (i % 2 ? 80 : 58),
        ) +
        "L" +
        (X - 54) +
        " 69H" +
        (X - 38),
      a,
      3,
    );
    art +=
      path("M47 119H70M77 119H" + (X - 38), m, 4) +
      box(64, 105, 42, 28, "#425e76") +
      box(X - 38, 47, 76, 87, "#33749a") +
      tx(X, 98, "负载") +
      dot(X - 22, 144, 10, m) +
      dot(X + 22, 144, 10, m);
    if (abs(vel) > 0.12) art += arrow(X, 39, X + 65 * vel, 39, b);
    [s * s, vel * vel, max(0, 1 - s * s - vel * vel)].forEach((e, i) => {
      let y = 185 + i * 30;
      art +=
        tx(71, y, ["弹性势能", "动能", "耗散热"][i]) +
        box(127, y - 12, 302, 12, "#29465e") +
        box(127, y - 12, e * 302, 12, [a, b, r][i]);
    });
    period = 9;
  } else if (key === "lcEnergy") {
    H(
      "LC 振荡 · 电场与磁场交替储能",
      ["理想回路", "存在阻尼"],
      [
        "电容放电建立电流。电容电压过零时，电感中的磁能最大，电流继续流动，把电容反向充电。",
        "电阻消耗能量。每次电流换向后，下一次充电达到的电压幅值都会减小。",
      ],
    );
    const u = TA * 2,
      z = hi ? 0.13 : 0,
      k = sqrt(1 - z * z),
      e = exp(-z * u),
      v = e * (cos(k * u) + (z * sin(k * u)) / k),
      I = (e * sin(k * u)) / k;
    art +=
      path("M203 177H53V60H200M280 60H425V177H277") +
      coil(200, 60) +
      plates(240, 177, v) +
      tx(117, 27, "电感 L") +
      tx(239, 250, "电容 C");
    for (let j = 1; j <= 3; j++)
      art += fade(
        abs(I),
        `<ellipse cx="240" cy="58" rx="${40 + j * 13}" ry="${18 + j * 9}" fill="none" stroke="${b}" stroke-width="1.8"/>`,
      );
    art +=
      stream(55, 60, 187, 60, I, b) +
      stream(293, 60, 424, 60, I, b) +
      stream(422, 63, 422, 172, I, b) +
      stream(420, 177, 281, 177, I, b) +
      stream(196, 177, 56, 177, I, b) +
      stream(53, 172, 53, 63, I, b);
    art +=
      tx(111, 127, "磁能 " + Math.round(100 * I * I) + "%", b) +
      tx(367, 127, "电能 " + Math.round(100 * v * v) + "%", violet);
    if (hi) art += box(303, 48, 62, 24, "#934834") + tx(334, 66, "R");
    period = 10;
  } else if (key === "core") {
    H(
      "磁芯与气隙 · 磁通沿哪里闭合",
      ["闭合磁芯", "加入气隙", "增大安匝"],
      [
        "电流经过绕组，磁通沿磁芯闭合。观察电流换向时磁通方向也随之反转。",
        "保持相同安匝，气隙增加磁阻，主磁通减小。气隙附近可见边缘磁场，附近铜箔可能出现额外损耗。",
        "同一有隙磁路中，增加励磁电流可提高磁通。接近饱和后增量磁导下降，电感量也会下降。",
      ],
    );
    const I = ac * (state === 2 ? 2 : 1),
      B = I * (hi ? 0.46 : 1);
    art +=
      path("M114 52H365V209H114Z", "#374f64", 57) +
      path("M114 52H365V209H114Z", "#5e7888", 38);
    if (hi)
      art += box(330, 116, 71, 29, "#10283e", 0) + tx(430, 136, "气隙", a);
    for (let j = 0; j < 6; j++)
      art +=
        box(68, 75 + j * 20, 93, 11, "#d38843") +
        dot(73, 80 + j * 20, 4, "#ffd596");
    for (let j = -1; j <= 1; j++) {
      let x = 365 + 15 * j,
        y = 52 - 15 * j,
        d = 209 + 15 * j;
      art += fade(
        abs(B),
        path(
          `M${114 - 15 * j} ${y}H${x}V111 q${hi ? j * 22 : 0} 18 0 39V${d}H${114 - 15 * j}Z`,
          b,
          2,
        ) +
          stream(149, y, 323, y, B, b, t * 6) +
          stream(322, d, 147, d, B, b, t * 6),
      );
    }
    art +=
      tx(241, 118, "绕组电流 " + I.toFixed(2), a) +
      tx(241, 148, "主磁通 " + B.toFixed(2), b) +
      tx(235, 258, "相对值 · 线性磁路示意", m, 15);
  } else if (key === "relay") {
    H(
      "继电器 · 从线圈到触点",
      ["通电吸合", "断电释放"],
      [
        "线圈通电后磁通增大，衔铁克服弹簧力，常开触点闭合。控制侧和负载侧之间没有直接导电路径。",
        "线圈电流衰减，磁力减小，弹簧使触点分离。示意未展开线圈续流与触点弹跳。",
      ],
    );
    const z = min(1, max(0, (t - 0.14) * 3)),
      q = hi ? 1 - z : z,
      y = 49 + 52 * q;
    art +=
      path("M102 132V197H263V132", "#587386", 35) +
      repeat(5, (i) => box(71, 126 + i * 13, 61, 8, "#e89e56")) +
      path("M72 101L273 " + y, w, 10) +
      path("M302 101H423V211H301V143", m, 3) +
      src(362, 211) +
      box(412, 134, 22, 44, "#5a7284") +
      path("M269 " + y + "H301V143", a, 3) +
      dot(301, 101, 6, b) +
      dot(301, y, 5, a);
    art +=
      fade(q, path("M102 127V101H263V184H102V130", b, 3, "5 4")) +
      tx(86, 233, "线圈") +
      tx(182, 36, "衔铁") +
      tx(423, 87, "负载") +
      tx(355, 50, q > 0.98 ? "闭合" : "分离", b);
    if (q > 0.98)
      art += stream(305, 101, 421, 101, 1) + stream(421, 211, 303, 211, 1);
  } else if (["junction", "recover", "avalanche"].includes(key)) {
    const av = key === "avalanche",
      rec = key === "recover";
    H(
      av
        ? "雪崩 · 强电场下的碰撞电离"
        : rec
          ? "换向 · 结区存储电荷怎样消退"
          : "PN 结 · 势垒与注入",
      ["正向注入", "反向抽取", av ? "雪崩倍增" : "反向阻断"],
      [
        "外加正偏压使耗尽区变窄。电子从 N 区注入 P 区，空穴从 P 区注入 N 区，形成过剩少数载流子。",
        "刚换向时，前一阶段存储的少数载流子仍会被抽走或复合。反向电流在电荷消退后才降下来。",
        av
          ? "足够高的反向电场让载流子获得能量，碰撞电离产生额外电子与空穴。图示只表达倍增过程，不代表允许的雪崩持续时间。"
          : "过剩载流子已消退，耗尽层展开，剩余反向漏电流很小。示意针对 PN 结，肖特基器件机理不同。",
      ],
    );
    const z = state === 0 ? 1 : state === 1 ? 1 - t : 0,
      d = 54 - 38 * z,
      hit = av && state === 2;
    art +=
      box(29, 64, 211, 140, "#623e38") +
      box(240, 64, 211, 140, "#204866") +
      box(240 - d, 64, d * 2, 140, "#364356", 0) +
      tx(87, 42, "P 区", a) +
      tx(390, 42, "N 区", b) +
      tx(240, 42, "耗尽区", m);
    for (let j = 0; j < 4; j++) {
      art +=
        plus(240 - d * 0.55, 84 + j * 33, -1, m) +
        plus(240 + d * 0.55, 84 + j * 33, 1, m);
      for (let i = 0; i < 4; i++) {
        let x = 47 + 34 * i + 6 * sin(TA + i + j);
        art += plus(x, 88 + j * 32, 1, a) + dot(480 - x, 88 + j * 32, 5, b);
      }
    }
    for (let j = 0; j < 5; j++) {
      const u = (t * 2 + j / 5) % 1;
      let x = state === 1 ? 183 + t * (147 + j * 7) : 142 + u * 170;
      if (hit) {
        for (let k = 0; k <= j; k++) {
          let progress = min(2, max(0, t * 6 - j));
          art += fade(
            min(1, progress * 10) * max(0, 2 - progress),
            dot(240 + progress * 87, 85 + 21 * k, 4, b) +
              plus(240 - progress * 87, 85 + 21 * k, 1, a),
          );
        }
      } else
        art += fade(
          z,
          plus(hi ? 480 - x : x, 79 + 25 * j, 1, a) +
            dot(hi ? x : 480 - x, 94 + 25 * j, 4, b),
        );
    }
    art += tx(240, 238, "橙 ＋ 空穴　青 ● 电子　灰 ± 固定离子", w, 15);
  } else if (["miller", "gate", "injection", "highgate"].includes(key)) {
    const edge = key === "injection",
      high = key === "highgate";
    H(
      edge
        ? "关断管 · 漏极边沿怎样抬高栅压"
        : high
          ? "高侧驱动 · 栅压跟随源极移动"
          : "MOSFET · 栅极电荷流向哪里",
      edge
        ? ["弱下拉", "强下拉"]
        : high
          ? ["对地固定", "浮动驱动"]
          : ["栅源充电", "米勒平台", "增强导通"],
      edge
        ? [
            "漏极电压快速上升，位移电流经 Cgd 进入栅极。回流阻抗较大时，栅压可能被抬高，出现误导通。",
            "同样的边沿下，缩短下拉回路、降低其阻抗可减小栅极电压峰值。电流仍需经驱动器返回源极。",
          ]
        : high
          ? [
              "栅极固定在对地 10 V。当源极从 0 V 升到 10 V，栅源压差逐渐消失。这里由外部施加源极电位。",
              "浮动电源以源极为参考。即使源极上升，栅极也同步抬高，栅源电压仍为 10 V。",
            ]
          : [
              "驱动器经 Rg 向栅极供电。栅源电压上升，沟道开始接管电流。",
              "漏源电压快速下降，驱动电流主要用于改变栅漏电荷，栅源电压变化很小。",
              "漏极电压已接近低电平，栅源电压继续提高，导通电阻进一步减小。",
            ],
    );
    const u = 0.5 - 0.5 * cos(Math.PI * t),
      I = edge ? Math.exp(-(((t - 0.45) / 0.18) ** 2)) : 1;
    let vs = high ? 10 * u : 0,
      vg = high
        ? 10 + (hi ? vs : 0)
        : edge
          ? I * (hi ? 0.65 : 4.1)
          : [4 * u, 4, 4 + 6 * u][state],
      vd = high ? 12 : edge ? 24 * u : [24, 24 - 23.8 * u, 0.2][state];
    art +=
      box(19, 86, 73, 65, "#285073") +
      tx(55, 124, "驱动") +
      path(
        "M92 118H231V64H289M299 64H396V25M231 118V180H289M299 180H396V211H55V151",
      ) +
      cap(294, 64, true) +
      cap(294, 180, true) +
      box(122, 104, 55, 28, "#52708e") +
      tx(149, 124, "Rg") +
      tx(294, 36, "Cgd") +
      tx(294, 153, "Cgs") +
      tx(206, 97, "G", a) +
      dot(231, 118, 4, a) +
      tx(394, 20, "D " + vd.toFixed(1) + " V") +
      tx(411, 166, "S " + vs.toFixed(1) + " V");
    art +=
      stream(94, 118, 122, 118, edge ? -I : 1, a) +
      stream(180, 118, 223, 118, edge ? -I : 1, a);
    if (edge || (state === 1 && !high))
      art +=
        stream(231, 113, 231, 64, edge ? -I : 1, a) +
        stream(235, 64, 284, 64, edge ? -I : 1, a) +
        stream(302, 64, 395, 64, edge ? -I : 1, a);
    else if (!high)
      art +=
        stream(231, 122, 231, 180, 1, a) +
        stream(235, 180, 284, 180, 1, a) +
        stream(302, 180, 390, 180, 1, a);
    art +=
      tx(117, 58, "Vg " + vg.toFixed(1) + " V", a) +
      tx(237, 246, "Vgs = " + (vg - vs).toFixed(1) + " V", b, 19);
    if (high) {
      art += tx(119, 183, hi ? "浮动参考" : "固定参考", m, 14);
      if (!hi)
        art += box(84, 206, 205, 10, "#10283c", 0) + path("M34 211H75", m, 3);
    }
  } else if (["heat", "shunt", "linear"].includes(key)) {
    const board = key !== "shunt",
      linear = key === "linear";
    H(
      !board
        ? "分流器 · 电流与焦耳热"
        : linear
          ? "调整管 · 压差如何变成热量"
          : "从芯片结区到 PCB 铜层",
      board
        ? linear
          ? ["低压差", "高压差"]
          : ["铜面较小", "铺铜与热过孔"]
        : ["5 A", "10 A"],
      board
        ? linear
          ? [
              "固定负载电流 1 A。当压差为 0.5 V，调整管约耗散 0.5 W。",
              "相同负载，压差扩大到 3 V，约有 3 W 在调整管中耗散。检查封装与板级散热路径。",
            ]
          : [
              "功耗从芯片有源区传到焊盘和铜层，热流集中在封装附近，板级热阻较高。",
              "保持发热功率不变，增大铜面积并提供层间热通道，热量可向更大区域扩散。颜色为相对温升示意。",
            ]
        : [
            "5 mΩ 分流器通过 5 A，损耗 0.125 W。观察电阻体到焊盘的热扩散。",
            "电流加倍，损耗变为 0.5 W。电流密度增加会使局部发热明显加重。",
          ],
    );
    const wide = board && !linear && hi,
      s = 0.15 + 0.85 * (1 - exp(-4 * t)),
      hot = (board && !linear ? (wide ? 0.55 : 1) : hi ? 1 : 0.28) * s;
    art +=
      box(25, 159, 430, 51, "#26564e") +
      box(wide ? 38 : 135, 148, wide ? 404 : 210, 12, "#b67b46", 1) +
      box(122, 61, 236, 80, "#365069") +
      box(153, 102, 174, 46, "#815c40") +
      box(171, 78, 138, 24, "#40798c");
    if (wide)
      for (let j = 0; j < 10; j++)
        art +=
          box(84 + 34 * j, 159, 7, 52, "#cb9155") +
          box(37, 204, 406, 9, "#ae7349");
    for (let i = 0; i < 18; i++)
      art += fade(
        0.09 * hot,
        `<ellipse cx="240" cy="${94 + i * 2}" rx="${53 + i * (wide ? 9 : 5) * s}" ry="${16 + i * 3.3 * s}" fill="#ff522c"/>`,
      );
    art +=
      tx(240, 28, board ? "封装剖面" : "电阻体与焊盘") +
      tx(240, 96, board ? "芯片" : "5 mΩ", w) +
      tx(240, 245, wide ? "铺铜 · 热过孔" : "板内热扩散", b);
    for (let i = -1; i <= 1; i++) {
      let dx = i * (wide ? 160 : 85);
      art += stream(240 + i * 52, 104, 240 + dx, 190, 1, a, t * 3);
    }
  } else if (["pickup", "probe", "shared", "kelvin", "leak"].includes(key)) {
    const leak = key === "leak",
      sense = key === "kelvin",
      ground = key === "shared",
      loop = key === "pickup" || key === "probe";
    H(
      leak
        ? "高阻节点 · 表面漏电"
        : sense
          ? "四线取样 · 哪段铜箔被测进去了"
          : ground
            ? "公共回流 · 两处地电位为何不同"
            : "感应拾取 · 回路包围多少磁通",
      leak
        ? ["表面污染", "等电位保护环"]
        : sense
          ? ["外侧取样", "开尔文取样"]
          : ground
            ? ["共享铜箔", "分开回流"]
            : ["大回路", "贴近回流"],
      leak
        ? [
            "潮湿或污染的表面形成高阻漏电路径。微小电流流入高阻输入节点也能产生明显偏移。",
            "低阻保护环保持在接近输入的电位，截获表面漏电。保护环和输入之间的压差很小。",
          ]
        : sense
          ? [
              "电压表跨在外侧铜箔上，10 A 同时流过 5 mΩ 分流器与合计 1 mΩ 铜箔，读到 60 mV。",
              "把两根检测线接到分流器规定的取样位置。功率电流仍流经铜箔，但读数回到 50 mV。",
            ]
          : ground
            ? [
                "功率电流经一段共用的回流铜箔返回。采样参考端跟着它的压降上移。",
                "独立检测回路返回指定参考点，功率电流不再经过这段敏感走线。",
              ]
            : [
                "变化的垂直磁场穿过测量回路，产生感应电压。箭头标出回路边界，注意面积随回流位置而变。",
                "让回线靠近信号线，在近似均匀的外部磁场中，穿过回路的磁通变化量减小。",
              ],
    );
    if (loop) {
      const y = hi ? 110 : 201;
      art += tx(239, 25, "外部交变磁场 · 垂直于板面", m);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 9; i++)
          art += fade(abs(ac) * 0.8, sign(57 + 46 * i, 57 + j * 38, ac));
      art +=
        fade(0.28, box(72, 79, 336, y - 79, violet, 0)) +
        path(`M72 79H408V${y}H72V79`, b, 3) +
        stream(77, 79, 408, 79, 1) +
        stream(408, y, 77, y, 1) +
        tx(
          240,
          248,
          "相对环路面积　" + Math.round(((y - 79) / 122) * 100) + " %",
          w,
        );
    } else if (leak) {
      art +=
        box(25, 50, 430, 161, "#22564d") +
        box(42, 92, 75, 64, "#b08251") +
        tx(80, 130, "电源") +
        dot(349, 124, 34, "#3f84a9") +
        tx(349, 131, "IN") +
        path("M118 124H" + (hi ? 282 : 316), a, 2, "3 6") +
        stream(122, 124, hi ? 284 : 315, 124, 1);
      if (hi) art += ring(349, 124, 61, b, 8) + tx(350, 241, "保护环", b);
      art += tx(192, 98, "漏电流", a);
    } else {
      const x1 = hi ? 180 : 73,
        x2 = hi ? 300 : 407;
      art +=
        path("M26 169H451", "#ab794a", 19) +
        box(180, 140, 120, 58, "#516b7c") +
        tx(240, 175, ground ? "回流铜箔" : "5 mΩ") +
        stream(25, 169, 175, 169, 1) +
        stream(305, 169, 451, 169, 1);
      if (sense)
        art +=
          path(`M${x1} 163V61H200M280 61H${x2}V163`, b, 3) +
          box(192, 35, 96, 51, "#22536d") +
          tx(240, 66, hi ? "50 mV" : "60 mV") +
          dot(x1, 162, 4, b) +
          dot(x2, 162, 4, b);
      else
        art +=
          box(36, 45, 117, 54, "#366688") +
          tx(94, 79, "采样参考") +
          path(hi ? "M153 72H409V158" : "M96 99V158", b, 3) +
          dot(hi ? 409 : 96, 158, 5, b) +
          tx(405, 210, "参考点");
      art += tx(240, 246, "橙色为功率电流　青色为检测线", m, 15);
    }
  } else if (["feedback", "opamp", "bias", "drive"].includes(key)) {
    const input = key === "opamp",
      bias = key === "bias",
      drive = key === "drive";
    if (input) {
      H(
        "差分输入级 · 尾电流如何分配",
        ["两端相等", "正端升高", "负端升高"],
        [
          "以匹配的双极型差分对为例，两管各分得一半尾电流。",
          "正端输入略高，左支路电流增加，右支路减少。有源负载把差值转换成电压变化。",
          "负端输入略高，两支路强弱交换。这里仅演示差分对，不代表整机输出摆幅。",
        ],
      );
      const frac =
        0.5 +
        (state === 1 ? 1 : state === 2 ? -1 : 0) * 0.44 * (0.5 - 0.5 * cos(TA));
      art +=
        path("M120 48H360M120 48V123L163 165H317L360 123V48M240 165V232") +
        tx(240, 28, "对称负载") +
        dot(240, 201, 22, "#416179") +
        arrow(240, 188, 240, 214, w) +
        tx(310, 208, "尾电流");
      for (let i = 0; i < 2; i++) {
        const x = i ? 360 : 120,
          p = i ? 1 - frac : frac;
        art +=
          box(x - 16, 57, 32, 25, "#916c44") +
          dot(x, 121, 24, "#345777") +
          tx(x, 127, i ? "Q2" : "Q1") +
          path("M" + (i ? 385 : 95) + " 121h" + (i ? 36 : -36), m, 2) +
          tx(i ? 432 : 48, 107, i ? "−" : "+", w, 21) +
          tx(i ? 307 : 173, 100, Math.round(p * 100) + "%", a) +
          stream(x, 52, x, 94, p * 1.6, a, t * 4) +
          stream(x, 121, i ? 317 : 163, 165, p * 1.6, a, t * 4);
      }
      art += tx(240, 254, "两支路之和保持不变", m, 15);
    } else {
      H(
        bias
          ? "单电源 · 给输出预留摆幅"
          : drive
            ? "输出级 · 给负载电容充电"
            : "反馈分压 · 输出怎样回到输入",
        bias
          ? ["偏置 0.5 V", "偏置 2.5 V"]
          : drive
            ? ["小电容", "大电容"]
            : ["闭合反馈", "反馈断开"],
        bias
          ? [
              "信号绕 0.5 V 摆动，要求负电压的部分被下电源轨限制。",
              "偏置移至电源中点，相同幅度可容纳在两条电源轨之间。实际摆幅还随负载变化。",
            ]
          : drive
            ? [
                "给定相同的输出电流，较小的负载电容很快建立目标电压。",
                "电容变大，达到同一电压需要更长时间。输出阻抗与负载电容还会引入额外相位滞后。",
              ]
            : [
                "输出经等值电阻分压，反馈电压接近 1 V 后差分误差减小，输出稳定在约 2 V。",
                "切断反馈并将负输入接至地，正差分电压使输出到达上限。此时不能再用虚短求解。",
              ],
      );
      const closed = !hi || bias || drive,
        vi = drive ? 2 : bias ? (hi ? 2.5 : 0.5) + 1.5 * sin(TA) : 1;
      const vo = drive
        ? min(2, t * (hi ? 2.2 : 9))
        : bias
          ? max(0.1, vi)
          : min(4.9, (closed ? 2 : 6) * (1 - exp(-8 * t)));
      art +=
        `<path d="M132 38L261 104 132 170Z" fill="#345474" stroke="#a2c3d8" stroke-width="2"/>` +
        tx(151, 83, "+") +
        tx(151, 139, "−") +
        path("M39 78H132M260 104H427") +
        tx(75, 56, vi.toFixed(2) + " V", a) +
        tx(362, 80, vo.toFixed(2) + " V", b);
      if (drive)
        art +=
          path("M132 134H95V211H300V104M387 104V154M387 164V213") +
          cap(387, 159) +
          tx(429, 164, "CL") +
          path("M369 213H405") +
          stream(269, 104, 386, 104, vo < 2 ? 1 : 0);
      else if (bias)
        art +=
          path("M132 134H95V211H300V104") +
          box(389, 25, 18, 204, "#3c5065") +
          box(389, 229 - vo * 40, 18, vo * 40, b) +
          tx(434, 35, "5 V") +
          tx(434, 231, "0 V");
      else
        art +=
          path(
            "M132 134H90V199H331V159M331 199V239M306 239H356" +
              (closed ? "M331 159V104" : ""),
          ) +
          box(317, 157, 28, 29, "#a17046") +
          box(317, 204, 28, 30, "#a17046") +
          tx(172, 228, "反馈 " + (closed ? vo / 2 : 0).toFixed(2) + " V", b) +
          stream(264, 104, 332, 104, closed ? 1 : 0) +
          stream(331, 112, 331, 237, closed ? 1 : 0);
      if (!closed)
        art += path("M331 104V121M331 159L357 130", w, 3) + dot(331, 121, 4, b);
      if (drive) art += tx(238, 250, "限流充电阶段　dV/dt = I/C", m);
    }
  } else if (["rotorLag", "phasor", "harmonics", "delay"].includes(key)) {
    const motor = key === "rotorLag",
      harm = key === "harmonics",
      ph = key === "phasor";
    H(
      motor
        ? "转子已经转过多少角度"
        : harm
          ? "旋转分量 · 基波与三次谐波"
          : ph
            ? "相量 · 旋转与瞬时投影"
            : "同一时间延迟 · 不同角度偏差",
      motor
        ? ["无延迟", "50 µs", "200 µs"]
        : harm
          ? ["基波", "叠加三次", "叠加五次"]
          : ph
            ? ["同相", "滞后 45°", "滞后 90°"]
            : ["500 Hz", "2 kHz", "5 kHz"],
      motor
        ? [
            "测量时刻和施加电压时刻重合，估计 d 轴指向当前转子磁链。",
            "电频率为 500 Hz 时，50 µs 产生 9° 电角度滞后。",
            "同样转速下，200 µs 产生 36° 滞后。依据估计角施加的电流会偏离真实 q 轴。",
          ]
        : harm
          ? [
              "只转动一根等长矢量。它在竖直方向的投影是单频正弦量。",
              "从基波箭头末端出发，加入三倍转速、三分之一长度的矢量。各段的竖直投影直接相加。",
              "加上五次谐波，合成端点的竖直位置在两侧停留更久。这是方波的前三个非零傅里叶分量。",
            ]
          : ph
            ? [
                "两个相量以相同角速度旋转，竖直投影同时过零。",
                "电流相量在后，投影的峰值也来得更晚。",
                "相差四分之一周期。电压到达峰值时，电流正好过零。",
              ]
            : [
                "固定延迟 50 µs。500 Hz 下滞后 9°。",
                "相同延迟 50 µs，占 2 kHz 周期的十分之一，滞后 36°。",
                "同样延迟在 5 kHz 下已占四分之一周期，会吃掉 90° 的相位裕量。",
              ],
    );
    const d = (ph ? [0, 45, 90] : motor ? [0, 9, 36] : [9, 36, 90])[state],
      u = TA;
    let x = 157,
      y = 131;
    art +=
      path("M33 131H440M157 17V248", m, 1, "4 6") + ring(x, y, 77, "#4e6e80");
    if (motor)
      art +=
        dot(x, y, 60, "#244760") +
        `<g transform="rotate(${-t * 360} 157 131)">${box(109, 117, 48, 28, "#357a96") + box(157, 117, 48, 28, "#b96245") + tx(126, 136, "S") + tx(191, 136, "N")}</g>`;
    if (harm) {
      for (let j = 0; j <= state; j++) {
        let n = 2 * j + 1,
          X = x + (77 * cos(n * u)) / n,
          Y = y - (77 * sin(n * u)) / n;
        art +=
          ring(x, y, 77 / n, "#526f8c", 1) +
          arrow(x, y, X, Y, [a, b, violet][j]);
        x = X;
        y = Y;
      }
      art +=
        path("M" + x + " " + y + "H375", w, 1, "4 3") +
        arrow(375, 131, 375, y, b) +
        tx(371, 29, "合成投影") +
        tx(360, 242, ((131 - y) / 77).toFixed(2), b);
    } else {
      for (let j = 0; j < 2; j++) {
        let v = u - (j * d * F) / 360,
          R = j ? 69 : 92,
          c = j ? b : a;
        art += arrow(x, y, x + R * cos(v), y - R * sin(v), c);
        if (ph)
          art +=
            path(
              "M" +
                (x + R * cos(v)) +
                " " +
                (y - R * sin(v)) +
                "H" +
                (328 + 55 * j),
              c,
              1,
              "4 4",
            ) + arrow(328 + 55 * j, 131, 328 + 55 * j, 131 - R * sin(v), c);
      }
      art +=
        tx(363, 25, d + "°", w, 19) +
        tx(351, 224, motor ? "橙　实际磁链" : ph ? "橙　电压" : "橙　当前", a) +
        tx(
          351,
          248,
          motor ? "青　延迟估计" : ph ? "青　电流" : "青　延迟后",
          b,
        );
    }
  } else if (key === "servo") {
    H(
      "关节定位 · 测到误差后怎样纠正",
      ["及时回授", "延迟回授", "降低增益"],
      [
        "控制器根据当前位置修正电机转矩。误差逐步收敛，关节停在目标附近。",
        "使用过时的位置和速度，已经经过目标仍继续加力，关节来回摆动。",
        "保持相同延迟，降低比例增益并调整阻尼。摆动减轻，但需要重新评估到位时间。",
      ],
    );
    const lag = [0, 21, 21][state],
      kp = [55, 55, 14][state],
      kd = [12, 12, 6][state];
    let positions = [0],
      speeds = [0],
      x = 0,
      v = 0,
      force = 0;
    for (let j = 0; j < Math.round(t * 245); j++) {
      let idx = max(0, j - lag);
      force = max(-30, min(30, kp * (1 - positions[idx]) - kd * speeds[idx]));
      v += (force - 3 * v) * 0.01;
      x += v * 0.01;
      positions.push(x);
      speeds.push(v);
    }
    const p = (q) => [208 + 128 * cos(q - 0.04), 201 - 128 * sin(q - 0.04)];
    const [X, Y] = p(x),
      [U, V] = p(1);
    art +=
      path("M110 225H303", m, 8) +
      path("M208 201L" + U + " " + V, b, 3, "7 6") +
      ring(U, V, 14, b) +
      tx(321, 60, "目标", b) +
      path("M208 201L" + X + " " + Y, "#5887a8", 22) +
      dot(X, Y, 17, a) +
      dot(208, 201, 26, "#233c50") +
      ring(208, 201, 23, w) +
      tx(83, 70, "角度偏差") +
      tx(83, 97, (((1 - x) * 360) / F).toFixed(1) + "°", a, 20);
    if (lag) {
      let [sx, sy] = p(positions[max(0, positions.length - lag - 1)]);
      art +=
        ring(sx, sy, 21, violet, 2, "3 3") +
        tx(367, 24, "虚圈为采样位置", violet, 14);
    }
    art += tx(234, 253, "惯性负载 · 简化位置与速度反馈", m, 15);
  } else return waveScene(key, state, t, h);
  return { art, title, note, labels, period, live: true };
}
