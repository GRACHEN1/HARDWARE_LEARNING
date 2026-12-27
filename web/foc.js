// A single sample of the controller plus an averaged, surface-PMSM plant.
// All currents and phase voltages use amplitude-invariant Clarke scaling.
const FocDrive = (() => {
  const { sin, cos, PI, hypot, max, min, round, sqrt } = Math;
  const tau = 2 * PI,
    rt = sqrt(3),
    ts = 50e-6,
    L = 0.0004,
    R = 0.2,
    psi = 0.025,
    p = 4,
    J = 0.00018,
    kt = 1.5 * p * psi,
    lsb = 3.3 / 4096 / 0.1;
  const defaults = {
    q: 4,
    d: 0,
    bus: 24,
    bw: 500,
    angle: 0,
    offset: 0,
    load: 6,
  };
  const rotate = ([a, b], t) => [
    a * cos(t) - b * sin(t),
    a * sin(t) + b * cos(t),
  ];
  const abc = ([a, b]) => [a, (-a + rt * b) / 2, (-a - rt * b) / 2];
  const clarke = ([a, b, c]) => [(2 * a - b - c) / 3, (b - c) / rt];
  const wrap = (x) => ((x % tau) + tau) % tau;
  function modulate(ab, bus) {
    const raw = abc(ab),
      zero = -(max(...raw) + min(...raw)) / 2;
    const duty = raw.map((v) => 0.5 + (v + zero) / bus);
    const applied = clarke(duty.map((d) => d * bus));
    const theta = wrap(Math.atan2(ab[1], ab[0])),
      sector = min(5, Math.floor(theta / (PI / 3)));
    const local = theta - (sector * PI) / 3,
      g = (rt * hypot(...ab)) / bus;
    const t1 = g * sin(PI / 3 - local),
      t2 = g * sin(local);
    return { raw, zero, duty, applied, sector, t1, t2, t0: 1 - t1 - t2 };
  }
  function sample(s, c) {
    const theta = wrap(p * s.pos),
      we = p * s.w,
      est = wrap(theta + (c.angle * PI) / 180),
      ahead = est + 0.5 * we * ts;
    const actual = rotate([s.d, s.q], theta),
      phase = abc(actual);
    const code = phase.map(
      (i, j) => round(2048 + i / lsb) + (j === 0 ? c.offset : 0),
    );
    const clipped = code.some((v) => v < 0 || v > 4095);
    const adc = code.map((v) => max(0, min(4095, v))),
      curr = adc.map((v) => (v - 2048) * lsb);
    const ab = clarke(curr),
      dq = rotate(ab, -est);
    const err = [c.d - dq[0], c.q - dq[1]],
      kp = L * tau * c.bw,
      ki = R * tau * c.bw;
    const ff = [-we * L * dq[1], we * (L * dq[0] + psi)];
    const req = err.map((e, i) => kp * e + s.integral[i] + ff[i]);
    const limit = (0.94 * c.bus) / rt,
      ratio = limit / max(limit, hypot(...req));
    const voltage = rotate(
      req.map((v) => v * ratio),
      ahead,
    );
    const pwm = modulate(voltage, c.bus);
    const back = rotate(pwm.applied, -ahead);
    const plant = rotate(pwm.applied, -theta - 0.5 * we * ts);
    const integral = s.integral.map(
      (v, i) => v + ts * (ki * err[i] + 2000 * (back[i] - req[i])),
    );
    const torque = kt * s.q,
      drag = c.load * 0.001 * s.w;
    const next = {
      d: s.d + (ts / L) * (plant[0] - R * s.d + we * L * s.q),
      q: s.q + (ts / L) * (plant[1] - R * s.q - we * (L * s.d + psi)),
      w: s.w + (ts * (torque - drag)) / J,
      pos: wrap(s.pos + ts * s.w),
      integral,
      n: s.n + 1,
    };
    return {
      ...s,
      theta,
      we,
      est,
      ahead,
      actual,
      adc,
      clipped,
      curr,
      ab,
      dq,
      err,
      kp,
      ki,
      ff,
      req,
      limit,
      ratio,
      voltage,
      pwm,
      back,
      plant,
      torque,
      drag,
      next,
      target: kt * c.q,
    };
  }
  function initial() {
    return { d: 0, q: 4, pos: 0, w: 100, integral: [0, 0.8], n: 0 };
  }
  return {
    sample,
    initial,
    defaults,
    modulate,
    abc,
    clarke,
    rotate,
    wrap,
    ts,
    lsb,
    kt,
  };
})();

function mountDrive(el) {
  const M = FocDrive,
    { cos, sin, PI, hypot, abs, max, min, round } = Math;
  const mint = "#56e1c2",
    gold = "#ffbb67",
    red = "#ff848b",
    blue = "#81bafc",
    violet = "#c1a0ff",
    muted = "#96b5ca",
    white = "#e6f4fd",
    line = "#34516b",
    ink = "#081929";
  const phases = [gold, mint, blue],
    deg = 180 / PI;
  const fmt = (n, d = 2) => (abs(n) < 0.5 * 10 ** -d ? 0 : n).toFixed(d);
  const tags = ["三相采样", "Clarke", "Park", "双 PI", "SVPWM"];
  const params = [
    ["q", "目标 iq", "A", -6, 6, 0.1],
    ["d", "目标 id", "A", -4, 4, 0.1],
    ["bus", "母线", "V", 12, 40, 1],
    ["angle", "电角偏差", "°", -60, 60, 1],
    ["bw", "PI 设计带宽", "Hz", 100, 1200, 50],
    ["offset", "A 相零偏", "码", -50, 50, 1],
    ["load", "黏性负载", "mN·m·s/rad", 5, 12, 1],
  ];
  const presets = [
    ["转矩阶跃", { q: 6, bus: 36 }, 3],
    ["偏角 45°", { angle: 45, bus: 36 }, 2],
    ["母线降压", { bus: 16 }, 4],
    ["反向制动", { q: -3 }, 1],
    ["采样偏置", { offset: 45 }, 0],
  ];
  const slider = ([id, label, unit, lo, hi, step]) =>
    `<label>${label}<output></output><input data-key="${id}" aria-label="${label} ${unit}" min="${lo}" max="${hi}" step="${step}" type="range"></label>`;
  el.innerHTML = `<div class="fdHead"><strong>FOC 闭环实验</strong><span>SPMSM　·　4 极对　/　20 kHz</span><button data-act="reset">复位</button></div>
<div class="fdActions"><button data-act="run"></button><button data-act="tick">单步 50 µs</button><button data-act="ms">推进 1 ms</button><button data-act="walk" aria-pressed="false">逐环节看一拍</button>
<select aria-label="播放时间倍率"><option value="2">每秒 2 ms</option><option value="0.25">每秒 0.25 ms</option><option value="10">每秒 10 ms</option><option value="50">每秒 50 ms</option></select><span data-read="clock"></span></div>
<div class="fdKpi">${["电磁转矩 N·m", "机械转速 rpm", "实际 iq / A", "请求 / 电压上限"].map((label, i) => `<div>${label}<b data-read="k${i}"></b></div>`).join("")}</div>
<div class="fdMain"><div class="fdField"></div><div class="fdHistory"></div></div>
<div class="fdParams">${params.slice(0, 3).map(slider).join("")}</div>
<details><summary>角度误差、PI 带宽、采样偏置与负载</summary><div class="fdParams more">${params.slice(3).map(slider).join("")}</div></details>
<div class="fdPresets">${presets.map(([t], i) => `<button data-preset="${i}">${t}</button>`).join("")}</div>
<div class="fdHint"></div>
<div class="fdChain" aria-label="查看当前控制拍的中间值">${tags.map((t, i) => `<button data-step="${i}"><span>0${i + 1}　${t}</span><b data-read="s${i}"></b></button>`).join("")}</div>
<div class="fdDetail"><div class="fdGraphic"></div><div class="fdMath"></div></div>
<div class="fdFoot">链路依次显示三相电流、αβ 电流、dq 反馈、限幅后 dq 电压和扇区。点击任一环节查看本拍计算。</div>`;
  const $ = (s) => el.querySelector(s),
    controls = [...el.querySelectorAll("input")];
  const values = Object.fromEntries(
    [...el.querySelectorAll("[data-read]")].map((e) => [e.dataset.read, e]),
  );
  const put = (k, v) => {
    if (values[k].textContent !== v) values[k].textContent = v;
  };
  const path = (d, c = line, w = 1, dash = "") =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
  const text = (x, y, str, c = muted, size = 12, anchor = "middle") =>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}">${str}</text>`;
  const circle = (x, y, r, c, fill = "none", w = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
  const draw = (w, h, g, title) =>
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${g}</svg>`;
  function arrow(x, y, a, b, c, w = 2) {
    const t = Math.atan2(b - y, a - x),
      size = min(8, hypot(a - x, b - y) * 0.42);
    return (
      path(`M${x} ${y}L${a} ${b}`, c, w) +
      [-0.55, 0.55]
        .map((d) =>
          path(`M${a} ${b}l${-size * cos(t + d)} ${-size * sin(t + d)}`, c, w),
        )
        .join("")
    );
  }
  const ray = (x, y, l, t, c, w) =>
    arrow(x, y, x + l * cos(t), y - l * sin(t), c, w);
  const pt = (x, y, r, t) => [x + r * cos(t), y - r * sin(t)].join(",");
  function field(f) {
    const x = 117,
      y = 128,
      amp = hypot(f.d, f.q),
      scale = 95 / max(7, amp);
    let g =
      text(10, 17, "电角空间  /  αβ", white, 13, "start") +
      text(347, 17, "θe  " + fmt(f.theta * deg, 1) + "°", gold, 13, "end");
    for (let r of [32, 64, 96]) g += circle(x, y, r, line);
    for (let i = 0; i < 36; i++) {
      const a = (PI * i) / 18;
      g += path(
        "M" + pt(x, y, 96, a) + "L" + pt(x, y, i % 3 ? 93 : 89, a),
        muted,
      );
    }
    g +=
      path("M16 128H218 M117 31V228", line, 1, "4 3") +
      text(227, 132, "α") +
      text(129, 37, "β");
    for (let j = 0; j < 3; j++) {
      const a = (2 * PI * j) / 3;
      for (let b of [a, a + PI]) {
        const val = f.curr[j] * (b === a ? 1 : -1);
        g += circle(
          x + 82 * cos(b),
          y - 82 * sin(b),
          5,
          phases[j],
          val > 0 ? phases[j] : ink,
          1 + min(3, abs(val) / 2),
        );
      }
    }
    g +=
      ray(x, y, 86, f.theta, gold, 3) +
      ray(x, y, 73, f.theta + PI / 2, violet, 1.6);
    if (c.angle) g += path("M117 128L" + pt(x, y, 94, f.est), red, 2, "4 3");
    const [dx, dy] = M.rotate([f.d, 0], f.theta);
    g += path(
      `M${x + dx * scale} ${y - dy * scale}L${x + f.actual[0] * scale} ${y - f.actual[1] * scale}`,
      violet,
      1.7,
      "3 3",
    );
    g +=
      arrow(x, y, x + f.actual[0] * scale, y - f.actual[1] * scale, mint, 3.5) +
      circle(x, y, 3, white, white);
    const a = 290,
      b = 100;
    g += text(a, 40, "机械轴  ×1", white) + circle(a, b, 48, line, ink, 5);
    for (let i = 0; i < 8; i++) {
      const t = f.pos + (i * PI) / 4;
      g += path(
        "M" + pt(a, b, 36, t - 0.29) + "A36 36 0 0 0 " + pt(a, b, 36, t + 0.29),
        i % 2 ? blue : gold,
        10,
      );
    }
    g += ray(a, b, 28, f.pos, white, 3) + circle(a, b, 4, line, white);
    const extent = min(2.8, abs(f.torque) * 2.55),
      sign = Math.sign(f.torque);
    if (extent > 0.01) {
      let t = PI / 2 + sign * extent;
      g += path(
        "M" +
          pt(a, b, 52, PI / 2) +
          "A52 52 0 0 " +
          (sign > 0 ? 0 : 1) +
          " " +
          pt(a, b, 52, t),
        mint,
        3,
      );
      g += arrow(
        ...pt(a, b, 52, t - sign * 0.18)
          .split(",")
          .map(Number),
        ...pt(a, b, 52, t).split(",").map(Number),
        mint,
        2,
      );
    }
    g +=
      text(a, 169, "θm  " + fmt(f.pos * deg, 1) + "°", white) +
      text(a, 193, "id  " + fmt(f.d) + " A", gold) +
      text(a, 213, "iq  " + fmt(f.q) + " A", violet);
    g +=
      text(13, 250, "磁链 d", gold, 13, "start") +
      text(88, 250, "正 q 轴", violet, 13, "start") +
      text(168, 250, "定子磁场", mint, 13, "start") +
      text(
        341,
        250,
        c.angle ? "估计 d 轴" : "4 电周 / 转",
        c.angle ? red : muted,
        12,
        "end",
      );
    return draw(
      360,
      262,
      g,
      "定子基波磁动势与转子磁链的投影，右侧为八极机械转子",
    );
  }
  function historyPlot(f) {
    let g = text(9, 17, "三相采样  /  A", white, 13, "start");
    phases.forEach(
      (color, i) =>
        (g += text(
          173 + 71 * i,
          17,
          "ABC"[i] + " " + fmt(f.curr[i], 1),
          color,
        )),
    );
    const samples = history.concat(f);
    for (let j = 0; j < 2; j++) {
      const mid = 73 + 123 * j,
        span = j ? 160 : 400,
        seq = samples.slice(-span - 1);
      const top =
        Math.ceil(
          10 *
            max(
              j ? 1 : 6,
              ...seq.map((s) =>
                j ? max(abs(s.torque), abs(s.target)) : max(...s.curr.map(abs)),
              ),
            ),
        ) / 10;
      for (let i = -1; i <= 1; i++)
        g +=
          path(`M37 ${mid - 39 * i}H347`, line, 1, i ? "4 4" : "") +
          text(
            32,
            mid - 39 * i + 4,
            fmt(top * i, top % 1 || j ? 1 : 0),
            muted,
            11,
            "end",
          );
      const traces = j
        ? [(s) => s.target, (s) => s.torque]
        : [0, 1, 2].map((i) => (s) => s.curr[i]);
      traces.forEach((fn, i) => {
        const d = seq
          .map(
            (s, l) =>
              (l ? "L" : "M") +
              (347 - (310 * (seq.length - 1 - l)) / span) +
              " " +
              (mid - (fn(s) * 39) / top),
          )
          .join("");
        const col = j ? (i ? mint : gold) : phases[i];
        g +=
          path(d, col, j && i ? 2.4 : 1.6, j && !i ? "4 4" : "") +
          circle(347, mid - (fn(f) * 39) / top, 2.5, col, col);
      });
      g +=
        text(38, mid + 54, "−" + span * 0.05 + " ms", muted, 11, "start") +
        text(347, mid + 54, "当前", muted, 11, "end");
    }
    g +=
      text(9, 145, "转矩  /  N·m", white, 13, "start") +
      text(207, 145, "指令 " + fmt(f.target), gold) +
      text(301, 145, "实际 " + fmt(f.torque), mint);
    return draw(360, 262, g, "相电流历史与转矩跟踪曲线");
  }

  const tuple = (v, d = 2) => v.map((x) => fmt(x, d)).join(" / ");
  function inspect(f) {
    let g = "",
      rows = [],
      tip = "";
    const pwm = f.pwm;
    if (step === 0) {
      f.curr.forEach((v, i) => {
        const y = 27 + i * 48;
        g +=
          text(10, y + 4, "ABC"[i], phases[i]) +
          path("M32 " + y + "H245", line, 9) +
          path("M139 " + y + "h" + (106 * v) / 16.5, phases[i], 9) +
          text(299, y + 4, fmt(v, 1), white, 12, "end");
      });
      g +=
        path("M139 9V139", muted) +
        text(150, 158, "零点 2048 码  ·  8.057 mA / 码");
      rows = [
        ["ADC 原码", f.adc.join(" / ")],
        ["ia, ib, ic  /  A", tuple(f.curr)],
        [
          "电流和",
          fmt(
            f.curr.reduce((a, b) => a + b, 0),
            3,
          ) + " A",
        ],
      ];
      tip =
        "图中三只相线传感器同时采样。调高 A 相零偏，三相和会偏离零，即使电机内部仍满足电流守恒。";
    } else if (step === 1) {
      let x = 144,
        y = 80;
      g +=
        path("M30 80H267 M144 8V148") +
        circle(x, y, 66, line) +
        text(279, 84, "α") +
        text(158, 13, "β");
      const scale = 64 / max(5, hypot(...f.ab));
      f.curr.forEach((i, j) => {
        const v = ((2 * i) / 3) * scale,
          a = (2 * j * PI) / 3;
        g += ray(x, y, v, a, phases[j], 2);
        x += v * cos(a);
        y -= v * sin(a);
      });
      g +=
        arrow(144, 80, x, y, white, 3) +
        text(150, 161, "三相轴投影首尾相接  →  白色合矢量");
      rows = [
        ["iα  /  A", fmt(f.ab[0], 3)],
        ["iβ  /  A", fmt(f.ab[1], 3)],
        ["矢量幅值", fmt(hypot(...f.ab), 3) + " A"],
      ];
      tip =
        "每支彩色箭头是相电流沿绕组轴投影后的 2/3。共模分量被抵消，单相的偏置仍然会改变合矢量。";
    } else if (step === 2) {
      const x = 145,
        y = 80,
        k = 63 / max(5, hypot(...f.dq)),
        a = x + f.dq[0] * k,
        b = y - f.dq[1] * k;
      g +=
        path("M42 80H246M145 8V149") +
        circle(x, y, 64, line) +
        text(251, 84, "d", gold) +
        text(157, 11, "q", violet);
      g +=
        ray(x, y, 63, -c.angle / deg, gold, 1.5) +
        path(`M${a} 80V${b}H145`, violet, 2, "4 4") +
        arrow(x, y, a, b, mint, 3) +
        text(150, 161, "随估计坐标轴转动  ·  橙线为真实磁链");
      rows = [
        ["估计 θe", fmt(f.est * deg, 1) + "°"],
        ["反馈 d / q", tuple(f.dq) + " A"],
        ["真实 d / q", tuple([f.d, f.q]) + " A"],
      ];
      tip =
        "PI 使用估计角下的反馈，电磁转矩由真实 q 轴电流决定。引入角度偏差后，两行数值会分离。";
    } else if (step === 3) {
      const extent = max(1, ...f.req.map(abs), ...f.back.map(abs));
      for (let j = 0; j < 2; j++) {
        const y = 35 + j * 63;
        g += text(14, y + 10, j ? "q" : "d", white, 15);
        for (let i = 0; i < 2; i++)
          g +=
            path("M42 " + (y + 19 * i) + "H273", line, 9) +
            path(
              "M157 " +
                (y + 19 * i) +
                "h" +
                ((i ? f.back : f.req)[j] * 113) / extent,
              i ? mint : gold,
              8,
            );
      }
      g +=
        path("M157 12V131", white) +
        text(98, 154, "请求电压", gold) +
        text(209, 154, "限幅后电压", mint);
      rows = [
        ["误差 d / q", tuple(f.err) + " A"],
        ["比例项", tuple(f.err.map((v) => v * f.kp)) + " V"],
        ["积分项", tuple(f.integral) + " V"],
        ["解耦前馈", tuple(f.ff) + " V"],
        [
          "请求 → 可用",
          fmt(hypot(...f.req)) + " → " + fmt(hypot(...f.back)) + " V",
        ],
      ];
      tip =
        "Kp = " +
        fmt(f.kp, 3) +
        "，Ki = " +
        fmt(f.ki, 1) +
        "。可用电压上限 " +
        fmt(f.limit) +
        " V，超限后两轴等比缩小，差值回算到积分器。";
    } else {
      const x = 76,
        y = 77,
        r = 62,
        a = (pwm.sector * PI) / 3,
        k = (r * 1.5) / c.bus;
      g +=
        path(
          "M" +
            Array.from({ length: 6 }, (_, i) => pt(x, y, r, (i * PI) / 3)).join(
              "L",
            ) +
            "Z",
          muted,
        ) + circle(x, y, k * f.limit, line);
      for (let j = 0; j < 6; j++)
        g += path("M76 77L" + pt(x, y, r, (j * PI) / 3), line);
      for (let j = 0; j < 2; j++)
        g += path("M76 77L" + pt(x, y, r, a + (j * PI) / 3), gold, 1.6);
      g += arrow(x, y, x + f.voltage[0] * k, y - f.voltage[1] * k, mint, 3);
      pwm.duty.forEach((d, i) => {
        const h = 50 + i * 37,
          w = d * 120;
        g +=
          text(159, h - 5, "ABC"[i], phases[i]) +
          path(
            `M172 ${h}h${(120 - w) / 2}v-18h${w}v18h${(120 - w) / 2}`,
            phases[i],
            2,
          );
      });
      g +=
        text(76, 155, "扇区 " + (pwm.sector + 1), gold) +
        text(228, 155, "一个 PWM 周期");
      rows = [
        ["逆 Park 角", fmt(M.wrap(f.ahead) * deg, 2) + "°"],
        ["vα / vβ", tuple(f.voltage) + " V"],
        ["共模偏置", fmt(pwm.zero) + " V"],
        [
          "A / B / C　%",
          tuple(
            pwm.duty.map((d) => 100 * d),
            1,
          ),
        ],
        ["T₁ / T₂ / T₀　µs", tuple([pwm.t1 * 50, pwm.t2 * 50, pwm.t0 * 50], 2)],
        ["下一拍真实 d / q", tuple([f.next.d, f.next.q], 3) + " A"],
      ];
      tip =
        "青色箭头是平均电压，橙边为相邻有功矢量方向。三路高侧脉冲居中，零矢量时间由 000 和 111 平分。";
    }
    $(".fdGraphic").innerHTML = draw(300, 168, g, tags[step]);
    $(".fdMath").innerHTML =
      rows
        .map(([name, v]) => `<div><span>${name}</span><b>${v}</b></div>`)
        .join("") +
      "<p>" +
      tip +
      "</p>";
  }
  let walk = null,
    c,
    state,
    history,
    step = 0,
    visible = false,
    frame = 0,
    start = 0,
    debt = 0;
  let running =
    !read("still", false) &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches;
  const run = $('[data-act="run"]'),
    speed = $("select");
  function init() {
    c = { ...M.defaults };
    state = M.initial();
    history = [];
    for (let j = -400; j < 0; j++) {
      history.push(
        M.sample({ ...state, pos: M.wrap(j * state.w * M.ts), n: j }, c),
      );
    }
    step = 0;
    debt = 0;
  }
  function sliders() {
    controls.forEach((e, i) => {
      e.value = c[e.dataset.key];
      e.previousElementSibling.textContent = e.value + " " + params[i][2];
    });
  }
  function advance(n) {
    for (let i = 0; i < n; i++) {
      const f = M.sample(state, c);
      if (f.clipped) {
        running = false;
        break;
      }
      history.push(f);
      state = f.next;
    }
    if (history.length > 400) history.splice(0, history.length - 400);
  }
  function paint() {
    const f = M.sample(state, c),
      pwm = f.pwm;
    if (f.clipped) running = false;
    run.textContent = running ? "Ⅱ 暂停" : "▷ 运行";
    put("clock", fmt(state.n * 0.05) + " ms");
    put("k0", fmt(f.torque, 3));
    put("k1", fmt((f.w * 30) / PI, 0));
    put("k2", fmt(f.q, 3));
    put("k3", fmt((hypot(...f.req) / f.limit) * 100, 1) + "%");
    values.k3.classList.toggle("warn", f.ratio < 1);
    $(".fdField").innerHTML = field(f);
    $(".fdHistory").innerHTML = historyPlot(f);
    const readings = [
      tuple(f.curr, 1),
      tuple(f.ab),
      tuple(f.dq),
      tuple(f.back),
      "扇区 " + (pwm.sector + 1),
    ];
    readings.forEach((v, i) => put("s" + i, v));
    for (const btn of el.querySelectorAll("[data-step]"))
      btn.setAttribute("aria-pressed", +btn.dataset.step === step);
    const hint =
      walk !== null
        ? "第 " +
          (step + 1) +
          " / 5 步　" +
          [
            "锁存本拍的三路 ADC 原码，换算成安培。",
            "将三个绕组方向的电流合成为静止坐标系中的一个矢量。",
            "沿估计的磁链方向和切向分解同一个矢量。",
            "根据两轴误差请求电压，并核对母线余量。",
            "由脉宽还原电压，下一拍才会看到电流的变化。",
          ][step]
        : f.clipped
          ? "采样超量程，仿真已冻结。请复位后减小扰动。"
          : f.ratio < 1
            ? "电压受限，PI 请求超过母线可用电压。看实际转矩与指令的差距。"
            : !running
              ? "当前拍已冻结。修改参数可预览电压指令，单步后才会改变真实电流。"
              : c.angle
                ? "编码器零位有偏差。比较 Park 反馈和真实 iq，留意转矩变化。"
                : f.torque * f.w < 0
                  ? "转矩与转速方向相反，电机正在制动。"
                  : c.offset
                    ? "单相零偏进入旋转坐标系，观察实际转矩的周期波动。"
                    : "转矩差 " +
                      fmt(f.torque - f.drag, 3) +
                      " N·m 决定加速度。拖动 iq 或选择下方环节，跟踪同一拍数据。";
    if ($(".fdHint").textContent !== hint) $(".fdHint").textContent = hint;
    inspect(f);
  }
  function tick(now) {
    if (!visible || !running) return;
    if (!start) start = now;
    if (now - start >= 32) {
      debt += (min(now - start, 100) * Number(speed.value)) / 50;
      start = now;
      const n = Math.floor(debt);
      debt -= n;
      if (n) {
        advance(n);
        paint();
      }
    }
    if (running) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    start = 0;
    debt = 0;
    paint();
    if (visible && running) frame = requestAnimationFrame(tick);
  }

  const walkBtn = $('[data-act="walk"]');
  function stopWalk() {
    clearInterval(walk);
    walk = null;
    walkBtn.textContent = "逐环节看一拍";
    walkBtn.setAttribute("aria-pressed", "false");
  }
  function startWalk() {
    step = 0;
    running = false;
    walkBtn.textContent = "结束分解";
    walkBtn.setAttribute("aria-pressed", "true");
    walk = setInterval(() => {
      if (!visible || document.hidden) return;
      if (step < 4) step++;
      else {
        stopWalk();
        advance(1);
      }
      paint();
    }, 2600);
    sync();
    $(".fdChain").scrollIntoView({ block: "center", behavior: "instant" });
  }
  for (const e of controls)
    e.oninput = () => {
      stopWalk();
      c[e.dataset.key] = +e.value;
      sliders();
      paint();
    };
  el.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const { act, preset, step: index } = btn.dataset;
    const inWalk = walk !== null;
    stopWalk();
    if (act === "walk" && !inWalk) {
      startWalk();
      return;
    }
    if (index !== undefined) {
      step = +index;
      paint();
      return;
    }
    if (preset !== undefined) {
      init();
      const [, v, i] = presets[preset];
      Object.assign(c, v);
      sliders();
      step = i;
      running = true;
    }
    if (act === "reset") {
      init();
      sliders();
      running = false;
    }
    if (act === "run") running = !running;
    if (act === "tick" || act === "ms") {
      running = false;
      advance(act === "tick" ? 1 : 20);
    }
    sync();
  };
  init();
  sliders();
  paint();
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  observer.observe(el);
  activeMotion.push(() => {
    observer.disconnect();
    stopWalk();
    cancelAnimationFrame(frame);
  });
}
