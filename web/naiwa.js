// Landmarks use local atlas coordinates. Each entry carries the head pivot,
// its extent, ground contact and independent eye sockets.
const partnerRig = [
  [222,88,78,433, [[194,62,11],[249,62,11]]],
  [212,138,113,404,[[149,122,11],[246,122,21]]],
  [182,150,107,399,[[128,133,14],[215,133,19]]],
  [188,155,106,404,[[145,149,9],[215,153,15]]],
  [211,76,78,424,[[180,63,9],[242,63,13]]],
  [210,76,78,424,[[176,70,9],[240,70,13]]],
  [145,148,107,403,[]],
  [201,201,140,404,[[119,190,17],[285,177,23]]],
  [186,148,85,413,[[156,141,9],[207,142,14]]],
  [197,139,106,420,[[164,157,10],[217,153,13]]],
  [181,151,89,420,[[130,141,7],[173,147,13]]],
  [191,95,85,404,[[153,83,9],[214,72,14]]],
  [140,142,84,387,[[99,138,10],[170,135,15]]],
  [194,91,83,406,[[144,84,9],[211,66,12]]],
  [190,121,85,420,[[160,108,6],[209,112,9]]],
  [219,75,74,415,[]],
  [204,160,75,385,[[169,156,7],[219,148,9]]],
  [167,197,76,414,[[134,192,8],[188,195,10]]],
  [180,156,117,413,[]],
  [156,190,94,350,[[137,195,12],[194,151,9]]],
  [216,115,84,414,[[191,93,12],[229,114,15]]]
];

// A curved, textured surface with independent head and body depth. Deform
// joints in model space and project them before drawing the textured triangles.
function partnerSurface(ctx, atlas, id) {
  const {cos,sin,min,max,exp,sqrt,round}=Math;
  const W=ctx.canvas.width,H=ctx.canvas.height,N=444;
  const [cx,cy,r,base,eyes]=partnerRig[id];
  const tex=document.createElement("canvas");
  tex.width=tex.height=N;
  const brush=tex.getContext("2d",{willReadFrequently:true});
  if(!id) brush.drawImage(atlas,74,0,296,444);
  else {
    const cell=id%7;
    brush.drawImage(atlas,(cell%4)*444,(cell>>2)*444,443,443,0,0,N,N);
  }
  const source=brush.getImageData(0,0,N,N);
  const src=source.data;
  const target=ctx.createImageData(W,H),out=target.data;
  const zbuf=new Float32Array(W*H);
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const vertices=[],triangles=[];
  const count=37;
  const flying=id===13||id===15||id===16;
  // Weights go to zero at the joint, so even a sudden change of direction
  // leaves the ear roots, tail base and feet attached.
  function joint(u,v){
    switch(id){
      case 1:case 15: return smooth((Math.abs(u-222)-85)/57)*smooth((315-v)/80);
      case 3: return max(smooth((144-v)/96),smooth((u-300)/60)*smooth((v-222)/67));
      case 6: return smooth((u-328)/47)*smooth((247-v)/76);
      case 10: return smooth((130-v)/58);
      case 12: return smooth((128-v)/54);
      case 13: return smooth((v-302)/72);
      case 14: return smooth((u-212)/86)*smooth((v-75)/123);
      case 16: return smooth((Math.abs(u-218)-86)/87);
      case 17: return smooth((180-v)/116);
      case 20: return smooth((v-200)/98)*smooth((u-258)/69);
      default: return 0;
    }
  }
  for(let j=0;j<=count;j++)for(let i=0;i<=count;i++) {
    const u=i*12,v=j*12,dx=u-cx,dy=v-cy;
    const head=exp(-.56*((dx/(r*1.54))**2+(dy/(r*1.25))**2)**2);
    const face=sqrt(max(.025,1-(dx/(r*1.2))**2-(dy/(r*1.5))**2))*r;
    const body=sqrt(max(.04,1-((u-222)/188)**2-((v-249)/198)**2))*122;
    const a={u,v,dx,dy,head,z:body+(face-body)*head,foot:smooth((base-v)/132),
      limb:joint(u,v),x:0,y:0,depth:0};
    const k=vertices.push(a)-1;
    if(i&&j) triangles.push(k-count-2,k-count-1,k-1,k-1,k-count-1,k);
  }
  function tri(a,b,c) {
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
    if(det<=.001)return;
    const left=max(0,Math.ceil(min(a.x,b.x,c.x))),right=min(W-1,max(a.x,b.x,c.x));
    const top=max(0,Math.ceil(min(a.y,b.y,c.y))),bottom=min(H-1,max(a.y,b.y,c.y));
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++) {
      const s=((x-a.x)*cy-(y-a.y)*cx)/det,t=((y-a.y)*bx-(x-a.x)*by)/det,w=1-s-t;
      if(s<-.0001||t<-.0001||w<-.0001) continue;
      const k=y*W+x,z=w*a.depth+s*b.depth+t*c.depth;
      if(zbuf[k]>z)continue;
      const u=min(N-1.01,max(0,w*a.u+s*b.u+t*c.u)),v=min(N-1.01,max(0,w*a.v+s*b.v+t*c.v));
      const i=u|0,j=v|0,l=(j*N+i)*4,q=l+N*4;
      const fx=u-i,fy=v-j;
      if(!(src[l+3]|src[q+3]|src[l+7]|src[q+7]))continue;
      zbuf[k]=z;
      for(let ch=0;ch<4;ch++) {
        const m=l+ch,n=q+ch;
        out[k*4+ch]=(src[m]*(1-fx)+src[m+4]*fx)*(1-fy)+(src[n]*(1-fx)+src[n+4]*fx)*fy;
      }
    }
  }
  // Eye textures stay in the same sockets as the head rotates. The eyelids
  // meet along a curved seam, and the iris leads the slower head motion.
  const original=src.slice();
  const at=(x,y)=>(round(y)*N+round(x))*4;
  function faceDetail(p){
    const blink=max(p.blink,p.drowse,p.grin*.91);
    for(const [x,y,r] of eyes){
      const up=at(x,y-1.38*r),down=at(x,y+1.4*r);
      for(let j=-2*r;j<=2*r;j++)for(let i=-2*r;i<=2*r;i++){
        const a=i/r,b=j/r,d=a*a+b*b;
        if(d>3.2)continue;
        const k=at(x+i,y+j), strength=(1-smooth((d-.26)/.99))*.21*r;
        const from=at(x+i-p.gaze*strength,y+j-p.gazeY*strength);
        const lid=smooth((1.47-d)*4)*smooth((Math.abs(b-.2+.18*a*a)-1.52*(1-blink)+.13)*5);
        const shadow=blink*smooth((1.04-a*a)*5)*exp(-((b-.2+.18*a*a)**2)*60);
        const shine=id===0?exp(-((i/r+.28-p.gaze*.18)**2+(j/r+.23-p.gazeY*.16)**2)*52):0;
        for(let ch=0;ch<3;ch++){
          const cover=original[up+ch]*.63+original[down+ch]*.37;
          src[k+ch]=((original[from+ch]+shine*210)*(1-lid)+cover*lid)*(1-shadow*.77);
        }
      }
    }
  }
  return function draw(p) {
    out.fill(0);zbuf.fill(-999);
    faceDetail(p);
    const time=p.time, yaw=p.look*.21, nod=.15*p.pitch+.24*p.drowse-.11*p.grin+.06*p.laugh;
    const lean=.145*p.tilt+.13*p.wobble;
    const flap=sin(time*(id===6?10:5))*(.45+.55*p.wave);
    const float=flying?12+9*sin(time*2.42):0;
    const zoom=min(W/465,H/552);
    const cosY=cos(yaw),sinY=sin(yaw),cosN=cos(nod),sinN=sin(nod);
    const cosL=cos(lean),sinL=sin(lean);
    const angle=p.wobble*.15,rotX=cos(angle),rotY=sin(angle);
    for(const a of vertices) {
      const {u,v,dx,dy,head,z,foot,limb}=a;
      const turn=dx*cosY+z*sinY,depth=z*cosY-dx*sinY;
      const nodY=dy*cosN+depth*sinN;
      let x=u-222+head*(turn*cosL-nodY*sinL-dx);
      let y=v-base+head*(turn*sinL+nodY*cosL-dy);
      x+=foot*(p.swing*8+p.look*7+p.peek*8+p.wave*7*sin(time*6));
      y+=foot*(p.squat*33+p.drowse*11-13*p.reach+4*p.laugh-4*p.breath);
      x+=.018*(u-222)*foot*(p.breath+p.squat);
      if(id===13||id===17||id===14||id===3||id===10||id===12) x+=limb*flap*31;
      else y+=limb*flap*(id===6?39:26);
      if(id===16||id===15||id===1)y-=limb*(28*p.reach+29*p.wave);
      if(id===6)x+=limb*flap*16;
      if(id===20)x+=limb*flap*21;
      if(!flying)y-=max(0,p.step*(u<222?-1:1))*14*(1-foot);
      a.x=W*.5+(x*rotX-(y+280)*rotY)*zoom;
      a.y=H*.952+(x*rotY+y*rotX-p.bounce*69-19*p.hang-float)*zoom;
      a.depth=z+head*(depth*cosN-dy*sinN-z);
    }
    for(let i=0;i<triangles.length;i+=3)tri(vertices[triangles[i]],vertices[triangles[i+1]],vertices[triangles[i+2]]);
    ctx.putImageData(target,0,0);
    ctx.save();ctx.globalCompositeOperation="destination-over";
    ctx.translate(W/2,H*.951);ctx.scale(1,.115);
    ctx.globalAlpha=(1-.63*p.hang-.64*p.bounce)*(flying?.48:1);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,W*.39);
    shadow.addColorStop(0,"#50351f52");shadow.addColorStop(1,"#50351f00");
    ctx.fillStyle=shadow;ctx.fillRect(-W/2,-W/2,W,W);ctx.restore();
  };
}

// Per-channel damped movement allows a poke or grab to interrupt any gesture.
function animateNaiwa(canvas,reduced,atlases) {
  const ctx=canvas.getContext("2d");
  const {sin,cos,PI,max,min,exp}=Math;
  const clamp=x=>min(1,max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let renderer,choice=-1, time=0, since=0, next=4, motion="idle", held=false, sleeping=false;
  let scrollAt=-10,scrollLook=0,curious=false,hovered=0;
  let cursorX=0, cursorY=0, lastAim=-9, flick=0, frame=0, tiny=false;
  let last=0, blinkAt=2.5, drift=-.45, lookAt=2, lastGrab=0;
  const state={}, speed={};
  const lengths={wave:2.65, laugh:2.05, stretch:3.42, lean:2.62, hop:1.18, sleep:5.5, settle:.75};
  function play(name) {
    since=0;
    motion=name;
    next=time+(lengths[name]||0)+6+Math.random()*6;
  }
  function tick(now) {
    frame=0;
    if(document.hidden) return;
    const still=tiny||reduced.matches;
    const dt=Math.min(.04,(now-last)/1000)||.016;
    last=now;
    time+=dt;
    since+=dt;
    if(time>lookAt){
      lookAt=time+1.6+Math.random()*2.9;
      drift=Math.random()*1.5-.8;
    }
    if(time>blinkAt+.21) blinkAt=time+2.1+Math.random()*3.7;
    if(time>=next&&!held&&!sleeping&&!still) {
      const pool=["wave","lean","stretch","hop","laugh","lean","sleep"];
      play(pool[Math.floor(Math.random()*pool.length)]);
    }
    const duration=lengths[motion]||1;
    const u=since/duration;
    const envelope=(name,inTime=.24,outTime=.26)=>motion===name?
      ease(u/inTime)*ease((1-u)/outTime):0;
    const wave=envelope("wave"), laugh=envelope("laugh"), stretch=envelope("stretch");
    const lean=envelope("lean"), hop=motion==="hop"?u:2;
    const cursor=!still&&time-lastAim<3.8;
    const follow=exp(-max(0,time-scrollAt)*2.6);
    const curiousNow=curious?ease((time-hovered)/.36):0;
    const gaze=cursor?cursorX:still?-.35:drift;
    const gazeY=follow*scrollLook+(1-follow)*(cursor?cursorY:still?0:-.12+sin(time*1.93)*.24);
    const flight=max(0,1-((hop-.46)/.23)**2);
    const spring=motion==="settle"?max(0,sin(since*13)*exp(-since*5.4)):0;
    const drowse=sleeping?1:envelope("sleep");
    const targets={
      gaze, gazeY, look:gaze*(.68+.32*lean),pitch:gazeY*.63+lean*.72,
      tilt:curiousNow*.86+lean*.83+wave*.36+sin(time*1.95)*.14+drift*.24,
      wave, reach:stretch, peek:max(lean,curiousNow), hang:held?1:0,
      wobble:held?flick+.34*sin((time-lastGrab)*5):0,
      swing:sin(time*1.46)*.46 + wave*.44,
      breath:sin(time*2.2)*(1+drowse),
      step:sin(time*5)*wave*.77,
      grin:laugh+wave*.13+curiousNow*.18+flight*.37, laugh:laugh*sin(since*19),
      drowse, ooh:held?.66:stretch*.76,
      squat:1.25*spring+.72*max(0,1-Math.abs(hop-.145)/.105)+
        max(0,1-Math.abs(hop-.73)/.13)*.81+.22*laugh*(1+sin(since*19)),
      bounce:flight
    };
    flick*=exp(-dt*6);
    for(const [key,target] of Object.entries(targets)) {
      const hz=({gaze:35,gazeY:35,look:12,tilt:9,wobble:12,squat:32,bounce:39,laugh:36,drowse:7})[key]||16;
      if(still||state[key]===undefined) {
        state[key]=still&&!["gaze","look"].includes(key)?0:target;
        speed[key]=0;
        continue;
      }
      const delta=state[key]-target;
      const v=speed[key]+hz*delta;
      const decay=exp(-hz*dt);
      state[key]=target+(delta+dt*v)*decay;
      speed[key]=(speed[key]-dt*hz*v)*decay;
    }
    state.time=still?0:time;
    state.blink=still?0:sin(PI*clamp((time-blinkAt)/.19))**2;
    if(renderer) renderer(state);
    if(!still) frame=requestAnimationFrame(loop);
  }
  function loop(now) {
    if(now-last<1000/32-1) {frame=requestAnimationFrame(loop);return}
    tick(now);
  }
  function run() {if(!frame)frame=requestAnimationFrame(tick)}
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else {last=performance.now();run()}
  });
  reduced.addEventListener("change",run);
  run();
  return {
    choose(i){
      choice=i;
      const atlas=atlases[i===0?3:Math.floor(i/7)];
      atlas.decode().then(()=>{
        if(choice!==i)return;
        renderer=partnerSurface(ctx,atlas,i);
        play("idle");run();
      });
    },
    move(name){sleeping=false;play(name);run()},
    sleep(on){sleeping=on;play("idle");run()},
    size(value){tiny=value;run()},
    scroll(dy){scrollLook=Math.tanh(-dy/52);scrollAt=time},
    hover(value){curious=value;hovered=time},
    watch(x,y){cursorX=Math.tanh(x/165);cursorY=Math.tanh(y/155);lastAim=time},
    grab(dx){
      if(!held){held=true;lastGrab=time;play("idle")}
      flick=min(1,max(-1,flick+dx*.045));
    },
    release(){held=false;play("settle")}
  };
}
