// Portable offline edition, built from the same HTML as the regular site.
require("./build.cjs");
const fs = require("fs");
const get = (f) => fs.readFileSync(f.split("?")[0], "utf8");
function data(file, mime) {
  return "data:" + mime + ";base64," + fs.readFileSync(file).toString("base64");
}
let html = get("index.html")
  .replace(
    /src="(images\/[^"]+)"/g,
    (_, file) =>
      'src="' +
      data(file, /\.webp$/i.test(file) ? "image/webp" : /\.png$/i.test(file) ? "image/png" : /\.svg$/i.test(file) ? "image/svg+xml" : "image/jpeg") +
      '"',
  )
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
    const css = get(file).replace(
      /url\((fonts\/[^)]+\.woff2)\) format\("woff2"\)[^}]+/g,
      (_, font) =>
        "url(" + data("web/vendor/" + font, "font/woff2") + ') format("woff2")',
    );
    return "<style>" + css + "</style>";
  })
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, file) =>
      "<script>" +
      get(file).replace(/<\/script/gi, "<\\/script") +
      "\n</script>",
  )
  .replace(
    "</html>",
    () => "\n<!--\n" + get("web/vendor/KATEX-LICENSE") + "\n-->\n</html>",
  );
fs.writeFileSync(process.argv[2] || "kinet.html", html);
