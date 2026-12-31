// Reduced circuits for the bench examples. Unitless coordinates share a 660-wide viewBox.
const green = 'var(--green)', ink = 'var(--ink)', muted = 'var(--muted)', copper = '#c47729';
const wire = (d,c=ink,w=2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const text = (x,y,label,c=ink) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="middle">${label}</text>`;
const pin = (x,y,c=green) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
const box = (x,y,w,label,c=green) => `<rect x="${x}" y="${y}" width="${w}" height="38" rx="6" fill="var(--card)" stroke="${c}" stroke-width="2"/>`+text(x+w/2,y+25,label,c);
const cap = (x,y) => wire(`M${x} ${y-24}v19m-15 0h30m0 10h-30m15 0v19`);
const gnd = (x,y) => wire(`M${x-14} ${y}h28m-21 6h14m-10 6h6`);
const board = (title,h,body,caption) =>
  `<figure class="drawing"><div><svg viewBox="0 0 660 ${h}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg></div><figcaption>${caption}</figcaption></figure>`;
// Oriented two-terminal symbols. Local +x runs from anode to cathode.
const symbol = (x,y,angle,body) => `<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
const diode = (x,y,angle=0,zener=false) => symbol(x,y,angle,
  wire("M-23 0H-12M-12 -12L12 0 -12 12ZM12 0H23"+(zener?"M6 -18L12 -13V13L18 18":"M12 -14V14"),copper,2.6));
const resistor = (x,y,angle=90) => symbol(x,y,angle,wire("M-30 0H-18M-18 -8H18V8H-18ZM18 0H30"));
const flow = (x,y,angle=0) => symbol(x,y,angle,wire("M-20 0H20L11 -6M20 0L11 6",green,3));
// D/S labels fix orientation. Gate is below the channel, body diode above it.
const fet = (x,y,type,sourceLeft) => {
  const rightward = type === "P" ? !sourceLeft : sourceLeft;
  return symbol(x,y,0,
    wire("M-60 0H-29V16M29 16V0H60M-38 16H-18M-10 16H10M18 16H38M-49 0V-39H-23M23 -39H49V0")+
    diode(0,-39,rightward?0:180)+pin(-49,0)+pin(49,0)+
    wire("M-35 24H35M0 24V48",green,3)+text(17,47,"G",green)+
    text(-29,-8,sourceLeft?"S":"D")+text(29,-8,sourceLeft?"D":"S"));
};
const outBranch = (y,bottom) => {
  const mid=(bottom+y)/2;
  return wire(`M490 ${y}H604V${mid-30}M604 ${mid+30}V${bottom}H48M520 ${y}V${mid-24}M520 ${mid+24}V${bottom}`)+
    pin(520,y)+pin(520,bottom)+cap(520,mid)+resistor(604,mid)+
    text(485,mid+5,"Cout")+text(575,mid+5,"RL")+text(564,y-16,"OUT")+text(47,bottom-12,"0 V");
};
const circuits = {
  shuntAmp: board('5 mΩ 低边电流检测，差分增益 20，噪声增益 21',362,
    wire("M84 46V136M84 196V284M84 106H168M228 106H350M84 226H168M228 226H350M267 106V89M267 29V19H230M267 226V305H357M417 305H505V166M474 166H550")+
    resistor(84,166)+resistor(198,106,0)+resistor(198,226,0)+resistor(267,59)+resistor(387,305,0)+
    wire("M350 66L474 166 350 266Z",green,3)+text(368,113,"＋",green)+text(368,232,"−",green)+
    text(395,170,"U1")+text(397,82,"3.3 V")+wire("M398 86V105M398 227V253")+gnd(398,253)+
    pin(84,106)+pin(84,226)+pin(267,106)+pin(267,226)+pin(505,166)+gnd(84,284)+
    text(82,29,"负载回流")+flow(53,73,90)+text(34,76,"I",green)+
    text(118,94,"V₁")+text(118,214,"V₂")+text(133,171,"5 mΩ")+
    text(198,89,"R₁  1 kΩ")+text(198,210,"R₃  1 kΩ")+text(212,64,"R₂  20 kΩ")+
    text(387,334,"R₄  20 kΩ")+text(172,24,"基准 1.65 V",green)+
    box(550,147,92,"ADC")+text(551,127,"0.65～2.65 V",green)+text(583,212,"12 位 · 3.3 V"),
    '从分流器两端各引一根取样线。正电流沿箭头流动，V₁ 高于 V₂。R₂ 接基准，R₄ 从输出回到反相端。图中未画去耦、ADC 隔离网络与基准缓冲。'),

  surge: board('24 V 支路的浪涌分流与持续过压切断',321,
    wire("M44 64H319M457 64H490M104 64V159M104 205V288M209 64V93M209 153V214M209 274V288M209 173H309M388 83V148")+
    outBranch(64,288)+box(319,45,138,"高侧开关")+
    diode(104,182,-90,true)+resistor(209,123)+resistor(209,244)+
    pin(104,64)+pin(104,288)+pin(209,64)+pin(209,173)+pin(209,288)+
    text(59,46,"IN")+text(63,188,"TVS",copper)+text(270,128,"110 kΩ")+text(266,250,"10 kΩ")+
    box(309,148,123,"过压检测")+wire("M309 186V229H432V186",green)+text(370,215,"基准 2.5 V",green)+
    text(265,196,"采样")+text(425,120,"关断",green)+flow(73,118,90)+flow(71,247,90),
    'TVS 接在开关前方，浪涌回流就近返回输入端。分压器也接在开关前方，切断之后还能监视输入。开关右边的 Cout 仍可单独向负载放电。'),
  tripP: board('12 V 支路用 PNP 抬高 PMOS 栅极',356,
    wire("M42 82H322M442 82H490M84 82V90M84 150V163H194M133 163V178M133 238V260M133 306V326M231 82V123L194 146M194 134V189M194 177L231 200H388V130M300 82V111M300 171V200M388 200V232M388 292V326")+
    fet(382,82,"P",true)+outBranch(82,326)+
    wire("M388 130H382",green)+wire("M211 128L201 142 218 140Z",green,3)+
    resistor(84,120)+resistor(133,208)+diode(133,283,-90,true)+resistor(300,141)+resistor(388,262)+
    pin(84,82)+pin(133,163)+pin(231,82)+pin(300,82)+pin(300,200)+pin(388,200)+pin(388,326)+pin(133,326)+
    text(58,64,"IN")+text(382,23,"Q1 · PMOS")+text(44,127,"RBE")+text(174,119,"Q2 · PNP")+
    text(245,124,"E")+text(177,156,"B")+text(247,192,"C")+
    text(80,215,"RB")+text(70,289,"13 V",copper)+text(351,157,"10 kΩ")+text(327,268,"4.7 kΩ")+
    flow(261,224)+text(229,266,"过压时向 G",green)+text(229,289,"提供电流",green),
    '输入过高时，稳压管反向导通，基极电流经 RB 和稳压管流向地。Q2 从发射极向集电极供电流，抬高 Q1 栅压。这里 Q1 的源极在左，体二极管阻止输入绕过关断的沟道。'),
  seriesD: board('串联二极管的供电和返回路径',206,
    wire("M48 72H235M281 72H490")+diode(258,72)+outBranch(72,176)+
    text(62,52,"IN")+text(258,36,"D1",copper)+text(215,98,"A")+text(302,98,"K")+
    flow(151,49)+flow(410,49)+flow(154,152,180)+text(292,142,"正接时的常规电流",green),
    'D1 的竖线一侧是阴极 K。沿绿色箭头走一圈，电流从 IN 经 D1 和负载回到电源负端。输出电容有残压时，先比较 A、K 两端的电位。'),
  reverseP: board('高侧 PMOS 防反接，漏极接输入',290,
    wire("M48 95H202M322 95H490M262 143V185H381V181M381 95V135M262 165V188M262 248V262")+
    fet(262,95,"P",false)+outBranch(95,262)+pin(381,95)+pin(262,185)+pin(262,262)+
    diode(381,158,-90,true)+resistor(262,218)+text(62,77,"IN")+text(262,28,"Q1 · PMOS")+
    flow(143,71)+text(427,162,"ZD1",copper)+text(343,224,"R1 · 下拉")+
    text(120,157,"D → S 先充电",copper)+text(120,190,"G 由 R1 拉低",green),
    '橙色上支路是 Q1 自带的体二极管。ZD1 的阴极接源极，阳极接栅极，用来限制负栅源电压。G 对地电压低时，仍需看 S 的电位才能判断沟道状态。'),
  antiSeries: board('共源背靠背 NMOS 两个体二极管从公共源极指向两端',301,
    wire("M42 99H140M260 99H400M520 99H618M200 147V171H556V181M460 147V171M330 99V161a10 10 0 0 1 0 20V241H556M330 241V252M267 171V271H277")+
    fet(200,99,"N",false)+fet(460,99,"N",true)+pin(330,99)+pin(267,171)+
    text(200,30,"Q1 · NMOS")+text(460,30,"Q2 · NMOS")+text(330,83,"S 共点",green)+
    text(60,80,"IN")+text(601,80,"OUT")+text(225,192,"共栅",green)+
    box(277,252,181,"浮动栅极驱动")+
    wire("M502 171V188M502 234V241")+diode(502,211,-90,true)+
    resistor(556,211)+pin(330,241)+pin(460,171)+pin(502,171)+pin(502,241)+text(603,215,"RGS")+text(158,276,"驱动以 S 共点为参考",green),
    '两只管的源极相连，体二极管的阴极分别朝 IN 和 OUT。驱动撤销时，RGS 释放栅电荷。右侧稳压管限制正栅压，图中省略驱动供电与检测端。'),
  buck48: board('LM5146 同步降压主回路',245,
    wire('M28 46H255V206H28M255 126H356M436 126H600M77 46V102M77 150V206H535V187M535 126V139',ink)+
    box(203,60,104,'Q1 · 22 mΩ')+box(203,151,104,'Q2 · 10 mΩ')+
    wire('M356 126q10-38 20 0q10-38 20 0q10-38 20 0q10-38 20 0')+
    cap(77,126)+cap(535,163)+pin(255,126)+pin(535,126)+pin(77,46)+pin(77,206)+
    text(91,33,'滤波后 VIN')+text(131,130,'CIN')+text(297,119,'SW',green)+text(395,84,'L4 · 6.8 µH',green)+
    text(563,105,'12 V / 8 A')+text(598,170,'C18–22')+text(94,231,'PGND'),
    'LM5146-Q1-EVM12V　沿 SW 找到 L4。左边的本地输入旁路电容与两只管构成高频换流回路。'),
  loop: board('环路注入端 A 与 B 及负反馈通路',248,
    wire('M80 109H540V170H80V109M205 109V49H403V109M540 170V205')+
    box(248,30,112,'交流注入',copper)+box(258,90,92,'Rinj',ink)+box(487,120,106,'上臂',ink)+box(487,184,106,'下臂',ink)+
    wire('M540 222V226')+gnd(540,226)+pin(205,109)+pin(403,109)+pin(540,170)+
    text(159,91,'A · Vout',green)+text(453,91,'B · 取样',green)+text(603,176,'FB')+
    box(102,151,120,'功率级')+box(251,151,89,'PWM')+box(370,151,94,'补偿')+
    text(292,218,'反馈方向　←',muted),'两个通道各测一个节点，参考点相同。沿 B → FB → 补偿 → PWM → 功率级回到 A。'),
  servo: board('TIDA-010956 的 A 相半桥与相线电流检测',263,
    wire('M217 32V226M217 126H602M122 77H165M122 174H165M350 126V180M466 126V180',ink)+
    box(21,57,120,'DRV8162L')+wire('M81 95V174H122',green)+
    box(165,57,104,'上管 × 2')+box(165,155,104,'下管 × 2')+
    box(363,107,90,'0.2 mΩ',copper)+pin(217,126)+pin(350,126)+pin(466,126)+
    text(217,23,'直流母线')+gnd(217,226)+text(269,116,'SW')+text(568,109,'A 相绕组')+
    box(340,180,140,'INA241A3')+wire('M480 199H602M411 218V239',green)+
    text(565,187,'至 ADC',green)+text(523,246,'零点 1.65 V',muted),
    '功率线穿过分流器，细支路独立取样。B 相同构，C 相采用另一条测量链。'),
  kelvin: board('分流器功率焊盘与独立电压取样点',216,
    wire('M38 103H622',copper,10)+box(122,84,131,'焊盘与焊料',copper)+box(407,84,131,'焊盘与焊料',copper)+box(274,84,112,'0.5 mΩ',ink)+
    wire('M97 103V38H563V103',muted)+box(244,19,172,'12.28 mV',muted)+
    wire('M269 103V174H391V103',green)+pin(269,103)+pin(391,103)+box(279,155,102,'10.06 mV')+
    text(63,87,'20 A')+text(580,87,'→')+text(151,181,'独立取样',green),
    '相同的 20 A，比较两种焊盘读数。示意只标取样范围，实际焊盘轮廓随封装变化。'),
  bead: board('电源磁珠与负载侧串联 RC 阻尼',235,
    wire('M42 52H607M316 52V102M316 150V199H490V173M490 125V52')+box(118,33,111,'磁珠',ink)+
    cap(316,126)+cap(490,149)+box(456,72,68,'Rd')+pin(316,52)+pin(490,52)+gnd(316,199)+
    text(67,36,'电源')+text(579,36,'负载')+text(252,131,'10 nF')+text(546,154,'Cd',green)+text(545,199,'可选阻尼',green),
    'Rd 和 Cd 串联后并在负载侧，原去耦电容保留。比较装与不装阻尼支路的扫频结果。'),
  hot: board('LM5069 检测分流压差与输出电压，驱动外置 NMOS',329,
    wire("M35 90H121M181 90H302M422 90H490M92 90V173H156V204M230 90V204M362 138V204M459 90V186H427V204M254 242V254M254 302V308M374 242V308")+
    resistor(151,90,0)+fet(362,90,"N",false)+outBranch(90,308)+
    box(123,204,341,"LM5069")+cap(254,278)+
    pin(92,90)+pin(230,90)+pin(459,90)+pin(254,308)+pin(374,308)+
    text(75,61,"18–30 V")+text(151,65,"Rs")+text(362,25,"CSD19536KTT")+
    text(156,196,"VIN",green)+text(230,196,"SENSE",green)+text(362,196,"GATE",green)+text(429,178,"OUT",green)+
    text(142,282,"TIMER · 150 nF")+text(412,280,"GND")+text(155,140,"检测压差",green),
    '沿 VIN 和 SENSE 两根测量线找到 Rs 两端。GATE 驱动外管，OUT 检测源极电位。右侧 Cout 为 330 µF，另一个电容接 TIMER。省略使能、分压和功率设定等外围支路。')
};
Object.assign(circuits, require('./lesson-circuits.cjs')({
  green,ink,muted,copper,wire,text,pin,box,cap,gnd,board,symbol,diode,resistor,flow,fet
}));
module.exports = key => {
  if (!Object.hasOwn(circuits,key)) throw new Error('Unknown circuit '+key);
  return circuits[key];
};
