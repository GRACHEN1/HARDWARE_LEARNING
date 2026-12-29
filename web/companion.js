// Loaded once after app.js. The companion survives article changes.
(() => {
  const dock = document.createElement("section");
  dock.id = "studyFrog";
  dock.setAttribute("aria-label", "陪读伙伴");
  dock.innerHTML = `
    <div class="nf-hint" hidden role="status"></div>
    <div class="nf-tools">
      <button class="nf-change" aria-expanded="false">换伙伴</button>
      <button class="nf-quiet"></button>
      <button class="nf-mini">缩小</button>
    </div>
    <div class="nf-closet" hidden role="group" aria-label="选择陪读伙伴">
      <div class="nf-title"><b>换个伙伴</b><button class="nf-close" aria-label="关闭">×</button></div>
      <div class="nf-grid"></div>
    </div>
    <button class="nf-pet" aria-label="戳戳伙伴，可拖动或用方向键移动">
      <canvas class="nf-frame" width="224" height="276" aria-hidden="true"></canvas>
    </button>`;
  document.body.append(dock);
  const pet = dock.querySelector(".nf-pet");
  const hint = dock.querySelector(".nf-hint");
  const quietButton = dock.querySelector(".nf-quiet");
  const sheets = document.getElementById("naiwa").content.children;
  const closet = dock.querySelector(".nf-closet");
  const change = dock.querySelector(".nf-change");
  const frame = pet.querySelector(".nf-frame");
  const grid=closet.querySelector(".nf-grid");
  const atlases=Array.from(sheets,el=>document.importNode(el,true));
  const frog=animateNaiwa(frame,matchMedia("(prefers-reduced-motion: reduce)"),atlases);
  const names = [
    "奶蛙","小奶蛙","奶蛋","奶鼠","普通奶粉","哭泣奶粉","奶狗",
    "奶豆","奶屎","豆奶","奶鸡","奶格玛","奶猫","奶鱼",
    "大耳奶兜","奶神","奶天使","奶兔","奶茶","奶猪","奶涂"
  ];
  function select(i) {
    frog.choose(i);
    pet.setAttribute("aria-label",names[i]+"，点击互动或换伙伴，可拖动或用方向键移动");
    Array.from(grid.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
  }
  names.forEach((name,i)=>{
    const button=document.createElement("button");
    const cell=i%7,thumb=document.createElement("span");
    const art=atlases[i===0?3:Math.floor(i/7)].cloneNode();
    if(i===0) art.className="nf-classic";
    else art.style.transform="translate("+(-25*(cell%4))+"%,"+(-50*(cell>>2))+"%)";
    thumb.append(art);
    button.append(thumb,name);
    button.onclick=()=>{
      select(i);
      write("frog.partner",i);
      closeTools();
      pet.focus({preventScroll:true});
      talk(name+"，到位！");
    };
    grid.append(button);
  });
  closet.querySelector(".nf-close").onclick=()=>{closeTools();pet.focus({preventScroll:true})};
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
    frog.move("idle");
    closet.hidden = false;
    change.setAttribute("aria-expanded","true");
    const selected=grid.querySelector('[aria-pressed="true"]');
    selected.focus({preventScroll:true});
    grid.scrollTop=selected.offsetTop-grid.clientHeight/2;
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
  let quiet = read("frog.quiet", false);
  let small = read("frog.small", false);
  let place = read("frog.place", null);
  let drag, hideHint, hideTools, pokes = 0;
  let activeMs = 0, lastTick = Date.now(), lastTouch = lastTick;
  const lines = ["在呢，陪你看。", "肚子不是复位键。", "起飞啦！", "我可没打瞌睡。", "一起伸个懒腰吧。"];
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
    const left = clamp(x, roomX), top = Math.max(Math.min(roomY, dock.offsetHeight * .28),clamp(y, roomY));
    dock.style.left = left + 8 + "px";
    dock.style.top = top + 8 + "px";
    dock.classList.toggle("nf-left", left < roomX / 2);
    dock.classList.toggle("nf-top", top < 165);
    dock.classList.toggle("nf-mid", Math.max(roomX-left,left)<155);
    return [left / Math.max(1, roomX), top / Math.max(1, roomY)];
  }
  function align() {
    dock.classList.toggle("nf-small", small);
    frog.size(small);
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
    frog.move(["lean", "laugh", "hop", "wave", "stretch"][pokes % 5]);
    talk(lines[pokes++ % lines.length]);
  }
  pet.addEventListener("pointerenter", e => { if (e.pointerType==="mouse") frog.hover(true); });
  pet.addEventListener("pointerleave", () => frog.hover(false));
  let lastScroll = scrollY;
  window.addEventListener("scroll", () => {
    frog.scroll(scrollY-lastScroll);
    lastScroll = scrollY;
  }, {passive:true});
  pet.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary) return;
    pet.setPointerCapture(e.pointerId);
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:dock.offsetLeft - 8, top:dock.offsetTop - 8 };
  });
  document.addEventListener("pointermove", e => {
    if (!drag && !small && e.pointerType === "mouse") {
      frog.watch(e.clientX - dock.offsetLeft - dock.offsetWidth / 2,
        e.clientY - dock.offsetTop - dock.offsetHeight * .21);
    }
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) closeTools();
      frog.grab(e.clientX - (drag.prevX ?? drag.x));
      drag.prevX = e.clientX;
      drag.moved = true;
      hint.hidden = true;
      dock.classList.add("nf-drag");
      place = position(drag.left + dx, drag.top + dy);
    }
  }, {passive:true});
  pet.addEventListener("lostpointercapture", e => {
    if (drag?.id !== e.pointerId) return;
    if (drag.moved) { frog.hover(false); frog.release(); write("frog.place", place); }
    drag = null;
    dock.classList.remove("nf-drag");
  });
  pet.addEventListener("pointerup", e => {
    if (drag?.id === e.pointerId && !drag.moved) { frog.hover(false); poke(); }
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
    if (dozing) { dozing = false; frog.sleep(false); hint.hidden = true; }
  }
  for (const type of ["pointerdown", "keydown", "scroll", "hashchange", "visibilitychange"])
    window.addEventListener(type, wake, {passive:true});
  // Only count visible reading time. No history or progress is stored.
  let dozing = false;
  const partner = read("frog.partner",4);
  select(Number.isInteger(partner) && names[partner] ? partner : 4);
  setInterval(() => {
    const now = Date.now(), elapsed = now - lastTick;
    lastTick = now;
    if (!closet.hidden || document.hidden || quiet || small || modal.open || drag || !document.querySelector("article")) return;
    if (now - lastTouch > 180000) {
      if (!dozing) {
        dozing = true;
        frog.sleep(true);
        talk("我都快睡着啦，咱们接着看？");
      }
      return;
    }
    dozing = false;
    activeMs += Math.min(elapsed, 5000);
    if (activeMs >= 25 * 60000) {
      activeMs = 0;
      frog.move("stretch");
      talk("看了好一会儿啦，伸个懒腰吧！");
    }
  }, 5000);
  align();
  if (!small && !quiet && !read("frog.welcome", false)) {
    talk("戳我换伙伴，拖我挪窝。");
    write("frog.welcome", true);
  }
})();
