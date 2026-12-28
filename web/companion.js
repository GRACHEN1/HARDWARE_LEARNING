// Loaded once after app.js. The companion survives article changes.
(() => {
  const dock = document.createElement("section");
  dock.id = "studyFrog";
  dock.setAttribute("aria-label", "奶蛙陪读");
  dock.innerHTML = `
    <div class="nf-hint" hidden role="status"></div>
    <div class="nf-tools">
      <button class="nf-change" aria-expanded="false">换装</button>
      <button class="nf-quiet"></button>
      <button class="nf-mini">缩小</button>
    </div>
    <div class="nf-closet" hidden></div>
    <button class="nf-pet" aria-label="戳戳奶蛙，可拖动或用方向键移动">
      <span class="nf-frame"></span>
    </button>`;
  document.body.append(dock);
  const pet = dock.querySelector(".nf-pet");
  const hint = dock.querySelector(".nf-hint");
  const quietButton = dock.querySelector(".nf-quiet");
  const sheets = document.getElementById("naiwa").content.children;
  const closet = dock.querySelector(".nf-closet");
  const change = dock.querySelector(".nf-change");
  const frame = pet.querySelector(".nf-frame");
  const rest = sheets[0].cloneNode();
  rest.className = "nf-rest";
  const image = new Image();
  image.alt = "";
  frame.append(rest, image);
  const names = ["经典奶蛙", "海盗船长", "银杏扇舞", "月球机修师"];
  // Positions of eyelids on the four front-facing portraits in the 2 x 2 atlas.
  const eyes = [[43.4,14.4,54.7,14],[42.4,17.6,52.8,17],[43.8,16.2,54.5,15.8],[43,14.8,53.8,14.3]];
  const lids = eyes[0].slice(0,2).map(() => {
    const lid = document.createElement("span");
    lid.className = "nf-lid";
    frame.append(lid);
    return lid;
  });
  function portrait(el,i) {
    el.style.transform = "translate(" + (-50*(i%2)) + "%," + (-50*Math.floor(i/2)) + "%)";
  }
  function dress(i) {
    portrait(rest,i);
    image.src = sheets[i+1].src;
    lids.forEach((lid,j)=>{
      lid.style.left = eyes[i][2*j] + "%";
      lid.style.top = eyes[i][2*j+1] + "%";
    });
    Array.from(closet.children).forEach((b,j)=>b.setAttribute("aria-pressed", String(i===j)));
    pose(0);
  }
  names.forEach((name,i)=>{
    const button = document.createElement("button");
    const thumb = document.createElement("span"), art = rest.cloneNode();
    portrait(art,i);
    thumb.append(art);
    button.append(thumb,name);
    button.onclick = () => {
      dress(i);
      write("frog.skin", i);
      closeTools();
      pet.focus({preventScroll:true});
      talk(name + "，到位！");
    };
    closet.append(button);
  });
  function closeTools() {
    clearTimeout(hideTools);
    closet.hidden = true;
    change.setAttribute("aria-expanded","false");
    dock.classList.remove("nf-show");
  }
  change.onclick = () => {
    if (!closet.hidden) return closeTools();
    clearTimeout(hideTools);
    hint.hidden = true;
    pose(0);
    closet.hidden = false;
    change.setAttribute("aria-expanded","true");
    closet.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  };
  document.addEventListener("pointerdown", e => {
    if (!dock.contains(e.target)) { closeTools(); hint.hidden = true; }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && dock.classList.contains("nf-show")) {
      closeTools();
      pet.focus({preventScroll:true});
    }
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let quiet = read("frog.quiet", false);
  let small = read("frog.small", false);
  let place = read("frog.place", null);
  let drag, hideHint, hideTools, pokes = 0;
  let activeMs = 0, lastTick = Date.now(), lastTouch = lastTick;
  image.addEventListener("error", () => pose(0));
  const lines = ["在呢，陪你看。", "呱！肚子不是复位键。", "再戳就要起飞啦！", "我可没打瞌睡。", "好啦，继续看书吧。"];
  // Six equal cells, anchored to the same baseline. Rest between gestures.
  let resting, gesture = 0;
  function pose(n) {
    clearTimeout(resting);
    if (!image.naturalWidth) n = 0;
    dock.dataset.pose = String(n);
    image.style.transform = "translate(" + (-100 * (n % 3) / 3) + "%," + (-50 * Math.floor(n / 3)) + "%)";
    if (n && !dozing) resting = setTimeout(() => pose(0), n === 5 ? 6500 : 2900);
  }
  function autoPose() {
    if (closet.hidden && image.naturalWidth && !document.hidden && !small && !reduced.matches && !drag && !dozing &&
        !modal.open && dock.dataset.pose === "0") {
      pose([1,2,4,2,5,3][gesture++ % 6]);
    }
    setTimeout(autoPose, 12000 + Math.random() * 15000);
  }
  function talk(words) {
    clearTimeout(hideHint);
    hint.textContent = words;
    hint.hidden = false;
    hideHint = setTimeout(() => { hint.hidden = true; }, 4000);
  }
  const clamp = (x, max) => Math.min(Math.max(0, x), Math.max(0, max));
  // Save fractions of the movable area so rotation and resizing keep the pet visible.
  function position(x, y) {
    const roomX = innerWidth - dock.offsetWidth - 16;
    const roomY = innerHeight - dock.offsetHeight - 16;
    const left = clamp(x, roomX), top = clamp(y, roomY);
    dock.style.left = left + 8 + "px";
    dock.style.top = top + 8 + "px";
    dock.classList.toggle("nf-left", left < roomX / 2);
    dock.classList.toggle("nf-top", top < 214);
    return [left / Math.max(1, roomX), top / Math.max(1, roomY)];
  }
  function align() {
    dock.classList.toggle("nf-small", small);
    if (small) pose(0);
    quietButton.textContent = quiet ? "开启提醒" : "关闭提醒";
    const [x, y] = place || [1, 1];
    position(x * (innerWidth - dock.offsetWidth - 16), y * (innerHeight - dock.offsetHeight - 16));
  }
  function resizePet(value) {
    small = value;
    write("frog.small", small);
    hint.hidden = true;
    closeTools();
    align();
    pet.focus({preventScroll:true});
  }
  quietButton.onclick = () => {
    quiet = !quiet;
    write("frog.quiet", quiet);
    align();
    talk(quiet ? "嘘，我安静陪你。" : "好，记得偶尔歇一歇。");
  };
  dock.querySelector(".nf-mini").onclick = () => resizePet(true);
  function poke() {
    if (small) return resizePet(false);
    closeTools();
    dock.classList.add("nf-show");
    hideTools = setTimeout(closeTools, 7500);
    pose([1, 3, 4, 2][pokes % 4]);
    talk(lines[pokes++ % lines.length]);
  }
  pet.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary) return;
    pet.setPointerCapture(e.pointerId);
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:dock.offsetLeft - 8, top:dock.offsetTop - 8 };
  });
  document.addEventListener("pointermove", e => {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) closeTools();
      drag.moved = true;
      hint.hidden = true;
      dock.classList.add("nf-drag");
      place = position(drag.left + dx, drag.top + dy);
    }
  }, {passive:true});
  pet.addEventListener("lostpointercapture", e => {
    if (drag?.id !== e.pointerId) return;
    if (drag.moved) write("frog.place", place);
    drag = null;
    dock.classList.remove("nf-drag");
  });
  pet.addEventListener("pointerup", e => {
    if (drag?.id === e.pointerId && !drag.moved) poke();
  });
  pet.addEventListener("click", e => { if (!e.detail) poke(); });
  pet.addEventListener("keydown", e => {
    const step = {ArrowUp:[0,-24], ArrowDown:[0,24], ArrowLeft:[-24,0], ArrowRight:[24,0]}[e.key];
    if (!step) return;
    e.preventDefault();
    place = position(dock.offsetLeft - 8 + step[0], dock.offsetTop - 8 + step[1]);
    write("frog.place", place);
  });
  window.addEventListener("resize", align);
  function wake() {
    lastTouch = Date.now();
    if (dozing) { dozing = false; pose(0); hint.hidden = true; }
  }
  for (const type of ["pointerdown", "keydown", "scroll", "hashchange", "visibilitychange"])
    window.addEventListener(type, wake, {passive:true});
  // Only count visible reading time. No history or progress is stored.
  let dozing = false;
  const skin = read("frog.skin", 0);
  dress(Number.isInteger(skin) && names[skin] ? skin : 0);
  setTimeout(autoPose, 5200);
  setInterval(() => {
    const now = Date.now(), elapsed = now - lastTick;
    lastTick = now;
    if (!closet.hidden || document.hidden || quiet || small || modal.open || drag || !document.querySelector("article")) return;
    if (now - lastTouch > 180000) {
      if (!dozing) {
        dozing = true;
        pose(5);
        talk("我都快睡着啦，咱们接着看？");
      }
      return;
    }
    dozing = false;
    activeMs += Math.min(elapsed, 5000);
    if (activeMs >= 25 * 60000) {
      activeMs = 0;
      pose(4);
      talk("看了好一会儿啦，伸个懒腰吧！");
    }
  }, 5000);
  align();
  if (!small && !quiet && !read("frog.welcome", false)) {
    talk("戳我换装，拖我挪窝。");
    write("frog.welcome", true);
  }
})();
