const blue = "#268dba",
  orange = "#eb772c",
  green = "#099b84",
  steel = "#8298a3";
function engineering(el, key) {
  const defs = {
    channel: ["N 沟道增强型 MOSFET · 表面反型", ["栅源电压 V", 0, 10, 5, 0.1]],
    arm: ["重力矩与力臂", ["仰角 °", 0, 90, 0], ["末端质量 kg", 0, 4, 2, 0.1]],
    jacobian: [
      "双连杆静力分析",
      ["肩角 °", -20, 100, 15],
      ["肘角 °", -120, 120, 40],
    ],
    bearing: [
      "悬伸载荷与支反力",
      ["跨距 mm", 25, 100, 40],
      ["悬伸 mm", 10, 90, 80],
      ["外力 N", 50, 500, 200],
    ],
    beam: [
      "悬臂梁 · 端部变形",
      ["截面高度 mm", 10, 40, 20],
      ["臂长 mm", 200, 600, 400],
      ["端力 N", 5, 60, 20],
    ],
    twist: [
      "齿隙与扭转刚度",
      ["空程 °", 0, 0.2, 0.08, 0.01],
      ["刚度 N·m/rad", 1000, 10000, 4000, 100],
    ],
    planet: ["行星减速 · 固定内齿圈", ["太阳轮转角 °", 0, 1800, 270, 5]],
    system: [
      "系统接口与反馈路径",
      ["机械功率 W", -500, 500, 240, 5],
      ["双向效率 %", 60, 100, 85],
    ],
    bus: ["电阻预充与主回路"],
    reverse: [
      "防反接拓扑 · 关断时的寄生路径",
      ["端口电压 V", -24, 24, 12, 0.1],
      ["二极管压降 V", 0.2, 1, 0.5, 0.05],
    ],
    ovp: [
      "过压防护 · 输入与负载分区",
      ["端口电压 V", 40, 70, 48, 0.1],
      ["切断门限 V", 50, 65, 56, 0.1],
    ],
    activecharge: ["降压式电感预充", ["电容电压 V", 1, 47, 24]],
    precharge: [
      "电阻预充 · 54.6 V / 2200 µF",
      ["电阻 Ω", 10, 120, 47],
      ["恒流负载 mA", 0, 300, 0, 10],
    ],
    regen: [
      "制动回馈 · 理想电容储能",
      ["初始电压 V", 40, 54.6, 48, 0.1],
      ["回馈能量 J", 0, 10, 4.42, 0.01],
      ["母线电容 µF", 500, 10000, 2200, 100],
    ],
    lc: [
      "串联 LC 的阶跃响应",
      ["串联电感 mH", 0.2, 5, 1, 0.1],
      ["母线电容 µF", 500, 5000, 2200, 100],
    ],
    soft: [
      "斜率限制与电流限制",
      ["斜坡时间 ms", 5, 50, 20],
      ["限流 A", 0.5, 3, 1.1, 0.1],
      ["负载 A", 0, 1, 0.5, 0.1],
    ],
    adc: [
      "双向电流采样 · 3.3 V / 12 bit",
      ["电流 A", -20, 20, 9.5, 0.1],
      ["增益 V/V", 10, 60, 20],
    ],
    timing: [
      "通信、采样与装载",
      ["总延迟 µs", 0, 500, 120, 5],
      ["电频率 Hz", 50, 1500, 500],
    ],
    heat: [
      "一阶等效热网络",
      ["损耗 W", 1, 25, 9],
      ["热阻 K/W", 1, 9, 4, 0.1],
      ["环境温度 °C", 15, 65, 35],
    ],
    wheel: [
      "差速移动底盘",
      ["左轮 m/s", -2, 2, 0.5, 0.05],
      ["右轮 m/s", -2, 2, 1, 0.05],
    ],
  };
  if (!defs[key]) return false;
  const [title, ...inputs] = defs[key];
  el.innerHTML =
    `<small>${title}</small><div class="viz"></div>` +
    inputs
      .map(
        ([name, min, max, v, s = 1]) =>
          `<label>${name}<input type="range" min="${min}" max="${max}" step="${s}" value="${v}"><output></output></label>`,
      )
      .join("");
  const fmt = (a, n = 2) => Number(a).toFixed(n),
    rad = Math.PI / 180;
  function draw() {
    let [x, y, z] = Array.from(el.querySelectorAll("input"), (t) => {
      t.nextElementSibling.value = t.value;
      return +t.value;
    });
    let s = "",
      msg = "";
    const path = (d, c = steel, w = 2, dash = "") => {
      s += `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
    };
    const line = (a, b, c, d, col, w, dash) =>
      path(`M${a} ${b}L${c} ${d}`, col, w, dash);
    const rect = (a, b, w, h, c, r = 5) => {
      s += `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
    };
    const circle = (a, b, r, c) => {
      s += `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`;
    };
    const text = (a, b, t, c = "currentColor", f = 15) => {
      s += `<text x="${a}" y="${b}" fill="${c}" text-anchor="middle" font-size="${f}">${t}</text>`;
    };
    const box = (a, b, t, c = blue, w = 115) => {
      rect(a - w / 2, b - 19, w, 38, c);
      text(a, b + 5, t, "white", 15);
    };
    const arrow = (a, b, c, d, col = orange) => {
      line(a, b, c, d, col, 2.6);
      let u = Math.atan2(d - b, c - a);
      for (let i of [-1, 1])
        line(
          c,
          d,
          c - 10 * Math.cos(u + 0.47 * i),
          d - 10 * Math.sin(u + 0.47 * i),
          col,
          2.6,
        );
    };
    function plot(fn, X, Y, unit, timelabel, other, ref) {
      path("M65 26V208H536");
      for (let i = 1; i <= 4; i++) {
        let h = 208 - 42 * i;
        line(65, h, 536, h, steel, 1, "2 6");
        text(34, h + 4, fmt((Y * i) / 4, Y < 10 ? 2 : 1), "currentColor", 13);
      }
      text(64, 229, key === "adc" ? "−20 A" : "0");
      text(454, 229, timelabel);
      text(70, 16, unit);
      for (let [f, col] of [
        [other, orange],
        [fn, blue],
      ])
        if (f)
          path(
            Array.from(
              { length: 151 },
              (_, i) =>
                (i ? "L" : "M") +
                (65 + (471 * i) / 150) +
                " " +
                (208 - (168 * f((i * X) / 150)) / Y),
            ).join(""),
            col,
            3,
          );
      el.point = { fn, X, Y };
      if (ref)
        line(
          65,
          208 - (168 * ref) / Y,
          536,
          208 - (168 * ref) / Y,
          orange,
          2,
          "6 5",
        );
    }
    switch (key) {
      case "channel": {
        rect(26, 96, 508, 126, "#e2c5b0", 8);
        rect(27, 96, 117, 63, "#709dbf");
        rect(416, 96, 117, 63, "#709dbf");
        rect(127, 75, 306, 21, "#a7e2d7", 1);
        rect(127, 44, 306, 30, "#435769", 3);
        text(280, 32, "G · " + fmt(x, 1) + " V");
        text(82, 83, "S · 0 V");
        text(477, 83, "D · 0.1 V");
        text(85, 135, "N⁺", "#102e46");
        text(475, 135, "N⁺", "#102e46");
        text(280, 90, "SiO₂", "#124b40", 13);
        let dep = Math.min(1, x / 2.5);
        rect(144, 96, 272, dep * 49, "#f4dbc6", 1);
        if (x > 2.5) rect(144, 96, 272, 3 + 1.6 * (x - 2.5), blue, 0);
        for (let i = 0; i < 16; i++) {
          if (i < x * 1.6) {
            text(144 + i * 18, 65, "+", "white");
            if (x > 2.5)
              s +=
                '<circle class="carrier" cx="' +
                (149 + i * 17) +
                '" cy="100" r="2.6" fill="#fff"/>';
          }
        }
        for (let i = 0; i < 12; i++) {
          circle(153 + i * 23, 111 + dep * 45, 4, "#c4774b");
        }
        if (x > 2.5) {
          arrow(180, 129, 380, 129, blue);
          text(280, 125, "电子运动", "#154970", 13);
        }
        text(
          280,
          183,
          x > 2.5
            ? "表面形成电子反型层"
            : x > 0
              ? "空穴离开表面 · 耗尽"
              : "表面未形成强反型沟道",
          "#563729",
        );
        text(280, 209, "P 型体区 · B 与 S 等电位", "#563729");
        msg =
          "平面单元示意，假设 VTH = 2.5 V。" +
          (x <= 2.5
            ? "未达到强反型条件，仍可能存在亚阈值电流。"
            : `白点表示电子由源极漂移至漏极，约定漏极电流方向相反。过驱动电压 ${fmt(x - 2.5)} V。${x <= 2.6 ? "漏端可能夹断。" : "小 VDS 下形成连续沟道。"}`);
        break;
      }
      case "arm":
      case "jacobian": {
        let j = key === "jacobian",
          a = x * rad,
          b = j ? (x + y) * rad : a,
          L = j ? 93 : 101,
          ox = j ? 252 : 130,
          oy = j ? 167 : 220;
        if (j) {
          oy = 135;
          L = 60;
        }
        let u = ox + L * Math.cos(a),
          v = oy - L * Math.sin(a),
          p = u + L * Math.cos(b),
          q = v - L * Math.sin(b);
        line(ox - 50, oy, ox + 260, oy, steel, 1, "5 4");
        line(ox, oy, u, v, blue, 15);
        line(u, v, p, q, j ? green : blue, 15);
        circle(ox, oy, 15, steel);
        circle(ox, oy, 7, "white");
        circle(u, v, 9, orange);
        circle(p, q, 10, "#354858");
        line(p, q, p, oy, orange, 1, "4 4");
        arrow(p, q, p, q + 51);
        if (!j) arrow(u, v, u, v + 36);
        text(76, 38, j ? "肩轴 → 肘轴" : "仰角 " + x + "°");
        text(464, 40, j ? "19.62 N ↓" : fmt(y * 9.81) + " N ↓", orange);
        if (j)
          msg = `肩轴 ${fmt(19.62 * 0.2 * (Math.cos(a) + Math.cos(b)))} N·m　肘轴 ${fmt(19.62 * 0.2 * Math.cos(b))} N·m　det J = ${fmt(0.04 * Math.sin(y * rad), 4)} m²`;
        else
          msg = `保持力矩 ${fmt((y + 0.6) * 9.81 * 0.4 * Math.cos(a))} N·m　转动惯量 ${fmt(0.16 * (y + 0.4), 3)} kg·m²`;
        break;
      }
      case "bearing": {
        const B = 85 + 2.3 * x,
          P = B + 2.3 * y;
        line(35, 120, P, 120, steel, 15);
        for (let a of [85, B]) {
          rect(a - 14, 97, 28, 46, blue);
          circle(a, 120, 7, "white");
        }
        arrow(85, 144, 85, 153 + (55 * ((z * y) / x)) / 1800);
        arrow(B, 98, B, 88 - (56 * z * (1 + y / x)) / 2300, green);
        arrow(P, 90 - (55 * z) / 500, P, 107);
        text(85, 82, "A");
        text(B, 166, "B");
        text(P, 25, z + " N");
        text((B + 85) / 2, 232, "b = " + x + " mm");
        text((B + P) / 2, 192, "e = " + y + " mm");
        msg = `RA = ${fmt((-z * y) / x, 1)} N　RB = ${fmt(z * (1 + y / x), 1)} N　合力 ${z} N`;
        break;
      }
      case "beam": {
        let I = (30 * x ** 3) / 12,
          d = (z * y ** 3) / (3 * 69000 * I),
          mx = Math.min(150, 86 / d);
        rect(34, 41, 25, 146, steel);
        line(59, 100, 59 + y * 0.75, 100, steel, 1, "5 4");
        path(
          `M59 100 Q${59 + y * 0.375} 100 ${59 + y * 0.75} ${100 + mx * d}`,
          blue,
          x / 2,
        );
        arrow(59 + y * 0.75, 26, 59 + y * 0.75, 85 + mx * d);
        text(420, 35, "挠度放大 " + fmt(mx, 1) + " 倍");
        text(280, 221, "L = " + y + " mm");
        msg = `端部挠度 ${fmt(d, 3)} mm　根部名义应力 ${fmt((6 * z * y) / (30 * x * x))} MPa`;
        break;
      }
      case "twist": {
        let k = 1800 / Math.PI / y,
          M = k + x / 2;
        path("M50 120H510M280 15V225");
        for (let i of [-1, 1])
          line(
            280 + (200 * (-k + (i * x) / 2)) / M,
            207,
            280 + (200 * (k + (i * x) / 2)) / M,
            33,
            i == 1 ? orange : blue,
            3,
          );
        text(81, 24, "转矩 ±10 N·m");
        text(467, 148, "扭转角 →");
        msg = `单向弹性角 ${fmt(k, 3)}°　弹性位移 ${fmt(4000 / y)} mm　换向空程 ${fmt(400 * x * rad)} mm`;
        break;
      }
      case "planet": {
        function gear(a, b, r, t, c, n) {
          circle(a, b, r, c);
          circle(a, b, r * 0.74, "#e1edf0");
          line(
            a,
            b,
            a + r * 0.82 * Math.cos(t),
            b + r * 0.82 * Math.sin(t),
            orange,
            4,
          );
          circle(a, b, 4, steel);
          for (let i = 0; i < n; i++) {
            let u = t + (i * 2 * Math.PI) / n;
            circle(a + r * Math.cos(u), b + r * Math.sin(u), 2, c);
          }
        }
        circle(280, 121, 114, steel);
        circle(280, 121, 103, "#edf2f3");
        let t = (x * rad) / 5;
        for (let i = 0; i < 3; i++) {
          let a = 280 + 63.75 * Math.cos(t + (i * 2 * Math.PI) / 3),
            b = 121 + 63.75 * Math.sin(t + (i * 2 * Math.PI) / 3);
          line(280, 121, a, b, orange, 8);
          gear(a, b, 37, t - ((x * rad - t) * 2) / 3, green, 27);
        }
        gear(280, 121, 24.5, x * rad, blue, 18);
        text(80, 88, "太阳轮 18 齿");
        text(474, 123, "行星轮 27 齿");
        text(92, 175, "内齿圈 72 齿");
        msg =
          "行星架转角 " +
          fmt(x / 5, 1) +
          "°　速比 5∶1。圆周点表示齿数，橙线标示自转方向。";
        break;
      }
      case "system":
      case "bus":
      case "reverse":
      case "ovp":
      case "activecharge": {
        if (key === "system") {
          for (let i = 0; i < 2; i++) {
            if (x)
              arrow(
                (x > 0 ? 163 : 201) + 170 * i,
                58,
                (x > 0 ? 201 : 163) + 170 * i,
                58,
              );
            if (i === 0) arrow(163, 177, 201, 177, green);
          }
          ["电池与配电", "关节逆变器", "电机与负载"].forEach((t, i) =>
            box(97 + 170 * i, 58, t, orange, 128),
          );
          ["主机轨迹", "电流环与 PWM", "位置与电流"].forEach((t, i) =>
            box(97 + 170 * i, 177, t, green, 128),
          );
          arrow(267, 154, 267, 81, green);
          arrow(437, 79, 437, 154, green);
          path("M437 197V222H267V197", green, 2, "5 4");
          text(
            127,
            113,
            "电池 " +
              Number((x >= 0 ? (x * 100) / y : (x * y) / 100).toFixed(1)) +
              " W",
          );
          text(
            453,
            113,
            "损耗 " +
              fmt(Math.abs((x >= 0 ? (x * 100) / y : (x * y) / 100) - x), 1) +
              " W",
            orange,
          );
          msg =
            "橙色为功率通路，绿色为控制与测量。减速发电时，功率方向可反转。";
        } else if (key === "bus") {
          path(
            "M44 108H143V48H212M263 48H403V108H516V152M44 108V207H516V166M493 152H539M493 166H539",
          );
          path("M143 108V148H174M214 148H403V108", orange, 3);
          line(174, 148, 214, 148, orange, 4);
          circle(174, 148, 4, orange);
          circle(214, 148, 4, orange);
          line(212, 48, 255, 24, steel, 3);
          box(305, 148, "R 预充", orange, 98);
          circle(44, 154, 24, blue);
          text(44, 159, "±", "white", 20);
          text(238, 76, "主开关断开");
          text(194, 124, "Kpre");
          text(471, 95, "母线电容");
          arrow(230, 148, 249, 148);
          msg =
            "预充状态。主触点断开，预充支路导通。接管前核对残余压差，接管后核对主通路反馈。";
        } else if (key === "reverse") {
          for (let i = 0; i < 3; i++) {
            let b = 42 + i * 77;
            text(84, b + 4, ["串联二极管", "高侧 PMOS", "共源双 NMOS"][i]);
            line(156, b, 515, b, steel, 2);
            text(157, b - 14, "输入");
            text(508, b - 14, "负载");
          }
          text(383, 69, "负载 " + fmt(Math.max(0, x - y)) + " V", green);
          text(236, 69, "VF " + fmt(y) + " V", orange);
          if (x > y) line(156, 42, 515, 42, green, 5);
          arrow(260, 42, 308, 42, orange);
          line(310, 29, 310, 55, orange, 3);
          box(310, 119, "D　Q　S", blue);
          arrow(265, 94, 353, 94);
          box(256, 196, "D　S", green, 88);
          box(394, 196, "S　D", green, 88);
          arrow(294, 169, 219, 169);
          arrow(356, 169, 432, 169);
          msg =
            "橙色箭头代表二极管正向导电方向。背靠背结构两只体二极管相对，须同时关断两管。";
        } else if (key === "ovp") {
          path("M44 55H514V196H44M147 55V196M240 55V145H330V76", steel, 2);
          box(147, 129, "TVS", orange, 67);
          box(330, 55, x >= y ? "切断" : "接通", x >= y ? orange : green);
          box(330, 146, "OV 检测", green);
          box(514, 128, "负载", steel, 74);
          text(65, 41, x + " V");
          text(334, 105, "门限 " + y + " V");
          text(63, 218, "回流");
          arrow(330, 125, 330, 79, green);
          msg =
            "TVS 分流瞬态电流。检测器监测输入电压并控制串联通路，负载侧储能仍需单独处理。";
        } else {
          path(
            "M44 65H471V126M445 126H497M445 140H497M471 140V201H44M228 201V65",
          );
          line(40, 224, 520, 224, steel, 6);
          line(40, 224, 40 + 10 * x, 224, blue, 6);
          box(132, 65, "高侧 Q", blue, 90);
          box(332, 65, "电感 L", green, 100);
          box(228, 144, "续流 D", steel, 90);
          arrow(228, 123, 228, 77);
          arrow(381, 65, 432, 65);
          text(54, 44, "48 V");
          text(433, 106, x + " V");
          msg = `1 A 峰峰值纹波 · 高侧导通 ${fmt(100 / (48 - x))} µs，续流 ${fmt(100 / x)} µs，理想频率 ${fmt((10 * x * (48 - x)) / 48, 1)} kHz。`;
        }
        break;
      }
      case "precharge": {
        let end = 54.6 - (x * y) / 1000,
          t = x * 2.2,
          goal = 54.6 * 0.95;
        plot(
          (u) => end * (1 - Math.exp(-u / t)),
          1000,
          60,
          "V",
          "1000 ms",
          null,
          goal,
        );
        msg =
          "橙线为 95% 目标。" +
          (end > goal
            ? "到达用时 " + fmt(-t * Math.log(1 - goal / end), 1) + " ms"
            : "负载过大，无法达到目标") +
          "，初始电阻电流 " +
          fmt(54.6 / x) +
          " A。";
        break;
      }
      case "regen": {
        let v = (u) => Math.sqrt(x * x + (2 * u * 1e6) / z);
        plot(v, y, Math.max(60, v(y) * 1.05), "V", y + " J", null, 55);
        msg =
          "终值 " +
          fmt(v(y)) +
          " V　55 V 前可吸收 " +
          fmt(((55 ** 2 - x * x) * z) / 2e6, 3) +
          " J" +
          (v(y) > 55 ? " · 已越过示例上限" : "");
        break;
      }
      case "lc": {
        let t = 2 * Math.PI * Math.sqrt(x * y * 0.001);
        plot(
          (u) => 48 * (1 - Math.cos((2 * Math.PI * u) / t)),
          t,
          100,
          "V",
          fmt(t) + " ms",
          null,
          48,
        );
        msg =
          "橙线为 48 V 输入。电流峰值 " +
          fmt(48 * Math.sqrt((y * 0.001) / x)) +
          " A，首次电压峰值出现在 " +
          fmt(t / 2) +
          " ms。";
        break;
      }
      case "soft": {
        let rate = Math.max(0, Math.min(12 / x, y - z));
        plot(
          (u) => Math.min(12, u * rate),
          80,
          14,
          "V",
          "80 ms",
          (u) => Math.min(12, (u * 12) / x),
        );
        msg =
          "橙色为指令，蓝色为实际。" +
          (rate
            ? "启动需要 " + fmt(12 / rate) + " ms"
            : "负载达到限流点，无法建立输出。");
        break;
      }
      case "adc": {
        let val = 1.65 + x * 0.005 * y;
        plot(
          (u) => Math.max(0, Math.min(3.3, 1.65 + (u - 20) * 0.005 * y)),
          40,
          3.6,
          "V",
          "−20 至 +20 A",
        );
        circle(
          65 + (471 * (x + 20)) / 40,
          208 - (168 * Math.max(0, Math.min(3.3, val))) / 3.6,
          6,
          orange,
        );
        msg = `理想输出 ${fmt(val, 3)} V　ADC 码 ${Math.max(0, Math.min(4095, Math.round((val * 4096) / 3.3)))}${val < 0 || val >= 3.3 ? " · 超出输入范围" : ""}`;
        break;
      }
      case "timing":
        plot((u) => 0.00036 * y * u, 500, 0.18 * y, "°", "500 µs");
        circle(65 + (471 * x) / 500, 208 - (168 * x) / 500, 6, orange);
        msg = "对应电角偏差 " + fmt(0.00036 * y * x) + "°";
        break;
      case "heat":
        plot(
          (u) => z + x * y * (1 - Math.exp(-u / (60 * y))),
          1800,
          z + x * y + 5,
          "°C",
          "1800 s",
        );
        msg =
          "热容 60 J/K　时间常数 " +
          60 * y +
          " s　稳态温度 " +
          fmt(z + x * y, 1) +
          " °C";
        break;
      case "wheel": {
        let w = (y - x) / 0.5,
          v = (x + y) / 2;
        rect(195, 65, 170, 110, "#c2d1d7");
        for (let i of [-1, 1]) {
          rect(265 + i * 90, 83, 30, 74, "#49616d");
          arrow(
            280 + i * 90,
            120,
            280 + i * 90,
            120 - 50 * (i < 0 ? x : y),
            orange,
          );
        }
        arrow(280, 120, 280, 120 - 50 * v, green);
        text(280, 227, "轮距 0.50 m · 俯视");
        msg = `中心速度 ${fmt(v)} m/s　偏航角速度 ${fmt(w)} rad/s　${w ? "转弯半径 " + fmt(Math.abs(v / w)) + " m" : "无偏航"}`;
        break;
      }
    }
    el.querySelector(".viz").innerHTML =
      `<svg viewBox="0 0 560 245" role="img" aria-label="${title}">${s}</svg><div>${msg}</div>`;
  }
  el.oninput = draw;
  draw();
  return true;
}
