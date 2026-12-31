// Run after build.cjs, with Node only. No network or browser dependencies.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/..");
const html = fs.readFileSync("index.html", "utf8");
const katex = require("./vendor/katex.min.js");
const formulas = [...html.matchAll(/<div class="formula">([\s\S]*?)<\/div>/g)];
assert(formulas.length > 0);
for (const [, body] of formulas) {
  const source = body.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  katex.renderToString(source, { displayMode: true, throwOnError: true, strict: false });
}
assert.doesNotMatch(html, /<!--circuit/);
const circuit = require("./circuits.cjs");
const boostPage = html.split('<template id="p-5.2.2">')[1].split("</template>")[0];
for (const key of ["portCurrents", "bidirectionalStage"])
  assert(boostPage.includes(circuit(key)), "Missing Boost comparison: " + key);
assert(boostPage.includes("效率有时低于 Buck") && boostPage.includes("23.6 V"));
const drawings = {"1.4":"kelvin", "1.7":"bead", "2.9":"shuntAmp", "5.10":"buck48", "7.5":"hot", "6.5":"loop", "9.1":"servo"};
for (const [id, name] of Object.entries(drawings)) {
  const page = html.split('<template id="p-' + id + '">')[1].split("</template>")[0];
  assert(page.includes(circuit(name)), "Missing drawing for " + id);
}
for (const [id, names] of Object.entries({"7.1":["seriesD","reverseP","antiSeries"],"7.2":["surge","tripP"]})) {
  const page = html.split('<template id="p-' + id + '">')[1].split("</template>")[0];
  for (const name of names) assert(page.includes(circuit(name)),name);
  assert.doesNotMatch(page,/data-lab=/);
}
const requiredSchematics = {
  "0.5":"rcStep", "1.5":"relayCoil", "2.5":"biasRef", "2.6":"isolate",
  "3.5":"splitGate", "3.11":"bootstrap", "4.2":"igbtFree", "4.4":"desat",
  "5.7":"boostFront", "5.9":"twoBridges", "6.4":"compensate", "8.1":"testLoop",
  "8.5":"terminate", "9.4":"millerRoute", "10.3":"lowShunt", network:"canBus",
  structure:"expansion", mobile:"slope", isr:"buffer"
};
for(const [id, key] of Object.entries(requiredSchematics)) {
  const page = html.split('<template id="p-' + id + '">')[1].split('</template>')[0];
  assert(page.includes(circuit(key)), "Missing circuit in " + id);
}
const context = vm.createContext({});
for (const file of [
  "art",
  "engineering",
  "foc",
  "models",
  "physical",
  "bench",
  "stages",
  "waves",
  "matter",
  "signals",
  "motion",
]) {
  vm.runInContext(fs.readFileSync("web/" + file + ".js", "utf8"), context, {
    filename: file + ".js",
  });
}
// Check the same controller and averaged plant used by the browser.
const drive = vm.runInContext("FocDrive", context);
const closeTo = (a, b, tol = 1e-8) =>
  assert(Math.abs(a - b) < tol, a + " vs " + b);
const atZero = drive.sample(drive.initial(), drive.defaults);
assert.deepEqual(Array.from(atZero.adc), [2048, 2478, 1618]);
assert.equal(atZero.pwm.sector, 1);
closeTo(atZero.torque, 0.6);
closeTo(atZero.pwm.duty[0], 0.45325, 0.00001);
for (let i = 0; i < 360; i++) {
  const a = (i * Math.PI) / 180;
  const input = [13 * Math.cos(a), 13 * Math.sin(a)];
  const pwm = drive.modulate(input, 24);
  assert(pwm.duty.every((d) => d >= 0.03 && d <= 0.97));
  closeTo(pwm.t1 + pwm.t2 + pwm.t0, 1);
  assert(Math.min(pwm.t1, pwm.t2, pwm.t0) > -1e-10);
  for (let j = 0; j < 2; j++) closeTo(pwm.applied[j], input[j]);
  const pair = drive.rotate(drive.clarke(drive.abc(input)), -a);
  closeTo(pair[0], 13);
  closeTo(pair[1], 0);
}
function response(options, count) {
  let s = drive.initial(),
    c = { ...drive.defaults, ...options },
    f;
  for (let i = 0; i <= count; i++) {
    f = drive.sample(s, c);
    s = f.next;
    assert(!f.clipped && Number.isFinite(f.torque));
    assert(f.pwm.duty.every((d) => d >= 0.03 - 1e-9 && d <= 0.97 + 1e-9));
  }
  return f;
}
closeTo(response({ q: 6, bus: 36 }, 1).q, 4.314, 0.001);
closeTo(response({ q: 6, bus: 36 }, 80).torque, 0.9, 0.001);
const biased = response({ angle: 45, bus: 36 }, 1000);
closeTo(biased.dq[1], 4, 0.01);
closeTo(biased.torque, 0.6 / Math.sqrt(2), 0.002);
assert(response({ bus: 16 }, 0).ratio < 1);
const brake = response({ q: -3 }, 50);
assert(brake.w > 0 && brake.torque < 0);
closeTo(response({ d: -3 }, 250).torque, 0.6, 0.001);
assert(response({ offset: 45 }, 0).curr.reduce((a, b) => a + b, 0) > 0.36);
assert.equal(html.split('class="focLab"').length, 2);
assert(html.includes('href="#foc~drive"'));
const ids = new Set(
  [...html.matchAll(/<template id="p-([^"]+)"/g)].map((m) => m[1]),
);
const scenes = [...html.matchAll(/data-scene="(\w+)"/g)].map((m) => m[1]);
for (const [frequency, expected] of [
  [1000, 1],
  [100000, 0.414],
  [1000000, 0.004],
]) {
  const { data, depth } = context.copperProfile(frequency);
  assert(Math.abs(Math.hypot(...data[0]) - expected) < 0.001);
  assert(Math.abs(Math.hypot(...data[40]) - 1) < 1e-8);
  assert(Math.abs(depth * Math.sqrt(frequency) - 66.01) < 0.02);
}
assert.equal(scenes.length, new Set(scenes).size, "Repeated scene");
const labs = [...html.matchAll(/data-lab="(\w+)"/g)].map((m) => m[1]);
assert.equal(labs.length, new Set(labs).size, "Repeated lab");
// Standalone diagrams must work without a second plot, even at the limits.
for (const key of ["slewtrace","reject","settling","carriers","strainwave",
  "pinwheel","airgap","turns","magpath","coreloss"]) {
  assert(labs.includes(key), key);
  const viz = {}, inputs = [];
  const lab = {
    set innerHTML(markup) {
      for (const [, min,max,value] of markup.matchAll(/min="([^"]+)" max="([^"]+)" step="[^"]+" value="([^"]+)"/g))
        inputs.push({ min, max, value, nextElementSibling:{} });
    },
    querySelectorAll: () => inputs,
    querySelector: () => viz
  };
  assert(context.engineering(lab,key) && inputs.length,key);
  for (const limit of ["value","min","max"]) {
    for (const input of inputs) input.value = input[limit];
    lab.oninput();
    assert.match(viz.innerHTML, /<svg/,key);
    assert.doesNotMatch(viz.innerHTML,/NaN|undefined|Infinity/,key);
  }
}
const models = vm.runInContext("models", context);
const sweeps = vm.runInContext("sweepLessons", context);
for (const id of sweeps) assert(models[id], "Unknown sweep lesson "+id);
for (const id of ["1.1","2.3","3.5","3.11","4.4","5.7","8.1","9.4","10.3","isr"])
  assert(!sweeps.has(id), "Prefer the circuit or timing diagram in "+id);
const names = new Set(),
  pictures = new Set();
for (const [
  id,
  [label, a, b, unit, rule, note, qName, l, h, def],
] of Object.entries(models)) {
  assert(
    ids.has(id) &&
      label &&
      unit &&
      note &&
      qName &&
      a < b &&
      l <= def &&
      def <= h,
    id,
  );
  const [name, art] = context.mechanism(id, a, def, rule(a, def), 0.4);
  assert(!names.has(name) && !pictures.has(art), id);
  names.add(name);
  pictures.add(art);
  for (const q of [l, def, h])
    for (const x of [a, (a + b) / 2, b]) {
      for (const p of id === "5.10" ? [0.2, 0.5, 1] : [0.5]) {
        let y = rule(x, q, p);
        assert(Number.isFinite(y), id);
        for (const phase of [0, 0.375, 0.999]) {
          const [title, drawing, caption] = context.mechanism(
            id,
            x,
            q,
            y,
            phase,
            p,
          );
          assert(title && drawing && caption, id);
          assert.doesNotMatch(drawing + caption, /NaN|undefined|Infinity/, id);
        }
      }
    }
}
for (const [, id, body] of html.matchAll(
  /<template id="p-([^"]+)">([\s\S]*?)<\/template>/g,
)) {
  if (
    /^\d+\./.test(id) ||
    [
      "architecture",
      "energy",
      "kinematics",
      "structure",
      "transmission",
      "gear",
      "motors",
      "mobile",
      "foc",
      "isr",
      "pwm",
      "sensing",
      "network",
      "validation",
    ].includes(id)
  )
    assert(models[id] || /data-lab=|data-scene=|class="drawing"|<img /.test(body), id);
  if (body.includes("data-model-place")) assert(models[id], id);
}
const eq = (id) => models[id][4];
closeTo(eq("2.8")(10,50),2.15);
closeTo(eq("2.8")(-10,50),1.15);
closeTo(eq("4.1")(5,100),20);
closeTo(eq("4.2")(100,100),5/Math.E);
closeTo(eq("4.3")(10,50),57.81);
closeTo(eq("4.3")(20,50),79.62);
closeTo(eq("4.4")(2,30),60);
assert(Math.abs(eq("5.10")(5, 10, 0.5) - 1.25) < 1e-8);
assert(Math.abs(eq("1.8")(100, 1) - 0.4175) < 0.001);
assert(
  Math.abs(
    Math.hypot(...context.copperProfile(100000, 0.5).data[0]) -
      Math.hypot(...context.copperProfile(25000, 1).data[0]),
  ) < 1e-8,
);
assert.equal(eq("isr")(9, 13), -2);
assert.equal(eq("5.2.2")(50, 12), 24);
assert(Math.abs(eq("gear")(10, 20) - 0.47124) < 0.0001);
let modes = 0,
  stageCount = 0;
for (const k of scenes) {
  const labels = context.motionScene(k, 0, 0).labels;
  assert(labels.length, k);
  const spec = context.stageSpec(k);
  if (["resistor","pfc","four","forward","half","bridge","dead","inverter"].includes(k)) assert.equal(spec, undefined);
  else if (!context.motionScene(k, 0, 0).live) assert(spec, k);
  if (spec) {
    stageCount++;
    assert.equal(labels.length, spec[2].length, k);
    for (const fn of spec[2])
      for (const t of [0, 0.5, 1]) assert(Number.isFinite(fn(t)), k);
  }
  for (let i = 0; i < labels.length; i++) {
    modes++;
    for (const phase of [0, 0.235, 0.5, 0.875, 0.999]) {
      const { note, art, title, period } = context.motionScene(k, i, phase);
      assert(note[i] && title && period > 0 && art, k);
      assert.doesNotMatch(art, /NaN|undefined|Infinity/, k);
    }
  }
}
for (const [, path] of html.matchAll(/src="(images\/[^"]+)"/g))
  assert(fs.existsSync(path), path);
// Cross-chapter links must land on a real heading, including #page~0.
const headings = new Map();
for (const [, id, body] of html.matchAll(
  /<template id="p-([^"]+)">([\s\S]*?)<\/template>/g,
)) {
  headings.set(id, Array.from(body.matchAll(/<h[234]>(.*?)<\/h[234]>/g), m => m[1]));
  if (/^\d+\./.test(id)) {
    assert(/^<p>(?!<img)/.test(body),
      "请在首张图或小标题之前介绍本节的问题和用途 " + id);
  }
  if (!["hw", "sw", "me", "refs", "guide", "terms", "style"].includes(id)) {
    assert.doesNotMatch(body, /<\/h[234]>\s*(?:<section|<div class="(?:lab|formula)"|<p><img|<details)/,
      "请在图解、实验或公式之前说明阅读重点 " + id);
  }
}
assert.doesNotMatch(html, /href="[^"]*\.md#(?:sec-|motor-vgs)/);
for (const [, id, pos, label] of html.matchAll(
  /href="#([^"~]+)~(\d+)">([^<]*)<\/a>/g,
)) {
  const h = headings.get(id)?.[pos];
  assert(h, "Missing heading " + id + "~" + pos);
  if (/^\d+(?:\.\d+)+$/.test(label))
    assert(h.startsWith(label + " "), label + " points to " + h);
}
for (const [, id] of html.matchAll(/href="#([^"~]+)(?:~(?:\d+|drive))?"/g))
  assert(
    ids.has(id) ||
      [
        "home",
        "all",
        "saved",
        "bb",
        "buck",
        "timer-clock",
        "duty-cycle",
      ].includes(id),
    id,
  );
assert.doesNotMatch(html, /图解推演|物理本质|数学本质|<!--scene|[┌└┬┴─│]/);
console.log({
  pages: ids.size,
  formulas: formulas.length,
  drawings: (html.match(/<figure class="drawing">/g)||[]).length,
  bench: names.size,
  sweeps: sweeps.size,
  labs: labs.length,
  stageCount,
  scenes: scenes.length,
  unique: new Set(scenes).size,
  modes,
});
