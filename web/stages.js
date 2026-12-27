// These are normalized state comparisons, not duty ratios or a switching simulation.
// Each segment describes a separate state. Its local coordinate is between 0 and 1.
function stageSpec(k) {
  const { sin, cos, PI, exp } = Math;
  return {
    buck: ["电感电流 · DCM", "峰值 = 1", [(u) => u, (u) => 1 - u, () => 0]],
    boost: ["升压二极管电流", "峰值 = 1", [() => 0, (u) => 1 - u, () => 0]],
    inv: ["输入开关电流", "峰值 = 1", [(u) => u, () => 0, () => 0]],
    four: [
      "电感端压 · Vin = 12 V，Vo = 8 V",
      "V",
      [() => 4, () => -8, () => 12, () => 0],
    ],
    cuk: ["传能电容电压纹波", "ΔV / ΔVpp", [(u) => 0.5 - u, (u) => u - 0.5]],
    sepic: [
      "输入电感 · 连续电流",
      "峰值 = 1",
      [(u) => 0.6 + 0.4 * u, (u) => 1 - 0.4 * u],
    ],
    zeta: [
      "输出电感 · 连续电流",
      "峰值 = 1",
      [(u) => 0.75 + 0.25 * u, (u) => 1 - 0.25 * u],
    ],
    fly: [
      "磁化能量 · DCM",
      "峰值 = 1",
      [(u) => u * u, (u) => (1 - u) ** 2, () => 0],
    ],
    forward: ["整流端电压 · 忽略管压降", "相对副边", [() => 1, () => 0]],
    push: ["磁通 · 对称伏秒", "相对峰值", [(u) => 2 * u - 1, (u) => 1 - 2 * u]],
    half: ["原边端压 · 分压均衡", "V / Vbus", [() => 0.5, () => -0.5]],
    bridge: ["原边端压 · 全桥反相", "V / Vbus", [() => 1, () => -1]],
    llc: [
      "近谐振点 · 电流基波示意",
      "相对峰值",
      [(u) => sin(PI * u), (u) => -sin(PI * u)],
    ],
    clamp: [
      "钳位电容电压 · 示意",
      "相对峰值",
      [
        (u) => 0.8 * exp(-0.2 * u),
        (u) => 1 - (1 - 0.8 * exp(-0.2)) * (1 - u) ** 2,
        (u) => exp(-0.223144 * u),
      ],
    ],
    pfc: [
      "PFC 磁能 · 半峰值示例",
      "相对半周峰值",
      [(u) => 0.5 * u * u, (u) => 0.5 * (1 - u) ** 2, () => 0],
    ],
    sync: [
      "开关节点 · 输入 12 V，正电流",
      "V",
      [() => 12, () => -0.7, () => -0.05],
    ],
    charge: ["电感电流 · 滞环 1 至 2 A", "A", [(u) => 1 + u, (u) => 2 - u]],
    resistor: [
      "母线电压 · 无负载近似",
      "V / Vin",
      [() => 0, (u) => 1 - exp(-3 * u), (u) => 1 - exp(-3) * (1 - u), () => 1],
    ],
    dead: ["死区钳位 · 忽略管压降", "Vsw / Vbus", [() => 0, () => 1]],
    cm: [
      "回流线电流 · 参考方向同向",
      "相对幅值",
      [(u) => -sin(2 * PI * u), (u) => sin(2 * PI * u)],
    ],
    inverter: [
      "相电压 VaN · 浮动星点",
      "V / Vbus",
      [2 / 3, 1 / 3, 0, 0, -2 / 3].map((v) => () => v),
    ],
  }[k];
}
function mountStages(key, el, labels, select) {
  const spec = stageSpec(key);
  if (!spec) return;
  const [title, unit, parts] = spec,
    n = parts.length,
    host = document.createElement("div");
  host.className = "stage";
  const samples = parts.map((f) =>
    Array.from({ length: 61 }, (_, i) => f(i / 60)),
  );
  let lo = Math.min(0, ...samples.flat()),
    hi = Math.max(0, ...samples.flat());
  const X = (u) => 51 + (411 * u) / n,
    Y = (v) => 94 - (57 * (v - lo)) / (hi - lo);
  const line = samples
    .map((seq, i) => seq.map((v, j) => X(i + j / 60) + "," + Y(v)).join(" "))
    .join(" ");
  host.innerHTML = `<svg role="img" aria-label="${title}" viewBox="0 0 480 132"><g fill="#b4d0df" font-size="13"><text x="9" y="20" fill="#6be6d2">${title}</text><text x="464" y="20" text-anchor="end">${unit}</text><rect y="30" width="${411 / n}" height="72" fill="#609ab22d"/><text x="45" text-anchor="end" y="42">${num(hi)}</text><text x="45" text-anchor="end" y="98">${num(lo)}</text><path d="M51 ${Y(0)}H462" stroke="#58758b"/>${labels.map((s, i) => `<path stroke="#476279" stroke-dasharray="3 3" d="M${X(i)} 30V102"/><text x="${X(i + 0.5)}" y="121" text-anchor="middle">${s}</text>`).join("")}<polyline points="${line}" stroke="#67dfcc" stroke-width="2.2" fill="none"/><circle fill="#ffb55f" r="5"/></g></svg><input type="range" min="0" max="${n * 1000 - 1}" value="0" aria-label="逐段查看${title}"><small>各状态等宽展示，宽度不代表实际时长。拖动可定位到对应通路。</small>`;
  el.querySelector(".screen").append(host);
  const rect = host.querySelector("rect"),
    dot = host.querySelector("circle"),
    input = host.querySelector("input");
  input.oninput = () =>
    select(Math.floor(input.value / 1000), (input.value % 1000) / 1000);
  if (key === "sync")
    host.setLoss = ([x, q]) => {
      const voltages = [12, -0.7, (-x * q) / 1000];
      lo = Math.min(-0.7, voltages[2]);
      voltages.forEach((v, j) => (parts[j] = () => v));
      host
        .querySelector("polyline")
        .setAttribute(
          "points",
          voltages
            .map((v, j) => X(j) + "," + Y(v) + " " + X(j + 1) + "," + Y(v))
            .join(" "),
        );
      host.querySelector("path").setAttribute("d", "M51 " + Y(0) + "H462");
      const texts = host.querySelectorAll("text");
      texts[3].textContent = num(lo);
      texts[6].textContent = "下管 " + num(voltages[2]) + " V";
      host.querySelector("small").textContent =
        "状态等宽，死区按体二极管 0.7 V 示意。下管压降取下方负载与热态电阻之积，忽略并联分流。外接续流二极管只用于方案对比。";
    };
  return (i, t) => {
    input.value = Math.floor((i + t) * 1000);
    rect.setAttribute("x", X(i));
    dot.setAttribute("cx", X(i + t));
    dot.setAttribute("cy", Y(parts[i](t)));
  };
}
