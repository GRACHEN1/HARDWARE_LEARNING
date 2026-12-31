const blue = "#268dba",
  orange = "#eb772c",
  green = "#099b84",
  steel = "#8298a3";
function engineering(el, key) {
  const defs = {
    magpath: [
      "局部磁路 · 径向气隙沿圆周展开",
      ["齿宽 mm",1.3,2.3,1.7,.1],
      ["轭厚 mm",3.5,6,4.6,.1]
    ],
    slewtrace: [
      "正弦输出 · 只限制最大斜率",
      ["频率 kHz",10,400,100,5],
      ["输出峰值 V",.1,3,2,.1],
      ["SR / (V/µs)",.1,10,1,.1]
    ],
    reject: [
      "抑制比与 ADC 码差 · 虚线为半码",
      ["引脚 CMRR / dB",60,130,100],
      ["纹波频点 PSRR / dB",20,100,40],
      ["误差通路增益",1,50,20]
    ],
    settling: [
      "2 V 阶跃 · 噪声增益 21 · 12 位 ADC",
      ["GBW / MHz",5,100,20],
      ["SR / (V/µs)",1,40,10],
      ["采样窗口 / µs",.25,4,1,.05]
    ],
    carriers: [
      "行星轮系 · 齿数 18 / 27 / 72",
      ["太阳轮转角 °",0,720,360,3],
      ["固定件 0 齿圈 / 1 架",0,1,0]
    ],
    strainwave: [
      "谐波 · 固定刚轮 202 齿，柔轮 200 齿",
      ["波发生器转角 °",0,720,180,5]
    ],
    pinwheel: [
      "摆线 · 11 针与 10 瓣的等效节圆",
      ["偏心轴转角 °",0,720,180,3]
    ],
    airgap: [
      "两种气隙的上半剖面 · 局部磁通方向",
      ["盘外半径 mm",35,70,55],
      ["有效盘面数",1,2,2],
      ["平均切应力 kPa",1,20,8]
    ],
    turns: [
      "磁链与转速 · 母线 40 V，4 对极",
      ["每相串联匝数",48,144,80,8],
      ["最高转速 r/min",250,4000,500,50],
      ["起步转矩 N·m",.2,1.5,.758,.002]
    ],
    coreloss: [
      "4 对极 · 齿部与轭部的铁耗分量",
      ["电机转速 r/min",0,4000,1500,25],
      ["齿部磁密 T",.6,1.9,1.4,.05],
      ["轭部磁密 T",.5,1.6,1,.05]
    ],
    channel: ["N 沟道增强型 MOSFET · 表面反型", ["栅源电压 V", 0, 10, 5, 0.1]],
    arm: ["重力矩与力臂", ["仰角 °", 0, 90, 0], ["末端质量 kg", 0, 4, 2, 0.1]],
    jacobian: [
      "双连杆静力分析",
      ["肩角 °", -20, 100, 15],
      ["肘角 °", -120, 120, 40],
    ],
    bearing: [
      "悬伸载荷与支反力",
      ["跨距 mm", 25, 100, 40],
      ["悬伸 mm", 10, 90, 80],
      ["外力 N", 50, 500, 200],
    ],
    beam: [
      "悬臂梁 · 端部变形",
      ["截面高度 mm", 10, 40, 20],
      ["臂长 mm", 200, 600, 400],
      ["端力 N", 5, 60, 20],
    ],
    twist: [
      "齿隙与扭转刚度",
      ["空程 °", 0, 0.2, 0.08, 0.01],
      ["刚度 N·m/rad", 1000, 10000, 4000, 100],
    ],
    planet: ["行星减速 · 固定内齿圈", ["太阳轮转角 °", 0, 1800, 270, 5]],
    system: [
      "系统接口与反馈路径",
      ["机械功率 W", -500, 500, 240, 5],
      ["双向效率 %", 60, 100, 85],
    ],
    bus: ["电阻预充与主回路"],
    precharge: [
      "电阻预充 · 54.6 V / 2200 µF",
      ["电阻 Ω", 10, 120, 47],
      ["恒流负载 mA", 0, 300, 0, 10],
    ],
    regen: [
      "制动回馈 · 理想电容储能",
      ["初始电压 V", 40, 54.6, 48, 0.1],
      ["回馈能量 J", 0, 10, 4.42, 0.01],
      ["母线电容 µF", 500, 10000, 2200, 100],
    ],
    lc: [
      "串联 LC 的阶跃响应",
      ["串联电感 mH", 0.2, 5, 1, 0.1],
      ["母线电容 µF", 500, 5000, 2200, 100],
    ],
    soft: [
      "斜率限制与电流限制",
      ["斜坡时间 ms", 5, 50, 20],
      ["限流 A", 0.5, 3, 1.1, 0.1],
      ["负载 A", 0, 1, 0.5, 0.1],
    ],
    adc: [
      "双向电流采样 · 3.3 V / 12 bit",
      ["电流 A", -20, 20, 9.5, 0.1],
      ["增益 V/V", 10, 60, 20],
    ],
    timing: [
      "通信、采样与装载",
      ["装载时差 µs", 0, 500, 120, 5],
      ["电频率 Hz", 50, 1500, 500],
    ],
    heat: [
      "一阶等效热网络",
      ["损耗 W", 1, 25, 9],
      ["热阻 K/W", 1, 9, 4, 0.1],
      ["环境温度 °C", 15, 65, 35],
    ],
    wheel: [
      "差速移动底盘",
      ["左轮 m/s", -2, 2, 0.5, 0.05],
      ["右轮 m/s", -2, 2, 1, 0.05],
    ],
  };
  if (!defs[key]) return false;
  const [title, ...inputs] = defs[key];
  el.innerHTML =
    `<small>${title}</small><div class="viz"></div>` +
    inputs
      .map(
        ([name, min, max, v, s = 1]) =>
          `<label>${name}<input type="range" min="${min}" max="${max}" step="${s}" value="${v}"><output></output></label>`,
      )
      .join("");
  const fmt = (a, n = 2) => Number(a).toFixed(n),
    rad = Math.PI / 180;
  function draw() {
    let [x, y, z] = Array.from(el.querySelectorAll("input"), (t) => {
      t.nextElementSibling.value = t.value;
      return +t.value;
    });
    let s = "",
      msg = "";
    const path = (d, c = steel, w = 2, dash = "") => {
      s += `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
    };
    const line = (a, b, c, d, col, w, dash) =>
      path(`M${a} ${b}L${c} ${d}`, col, w, dash);
    const rect = (a, b, w, h, c, r = 5) => {
      s += `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
    };
    const circle = (a, b, r, c) => {
      s += `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`;
    };
    const text = (a, b, t, c = "currentColor", f = 15) => {
      s += `<text x="${a}" y="${b}" fill="${c}" text-anchor="middle" font-size="${f}">${t}</text>`;
    };
    const box = (a, b, t, c = blue, w = 115) => {
      rect(a - w / 2, b - 19, w, 38, c);
      text(a, b + 5, t, "white", 15);
    };
    const arrow = (a, b, c, d, col = orange) => {
      line(a, b, c, d, col, 2.6);
      let u = Math.atan2(d - b, c - a);
      for (let i of [-1, 1])
        line(
          c,
          d,
          c - 10 * Math.cos(u + 0.47 * i),
          d - 10 * Math.sin(u + 0.47 * i),
          col,
          2.6,
        );
    };
    function plot(fn, X, Y, unit, timelabel, other, ref) {
      path("M65 26V208H536");
      for (let i = 1; i <= 4; i++) {
        let h = 208 - 42 * i;
        line(65, h, 536, h, steel, 1, "2 6");
        text(34, h + 4, fmt((Y * i) / 4, Y < 10 ? 2 : 1), "currentColor", 13);
      }
      text(64, 229, key === "adc" ? "−20 A" : "0");
      text(454, 229, timelabel);
      text(70, 16, unit);
      for (let [f, col] of [
        [other, orange],
        [fn, blue],
      ])
        if (f)
          path(
            Array.from(
              { length: 151 },
              (_, i) =>
                (i ? "L" : "M") +
                (65 + (471 * i) / 150) +
                " " +
                (208 - (168 * f((i * X) / 150)) / Y),
            ).join(""),
            col,
            3,
          );
      el.point = { fn, X, Y };
      if (ref)
        line(
          65,
          208 - (168 * ref) / Y,
          536,
          208 - (168 * ref) / Y,
          orange,
          2,
          "6 5",
        );
    }
    switch (key) {
      case "channel": {
        rect(26, 96, 508, 126, "#e2c5b0", 8);
        rect(27, 96, 117, 63, "#709dbf");
        rect(416, 96, 117, 63, "#709dbf");
        rect(127, 75, 306, 21, "#a7e2d7", 1);
        rect(127, 44, 306, 30, "#435769", 3);
        text(280, 32, "G · " + fmt(x, 1) + " V");
        text(82, 83, "S · 0 V");
        text(477, 83, "D · 0.1 V");
        text(85, 135, "N⁺", "#102e46");
        text(475, 135, "N⁺", "#102e46");
        text(280, 90, "SiO₂", "#124b40", 13);
        let dep = Math.min(1, x / 2.5);
        rect(144, 96, 272, dep * 49, "#f4dbc6", 1);
        if (x > 2.5) rect(144, 96, 272, 3 + 1.6 * (x - 2.5), blue, 0);
        for (let i = 0; i < 16; i++) {
          if (i < x * 1.6) {
            text(144 + i * 18, 65, "+", "white");
            if (x > 2.5)
              s +=
                '<circle class="carrier" cx="' +
                (149 + i * 17) +
                '" cy="100" r="2.6" fill="#fff"/>';
          }
        }
        for (let i = 0; i < 12; i++) {
          circle(153 + i * 23, 111 + dep * 45, 4, "#c4774b");
        }
        if (x > 2.5) {
          arrow(180, 129, 380, 129, blue);
          text(280, 125, "电子运动", "#154970", 13);
        }
        text(
          280,
          183,
          x > 2.5
            ? "表面形成电子反型层"
            : x > 0
              ? "空穴离开表面 · 耗尽"
              : "表面未形成强反型沟道",
          "#563729",
        );
        text(280, 209, "P 型体区 · B 与 S 等电位", "#563729");
        msg =
          "平面单元示意，假设 VTH = 2.5 V。" +
          (x <= 2.5
            ? "未达到强反型条件，仍可能存在亚阈值电流。"
            : `白点表示电子由源极漂移至漏极，约定漏极电流方向相反。过驱动电压 ${fmt(x - 2.5)} V。${x <= 2.6 ? "漏端可能夹断。" : "小 VDS 下形成连续沟道。"}`);
        break;
      }
      case "arm":
      case "jacobian": {
        let j = key === "jacobian",
          a = x * rad,
          b = j ? (x + y) * rad : a,
          L = j ? 93 : 101,
          ox = j ? 252 : 130,
          oy = j ? 167 : 220;
        if (j) {
          oy = 135;
          L = 60;
        }
        let u = ox + L * Math.cos(a),
          v = oy - L * Math.sin(a),
          p = u + L * Math.cos(b),
          q = v - L * Math.sin(b);
        line(ox - 50, oy, ox + 260, oy, steel, 1, "5 4");
        line(ox, oy, u, v, blue, 15);
        line(u, v, p, q, j ? green : blue, 15);
        circle(ox, oy, 15, steel);
        circle(ox, oy, 7, "white");
        circle(u, v, 9, orange);
        circle(p, q, 10, "#354858");
        line(p, q, p, oy, orange, 1, "4 4");
        arrow(p, q, p, q + 51);
        if (!j) arrow(u, v, u, v + 36);
        text(76, 38, j ? "肩轴 → 肘轴" : "仰角 " + x + "°");
        text(464, 40, j ? "19.62 N ↓" : fmt(y * 9.81) + " N ↓", orange);
        if (j)
          msg = `肩轴 ${fmt(19.62 * 0.2 * (Math.cos(a) + Math.cos(b)))} N·m　肘轴 ${fmt(19.62 * 0.2 * Math.cos(b))} N·m　det J = ${fmt(0.04 * Math.sin(y * rad), 4)} m²`;
        else
          msg = `保持力矩 ${fmt((y + 0.6) * 9.81 * 0.4 * Math.cos(a))} N·m　转动惯量 ${fmt(0.16 * (y + 0.4), 3)} kg·m²`;
        break;
      }
      case "bearing": {
        const B = 85 + 2.3 * x,
          P = B + 2.3 * y;
        line(35, 120, P, 120, steel, 15);
        for (let a of [85, B]) {
          rect(a - 14, 97, 28, 46, blue);
          circle(a, 120, 7, "white");
        }
        arrow(85, 144, 85, 153 + (55 * ((z * y) / x)) / 1800);
        arrow(B, 98, B, 88 - (56 * z * (1 + y / x)) / 2300, green);
        arrow(P, 90 - (55 * z) / 500, P, 107);
        text(85, 82, "A");
        text(B, 166, "B");
        text(P, 25, z + " N");
        text((B + 85) / 2, 232, "b = " + x + " mm");
        text((B + P) / 2, 192, "e = " + y + " mm");
        msg = `RA = ${fmt((-z * y) / x, 1)} N　RB = ${fmt(z * (1 + y / x), 1)} N　合力 ${z} N`;
        break;
      }
      case "beam": {
        let I = (30 * x ** 3) / 12,
          d = (z * y ** 3) / (3 * 69000 * I),
          mx = Math.min(150, 86 / d);
        rect(34, 41, 25, 146, steel);
        line(59, 100, 59 + y * 0.75, 100, steel, 1, "5 4");
        path(
          `M59 100 Q${59 + y * 0.375} 100 ${59 + y * 0.75} ${100 + mx * d}`,
          blue,
          x / 2,
        );
        arrow(59 + y * 0.75, 26, 59 + y * 0.75, 85 + mx * d);
        text(420, 35, "挠度放大 " + fmt(mx, 1) + " 倍");
        text(280, 221, "L = " + y + " mm");
        msg = `端部挠度 ${fmt(d, 3)} mm　根部名义应力 ${fmt((6 * z * y) / (30 * x * x))} MPa`;
        break;
      }
      case "twist": {
        let k = 1800 / Math.PI / y,
          M = k + x / 2;
        path("M50 120H510M280 15V225");
        for (let i of [-1, 1])
          line(
            280 + (200 * (-k + (i * x) / 2)) / M,
            207,
            280 + (200 * (k + (i * x) / 2)) / M,
            33,
            i == 1 ? orange : blue,
            3,
          );
        text(81, 24, "转矩 ±10 N·m");
        text(467, 148, "扭转角 →");
        msg = `单向弹性角 ${fmt(k, 3)}°　弹性位移 ${fmt(4000 / y)} mm　换向空程 ${fmt(400 * x * rad)} mm　合计 ${fmt(400*x*rad+4000/y)} mm`;
        break;
      }
      case "magpath": {
        const bt=.58*Math.PI*60/(48*.95*x),by=174/(2*.95*y*20);
        const w=x*21,h=y*7;
        rect(30,35,258,h,steel,0);
        for(const cx of [92,226]){
          rect(cx-w/2,35,w,106,steel,0);
          rect(cx-33,132,66,9,steel,0);
          for(const a of [-1,1])rect(cx+a*(w/2+11)-8,82,16,40,orange,3);
        }
        rect(36,194,246,26,steel,0);
        rect(39,160,106,34,blue,1);rect(173,160,106,34,green,1);
        text(58,183,"N","white",17);text(259,183,"S","white",17);
        const level=35+h/2;
        path("M92 207V"+level+"H226V207Z","#152f4a",3);
        arrow(92,180,92,125,"#152f4a");
        arrow(139,level,182,level,"#152f4a");
        arrow(226,122,226,178,"#152f4a");
        arrow(175,207,132,207,"#152f4a");
        text(157,23,"定子轭 · 磁通横向返回");
        text(159,154,"气隙","currentColor",12);
        text(424,46,"有效叠长 19 mm");
        text(424,94,"齿部 "+fmt(bt)+" T",blue,19);
        text(424,137,"轭部 "+fmt(by)+" T",green,19);
        text(424,183,"橙色为槽内导体",orange);
        text(424,214,"下方为转子背铁");
        msg="局部磁路示意，只画一条闭合路径。每极约 174 µWb，按对称分流，每侧轭约 87 µWb。齿宽改变时槽空间也会变化。";
        break;
      }
      case "slewtrace": {
        const need=2*Math.PI*x*y/1000,du=z*1000/(x*240);
        let v=0,ref="",out="";
        for(let i=-720;i<=480;i++){
          const ideal=y*Math.sin(i*Math.PI/120);
          v+=Math.max(-du,Math.min(du,ideal-v));
          if(i<0)continue;
          const pen=(i?"L":"M")+(i+43)+" ";
          ref+=pen+(129-72*ideal/y);
          out+=pen+(129-72*v/y);
        }
        line(43,129,525,129,steel,1);
        text(123,26,"指令正弦",blue);text(394,26,"受限输出",orange);
        path(ref,blue,3);path(out,orange,2.5,"5 4");
        text(280,232,"两个周期 · "+fmt(2000/x,1)+" µs");
        msg="最大需求 "+fmt(need,3)+" V/µs，SR 极限频率 "+fmt(1000*z/(2*Math.PI*y),1)+" kHz。"+(z<need?"过零附近首先受限。":"此模型能跟随，仍需校核失真、带宽与输出电流。");
        break;
      }
      case "reject": {
        const code = 3.3/4096, cm = z * 10**(-x/20)/code, ps = z * .02 * 10**(-y/20)/code;
        const at = v => 92 + 63 * (Math.log10(v) + 4);
        for(let i=-4;i<=3;i++){
          const h=at(10**i);
          line(h,36,h,180,steel,1,"3 4");
          text(h,201,10**i,"currentColor",12);
        }
        for(const [v,h,name,col] of [[cm,70,"共模",green],[ps,145,"电源",blue]]){
          text(46,h+4,name);
          rect(92,h-6,Math.max(1,at(v)-92),12,col);
          circle(at(v),h,7,col);
          text(204,h-17,fmt(v,v<.01?5:3)+" 码"+(v>.5?" · 超出":" · 满足"),col);
        }
        line(at(.5),20,at(.5),180,orange,2,"5 4");
        text(280,228,"输出误差 / LSB · 每格十倍");
        msg="共模按 1 V 变化，电源按 20 mV 峰峰值。相应抑制下限为 "+fmt(20*Math.log10(2*z/code),1)+" dB 和 "+fmt(20*Math.log10(.04*z/code),1)+" dB。";
        break;
      }
      case "settling": {
        const slew=2/y, tail=21*Math.log(2*8192/3.3)/(2*Math.PI*x);
        const scale=445/Math.max(z,slew+tail);
        text(155,38,"压摆 "+fmt(slew,3)+" µs",orange);
        text(399,38,"线性建立 "+fmt(tail,3)+" µs",blue);
        rect(48,83,slew*scale,34,orange,1);
        rect(48+slew*scale,83,tail*scale,34,blue,1);
        line(48,146,513,146);
        line(48+scale*z,59,48+scale*z,158,green,3,"6 4");
        text(280,186,"采样于 "+fmt(z)+" µs · 总估算 "+fmt(slew+tail,3)+" µs");
        text(280,221,z>=slew+tail?"估算有余量，仍需实测":"估算时间超过可用窗口",z>=slew+tail?green:orange);
        msg="闭环带宽约 "+fmt(x/21,3)+" MHz，残差目标 0.403 mV。两段时间为保守筛选估计，未计过冲和过载恢复。";
        break;
      }
      case "carriers": {
        const c=y?0:x/5,r=y?-x/4:0,p=c-(x-c)*2/3;
        const tick=(a,b,R,t,col)=>line(a,b,a+R*Math.sin(t*rad),b-R*Math.cos(t*rad),col,4);
        circle(132,121,112,steel);circle(132,121,100,"#eaf0f4");
        tick(132,121,111,r,steel);
        circle(132+106*Math.sin(r*rad),121-106*Math.cos(r*rad),4,"#172a42");
        for(let j=0;j<3;j++){
          const u=(c+120*j)*rad,a=132+62.5*Math.sin(u),b=121-62.5*Math.cos(u);
          circle(a,b,37.5,green);circle(a,b,33,"#d9f3ed");
          line(132,121,a,b,orange,5);tick(a,b,31,p,green);circle(a,b,5,orange);
        }
        circle(132,121,25,blue);tick(132,121,20,x,"white");
        text(399,37,y?"固定架 · 齿圈输出":"固定齿圈 · 架输出");
        [["太阳轮",x,blue],["行星架",c,orange],["行星轮自转",p,green],["齿圈",r,"currentColor"]].forEach(([label,a,col],j)=>text(399,79+39*j,label+"  "+fmt(a,1)+"°",col,17));
        msg="相对机壳的累计角度，顺时针为正。"+(y?"固定架时齿圈反向，速比幅值 4。":"固定齿圈时架同向，速比 5。");
        break;
      }
      case "strainwave": {
        const a=x*rad,t=-a/100,b=t-a;
        const R=1/Math.hypot(Math.cos(b)/97,Math.sin(b)/74);
        circle(130,121,108,steel);circle(130,121,99,"#f1f6fb");
        s+='<g transform="translate(130 121) rotate('+x+')"><ellipse rx="96" ry="73" stroke="'+green+'" stroke-width="6" fill="#d3eee7"/><ellipse rx="83" ry="60" fill="#eff5fa" stroke="'+orange+'" stroke-width="5"/></g>';
        for(const sign of [-1,1]){
          line(130,121,130+sign*92*Math.cos(a),121+sign*92*Math.sin(a),orange,3);
          circle(130+sign*99*Math.cos(a),121+sign*99*Math.sin(a),8,orange);
        }
        line(130,121,130+R*Math.cos(t),121+R*Math.sin(t),green,2,"3 4");
        circle(130+R*Math.cos(t),121+R*Math.sin(t),6,green);
        circle(130,121,11,steel);
        text(399,22,"柔轮材料点 · 角位移放大 10 倍");
        line(362,113,483,113,steel,2,"4 5");
        arrow(362,113,362+84*Math.cos(10*t),113+84*Math.sin(10*t),green);
        text(399,151,"实际输出 "+fmt(-x/100,2)+"°",green,18);
        text(399,181,"橙点 · 长轴两端啮合区",orange);
        text(399,213,"绿点 · 同一个柔轮齿",green);
        msg="等效运动示意，顺时针为正。啮合区转过 "+x+"°，柔轮相对刚轮退了 "+fmt(x/180,2)+" 个齿距。";
        break;
      }
      case "pinwheel": {
        const a=x*rad,t=-a/10,dx=8*Math.cos(a),dy=8*Math.sin(a),u=129+dx,v=120+dy;
        circle(129,120,108,steel);circle(129,120,99,"#edf5fa");
        for(let j=0;j<11;j++)circle(129+94*Math.cos(j*2*Math.PI/11),120+94*Math.sin(j*2*Math.PI/11),6,steel);
        circle(u,v,80,green);circle(u,v,77,"#d4f1e9");
        for(let j=0;j<6;j++){
          const h=41*Math.cos(t+j*Math.PI/3),k=41*Math.sin(t+j*Math.PI/3);
          circle(u+h,v+k,14,green);circle(u+h,v+k,12.5,"#f4f9fb");
          circle(129+h,120+k,4.5,blue);
        }
        line(u+60*Math.cos(t),v+60*Math.sin(t),u+79*Math.cos(t),v+79*Math.sin(t),green,6);
        line(129,120,u,v,orange,4);circle(129,120,3,blue);circle(u,v,3,orange);
        text(390,29,"单个销孔 · 局部放大");
        circle(391+dx*4,111+dy*4,53,green);circle(391+dx*4,111+dy*4,50,"#eef8fc");
        circle(391,111,18,blue);line(391,111,391+4*dx,111+4*dy,orange,3);
        circle(391+4*dx,111+4*dy,4,orange);
        text(390,218,"蓝色输出销 · 绿色盘孔");
        msg="顺时针为正。橙点 C 绕中心 O 走 "+x+"°，绿色刻线与输出销组反向转 "+fmt(x/10,1)+"°。右图以销心为参考，橙线长度恒为 e。";
        break;
      }
      case "airgap": {
        const radial=2*Math.PI*.04**2*.03*z*1000;
        const axial=y*2*Math.PI*z*1000*((x/1000)**3-.025**3)/3;
        text(135,22,"径向 · 圆柱面"); text(415,22,"轴向 · 环形盘面");
        for(const start of [22,301])line(start,191,start+233,191,steel,2,"7 4");
        rect(51,51,167,32,blue);
        rect(51,118,167,64,green);
        text(135,73,"定子","white");text(135,153,"转子","white");
        for(const xx of [77,134,191])arrow(xx,115,xx,86);
        const top=191-2*x, h=141-top;
        rect(324,top,45,h,green);rect(402,top,40,h,blue);
        if(y===2) rect(475,top,45,h,green);
        arrow(371,top+h/2,399,top+h/2);
        if(y===2)arrow(445,top+h/2,473,top+h/2);
        text(425,168,"内径 50 mm",steel,13);
        text(135,223,"圆柱 "+fmt(radial)+" N·m",green,17);
        text(417,223,"圆盘 "+fmt(axial)+" N·m",green,17);
        msg="蓝色定子，绿色转子，虚线为轴线。圆盘有效半径 "+fmt(2*(x**3-25**3)/(3*(x*x-625)),1)+" mm。圆柱气隙半径 40 mm，铁长 30 mm。";
        break;
      }
      case "turns": {
        const psi=x/6000, kt=6*psi, I=z/kt,E=Math.sqrt(1.5)*4*y*Math.PI/30*psi;
        text(280,27,"磁链 "+fmt(psi*1000,2)+" mWb · 转矩常数 "+fmt(kt,3)+" N·m/A");
        for(const [v,cap,yy,name,unit] of [[I,10,88,"起步相峰值"," A"],[E,40/Math.sqrt(2),178,"空载线电压有效值"," V"]]){
          const width=365/Math.max(cap,v);
          text(265,yy-13,name+"  "+fmt(v+1e-10)+unit+"  /  上限 "+fmt(cap)+unit);
          rect(71,yy,365,15,"#b5c7cd");
          rect(71,yy,width*v,15,v>cap?orange:green);
          line(71+width*cap,yy-7,71+width*cap,yy+21,blue,3);
          text(494,yy+13,v>cap?"超出":"通过",v>cap?orange:green);
        }
        msg="两个工况分别筛选。"+(I>10?"起步电流超限。":"")+(E>40/Math.sqrt(2)?"空载已超出理想线性调制范围。":"高速带载还需计入电阻和电感压降。");
        break;
      }
      case "coreloss": {
        const f=x/15;
        const losses=(B,m)=>[.012*f*B**2,.00004*f*f*B**2,.0006*(f*B)**1.5].map(v=>v*m);
        const teeth=losses(y,.24), back=losses(z,.16), sum=a=>a.reduce((s,v)=>s+v,0);
        const peak=Math.max(.25,sum(teeth),sum(back)),colors=[green,orange,blue];
        text(280,28,"电频率 "+fmt(f,1)+" Hz · 合计 "+fmt(sum(teeth)+sum(back),3)+" W");
        for(const [data,name,yy] of [[teeth,"齿部",70],[back,"轭部",136]]){
          let u=80;text(41,yy+18,name);
          data.forEach((v,j)=>{let w=v*340/peak;rect(u,yy,w,26,colors[j],0);u+=w});
          text(483,yy+18,fmt(sum(data),3)+" W");
        }
        ["磁滞","经典涡流","附加"].forEach((v,i)=>{circle(91+151*i,208,6,colors[i]);text(148+151*i,213,v)});
        msg="两条共用刻度，最长一条为 "+fmt(peak,3)+" W。只计算正弦基波，未计铜耗、谐波和机械损耗。";
        break;
      }
      case "planet": {
        function gear(a, b, r, t, c, n) {
          circle(a, b, r, c);
          circle(a, b, r * 0.74, "#e1edf0");
          line(
            a,
            b,
            a + r * 0.82 * Math.cos(t),
            b + r * 0.82 * Math.sin(t),
            orange,
            4,
          );
          circle(a, b, 4, steel);
          for (let i = 0; i < n; i++) {
            let u = t + (i * 2 * Math.PI) / n;
            circle(a + r * Math.cos(u), b + r * Math.sin(u), 2, c);
          }
        }
        circle(280, 121, 114, steel);
        circle(280, 121, 103, "#edf2f3");
        let t = (x * rad) / 5;
        for (let i = 0; i < 3; i++) {
          let a = 280 + 63.75 * Math.cos(t + (i * 2 * Math.PI) / 3),
            b = 121 + 63.75 * Math.sin(t + (i * 2 * Math.PI) / 3);
          line(280, 121, a, b, orange, 8);
          gear(a, b, 37, t - ((x * rad - t) * 2) / 3, green, 27);
        }
        gear(280, 121, 24.5, x * rad, blue, 18);
        text(80, 88, "太阳轮 18 齿");
        text(474, 123, "行星轮 27 齿");
        text(92, 175, "内齿圈 72 齿");
        msg =
          "行星架转角 " +
          fmt(x / 5, 1) +
          "°　速比 5∶1。圆周点表示齿数，橙线标示自转方向。";
        break;
      }
      case "system":
      case "bus": {
        if (key === "system") {
          for (let i = 0; i < 2; i++) {
            if (x)
              arrow(
                (x > 0 ? 163 : 201) + 170 * i,
                58,
                (x > 0 ? 201 : 163) + 170 * i,
                58,
              );
            if (i === 0) arrow(163, 177, 201, 177, green);
          }
          ["电池与配电", "关节逆变器", "电机与负载"].forEach((t, i) =>
            box(97 + 170 * i, 58, t, orange, 128),
          );
          ["主机轨迹", "电流环与 PWM", "位置与电流"].forEach((t, i) =>
            box(97 + 170 * i, 177, t, green, 128),
          );
          arrow(267, 154, 267, 81, green);
          arrow(437, 79, 437, 154, green);
          path("M437 197V222H267V197", green, 2, "5 4");
          text(
            127,
            113,
            "电池 " +
              Number((x >= 0 ? (x * 100) / y : (x * y) / 100).toFixed(1)) +
              " W",
          );
          text(
            453,
            113,
            "损耗 " +
              fmt(Math.abs((x >= 0 ? (x * 100) / y : (x * y) / 100) - x), 1) +
              " W",
            orange,
          );
          msg =
            "橙色为功率通路，绿色为控制与测量。减速发电时，功率方向可反转。";
        } else if (key === "bus") {
          path(
            "M44 108H143V48H212M263 48H403V108H516V152M44 108V207H516V166M493 152H539M493 166H539",
          );
          path("M143 108V148H174M214 148H403V108", orange, 3);
          line(174, 148, 214, 148, orange, 4);
          circle(174, 148, 4, orange);
          circle(214, 148, 4, orange);
          line(212, 48, 255, 24, steel, 3);
          box(305, 148, "R 预充", orange, 98);
          circle(44, 154, 24, blue);
          text(44, 159, "±", "white", 20);
          text(238, 76, "主开关断开");
          text(194, 124, "Kpre");
          text(471, 95, "母线电容");
          arrow(230, 148, 249, 148);
          msg =
            "预充状态。主触点断开，预充支路导通。接管前核对残余压差，接管后核对主通路反馈。";
        }
        break;
      }
      case "precharge": {
        let end = 54.6 - (x * y) / 1000,
          t = x * 2.2,
          goal = 54.6 * 0.95;
        plot(
          (u) => end * (1 - Math.exp(-u / t)),
          1000,
          60,
          "V",
          "1000 ms",
          null,
          goal,
        );
        msg =
          "橙线为 95% 目标。" +
          (end > goal
            ? "到达用时 " + fmt(-t * Math.log(1 - goal / end), 1) + " ms"
            : "负载过大，无法达到目标") +
          "，初始电阻电流 " +
          fmt(54.6 / x) +
          " A。";
        break;
      }
      case "regen": {
        let v = (u) => Math.sqrt(x * x + (2 * u * 1e6) / z);
        plot(v, y, Math.max(60, v(y) * 1.05), "V", y + " J", null, 55);
        msg =
          "终值 " +
          fmt(v(y)) +
          " V　55 V 前可吸收 " +
          fmt(((55 ** 2 - x * x) * z) / 2e6, 3) +
          " J" +
          (v(y) > 55 ? " · 已越过示例上限" : "");
        break;
      }
      case "lc": {
        let t = 2 * Math.PI * Math.sqrt(x * y * 0.001);
        plot(
          (u) => 48 * (1 - Math.cos((2 * Math.PI * u) / t)),
          t,
          100,
          "V",
          fmt(t) + " ms",
          null,
          48,
        );
        msg =
          "橙线为 48 V 输入。电流峰值 " +
          fmt(48 * Math.sqrt((y * 0.001) / x)) +
          " A，首次电压峰值出现在 " +
          fmt(t / 2) +
          " ms。";
        break;
      }
      case "soft": {
        let rate = Math.max(0, Math.min(12 / x, y - z));
        plot(
          (u) => Math.min(12, u * rate),
          80,
          14,
          "V",
          "80 ms",
          (u) => Math.min(12, (u * 12) / x),
        );
        msg =
          "橙色为指令，蓝色为实际。" +
          (rate
            ? "启动需要 " + fmt(12 / rate) + " ms"
            : "负载达到限流点，无法建立输出。");
        break;
      }
      case "adc": {
        let val = 1.65 + x * 0.005 * y;
        plot(
          (u) => Math.max(0, Math.min(3.3, 1.65 + (u - 20) * 0.005 * y)),
          40,
          3.6,
          "V",
          "−20 至 +20 A",
        );
        circle(
          65 + (471 * (x + 20)) / 40,
          208 - (168 * Math.max(0, Math.min(3.3, val))) / 3.6,
          6,
          orange,
        );
        msg = `理想输出 ${fmt(val, 3)} V　ADC 码 ${Math.max(0, Math.min(4095, Math.round((val * 4096) / 3.3)))}${val < 0 || val >= 3.3 ? " · 超出输入范围" : ""}`;
        break;
      }
      case "timing":
        text(280,29,"两个节点接收同一条指令");
        line(75,52,75,200,steel,2,"4 4");
        for (const [node,t,h,c] of [["A",0,90,green],["B",x,159,blue]]) {
          const start=75+t*0.86;
          text(32,h,node);
          path("M75 "+h+"H"+start+"v-24H533",c,3);
          circle(start,h-24,5,c);
          text(280,h+23,node+" 装载时刻  "+t+" µs",c);
        }
        text(280,225,"相对时间 0 ～ 500 µs");
        msg = "对应电角偏差 " + fmt(0.00036 * y * x) + "°";
        break;
      case "heat":
        plot(
          (u) => z + x * y * (1 - Math.exp(-u / (60 * y))),
          1800,
          z + x * y + 5,
          "°C",
          "1800 s",
        );
        msg =
          "热容 60 J/K　时间常数 " +
          60 * y +
          " s　稳态温度 " +
          fmt(z + x * y, 1) +
          " °C";
        break;
      case "wheel": {
        let w = (y - x) / 0.5,
          v = (x + y) / 2;
        rect(195, 65, 170, 110, "#c2d1d7");
        for (let i of [-1, 1]) {
          rect(265 + i * 90, 83, 30, 74, "#49616d");
          arrow(
            280 + i * 90,
            120,
            280 + i * 90,
            120 - 50 * (i < 0 ? x : y),
            orange,
          );
        }
        arrow(280, 120, 280, 120 - 50 * v, green);
        text(280, 227, "轮距 0.50 m · 俯视");
        msg = `中心速度 ${fmt(v)} m/s　偏航角速度 ${fmt(w)} rad/s　${w ? "转弯半径 " + fmt(Math.abs(v / w)) + " m" : "无偏航"}`;
        break;
      }
    }
    el.querySelector(".viz").innerHTML =
      `<svg viewBox="0 0 560 245" role="img" aria-label="${title}">${s}</svg><div>${msg}</div>`;
  }
  el.oninput = draw;
  draw();
  return true;
}
