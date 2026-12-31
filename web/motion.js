// Illustrations use conventional current. The animation clock is deliberately slowed down.
function motionScene(key, state, phase, copper, loss) {
  const a = "#ffb04c",
    b = "#52e3cc",
    m = "#94aec2",
    w = "#e4f3ff",
    r = "#ff7987",
    violet = "#b5a2ff";
  const path = (d, color = m, width = 2.4, dash = "") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
  const box = (x, y, width, height, c, rad = 6) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rad}" fill="${c}"/>`;
  const tx = (x, y, t, c = w, size = 16, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${size}">${t}</text>`;
  const dot = (x, y, R = 4, c = m) =>
    `<circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/>`;
  const arrow = (x, y, u, v, c) => {
    let t = Math.atan2(v - y, u - x);
    return (
      path(`M${x} ${y}L${u} ${v}`, c, 3) +
      [-0.5, 0.5]
        .map((j) =>
          path(
            `M${u} ${v}l${-10 * Math.cos(t + j)} ${-10 * Math.sin(t + j)}`,
            c,
            3,
          ),
        )
        .join("")
    );
  };
  const flow = (d, c = a, n = 4) =>
    path(d, c, 2, "4 5") +
    repeat(
      n,
      (i) =>
        `<path d="M-6 -5L5 0 -6 5Z" fill="${c}" stroke="#0d2133" stroke-width=".9"><animateMotion path="${d}" rotate="auto" dur="${n * 0.7}s" begin="-${0.7 * i}s" repeatCount="indefinite"/></path>`,
    );
  const wave = (fn, x, y, X, Y, col) =>
    path(
      repeat(
        141,
        (i) =>
          (i ? "L" : "M") + (x + (i / 140) * X) + " " + (y - Y * fn(i / 140)),
      ),
      col,
      2.4,
    );
  const sw = (x, y, id, on, horizontal = false) =>
    `<g transform="translate(${x} ${y}) rotate(${horizontal ? -90 : 0})">${dot(0, -16, 4, on ? b : m) + dot(0, 16, 4, on ? b : m) + path("M0 16L" + (on ? 0 : 18) + " -16", on ? b : m, 3)}</g>` +
    tx(x + (horizontal ? 0 : 30), y + (horizontal ? -21 : 5), id, on ? b : m);
  const diode = (x, y, angle = 0, c = m) =>
    `<g transform="translate(${x} ${y})rotate(${angle})"><path d="M-12 -11L10 0 -12 11Z M11 -13V13" fill="#0b1e32" stroke="${c}" stroke-width="2.5"/></g>`;
  const coil = (x, y, rot = 0) =>
    `<g transform="translate(${x} ${y})rotate(${rot})">${path("M0 0" + " q0 -15 10 -15t10 15".repeat(4), w, 3)}</g>`;
  const cap = (x, y, h = false) =>
    `<g transform="translate(${x} ${y})rotate(${h ? 90 : 0})">${path("M-16 -5H16M-16 5H16", w, 3)}</g>`;
  const src = (x = 38, y = 128) =>
    dot(x, y, 22, "#2a4863") +
    tx(x - 10, y - 3, "+", w, 16) +
    tx(x - 10, y + 13, "−", w, 16);
  const load = (x, y) =>
    box(x - 10, y - 23, 20, 46, "#476984", 2) + tx(x + 23, y + 5, "R");
  const on = state === 0,
    F = Math.PI * 2;
  let art = "",
    title = "",
    labels = [],
    note = [],
    period = 2.8,
    live = false;
  const H = (name, modes, info) => {
    title = name;
    labels = modes;
    note = info;
  };
  if (key === "sync") {
    H(
      "同步 Buck · 正电流的换流过程",
      ["上管供电", "死区续流", "下管接管"],
      [
        "高侧导通，电感左端接近输入电压，电流向右增加。",
        "两管都关断。开关节点下降，低侧体二极管先向上承接电流，电流仍然向右。",
        "低侧沟道导通，正向电感电流经低侧从源极流向漏极。若沟道压降低于体二极管压降，二极管基本退出导通。",
      ],
    );
    art =
      path(
        "M38 212V38H148V63M148 95V149M148 181V212H38M148 121H256M336 121H424V212H148M215 121V212",
      ) +
      src(38) +
      sw(148, 79, "QH", state === 0) +
      sw(148, 165, "QL", state === 2) +
      diode(215, 165, -90, state === 1 ? b : m) +
      coil(256, 121) +
      tx(295, 94, "L") +
      load(424, 165) +
      tx(53, 25, "Vin") +
      tx(408, 98, "Vo") +
      tx(253, 171, "D");
    art += flow(
      [
        "M38 212V38H148V121H424V212H38",
        "M215 212V121H424V212H215",
        "M148 212V121H424V212H148",
      ][state],
      state === 0 ? a : b,
      6,
    );
    art += tx(
      238,
      246,
      loss
        ? loss[0] +
            " A · " +
            (loss[0]
              ? "主回路示意，忽略电感纹波"
              : "零负载，正电流换流模型不再适用")
        : "主导电回路 · 省略输出旁路电容",
      m,
      15,
    );
  } else if (["buck", "boost", "inv", "pfc"].includes(key)) {
    const buck = key === "buck",
      boost = key === "boost" || key === "pfc";
    H(
      {
        buck: "Buck · 二极管续流",
        boost: "Boost · 升压",
        pfc: "PFC · 整流后升压级",
        inv: "反相 Buck-Boost",
      }[key],
      ["Q 导通", "Q 关断", "轻载空闲"],
      [
        buck
          ? "输入经 Q、L 向负载供电，电感电流上升，D 反偏。"
          : boost
            ? "Q 将开关节点拉低，输入经 L、Q 储能。D 截止，输出电容单独供电。"
            : "Q 接通后，输入电流向下流过 L。输出电容维持负输出，负载电流从公共端向上流。",
        buck
          ? "Q 截止，电感维持向右的电流。回流从公共端经 D 向上，电流逐渐减小。"
          : boost
            ? "输入与电感共同经 D 向输出供电。电感两端电压为 Vin−Vo，电流减小。"
            : "电感电流继续向下，开关节点变负。回流经负载和 D 向左，恢复电容电荷。",
        "仅在 DCM 出现。电感电流已经降至零，整流管截止，输出电容继续给负载供电。",
      ],
    );
    const off = state === 1;
    art =
      path(
        "M38 211V50H" +
          (boost ? 76 : 102) +
          "M38 211H426V50H" +
          (buck ? 292 : 220) +
          "M350 50V123M350 133V211",
      ) +
      src() +
      load(426, 128) +
      cap(350, 128) +
      tx(324, 134, "C") +
      tx(39, 34, "Vin") +
      tx(413, 34, boost || buck ? "+ Vo" : "− Vo");
    if (buck) {
      art +=
        sw(118, 50, "Q", on, true) +
        path("M134 50H212M180 50V211") +
        diode(180, 128, -90, off ? b : m) +
        coil(212, 50) +
        tx(251, 24, "L") +
        tx(153, 133, "D");
      if (on) art += flow("M38 211V50H426V211H38");
      if (off) art += flow("M180 211V50H426V211H180", b);
    } else if (boost) {
      art +=
        coil(76, 50) +
        tx(115, 23, "L") +
        path("M156 50H260M220 50V112M220 144V211") +
        sw(220, 128, "Q", on) +
        diode(283, 50, 0, off ? b : m) +
        tx(283, 26, "D");
      if (on) art += flow("M38 211V50H220V211H38");
      if (off) art += flow("M38 211V50H426V211H38", b, 6);
    } else {
      art +=
        sw(118, 50, "Q", on, true) +
        path("M134 50H220V88M220 168V211") +
        coil(220, 88, 90) +
        tx(194, 135, "L") +
        diode(285, 50, 180, off ? b : m) +
        tx(285, 25, "D");
      if (on) art += flow("M38 211V50H220V211H38");
      if (off) art += flow("M220 50V211H426V50H220", b);
    }
    if ((on && !buck) || state === 2)
      art += flow(
        boost || buck
          ? "M350 114V50H426V211H350V142"
          : "M350 142V211H426V50H350V114",
        b,
        3,
      );
    art += tx(
      230,
      245,
      state === 2 ? "iL = 0" : on ? "iL ↑   ·   D 截止" : "iL ↓   ·   D 导通",
      on ? a : b,
    );
  } else if (key === "sepic" || key === "zeta") {
    const z = key === "zeta";
    H(
      z ? "Zeta · 输出电流连续" : "SEPIC · 输入电流连续",
      ["Q 导通", "Q 关断"],
      z
        ? [
            "输入电流分两路，一路使 L1 电流增大，另一路经 C1、L2 和负载返回。D 反偏。",
            "Q 截止，D 向上导通。L1 电流通过 D 给 C1 充电，L2 经负载和 D 继续流动，输入电流中断。",
          ]
        : [
            "Q 接通，输入经 L1、Q 储能，L2 的电流向上经 C1 和 Q 返回。此时 D 截止，由输出电容供电。",
            "Q 截止，L1 电流经 C1 到达 D，与向上流动的 L2 电流汇合后送往输出。",
          ],
    );
    art =
      path(
        "M33 214V53H51M131 53H211M221 53H300M380 53H437V214H33M159 53V89M159 169V214M277 53V89M277 169V214M399 53V126M399 136V214",
      ) +
      cap(216, 53, true) +
      src(33) +
      load(437, 129) +
      cap(399, 131) +
      tx(216, 22, "C1") +
      tx(34, 30, "Vin") +
      tx(419, 29, "Vo");
    if (z) {
      art +=
        path("M51 53H75M107 53H131M277 89V169") +
        sw(91, 53, "Q", on, true) +
        coil(159, 89, 90) +
        tx(133, 134, "L1") +
        diode(277, 129, -90, on ? m : b) +
        tx(251, 134, "D") +
        coil(300, 53) +
        tx(340, 26, "L2");
      art += flow(
        on ? "M33 214V53H159V214H33" : "M204 53H159V214H277V53H228",
        a,
      );
      art += flow(
        on ? "M33 214V53H204M228 53H437V214H33" : "M277 214V53H437V214H277",
        b,
        6,
      );
    } else {
      art +=
        path("M300 53H380M159 89V113M159 145V169") +
        coil(51, 53) +
        tx(91, 25, "L1") +
        sw(159, 129, "Q", on) +
        coil(277, 89, 90) +
        tx(314, 134, "L2") +
        diode(341, 53, 0, on ? m : b) +
        tx(341, 26, "D");
      art += flow(
        on ? "M33 214V53H159V214H33" : "M33 214V53H204M228 53H437V214H33",
        a,
        6,
      );
      art += flow(
        on ? "M277 214V53H228M204 53H159V214H277" : "M277 214V53H437V214H277",
        b,
      );
      if (on) art += flow("M399 119V53H437V214H399V143", violet, 3);
    }
    art += tx(232, 249, z ? "L1 ↓　L2 →" : "L1 →　L2 ↑");
  } else if (key === "resistor") {
    H(
      "母线预充 · 主支路与限流支路",
      ["等待", "预充", "接管", "正常供电"],
      [
        "两条通路都断开。先检查残压和主开关反馈。",
        "先合预充开关。负载保持禁用，电阻限制流入母线电容的电流。",
        "母线压差达到设计条件后闭合主开关，核实主通路已经接通。图中省略接触反弹与寄生电感。",
        "撤销预充支路，再允许负载取电。此时电流经主开关，电阻不再持续带载。",
      ],
    );
    art =
      path(
        "M38 217V85H113V46H192M224 46H315V117H224M192 117H113V85M315 85H435V93M435 133V145M435 177V217H38M358 85V155M358 165V217",
      ) +
      src(38, 151) +
      cap(358, 160) +
      tx(355, 62, "Cbus") +
      sw(208, 46, "主开关", state >= 2, true) +
      sw(208, 117, "预充", state === 1 || state === 2, true) +
      sw(435, 161, "K", state === 3) +
      box(243, 107, 49, 20, "#58768d") +
      tx(267, 96, "R") +
      box(425, 93, 20, 40, "#58768d", 1) +
      tx(435, 69, "负载") +
      tx(69, 68, "电池");
    if (state === 1)
      art += flow("M358 174V217H38V85H113V117H315V85H358V149", a, 6);
    if (state === 2)
      art += flow("M358 174V217H38V85H113V46H315V85H358V149", b, 6);
    if (state === 3) art += flow("M38 217V85H113V46H315V85H435V217H38", b, 7);
    art += tx(
      235,
      248,
      ["检查残压", "限流充电", "确认主开关反馈", "K 表示负载使能"][state],
    );
  } else if (key === "dead") {
    H(
      "半桥死区 · 关断不等于断流",
      ["正电流", "负电流"],
      [
        "相电流由桥臂流向绕组。死区内两个沟道均关断，低侧体二极管向上续流，中点约为 −Vf。",
        "绕组电流流回桥臂。两管关断后，高侧体二极管向上导通，开关节点约为 Vbus+Vf。",
      ],
    );
    art =
      path(
        "M60 32H219V222H60M125 32V63M125 95V159M125 191V222M125 127H310M390 127H454",
      ) +
      sw(125, 79, "H", false) +
      sw(125, 175, "L", false) +
      diode(219, 79, -90, on ? m : b) +
      diode(219, 175, -90, on ? a : m) +
      coil(310, 127) +
      dot(219, 127) +
      tx(66, 22, "+DC") +
      tx(63, 247, "−DC") +
      tx(350, 97, "相绕组") +
      tx(346, 179, on ? "Vsw ≈ −Vf" : "Vsw ≈ Vbus+Vf") +
      tx(350, 216, "两管均关断", m);
    art += flow(
      on ? "M60 222H219V127H454" : "M454 127H219V32H60",
      on ? a : b,
      5,
    );
  } else if (key === "clamp") {
    H(
      "反激 · 漏感电流与 RCD 钳位",
      ["励磁", "尖峰钳位", "电阻放电"],
      [
        "Q 接通，D1 反偏。原边电流上升，R1 继续释放上周期存入 C1 的部分能量。",
        "关断后漏极电压上升。超过母线电压、钳位电容电压与二极管正向压降之和时，D1 接管漏感电流，C1 充电。",
        "漏感电流衰减，D1 截止。C1 经 R1 放电，功耗转为热。图中只显示原边和钳位支路。",
      ],
    );
    art =
      path(
        "M40 224V36H413V145H148V167M148 199V224H40M148 36V51M148 131V145M309 36V84M309 94V145",
      ) +
      src(40) +
      sw(148, 183, "Q", on) +
      coil(148, 51, 90) +
      diode(227, 145, 0, state === 1 ? b : m) +
      cap(309, 89) +
      box(402, 62, 22, 54, "#426585") +
      tx(108, 93, "Np") +
      tx(49, 23, "Vin") +
      tx(225, 123, "D1") +
      tx(344, 96, "C1") +
      tx(449, 96, "R1");
    if (on) art += flow("M40 224V36H148V224H40");
    if (state === 1) art += flow("M309 75V36H148V145H309V102", b);
    else art += flow("M309 103V145H413V36H309V74", b);
    art += tx(234, 251, state === 1 ? "漏感电流 → C1" : "C1 → R1", w);
  } else if (key === "charge") {
    H(
      "主动预充 · 电流滞环控制",
      ["高侧导通", "二极管续流"],
      [
        "在母线约 24 V 时观察一个周期。电流从 1.5 A 升到 2.5 A，输入经 Q、L 给母线电容充电，随后 Q 关断。",
        "Q 关断，D 从回流端向上导通。电感电流从 2.5 A 降至 1.5 A，仍然进入电容正端，母线电压继续上升。",
      ],
    );
    art =
      path(
        "M40 208V64H109M141 64H225M305 64H409V128M409 138V208H40M184 64V208",
      ) +
      src(40) +
      sw(125, 64, "Q", on, true) +
      diode(184, 135, -90, on ? m : b) +
      coil(225, 64) +
      cap(409, 133) +
      tx(40, 40, "48 V") +
      tx(266, 34, "100 µH") +
      tx(213, 139, "D") +
      tx(353, 137, "2200 µF") +
      tx(412, 40, "+ Vc");
    art +=
      flow(
        on ? "M409 143V208H40V64H409V120" : "M409 143V208H184V64H409V120",
        on ? a : b,
        6,
      ) + tx(235, 245, on ? "iL ↑   ·   Vc ↑" : "iL ↓   ·   Vc ↑");
  } else if (key === "four") {
    const modes = [
        [1, 0, 1, 0],
        [0, 1, 1, 0],
        [1, 0, 0, 1],
        [0, 1, 0, 1],
      ],
      v = modes[state];
    H(
      "四开关非反相 Buck-Boost",
      ["两端接高", "降压续流", "升压储能", "低侧循环"],
      [
        "Q1、Q3 导通。电感连接输入和输出，vL=Vin−Vo。降压时电流上升，升压时电流下降。",
        "Q2、Q3 导通。输入断开，电感通过负载和 Q2 续流，vL=−Vo。",
        "Q1、Q4 导通。电感接输入储能，vL=Vin。输出电容承担负载电流。",
        "Q2、Q4 导通。两端都接低电位，理想 vL≈0，正向电感电流在低侧循环。此状态可用于过渡调制。",
      ],
    );
    art =
      path(
        "M36 216V36H119V63M119 95V160M119 192V216H36M119 216H433V36H327V63M327 95V160M327 192V216M119 128H183M263 128H327M390 36V123M390 133V216",
      ) +
      src(36) +
      cap(390, 128) +
      load(433, 128) +
      coil(183, 128) +
      tx(223, 101, "L") +
      tx(52, 24, "Vin") +
      tx(418, 24, "Vo") +
      v
        .map((n, i) =>
          sw(i < 2 ? 119 : 327, i % 2 ? 176 : 79, "Q" + (i + 1), n),
        )
        .join("");
    art += flow(
      [
        "M36 216V36H119V128H327V36H433V216H36",
        "M119 216V128H327V36H433V216H119",
        "M36 216V36H119V128H327V216H36",
        "M119 216V128H327V216H119",
      ][state],
      state === 1 ? b : a,
      6,
    );
    if (state > 1) art += flow("M390 117V36H433V216H390V140", b, 3);
    art += tx(
      238,
      248,
      "导通  " +
        v
          .map((n, i) => (n ? "Q" + (i + 1) : ""))
          .filter(Boolean)
          .join(" + ") +
        "    ·    iL →",
      b,
    );
  } else if (key === "fly" || key === "forward") {
    const fly = key === "fly",
      off = state === 1;
    H(
      fly ? "反激 · 隔离储能与退磁" : "正激 · 直接传能与续流",
      fly ? ["原边储能", "副边放能", "DCM 空闲"] : ["正向传能", "续流与复位"],
      fly
        ? [
            "Q 接通，电流进入原边同名端。副边上端为负，D 反偏，负载从 C 取电。磁化电流上升。",
            "Q 关断，绕组电压反向。副边电流由下端进入绕组，从上端经 D 流向输出，磁化能量减少。",
            "断续模式下磁化电流降为零，两侧绕组均无电流，负载由 C 维持。连续模式会直接进入下一次储能。",
          ]
        : [
            "原边接通，副边同名端为正，D1 导通，经输出电感向负载供电。",
            "原边开关断开，输出电感电流经 D2 续流。原边还需独立的磁芯复位路径，图中只展开主功率通路。",
          ],
    );
    art =
      path(
        "M35 217V47H151V64M151 144V163M151 195V217H35M206 64V47H" +
          (fly ? 430 : 310) +
          "M206 144V217H430V47H390M175 59V151M183 59V151M387 47V123M387 133V217",
      ) +
      coil(151, 64, 90) +
      coil(206, 144, -90) +
      src(35) +
      sw(151, 179, "Q", on) +
      diode(248, 47, 0, fly ? (off ? b : m) : on ? a : m) +
      tx(248, 24, fly ? "D" : "D1") +
      cap(387, 128) +
      load(430, 128) +
      dot(140, 66, 5, a) +
      dot(217, fly ? 142 : 66, 5, a) +
      tx(116, 115, "Np") +
      tx(236, 115, "Ns") +
      tx(51, 30, "Vin") +
      tx(420, 29, "Vo");
    if (!fly)
      art +=
        coil(310, 47) +
        path("M293 47V217") +
        diode(293, 128, -90, off ? b : m) +
        tx(319, 132, "D2") +
        tx(348, 24, "L");
    if (on) art += flow("M35 217V47H151V163L151 217H35", a);
    if ((fly && off) || (!fly && on))
      art += flow("M206 217V47H430V217H206", b, 5);
    if (!fly && off) art += flow("M293 217V47H430V217H293", b);
    if (fly && !off) art += flow("M387 113V47H430V217H387V143", b, 3);
    art += tx(
      238,
      247,
      fly ? "● 同名端　原副边无导线连接" : "● 同名端　D2 为续流二极管",
    );
  } else if (key === "cuk") {
    H(
      "Ćuk · 电容传能",
      ["Q 接通", "Q 截止"],
      [
        "输入经 L1 和 Q 储能。C1 放电经 Q、负载和 L2 闭合，L2 电流向左。",
        "输入经 L1、C1 和 D 为 C1 充电。负载侧经 L2、D 续流，两个电感电流方向不变。",
      ],
    );
    art =
      path(
        "M37 212V53H60M140 53H229M239 53H321M401 53H428V212H37M166 53V112M166 144V212M299 53V212",
      ) +
      src(37) +
      coil(60, 53) +
      coil(321, 53) +
      cap(234, 53, true) +
      sw(166, 128, "Q", on) +
      diode(299, 128, 90, on ? m : b) +
      load(428, 128) +
      tx(100, 25, "L1") +
      tx(234, 24, "C1") +
      tx(358, 25, "L2") +
      tx(430, 27, "− Vo") +
      tx(327, 133, "D");
    art += flow(
      on ? "M37 212V53H166V212H37" : "M37 212V53H225M245 53H299V212H37",
      a,
    );
    art += flow(
      on ? "M222 53H166V212H428V53H246" : "M299 212H428V53H299V212",
      b,
    );
    art += tx(232, 244, "橙色：输入电流　青色：输出支路");
  } else if (key === "push") {
    H(
      "推挽 · 中心抽头原边",
      ["Q1 导通", "Q2 导通"],
      [
        "输入从中心抽头流向上半绕组，经 Q1 返回，磁通向一个方向变化。",
        "输入从中心抽头流向下半绕组，经 Q2 返回，磁通变化方向反转。两半绕组伏秒应对称。",
      ],
    );
    art =
      path(
        "M38 244V129H190M190 124V134M190 44H380V84M380 116V244H38M190 214H242M274 214H312V244M219 45V192M226 45V192",
      ) +
      src(38, 184) +
      coil(190, 124, -90) +
      coil(190, 134, 90) +
      sw(380, 100, "Q1", on) +
      sw(258, 214, "Q2", !on, true) +
      tx(99, 116, "中心抽头") +
      tx(230, 28, on ? "上半绕组导电" : "下半绕组导电");
    art += flow(
      on ? "M38 244V129H190V44H380V244H38" : "M38 244V129H190V214H312V244H38",
      on ? a : b,
      6,
    );
  } else if (["bridge", "half", "llc"].includes(key)) {
    const full = key === "bridge",
      llc = key === "llc";
    H(
      full
        ? "隔离全桥 · 原边换向"
        : llc
          ? "半桥 LLC · 谐振电流"
          : "半桥 · 分压中点",
      ["正半周", "负半周"],
      [
        full
          ? "Q1、Q4 导通，左桥臂中点电位较高，示例电流由左至右通过原边。"
          : "Q1 导通，示例正向电流从母线正端经原边和上方分压电容返回。",
        full
          ? "Q2、Q3 导通，原边电压反向，示例电流从右向左。"
          : "Q2 导通，示例负向电流从分压中点经原边和下管返回下方电容。",
      ],
    );
    if (llc)
      note = [
        "高侧接通，箭头表示该半周电流为正的区间，流经 Cr、Lr 与变压器输入端。",
        "低侧接通，箭头表示电流已反向的区间。谐振电流会滞后电压，换向时还可能通过体二极管续流。",
      ];
    art =
      path(
        "M45 217V35H397V64M397 96V160M397 192V217H45M118 35V64M118 96V160M118 192V217M118 128H216M296 128H397",
      ) +
      src(45) +
      sw(118, 80, "Q1", on) +
      sw(118, 176, "Q2", !on) +
      coil(216, 128) +
      tx(257, 96, llc ? "Lr" : "Np");
    if (full) art += sw(397, 80, "Q3", !on) + sw(397, 176, "Q4", on);
    else
      art +=
        path("M397 64V75M397 85V96M397 160V171M397 181V192") +
        cap(397, 80) +
        cap(397, 176) +
        tx(433, 84, "C1") +
        tx(433, 180, "C2");
    if (llc)
      art +=
        box(171, 113, 25, 30, "#10283c") +
        cap(184, 128, true) +
        tx(184, 103, "Cr") +
        box(314, 108, 54, 40, "#365067") +
        tx(341, 134, "T");
    art += flow(
      full
        ? on
          ? "M45 217V35H118V128H397V217H45"
          : "M45 217V35H397V128H118V217H45"
        : on
          ? "M397 68V35H118V128H397V92"
          : "M397 164V128H118V217H397V188",
      on ? a : b,
      6,
    );
    art += tx(235, 249, "只画原边主导电区间 · 省略死区和副边");
  } else
    return signalScene(key, state, phase, {
      copper,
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
    });
  return { title, labels, note, art, period, live };
}
