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
const circuits = {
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
  hot: board('LM5069 正电源热插拔控制的限流及计时',255,
    wire('M29 60H619M100 60V86H219V124M255 60V124M380 79V124M469 60V124H413M570 60V126M570 174V207M310 162V174M310 222V228')+
    box(126,41,85,'Rs',ink)+box(309,41,142,'CSD19536KTT',ink)+
    box(207,124,231,'LM5069')+cap(310,198)+cap(570,150)+gnd(310,228)+gnd(570,207)+
    pin(100,60)+pin(255,60)+pin(469,60)+pin(570,60)+text(79,32,'18–30 V')+text(576,32,'输出')+
    text(154,112,'检测压差',green)+text(344,107,'GATE',green)+text(493,107,'OUT',green)+text(212,204,'TIMER · 150 nF')+text(504,156,'330 µF'),
    '输入取样电阻和串联调整管由控制器监测。比较 TIMER 与输出爬升，图中略去分压和功率设定支路。')
};
module.exports = key => {
  if (!Object.hasOwn(circuits,key)) throw new Error('Unknown circuit '+key);
  return circuits[key];
};
