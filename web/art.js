const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function illustration() {
  const plane = (z, s, inside) =>
    '<g transform="translate(310 ' +
    z +
    ") matrix(1 .49 -1 .49 0 0) scale(" +
    s +
    ')">' +
    inside +
    "</g>";
  function plate(size, fill, stroke, r = 6) {
    return (
      '<rect x="-' +
      size +
      '" y="-' +
      size +
      '" width="' +
      size * 2 +
      '" height="' +
      size * 2 +
      '" rx="' +
      r +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.1"/>'
    );
  }
  const rotate = (f) =>
    repeat(4, (i) => '<g transform="rotate(' + 90 * i + ')">' + f + "</g>");
  const via = (x, y, r, c) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" stroke="#226560" fill="' +
    c +
    '"/>';
  const trace = rotate(
    repeat(9, (i) => {
      const x = i * 10 - 40,
        y = -89 - ((i * 17) % 31),
        x2 = x + (i - 4) * 5;
      return (
        '<path d="M' +
        x +
        " -48 V-68 L" +
        x2 +
        " " +
        (Math.abs(i - 4) * -5 - 68) +
        " V" +
        y +
        '" stroke="#388a82" fill="none"/>' +
        via(x2, y, 2.4, i % 3 ? "white" : "#f3b654")
      );
    }) +
      via(-100, -100, 7, "#fff") +
      via(-100, -100, 3, "#4c9388") +
      repeat(
        4,
        (i) =>
          '<rect x="' +
          (-92 + 10 * i) +
          '" y="-88" width="5" height="14" fill="#fff" stroke="#31756d"/>',
      ),
  );
  let base =
    plane(
      220,
      1,
      plate(123, "#c1ded6", "#36776e") + plate(115, "none", "#fff"),
    ) + plane(214, 1, plate(123, "#edfaf5", "#377f73") + trace);
  let board =
    plane(174, 1, plate(123, "#3b998c", "#146c61")) +
    plane(
      167,
      1,
      plate(123, "#a4ded1", "#216c67") +
        plate(119, "#c9eee4", "white") +
        trace +
        plate(61, "#f9fffa", "#438f81") +
        rotate(
          repeat(
            13,
            (i) =>
              '<rect x="' +
              (-48 + i * 7.7) +
              '" y="-58" width="4" height="16" fill="#edb350" stroke="#a47937"/>',
          ),
        ),
    );
  let pins = rotate(
    repeat(
      14,
      (i) =>
        '<path d="M' +
        (-50 + i * 7.5) +
        ' -48v-16h4v16z" fill="#ffc969" stroke="#7f5b26"/>',
    ),
  );
  let chip =
    plane(116, 1, pins + plate(54, "#173738", "#132929")) +
    repeat(9, (i) =>
      plane(115 - i * 1.55, 1, plate(54, "#1b4948", "#193e3e")),
    ) +
    plane(
      101,
      1,
      plate(54, "#285958", "#122f33") +
        plate(50, "none", "#629992") +
        plate(36, "#e5f3ed", "#1e343c") +
        plate(32, "#f7fffc", "#8eb8b0") +
        plate(20, "#149983", "#287768") +
        plate(15, "none", "#9defd7") +
        via(-43, 43, 2, "white"),
    );
  const lines = repeat(
    4,
    (i) =>
      '<path d="M' +
      [310, 110, 510, 310][i] +
      " " +
      [19, 117, 117, 215][i] +
      'v101"/>',
  );
  return (
    '<svg class="heroart" viewBox="0 0 620 350" fill="none" aria-hidden="true"><defs><pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#b3c9bf"/></pattern></defs><rect width="620" height="350" fill="url(#dots)" opacity=".69"/><g stroke="#6ea397" stroke-width=".8" stroke-dasharray="4 5">' +
    lines +
    '<path d="M8 178L323 24 610 165M30 217l273 133 297-145M15 124l453 222M592 101L103 340"/></g>' +
    base +
    board +
    '<g class="float">' +
    chip +
    '</g><g stroke="#478a7d"><path d="M368 88l62-42h75M489 194l47-42h60M170 233l-61 47H32"/>' +
    via(368, 88, 3, "#139883") +
    via(489, 194, 3, "#139883") +
    via(170, 233, 3, "#139883") +
    '</g><g font-family="monospace" font-size="11" fill="#387c71" letter-spacing="1"><text x="440" y="39">01 / CPU</text><text x="540" y="145">02 / PCB</text><text x="35" y="273">03 / BUS</text></g></svg>'
  );
}
function icon(k, size = 20) {
  const p = {
    hw: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
    sw: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
    me: '<path d="M10 2h4l.6 2.6 2.3 1.3 2.5-.7 2 3.5-1.9 2v2.6l1.9 2-2 3.5-2.5-.7-2.3 1.3L14 22h-4l-.6-2.6-2.3-1.3-2.5.7-2-3.5 1.9-2v-2.6l-1.9-2 2-3.5 2.5.7 2.3-1.3Z"/><circle cx="12" cy="12" r="3.5"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    up: '<path d="m5 19 14-14M6 5h13v13"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    save: '<path d="M5 3h14v18l-7-5-7 5z"/>',
    book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    moon: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1m0-14-1 1M6 18l-1 1"/>',
    menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  };
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    p[k] +
    "</svg>"
  );
}
