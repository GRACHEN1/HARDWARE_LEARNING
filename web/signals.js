function signalScene(key, state, t, h) {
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
    flow,
    wave,
    coil,
    cap,
    src,
    load,
    F,
  } = h;
  let title = "",
    art = "",
    labels = [],
    note = [],
    live = true,
    period = 4.5;
  const sin = Math.sin,
    cos = Math.cos,
    hi = state > 0;
  const H = (name, modes, info) => {
    title = name;
    labels = modes;
    note = info;
  };
  if (["low", "high", "lcfilter", "pifilter"].includes(key)) {
    period = 8;
    const hp = key === "high",
      pi = key === "pifilter",
      lc = key === "lcfilter" || pi;
    const response = (k) => {
      const d = lc ? 1 - k * k : 1,
        q = lc ? Math.SQRT2 * k : k;
      return [
        (hp ? k : 1) / Math.hypot(d, q),
        (hp ? Math.PI / 2 : 0) - Math.atan2(q, d),
      ];
    };
    const [mag, phi] = response([0.2, 1, 5, 0.2][state]);
    H(
      {
        low: "RC 低通 · 输出取电容电压",
        high: "RC 高通 · 输出取电阻电压",
        lcfilter: "LC 低通 · 电感限流与电容分流",
        pifilter: "π 型低通 · 输入与输出旁路",
      }[key],
      ["低频 0.2×", "拐点 1×", "高频 5×"],
      [
        hp
          ? "低频时串联电容阻抗较大，电阻上的信号小，直流稳态不能穿过串联电容。"
          : "频率较低时，输出基本跟随输入。观察两条曲线的峰值与过零点。",
        "归一化频率为 1，幅值约为输入的 70.7%。比较橙色输入和青色输出之间的相移。",
        hp
          ? "频率升高后，串联电容阻抗减小，输入信号的大部分落到电阻上。"
          : lc
            ? "频率升高后串联电感阻抗增大，输出电容阻抗降低，高频分量被进一步衰减。"
            : "频率升高后，电容阻抗减小，更多高频电压落在串联电阻上，输出波动减小。",
      ],
    );
    labels.push("混合输入");
    note.push(
      "橙色输入叠加 0.2 倍与 5 倍截止频率的分量。" +
        (hp
          ? "青色输出保留较多高频，缓慢漂移被削弱。"
          : "青色输出仍跟随慢变化，快速纹波减弱。") +
        "各分量独立衰减和移相，再把结果相加。",
    );
    let N = state === 2 ? 5 : state === 1 ? 2 : 1;
    art =
      path("M44 109V40H158M238 40H423M44 109H423M330 40V60M330 92V109") +
      dot(44, 74, 21, "#2a4863") +
      tx(44, 80, "∿", a, 23) +
      tx(86, 25, "Vin", a) +
      tx(416, 25, "Vo", b);
    if (pi)
      art += path("M111 40V70M111 80V109") + cap(111, 75) + tx(138, 87, "C1");
    if (lc)
      art +=
        coil(158, 40) +
        tx(198, 17, "L") +
        load(417, 75) +
        path("M417 40V52M417 98V109");
    else if (hp)
      art +=
        path("M158 40H193M203 40H238") + cap(198, 40, true) + tx(198, 17, "C");
    else
      art +=
        path("M158 40h8l6 -9 12 18 12 -18 12 18 12 -18 8 9h10", w) +
        tx(198, 21, "R");
    if (hp) art += box(321, 58, 18, 34, "#61839c") + tx(358, 83, "R");
    else
      art +=
        path("M330 60V71M330 81V92") +
        cap(330, 76) +
        tx(360, 80, pi ? "C2" : "C");
    // Right edge is the present. With a normalized load, R*iC = Q*k*|H|*cos(wt+phi).
    const oscillators =
      state === 3
        ? [
            [0.68, 0.2, 1],
            [0.32, 5, 25],
          ]
        : [[1, [0.2, 1, 5][state], 1]];
    const tones = oscillators.map(([amplitude, k, n]) => {
      const [gain, phase] = response(k);
      return { amplitude, k, n, gain, phase };
    });
    const instant = (u, output) =>
      tones.reduce(
        (sum, z) =>
          sum +
          z.amplitude *
            (output ? z.gain : 1) *
            sin(
              F * (z.n * t + z.n * (u - 1) * (state === 3 ? 1 : N)) +
                (output ? z.phase : 0),
            ),
        0,
      );
    const vin = instant(1, false),
      vo = instant(1, true),
      vc = hp ? vin - vo : vo;
    let ic = hp ? vo : vin - vo,
      il = ic,
      i1 = 0;
    if (lc) {
      ic = tones.reduce(
        (s, z) =>
          s +
          z.amplitude *
            z.k *
            Math.SQRT1_2 *
            z.gain *
            cos(F * z.n * t + z.phase),
        0,
      );
      il = ic + vo;
      if (pi)
        i1 = tones.reduce(
          (s, z) => s + z.amplitude * z.k * Math.SQRT1_2 * cos(F * z.n * t),
          0,
        );
    }
    function indicate(x, y, u, v, i, c) {
      if (Math.abs(i) < 0.015) return "";
      return (
        '<g opacity="' +
        Math.min(1, 0.3 + Math.abs(i)) +
        '">' +
        (i > 0 ? arrow(x, y, u, v, c) : arrow(u, v, x, y, c)) +
        "</g>"
      );
    }

    art +=
      indicate(53, 40, 95, 40, il + i1, a) +
      indicate(245, 40, 302, 40, il, a) +
      indicate(291, 109, 152, 109, il, b);
    if (pi) art += indicate(111, 43, 111, 67, i1, violet);
    if (lc) art += indicate(357, 40, 404, 40, vo, b);
    if (!hp) art += indicate(330, 44, 330, 64, ic, violet);
    else art += indicate(330, 44, 330, 59, ic, b);
    const pol = vc > 0 ? "+" : "−",
      other = vc > 0 ? "−" : "+";
    if (Math.abs(vc) > 0.02)
      art += hp
        ? tx(179, 30, pol, violet, 15) + tx(218, 30, other, violet, 15)
        : tx(301, 71, pol, violet, 16) + tx(301, 92, other, violet, 16);
    art +=
      path("M23 175H457", m, 1, "3 6") +
      wave((u) => instant(u, false), 24, 175, 432, 43, a) +
      wave((u) => instant(u, true), 24, 175, 432, 43, b) +
      dot(456, 175 - 43 * vin, 5, a) +
      dot(456, 175 - 43 * vo, 4.5, b);
    art += tx(
      236,
      249,
      state === 3
        ? "低频增益 " +
            mag.toFixed(3) +
            " · 高频增益 " +
            response(5)[0].toFixed(3)
        : "幅值比 " +
            mag.toFixed(3) +
            " · 相位 " +
            ((phi * 360) / F).toFixed(1) +
            "°",
      w,
    );
    note[state] += lc
      ? " 模型取理想源、阻性负载与 Q=0.707。" +
        (pi
          ? "这里 C1=C2，输入电容改变源电流，理想电压源下不改变后级增益。"
          : "")
      : " 频率按 1/(2πRC) 归一化。";
  } else if (key === "reflection") {
    H(
      "SI · 阻抗不连续与反射",
      ["开路", "50 Ω 匹配", "短路"],
      [
        "入射波到达开路端后同相反射，接收端电压达到入射波的两倍。",
        "终端等于特性阻抗，反射系数为零。波的能量在负载中消耗。",
        "短路端产生反相电压波，入射与反射在端点抵消。",
      ],
    );
    const g = [1, 0, -1][state],
      front = 2.35 * t,
      step = (x) => 1 / (1 + Math.exp(-100 * x));
    art =
      tx(55, 31, "源 50 Ω") +
      tx(240, 31, "Z₀ = 50 Ω", m) +
      tx(418, 31, ["开路", "50 Ω", "短路"][state], b);
    art +=
      path("M44 75H436M44 101H436", m, 4) +
      box(28, 57, 29, 57, "#476483") +
      box(426, 57, 29, 57, hi ? "#308d9d" : "#59697d");
    if (front < 1) art += arrow(52, 65, 52 + 373 * front, 65, a);
    else if (g)
      art += arrow(424, 91, Math.max(53, 424 - 373 * (front - 1)), 91, r);
    art +=
      tx(236, 135, "沿线总电压 / 入射电压　Γ = " + g) +
      path("M46 222H436M46 148V222") +
      wave(
        (x) => step(front - x) + g * step(front - 2 + x),
        46,
        222,
        390,
        36,
        b,
      ) +
      tx(48, 245, "源端") +
      tx(424, 245, "负载端");
  } else if (key === "si") {
    H(
      "SI · 回流绕行与邻线串扰",
      ["跨越分割", "连续参考面"],
      [
        "回流绕过平面缺口，环路面积和共享阻抗增大。橙色边沿变化时，邻线产生感应尖峰。",
        "连续参考面提供邻近回流路径，配合增大线间距，可以减小互感和耦合电容。干扰仍需在接收端测量。",
      ],
    );
    art =
      box(23, 29, 431, 132, "#22495a") +
      (!hi ? box(207, 28, 64, 99, "#0d2034", 0) : "");
    art +=
      tx(90, 20, "驱动线", a) +
      tx(389, 20, "接收端", w) +
      path("M42 52H435", a, 4) +
      path(hi ? "M42 133H435" : "M42 71H435", violet, 3);
    let X = 45 + 390 * t;
    art +=
      dot(X, 52, 6, a) +
      path(
        hi ? "M435 60V88H43V60" : "M435 60V97H289V146H187V97H43V60",
        b,
        2,
        "5 4",
      );
    let u = t * 490;
    art +=
      dot(
        hi
          ? 435 - 392 * t
          : u < 146
            ? 435 - u
            : u < 195
              ? 289
              : u < 297
                ? 484 - u
                : u < 346
                  ? 187
                  : 533 - u,
        hi
          ? 88
          : u < 146
            ? 97
            : u < 195
              ? u - 49
              : u < 297
                ? 146
                : u < 346
                  ? 443 - u
                  : 97,
        5,
        b,
      ) +
      tx(104, hi ? 109 : 119, "回流 ←", b) +
      tx(376, hi ? 151 : 92, "受扰线", violet);
    art +=
      path("M30 217H450", m, 1) +
      wave(
        (u) =>
          Math.exp(-Math.pow((u - t) / 0.028, 2)) -
          0.62 * Math.exp(-Math.pow((u - t - 0.046) / 0.025, 2)),
        30,
        217,
        420,
        hi ? 9 : 42,
        violet,
      ) +
      tx(237, 252, "邻线感应噪声 · 相对幅度示意", violet, 14);
  } else if (key === "pi") {
    H(
      "PI · 负载阶跃时谁在供电",
      ["远端供电", "就近去耦"],
      [
        "远端调节器无法瞬间改变线束电流。路径电感引起先期压降，随后电容电荷不足，芯片供电下跌。",
        "局部电容在边沿附近提供高频电流，远端电源随后补充电荷。缩短电容到电源脚和地脚的往返路径，可减小 ESL。",
      ],
    );
    const event = t > 0.2 && t < 0.59;
    art =
      box(16, 42, 77, 72, "#395d75") +
      tx(54, 82, "电源") +
      path("M93 56H144M224 56H407M93 102H407") +
      coil(144, 56) +
      tx(182, 26, "路径电感");
    let cx = hi ? 332 : 108;
    art +=
      box(cx - 16, 62, 32, 34, "#10293e") +
      cap(cx, 79) +
      path("M" + cx + " 56V74M" + cx + " 84V102");
    art +=
      box(390, 36, 75, 84, "#306785") +
      tx(428, 82, "负载") +
      tx(cx, 128, "C", b);
    let u = (t * 4) % 1;
    let sx = event ? cx : 93;
    art +=
      arrow(sx, 56, 388, 56, event ? b : a) +
      arrow(387, 102, sx, 102, event ? b : a) +
      dot(sx + (388 - sx) * u, 56, 5, w) +
      dot(388 - (388 - sx) * u, 102, 5, w);
    let droop = (x) =>
      x < 0.2
        ? 0
        : Math.exp(-7 * (x - 0.2)) * (1 + 0.18 * Math.cos(60 * (x - 0.2)));
    art +=
      tx(240, 155, "芯片引脚电压 · 相同负载阶跃") +
      path("M32 181H449", m, 1, "3 5") +
      wave(droop, 32, 181, 417, hi ? -16 : -50, b) +
      dot(32 + t * 417, 181 + (hi ? 16 : 50) * droop(t), 5, a) +
      tx(406, 245, "时间 →", m, 14);
  } else if (key === "motor") {
    H(
      key === "motor"
        ? "FOC · 定子合成磁场与转子磁链"
        : "三相桥 · PWM 有效矢量与相电流",
      ["正转矩", "负转矩", "纯 d 轴"],
      [
        "正 q 轴电流使定子电流矢量超前转子 d 轴 90° 电角。三相电流代数和为零。",
        "电流矢量滞后 d 轴 90°，电磁转矩方向反转。转子仍按正方向运动时可产生制动。",
        "电流与转子磁链同向。理想表贴式永磁同步电机的 q 轴电流为零，平均电磁转矩为零。",
      ],
    );
    const angle = F * t,
      psi = angle + ([1, -1, 0][state] * F) / 4,
      amps = [0, 1, 2].map((i) => cos(psi - (F * i) / 3)),
      cols = [a, b, violet],
      names = ["A", "B", "C"];
    period = 8;
    art =
      dot(147, 126, 103, "#284860") +
      dot(147, 126, 85, "#0c2235") +
      dot(147, 126, 50, "#304860");
    for (let i = 0; i < 3; i++) {
      let h = (F * i) / 3,
        u = cos(h),
        v = -sin(h);
      art +=
        path(
          "M" +
            (147 - 95 * u) +
            " " +
            (126 - 95 * v) +
            "L" +
            (147 + 95 * u) +
            " " +
            (126 + 95 * v),
          cols[i],
          1,
          "3 5",
        ) +
        dot(147 + 95 * u, 126 + 95 * v, 10, cols[i]) +
        tx(147 + 95 * u, 131 + 95 * v, names[i], "#102236", 14);
      let I = amps[i];
      art +=
        tx(363, 52 + i * 54, names[i] + "   " + I.toFixed(2) + " A", cols[i]) +
        path(`M278 ${70 + i * 54}H450`, "#425973", 9) +
        path(`M364 ${70 + i * 54}h${83 * I}`, cols[i], 9);
    }
    art +=
      arrow(147, 126, 147 + 83 * cos(psi), 126 - 83 * sin(psi), b) +
      arrow(147, 126, 147 + 55 * cos(angle), 126 - 55 * sin(angle), a) +
      tx(136, 252, "橙：转子磁链　青：定子磁动势", w, 14) +
      tx(362, 221, "Σ i = 0 A") +
      tx(362, 243, "θe = " + Math.round(t * 360) + "°", m);
  } else if (key === "inverter") {
    live = false;
    period = 4;
    H(
      "三相逆变器 · 换流与星形绕组",
      ["100", "110", "000", "111", "011"],
      [
        "A 相上管供电。电流经 A 绕组流入 N，再分到 B、C 两相，经下管返回负母线。母线输出 2 A。",
        "B 相上管接替下管，B 相电流仍流回桥臂，部分电流沿正母线回到 A 相。直流侧净输出 1.2 A。",
        "三个下管导通，电流在绕组和负母线之间续流。理想线电压为零，绕组电流仍然存在。",
        "三个上管导通，电流经过正母线循环。线电压与 000 相同，但共模电压和低侧采样窗口不同。",
        "B、C 两相向正母线送电，A 相通过下管取电。此瞬间直流侧吸收 2 A，持续回馈时还要检查母线能否吸收能量。",
      ],
    );
    const bits = labels[state],
      currents = [2, -0.8, -1.2],
      bus = [2, 1.2, 0, 0, -2][state];
    art =
      path("M33 207V24H94M142 24H203V207M418 85V237") +
      box(94, 9, 48, 30, "#395d75") +
      tx(118, 29, "DC") +
      tx(49, 20, "+", a, 20) +
      tx(188, 20, "−", b, 20) +
      tx(334, 24, "母线电流 " + bus + " A", w, 17);
    if (bus)
      art +=
        bus > 0
          ? arrow(92, 24, 59, 24, a) + arrow(177, 24, 144, 24, b)
          : arrow(59, 24, 92, 24, b) + arrow(144, 24, 177, 24, a);
    for (let i = 0; i < 3; i++) {
      let y = 55 + 76 * i,
        high = bits[i] === "1",
        value = currents[i],
        color = value > 0 ? a : b,
        start = high ? 33 : 203;
      art +=
        path(`M33 ${y}H203M118 ${y}v30H305M385 ${y + 30}H418`) +
        dot(118, y, 4, w) +
        dot(418, y + 30, 4, w) +
        coil(305, y + 30);
      art += path(`M193 ${y + 30}H213`, "#102338", 9);
      art += flow(
        value > 0
          ? "M" + start + " " + y + "H118v30H418"
          : "M418 " + (y + 30) + "H118v-30H" + start,
        color,
        4,
      );
      art +=
        box(63, y - 14, 30, 28, high ? green : "#345068") +
        box(142, y - 14, 30, 28, high ? "#345068" : green) +
        tx(78, y + 5, "H") +
        tx(157, y + 5, "L") +
        tx(294, y + 3, "ABC"[i] + "  " + value + " A", color, 17);
    }
    art += tx(443, 166, "N") + tx(68, 251, "绿 = 导通", w, 15);
  } else if (key === "cm") {
    live = false;
    period = 4;
    H(
      "共模扼流圈 · 同一磁芯中的绕组",
      ["差模", "共模"],
      [
        "负载电流一去一回，在磁芯中的磁动势近似抵消。实际漏感仍会形成差模阻抗。",
        "两根线的高频共模电流同向，经寄生电容和参考结构回流。磁动势叠加，扼流圈在有效频带内提高共模阻抗。",
      ],
    );
    art =
      box(18, 40, 70, 127, "#315371") +
      box(389, 40, 70, 127, "#315371") +
      tx(53, 110, "源端") +
      tx(424, 110, "负载") +
      path(
        "M88 66H198M278 66H389M88 140H198M278 140H389M190 96H287M190 105H287",
      ) +
      coil(198, 66) +
      coil(198, 140) +
      dot(187, 51, 5, a) +
      dot(187, 125, 5, a);
    art +=
      flow("M88 66H389", a, 4) +
      flow(hi ? "M88 140H389" : "M389 140H88", hi ? a : b, 4);
    if (hi)
      art +=
        path("M53 167V207H424V167", m, 2, "5 4") + flow("M424 207H53", b, 4);
    art +=
      tx(237, 25, hi ? "磁动势叠加" : "磁动势抵消") +
      tx(237, 245, hi ? "寄生回路 · 分布参数简化表示" : "差模电流通过", b);
  } else if (key === "bounce") {
    H(
      "地弹 · 同时翻转输出",
      ["共用长回路", "并联短回路"],
      [
        "多个输出同时拉低，回流突变。1 nH 上每纳秒变化 0.4 A 会产生 0.4 V 的参考偏移，足以侵蚀低电平裕量。",
        "缩短回流路径并采用邻近接地过孔。保持相同电流变化率，等效电感降至 0.25 nH，示例偏移降到 0.1 V。",
      ],
    );
    const f = (x) => 1 - Math.tanh(12 * (x - 0.42)) ** 2,
      v = hi ? 0.1 : 0.4;
    art =
      tx(
        234,
        27,
        "回路 " + (hi ? "0.25" : "1") + " nH   ·   峰值 " + v + " V",
      ) +
      tx(101, 59, "回流电流", a) +
      wave((x) => 0.5 + 0.5 * Math.tanh(12 * (x - 0.42)), 36, 131, 410, 64, a) +
      tx(336, 174, "芯片地相对板地", b) +
      path("M36 227H446", m, 1) +
      wave(f, 36, 227, 410, 190 * v, b) +
      path("M" + (36 + 410 * t) + " 43v193", w, 1, "3 4") +
      tx(408, 251, "时间 →");
  } else if (key === "compare") {
    H(
      "CCM · 功率级端口电流",
      ["Buck", "Boost", "反相型"],
      [
        "电感接输出，输出端电流连续。输入端只在高侧导通时取电。",
        "输入电流经过电感连续流动，输出端只在开关关断时收到电流。",
        "电感轮流连接输入和输出。两个端口的电流均有空档，分别检查高频旁路。",
      ],
    );
    let il = (x) => 0.52 + 0.36 * (x < 0.4 ? x / 0.4 : (1 - x) / 0.6);
    art =
      tx(110, 29, "Q 接通", a) +
      tx(331, 29, "Q 截止", b) +
      path("M198 40V235M34 122H444M34 227H444", m, 1, "4 4") +
      wave((x) => (state === 1 || x < 0.4 ? il(x) : 0), 34, 122, 410, 68, a) +
      wave((x) => (state === 0 || x >= 0.4 ? il(x) : 0), 34, 227, 410, 68, b) +
      path("M" + (34 + 410 * t) + " 40V235", w, 2) +
      tx(86, 54, "输入", a) +
      tx(86, 155, "输出幅值", b) +
      tx(394, 252, "时间 →");
  } else if (key === "isr") {
    H(
      "快速中断 · 能否赶上装载点",
      ["正常执行", "抢占 9 µs"],
      [
        "ADC 在第 3 µs 完成。等待 2 µs、运算 13 µs 后，第 18 µs 提交，距离装载还有 7 µs。",
        "抢占使提交时刻推迟到第 27 µs。即使本次运算正确，PWM 仍沿用旧值，增加一拍延迟。",
      ],
    );
    art =
      tx(229, 35, "采样完成后仅剩 22 µs") +
      path("M30 218H451") +
      box(30, 66, 42, 31, a) +
      box(72, 66, 28, 31, m) +
      box(100, 112, 182, 31, b) +
      (hi ? box(282, 112, 126, 31, r) : "") +
      tx(191, 134, "运算 13 µs", "#0b2538") +
      tx(104, 58, "转换 + 等待") +
      tx(235, 191, hi ? "错过 2 µs" : "提前 7 µs", hi ? r : b) +
      path("M380 45V222", r, 2, "5 4") +
      tx(391, 244, "25 µs 装载", r) +
      tx(59, 244, "0 µs") +
      path("M" + (30 + 420 * t) + " 46V217", w, 2);
  } else if (key === "gear") {
    H(
      "加速阶段 · 转速与反射惯量",
      ["减速比 5", "减速比 10", "减速比 20"],
      [
        "电机转速较低，反射惯量为 0.0008 kg·m²。",
        "转速加倍，折算到电机轴的负载惯量降到 0.0002 kg·m²。",
        "转速继续加倍，反射惯量只有 0.00005 kg·m²。转子惯量保持不变，电机自身加速转矩随速比增加。",
      ],
    );
    const i = [5, 10, 20][state];
    period = 15;
    for (let j = 0; j < 2; j++) {
      let x = 125 + j * 230,
        d = F * t * t * (j ? 1 : i),
        c = j ? b : a;
      art +=
        dot(x, 124, 80, "#24435d") +
        dot(x, 124, 68, "#0c2137") +
        arrow(x, 124, x + 62 * cos(d), 124 - 62 * sin(d), c) +
        tx(x, 27, j ? "输出轴" : "电机轴", c) +
        tx(x, 235, Math.round(300 * t * (j ? 1 : i)) + " r/min", c, 18);
    }
    note[state] += " 两轴在相同时间内匀加速，转动按比例慢放。";
  } else return matterScene(key, state, t, h);
  return { title, labels, note, art, live, period };
}
