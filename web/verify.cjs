// Run after build.cjs, with Node only. No network or browser dependencies.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/..");
const html = fs.readFileSync("index.html", "utf8");
const context = vm.createContext({});
for (const file of [
  "art",
  "engineering",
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
const models = vm.runInContext("models", context);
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
      for (const p of id === "2.10" ? [0.2, 0.5, 1] : [0.5]) {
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
    assert(models[id] || body.includes("data-lab="), id);
  if (body.includes("data-model-place")) assert(models[id], id);
}
const eq = (id) => models[id][4];
assert(Math.abs(eq("2.10")(5, 10, 0.5) - 1.25) < 1e-8);
assert(Math.abs(eq("1.8")(100, 1) - 0.4175) < 0.001);
assert(
  Math.abs(
    Math.hypot(...context.copperProfile(100000, 0.5).data[0]) -
      Math.hypot(...context.copperProfile(25000, 1).data[0]),
  ) < 1e-8,
);
assert.equal(eq("isr")(9, 13), -2);
assert.equal(eq("2.2.2")(50, 12), 24);
assert(Math.abs(eq("gear")(10, 20) - 0.47124) < 0.0001);
let modes = 0,
  stageCount = 0;
for (const k of scenes) {
  const labels = context.motionScene(k, 0, 0).labels;
  assert(labels.length, k);
  const spec = context.stageSpec(k);
  if (!context.motionScene(k, 0, 0).live) assert(spec, k);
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
for (const [, id] of html.matchAll(/href="#([^"~]+)(?:~\d+)?"/g))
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
  bench: names.size,
  labs: labs.length,
  stageCount,
  scenes: scenes.length,
  unique: new Set(scenes).size,
  modes,
});
