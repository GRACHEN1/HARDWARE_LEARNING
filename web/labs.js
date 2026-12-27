function lab(el) {
  const key = el.dataset.lab;
  if (engineering(el, key)) return;
  if (key === "switch") return switchDemo(el);
  const sliders = {
    buck: [
      ["输入电压 V", 7, 24, 12],
      ["电感 µH", 5, 40, 10],
    ],
    limit: [
      ["频率 kHz", 100, 1500, 500, 10],
      ["最短关断 ns", 40, 400, 120, 5],
      ["最短导通 ns", 30, 200, 80, 5],
    ],
    bb: [
      ["目标幅值 V", 4, 36, 18],
      ["负载 A", 0.1, 3, 1, 0.1],
    ],
    pwm: [
      ["频率 kHz", 10, 100, 20],
      ["死区 ns", 100, 1200, 250, 10],
      ["低侧开通 ns", 50, 500, 200, 10],
      ["稳定与采样 ns", 900, 3000, 1100, 10],
    ],
    speed: [
      ["极对数", 1, 12, 4],
      ["电频率 Hz", 10, 500, 200],
      ["转差率 %", 0, 20, 3],
    ],
    park: [["电角度 °", 0, 360, 0]],
  };
  el.innerHTML =
    "<small>交互图解 · " +
    {
      buck: "5 V / 2 A 输出 · 500 kHz",
      limit: "固定频率 PWM",
      bb: "12 V 输入 · 15 µH · 400 kHz",
      pwm: "单桥臂指令窗口",
      speed: "同步与转差",
      park: "旋转坐标系",
    }[key] +
    '</small><div class="plot"></div>' +
    sliders[key]
      .map(
        ([name, min, max, v, s = 1]) =>
          `<label>${name}<input type="range" min="${min}" max="${max}" step="${s}" value="${v}"><output></output></label>`,
      )
      .join("");
  function draw() {
    const [x, y, z, w] = Array.from(el.querySelectorAll("input")).map((t) => {
      t.nextElementSibling.value = t.value;
      return +t.value;
    });
    const pc = (d) => (100 * d).toFixed(2) + "%",
      f = (n) => n.toFixed(2);
    let svg = "",
      msg = "";
    function line(points, color = "#0d9680", dash = "") {
      svg += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="${dash}"/>`;
    }
    function txt(x, y, t) {
      svg += `<text x="${x}" y="${y}" fill="currentColor" font-size="13">${t}</text>`;
    }
    if (key === "buck" || key === "bb") {
      const buck = key === "buck",
        d = buck ? 5 / x : x / (12 + x),
        avg = buck ? 2 : y / (1 - d),
        delta = buck ? ((x - 5) * d) / (0.5 * y) : 2 * d;
      const peak = avg + delta / 2,
        min = avg - delta / 2;
      const dcm = min < 0,
        ton = dcm ? Math.sqrt(12 * x * y) / 12 : d,
        off = dcm ? (12 * ton) / x : 1 - d;
      const bottom = dcm ? 0 : min,
        top = dcm ? 2 * ton : peak;
      el.pulse = { ton, off, bottom, top };
      if (dcm) {
        msg =
          "已进入断续区，CCM 估算不适用。若维持目标电压，理想 DCM 需要 D = " +
          pc(Math.sqrt(2 * 15e-6 * 400000 * x * y) / 12) +
          "。";
      } else
        msg =
          "D = " +
          pc(d) +
          "　谷值 " +
          f(min) +
          " A　平均 " +
          f(avg) +
          " A　峰值 " +
          f(peak) +
          " A" +
          (buck ? "" : "　耐压下限 " + (12 + x) + " V（未加余量）");
      {
        let h = 25 * (top - bottom);
        txt(5, 28, "PWM");
        txt(5, 103, "iL");
        txt(62, 164, "谷值 " + f(bottom) + " A　峰值 " + f(top) + " A");
        line("65,108 515,108", "#99aaa7", "5 5");
        for (let i = 0; i < 2; i++) {
          let a = 65 + i * 225,
            b = a + 225 * ton;
          line(`${a},49 ${a},15 ${b},15 ${b},49 ${a + 225},49`, "#db9650");
          line(
            [
              a + "," + (108 + h),
              b + "," + (108 - h),
              b + 225 * off + "," + (108 + h),
              a + 225 + "," + (108 + h),
            ].join(" "),
          );
        }
      }
    }
    if (key === "limit" || key === "pwm") {
      let lo = ((key === "limit" ? z : y + 400) * x) / 1e6,
        hi = 1 - ((key === "limit" ? y : y + z + w) * x) / 1e6;
      svg += `<rect x="20" y="65" width="480" height="36" rx="4" fill="#e5ab69"/><rect x="${20 + 480 * lo}" y="65" width="${480 * (hi - lo)}" height="36" fill="#169b85"/>`;
      txt(20, 45, "最小 " + pc(lo));
      txt(393, 45, "最大 " + pc(hi));
      txt(20, 128, "0%");
      txt(175, 128, "绿色为可用指令区间");
      txt(460, 128, "100%");
      msg =
        "周期 " +
        f(1000 / x) +
        " µs　最窄高侧 " +
        f((lo * 1000) / x) +
        " µs　最窄低侧 " +
        f(((1 - hi) * 1000) / x) +
        " µs";
      if (key === "pwm")
        msg +=
          y < 250
            ? "。低于文中示例的死区下限，不能用于该示例。"
            : "。假设自举与稳定过程并行。";
    }
    if (key === "speed") {
      let rpm = (60 * y) / x;
      [rpm, rpm * (1 - z / 100)].forEach((v, i) => {
        txt(15, 32 + i * 72, (i ? "转子 " : "旋转磁场 ") + f(v) + " r/min");
        line(
          "16," +
            (52 + i * 72) +
            " " +
            (16 + (480 * v) / rpm) +
            "," +
            (52 + i * 72),
          i ? "#dd904c" : "#0d9680",
        );
      });
      msg =
        "转子电流频率 " +
        f((y * z) / 100) +
        " Hz　转速差 " +
        f((rpm * z) / 100) +
        " r/min";
    }
    if (key === "park") {
      let a = (x * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a);
      [
        [c, s, "d"],
        [-s, c, "q"],
      ].forEach(([u, v, t]) => {
        line(`${260 - 59 * u},${84 + 59 * v} ${260 + 59 * u},${84 - 59 * v}`);
        txt(260 + 71 * u, 90 - 70 * v, t);
      });
      line("260,84 325,84 317,79 325,84 317,89", "#dd904c");
      txt(365, 88, "iα = 2 A");
      msg = "id = " + f(2 * c) + " A　iq = " + f(-2 * s) + " A";
    }
    el.querySelector(".plot").innerHTML =
      `<svg viewBox="0 0 520 170">${svg}</svg><strong>${msg}</strong>`;
  }
  el.oninput = draw;
  draw();
}
function switchDemo(el) {
  let on = true;
  function show() {
    const active = "#0c9b82",
      passive = "#9caba9";
    el.innerHTML = `<small>同步 Buck · 换流路径</small>
 <svg viewBox="0 0 500 216" style="width:100%;margin-top:12px" role="img" aria-label="同步降压电路的高低侧换流路径">
 <g fill="none" stroke="${passive}" stroke-width="2.6">
 <path d="M62 75V19H163V42 M163 78V134 M163 170V198H62V139 M163 106H220 q0 -21 16 -21t16 21 q0 -21 16 -21t16 21 q0 -21 16 -21t16 21 H444v21l-7 4 14 8-14 8 14 8-14 8 7 4v31H163 M360 106v38m-16 0h32m-32 9h32m-16 0v45"/>
 <circle cx="62" cy="107" r="32"/><path d="M54 94h16m-8-8v16m-8 17h16"/>
 <path d="M163 78L${on ? 163 : 138} 42 M163 170L${on ? 138 : 163} 134"/>
 </g>
 <g fill="currentColor" font-size="14"><text x="16" y="67">12 V</text><text x="179" y="63">QH</text><text x="179" y="157">QL</text><text x="255" y="68">L</text><text x="373" y="137">C</text><text x="463" y="152">R</text><text x="392" y="95">5 V</text><text x="120" y="111">SW</text></g>
 <path class="current" stroke="${active}" stroke-width="4" stroke-dasharray="9 7" fill="none" d="${on ? "M62 75V19H163V106" : "M163 198V106"}H220 q0 -21 16 -21t16 21 q0 -21 16 -21t16 21 q0 -21 16 -21t16 21 H444v21l-7 4 14 8-14 8 14 8-14 8 7 4v31H163${on ? "H62V139" : ""}"/>
 <circle cx="163" cy="106" r="4" fill="${active}"/></svg>
 <div class="actions"><button class="${on ? "btn" : "outline"}">高侧导通</button><button class="${!on ? "btn" : "outline"}">低侧续流</button></div>
 <p>${on ? "电源经 QH 给负载送电，电感两端约 +7 V，电流上升。" : "QH 关断，电流从地经 QL 回到 SW，仍向右通过电感。电感两端约 −5 V，电流下降。"}</p>`;
    el.querySelectorAll("button").forEach(
      (b, i) =>
        (b.onclick = () => {
          on = i === 0;
          show();
        }),
    );
  }
  show();
}
