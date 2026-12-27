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
let modes = 0;
for (const k of scenes) {
  const labels = context.motionScene(k, 0, 0).labels;
  assert(labels.length, k);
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
  scenes: scenes.length,
  unique: new Set(scenes).size,
  modes,
});
