// Curves for reading the original reference figures. Axes are normalized except where explicitly labelled.
function waveScene(key, state, t, h) {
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
  const { sin, cos, exp, atan, log10, sqrt, abs } = Math;
  const ln = (x) => 10 ** (4 * x - 2);
  const ds = {
    phase_time: [
      "电压与电流的相位差",
      "电压",
      "电流",
      (x) => sin(x * F),
      (x) => sin(x * F - F / 6),
      "同频波形相差 60°。在同一竖线上比较瞬时值，电流过零晚于电压，平均有功功率还需乘 cosφ。",
    ],
    rc_bode_3db: [
      "RC 低通的幅相响应",
      "幅值",
      "相位 / 90°",
      (x) => 1 / Math.hypot(1, ln(x)),
      (x) => (-atan(ln(x)) * 4) / F,
      "横轴按对数扫频，中央是截止点。幅值降至 0.707，滞后相位达到 45°。",
    ],
    s_plane_poles: [
      "极点实部如何改变振荡",
      "稳定极点",
      "临界振荡",
      (x) => exp(-4 * x) * cos(4 * F * x),
      (x) => cos(4 * F * x),
      "两条曲线角频率相同。负实部使包络衰减，纯虚极点对应理想无阻尼的持续振荡。",
    ],
    zero_lhp_rhp: [
      "左右半平面零点的相位",
      "左半平面",
      "右半平面",
      (x) => (atan(ln(x)) * 4) / F,
      (x) => (-atan(ln(x)) * 4) / F,
      "沿对数频率轴比较，一对互为镜像的零点幅频相同，相位贡献方向相反。纵轴按 90° 归一。",
    ],
    rhp_zero_step: [
      "占空比上升后的初始反向变化",
      "平均电感电流增量",
      "输出幅值增量",
      (x) => 1 - exp(-5 * x),
      (x) => 1 - exp(-5 * x) - 14 * x * exp(-6 * x),
      "示意一次小扰动。送电窗口先缩短，负载暂时由电容补足；电感电流随后上升，输出幅值才恢复。",
    ],
    user_flyback_wave: [
      "反激 DCM 的绕组电流",
      "原边电流",
      "副边电流",
      (x) => (x < 0.4 ? x / 0.4 : 0),
      (x) => (x < 0.4 ? 0 : Math.max(0, 1 - (x - 0.4) / 0.45)),
      "两侧各以自身峰值归一。前 40% 时间励磁，副边随后退磁，最后 15% 两侧电流均为零。",
    ],
    rcd_clamp_circuit: [
      "漏感关断尖峰与钳位",
      "未钳位",
      "钳位后",
      (x) =>
        x < 0.2 ? 0 : 0.55 + 0.46 * exp(-9 * (x - 0.2)) * cos(46 * (x - 0.2)),
      (x) => (x < 0.2 ? 0 : 0.55 + 0.16 * exp(-12 * (x - 0.2))),
      "关断后漏感电流给钳位电容充电，电阻在后续周期释放能量。较低的尖峰往往以更高吸收损耗为代价。",
    ],
    pfc_waveforms: [
      "整流后的电流包络",
      "整流电压",
      "电容输入电流",
      (x) => abs(sin(x * F)),
      (x) => abs(sin(x * F)) ** 16,
      "整流桥加大电容只在波峰附近补电。理想主动 PFC 的平均输入电流则跟踪橙色电压包络。",
    ],
    llc_waveforms: [
      "谐振腔中的电压与电流",
      "桥臂激励",
      "谐振电流",
      (x) => (sin(F * x) >= 0 ? 0.8 : -0.8),
      (x) => sin(F * x - 0.45),
      "感性工作点下谐振电流滞后于激励基波。桥臂翻转时仍存在电流，可用于给输出电容换流。",
    ],
    llc_gain_curves: [
      "LLC 基波近似增益",
      "Q=0.3",
      "Q=0.8",
      (x) => gain(x, 0.3),
      (x) => gain(x, 0.8),
      "横坐标为归一化开关频率 0.5～2，增益按 2 归一，Lm/Lr=5。两条曲线在串联谐振点附近交汇。",
    ],
    zvs_deadtime: [
      "开通之前的漏源电压",
      "VDS",
      "VGS",
      (x) => Math.max(0, 1 - x * 2),
      (x) => Math.min(1, Math.max(0, (x - 0.62) * 8)),
      "开关节点先由换流电流拉低，随后栅压升高。死区过短会出现电压、电流重叠。",
    ],
    switching_four_stages: [
      "硬开通期间的门极与漏极",
      "VGS",
      "VDS",
      (x) =>
        x < 0.3
          ? x * 1.5
          : x < 0.67
            ? 0.45
            : Math.min(1, 0.45 + (x - 0.67) * 2),
      (x) => Math.max(0, Math.min(1, 1 - (x - 0.3) / 0.37)),
      "平台期间栅极电流主要用于转移栅漏电荷，漏极电压快速下降。两个纵轴各自归一。",
    ],
    gate_ringing: [
      "栅极回路的阻尼",
      "弱阻尼",
      "提高阻尼",
      (x) => sin(8 * F * x) * exp(-2 * x),
      (x) => sin(7 * F * x) * exp(-8 * x),
      "相同初始激励下，对比振铃衰减。增大阻尼能减轻过冲，但还需检查开关交叠损耗。",
    ],
    foc_deadtime: [
      "半桥死区与实际输出",
      "上管指令",
      "正电流时的输出",
      (x) => (x > 0.15 && x < 0.75 ? 1 : 0),
      (x) => (x > 0.23 && x < 0.75 ? 1 : 0),
      "为便于观察放大了死区。电流从桥臂流出时，死区内低侧续流，上升沿被推迟，减少了正向伏秒。",
    ],
    opamp_ideal_model: [
      "误差放大与负反馈",
      "目标",
      "输出",
      (x) => 0.8,
      (x) => 0.8 * (1 - exp(-8 * x)),
      "以稳定单极点闭环为例。输出接近目标后差分误差减小，虚短近似才成立。",
    ],
    opamp_noninverting: [
      "同相放大 · 电压增益 2",
      "输入",
      "输出",
      (x) => 0.45 * sin(F * x),
      (x) => 0.9 * sin(F * x),
      "反馈电阻与接地电阻相等，输出与输入同相。工作范围须同时满足共模和输出摆幅要求。",
    ],
    opamp_inverting: [
      "反相放大 · 电压增益 −2",
      "输入",
      "输出",
      (x) => 0.45 * sin(F * x),
      (x) => -0.9 * sin(F * x),
      "反馈电阻为输入电阻的两倍。理想电流平衡使输出反相，过零时刻保持一致。",
    ],
    opamp_differential: [
      "差分放大 · 共模抑制",
      "带共模的正输入",
      "两输入之差",
      (x) => 0.55 * sin(3 * F * x) + 0.36 * sin(F * x),
      (x) => 0.72 * sin(F * x),
      "两输入都含相同的三次干扰，基波分量互为反相。匹配良好的差分网络消去共模项。",
    ],
    opamp_gbw: [
      "单极点放大器的带宽",
      "归一增益 1",
      "归一增益 10",
      (x) => 1 / Math.hypot(1, ln(x)),
      (x) => 1 / Math.hypot(1, 10 * ln(x)),
      "两条响应按各自低频增益归一。增大噪声增益后，闭环截止频率在对数频率轴上向左移动。",
    ],
    ads1115_block: [
      "多路复用的采样时差",
      "输入",
      "顺序采样保持",
      (x) => sin(F * x),
      (x) => sin((F * Math.floor(x * 10)) / 10),
      "青色曲线以十个离散采样点重建信号，展示顺序采样的时间分辨率限制，不代表特定 ADC 的数字滤波细节。",
    ],
    fpe_small_signal_model_v2: [
      "工作点附近的线性化",
      "非线性响应",
      "切线近似",
      (x) => 0.22 / (1 - (0.2 + 0.55 * x)),
      (x) => 0.44 + 0.88 * (0.2 + 0.55 * x - 0.5),
      "占空比由 0.2 到 0.75，切线取在 0.5。离开工作点后理想 Boost 的实际增益与线性近似逐渐分开。",
    ],
    fpe_bode_phase_margin_v2: [
      "双极点幅相随频率的变化",
      "归一幅值",
      "相位 / 180°",
      (x) => 1 / (1 + ln(x) ** 2),
      (x) => (-4 * atan(ln(x))) / F,
      "两个相同实极点的相位渐进至 −180°。具体环路应在实际的单位增益交越点读取相位。",
    ],
    fpe_pd_compensator_v2: [
      "超前网络扫频",
      "增益 / 10",
      "相位 / 90°",
      (x) => Math.hypot(1, ln(x)) / 0.1 ** -1 / Math.hypot(1, ln(x) / 10),
      (x) => (4 * (atan(ln(x)) - atan(ln(x) / 10))) / F,
      "零点先于极点。相位提升集中在两个拐点之间，增益则随频率升高逐渐进入新的平台。",
    ],
    pdn_impedance: [
      "PDN 的并联反谐振",
      "单支路",
      "双支路",
      (x) => Z(x, false),
      (x) => Z(x, true),
      "两个串联 RLC 支路并联。扫频到两个自谐振点之间时，一路呈感性、一路呈容性，反谐振可能使总阻抗升高。",
    ],
    skin_effect: [
      "集肤效应 · 从表面进入导体",
      "低频包络",
      "高频包络",
      (x) => exp(-x),
      (x) => exp(-5 * x),
      "横坐标由导体表面指向内部。频率增加 25 倍，集肤深度减为五分之一，更多电流集中在表面。",
    ],
    ldo_block_diagram: [
      "LDO 输入变化与掉压",
      "输入电压",
      "输出电压",
      (x) => 1 - 0.6 * x,
      (x) => Math.min(0.67, 0.9 - 0.6 * x),
      "归一化压差为 0.1。输入电压充足时输出稳定，压差不足后调整管无法维持目标电压。",
    ],
  };
  function Z(x, two) {
    let f = 10 ** (2 * x - 1),
      Y = (v) => [0.08 / (0.0064 + v * v), -v / (0.0064 + v * v)],
      u = Y(f - 1 / f),
      v = Y(0.2 * f - 2 / f);
    return (
      1 / Math.hypot(u[0] + (two ? v[0] : 0), u[1] + (two ? v[1] : 0)) / 10
    );
  }
  function gain(x, Q) {
    let n = 0.5 + 1.5 * x;
    return 0.5 / Math.hypot(1 + 0.2 * (1 - 1 / (n * n)), Q * (n - 1 / n));
  }
  let art = "",
    title = "",
    note = [],
    labels = ["自动扫读"],
    live = true,
    period = 6;
  if (ds[key]) {
    const [name, A, B, f, g, desc] = ds[key];
    title = name;
    note = [desc];
    art =
      tx(125, 30, A, a) +
      tx(353, 30, B, b) +
      path("M35 52V227H453 M35 139H453", m, 1, "3 5");
    art += wave(f, 35, 139, 418, 80, a) + wave(g, 35, 139, 418, 80, b);
    let X = 35 + t * 418;
    art +=
      path("M" + X + " 47V229", w, 1.2, "4 5") +
      dot(X, 139 - 80 * f(t), 5, a) +
      dot(X, 139 - 80 * g(t), 5, b) +
      tx(
        235,
        251,
        "橙 " + f(t).toFixed(2) + "　·　青 " + g(t).toFixed(2) + "　（归一化）",
        m,
        14,
      );
  } else if (key === "foc_svpwm") {
    title = "SVPWM · 相邻矢量合成";
    note = [
      "参考矢量旋转时，当前扇区的两个边界矢量依次切换。橙色为有效矢量，青色为目标，剩余时间分配给零矢量。",
    ];
    let at = (j, d = 102) => [240 + d * cos(j), 132 - d * sin(j)];
    art += `<circle cx="240" cy="132" r="88.33" fill="none" stroke="#92b7d2" stroke-dasharray="4 4"/>`;
    let sector = Math.floor(t * 6);
    for (let i = 0; i < 6; i++) {
      let p = at((i * F) / 6),
        q = at(((i + 1) * F) / 6);
      art +=
        path("M" + p.join(" ") + "L" + q.join(" ")) +
        arrow(240, 132, ...p, [sector, (sector + 1) % 6].includes(i) ? a : m) +
        tx(...at((i * F) / 6, 128), "V" + (i + 1));
    }
    art +=
      arrow(240, 132, ...at(t * F, 74), b) +
      tx(63, 135, "扇区 " + (sector + 1));
  } else if (key === "foc_winding") {
    title = "三相绕组 · 电流正负与星形中点";
    note = [
      "三线制平衡电流的代数和为零。正值沿相端流入中性点，负值沿中性点流向相端。",
    ];
    for (let i = 0; i < 3; i++) {
      let d = (F / 3) * i - F / 4,
        X = 240 + 114 * cos(d),
        Y = 133 + 90 * sin(d),
        v = cos(F * t - (i * F) / 3);
      art +=
        (v > 0 ? arrow(X, Y, 240, 133, a) : arrow(240, 133, X, Y, b)) +
        tx(X, Y + (i === 0 ? -14 : 24), "ABC"[i] + " " + v.toFixed(2) + " A");
    }
    art += dot(240, 133, 7, w);
  } else {
    const chain = {
      foc_block: [
        "电流环的单次更新",
        "采样",
        "Clarke / Park",
        "双 PI",
        "调制",
        "逆变器",
        "电流反馈",
      ],
      pfc_control_block: [
        "PFC 内外环",
        "母线电压",
        "电压调节",
        "电流给定",
        "电流调节",
        "PWM",
        "功率级",
      ],
      pfc_llc_architecture: [
        "从交流输入到隔离输出",
        "交流输入",
        "整流",
        "PFC",
        "母线储能",
        "LLC",
        "负载",
      ],
      fpe_loop_block_diagram_v2: [
        "闭环内的信号传播",
        "目标",
        "误差",
        "补偿",
        "功率级",
        "测量",
        "反馈",
      ],
      llc_integrated_transformer: [
        "漏感如何进入谐振网络",
        "原边漏感",
        "副边折算",
        "等效 Lr",
        "谐振频率",
        "工作增益",
        "器件应力",
      ],
      llc_equivalent_circuit: [
        "基波近似的计算顺序",
        "输出负载",
        "整流折算",
        "匝比折算",
        "等效 Rac",
        "品质因数",
        "增益曲线",
      ],
      mos_datasheet_p1: [
        "核对极限条件",
        "母线峰值",
        "关断过冲",
        "耐压裕量",
        "电流上限",
        "封装限制",
        "结温限制",
      ],
      mos_datasheet_p2: [
        "核对电气特性",
        "栅压",
        "热态电阻",
        "导通损耗",
        "栅电荷",
        "驱动电流",
        "动态损耗",
      ],
      mos_datasheet_p3: [
        "核对曲线测试点",
        "横轴",
        "纵轴",
        "温度",
        "栅压",
        "脉冲条件",
        "工作点",
      ],
      mos_datasheet_p4: [
        "核对瞬态能力",
        "初始温度",
        "VDS",
        "ID",
        "脉宽",
        "重复周期",
        "安全裕量",
      ],
    }[key];
    if (!chain) throw Error(key);
    title = chain[0];
    const p = [
        [84, 69],
        [240, 69],
        [396, 69],
        [396, 188],
        [240, 188],
        [84, 188],
      ],
      j = Math.floor(t * 6);
    for (let i = 0; i < 5; i++) {
      let [x, y] = p[i],
        [u, v] = p[i + 1],
        dx = Math.sign(u - x) * 61,
        dy = Math.sign(v - y) * 25;
      art += arrow(x + dx, y + dy, u - dx, v - dy, i === j ? a : m);
    }
    p.forEach(([x, y], i) => {
      art +=
        box(x - 60, y - 23, 120, 46, i === j ? "#a94d17" : "#294864") +
        tx(x, y + 6, chain[i + 1], w, 15);
    });
    art += tx(240, 249, "当前环节　" + chain[j + 1], b);
    note = [
      "按高亮顺序阅读下方说明。需要对照器件标号或数据表测试条件时，可展开原始资料。",
    ];
  }
  return { title, art, labels, note, live, period };
}
