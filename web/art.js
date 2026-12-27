const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function illustration() {
  const bolts = (r, n) =>
    repeat(
      n,
      (i) =>
        `<g transform="rotate(${(i * 360) / n})"><circle cy="-${r}" r="2.4" fill="#90a5ad" stroke="#243846"/><path d="M-1 -${r}h2" stroke="#203039"/></g>`,
    );
  const pivot = (
    x,
    y,
    s,
  ) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#18323f">
 <circle cx="7" cy="4" r="43" fill="#203845"/><circle r="43" fill="url(#alloy)" stroke-width="2"/><circle r="36" fill="#273d46"/><circle r="27" fill="#122835" stroke="#788e97"/>
 ${bolts(32, 10)}<circle r="21" fill="url(#hot)"/><circle r="16" fill="#30454f"/><circle r="12" fill="url(#alloy)"/><path d="M-6 0l3 -5h6l3 5 -3 5h-6Z" fill="#476473"/>
 </g>`;
  const link = (
    l,
  ) => `<g stroke="#1c3845" stroke-width="1.6"><path d="M0 -29L${l} -23v53L4 37Z" fill="#344e5c"/><path d="M0 -32L${l} -25v47L0 27Z" fill="url(#alloy)"/><path d="M32 -21L${l - 27} -16l-7 27L37 15Z" fill="#cfdbde" stroke="#8da5ae"/>
 <path d="M53 -12h${l - 100}l-5 13H53Z" fill="#304752"/>${repeat(5, (i) => `<path d="M${60 + i * 7} -10l-3 9" stroke="#9fadb2" stroke-width="3"/>`)}
 <path d="M32 20L${l - 14} 15" stroke="#ed662c" stroke-width="4"/></g>`;
  return `<svg viewBox="0 0 620 390" class="heroart" role="img" aria-label="机械臂与关节传动剖面示意"><defs>
 <linearGradient id="alloy" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset=".46" stop-color="#e1e9eb"/><stop offset=".85" stop-color="#a8bac1"/><stop offset="1" stop-color="#809ba6"/></linearGradient>
 <linearGradient id="hot" x2="0" y2="1"><stop stop-color="#ffb044"/><stop offset="1" stop-color="#ed581c"/></linearGradient>
 <pattern id="net" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#708d9a" opacity=".24" fill="none"/></pattern></defs>
 <rect width="620" height="390" fill="url(#net)" opacity=".32"/>
 <g fill="none" stroke="#76939e" opacity=".76"><path stroke-dasharray="6 5" d="M30 335H610M224 0V385M53 256A200 200 0 0 1 446 224M70 261H578M517 110V336"/><path d="M102 328h459M120 330l-22 16m250-16 22 16M93 348h286"/><circle cx="516" cy="270" r="42" stroke-dasharray="4 4"/></g>
 <ellipse cx="228" cy="336" rx="125" ry="14" fill="#102935" opacity=".14"/>
 <g stroke="#1b333e" stroke-width="2"><path d="M134 325l16-14h144l23 14v11H134Z" fill="#223943"/><path d="M162 314v-30l25-32h75l25 32v30Z" fill="url(#alloy)"/><path d="M160 298h129v9H160Z" fill="url(#hot)"/></g>
 <g transform="translate(224 253)"><g class="shoulder"><g transform="rotate(-62)">${link(184)}<path d="M0 36 C64 70 147 25 180 54" stroke="#182e38" stroke-width="9" fill="none"/><g transform="translate(184 0) rotate(73)"><g class="elbow">${link(182)}
 <g transform="translate(182 0) rotate(79)"><path d="M0 -20h46v40H0z" stroke="#18333e" fill="url(#alloy)"/><path d="M31 -22h12v44H31z" fill="url(#hot)"/><path d="M46 -30h17v60H46z" fill="#182e39"/><path d="M62 -23h23l21 12h-18l-9-4h-17zm0 46h23l21-12h-18l-9 4h-17z" stroke="#1f3641" stroke-width="2" fill="url(#alloy)"/></g>
 ${pivot(182, 0, 0.68)}</g>${pivot(0, 0, 0.92)}</g></g></g>${pivot(0, 0, 1.1)}</g>
 <g fill="none" stroke="#678692"><path d="M178 247H78M310 48l35-27h88M485 98l46-38h59"/><circle cx="108" cy="115" r="53" stroke-dasharray="3 3"/></g>
 <g transform="translate(108 115)"><circle r="43" fill="#243944"/><g class="gearSpin">${repeat(24, (i) => `<rect transform="rotate(${i * 15})" x="-2" y="-41" width="4" height="8" fill="#b6c9cd"/>`)}${repeat(3, (i) => `<g transform="rotate(${120 * i}) translate(0 -24)"><circle r="13" fill="url(#alloy)" stroke="#607b85"/><circle r="5" fill="#2c4450"/></g>`)}</g><circle r="12" fill="url(#hot)"/><circle r="6" fill="#314753"/></g>
 <g font-size="11" fill="currentColor" font-family="Consolas,monospace"><text x="60" y="184">GEAR / 01</text><text x="73" y="239">J1 · AXIS</text><text x="348" y="16">J2 · SERVO</text><text x="522" y="54">TOOL</text><text x="405" y="360">KINET / ARM—02</text></g></svg>`;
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

function atmosphere() {
  const hero = $(".hero"),
    canvas = hero.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    art = hero.querySelector("svg.heroart");
  let w,
    h,
    r = 0,
    t = 0,
    px = 0,
    py = 0,
    dx = 0,
    dy = 0,
    last = 0;
  const less = matchMedia("(prefers-reduced-motion:reduce)");
  let paused = less.matches || read("still", false);
  const points = Array.from({ length: 180 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    a: Math.random() * Math.PI * 2,
  }));
  const button = hero.querySelector(".pause");
  function run() {
    hero.classList.toggle("still", paused);
    button.textContent = paused ? "▷ 播放动画" : "Ⅱ 暂停动画";
    if (r) cancelAnimationFrame(r);
    last = 0;
    frame(performance.now());
  }
  button.onclick = () => {
    paused = !paused;
    write("still", paused);
    run();
  };
  hero.onpointermove = (e) => {
    let b = hero.getBoundingClientRect();
    px = (e.clientX - b.left) / b.width - 0.5;
    py = (e.clientY - b.top) / b.height - 0.5;
  };
  hero.onpointerleave = () => {
    px = py = 0;
  };
  function frame(now) {
    if (!hero.isConnected) return;
    if (!paused) r = requestAnimationFrame(frame);
    if (last && now - last < 32) return;
    let dt = Math.min(50, now - last);
    last = now;
    if (hero.getBoundingClientRect().bottom < 0) return;
    if (!paused) {
      t += dt / 1000;
      dx += (px - dx) * 0.08;
      dy += (py - dy) * 0.08;
    }
    let d = Math.min(devicePixelRatio, 2);
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * d;
      canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    ctx.clearRect(0, 0, w, h);
    art.style.transform = `perspective(900px) translate(${dx * 16}px,${dy * 10}px) rotateY(${dx * 6}deg) rotateX(${-dy * 4}deg)`;
    const horizon = h * 0.62,
      vx = w * (0.7 + dx * 0.03);
    ctx.lineWidth = 1;
    let grid = ctx.createLinearGradient(0, horizon, 0, h);
    grid.addColorStop(0, "#54caff00");
    grid.addColorStop(0.6, "#4badde4a");
    grid.addColorStop(1, "#5ecdf02d");
    ctx.strokeStyle = grid;
    ctx.beginPath();
    for (let i = -32; i <= 32; i++) {
      ctx.moveTo(vx, horizon);
      ctx.lineTo(vx + i * w * 0.065, h);
    }
    for (let i = 0; i < 16; i++) {
      let y = horizon + (h - horizon) * Math.pow((i + ((t * 0.4) % 1)) / 16, 3);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    for (let p of points) {
      let x = (p.x * w + Math.sin(t * 0.3 + p.a) * 15 + dx * 55 * p.z + w) % w,
        y = (p.y * h - t * (3 + p.z * 8) + dy * 36 * p.z + 100000 * h) % h;
      let alpha =
        (0.53 + 0.35 * Math.sin(t * 1.4 + p.a)) * (x < w * 0.46 ? 0.45 : 1);
      ctx.fillStyle = p.z > 0.94 ? "#ff9a59" : "#7cdbff";
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, 0.45 + 1.45 * p.z, 0, Math.PI * 2);
      ctx.fill();
      if (p.z > 0.85) {
        ctx.globalAlpha = alpha * 0.16;
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  run();
}
