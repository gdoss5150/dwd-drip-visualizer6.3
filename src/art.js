'use strict';

// The four cover illustrations are drawn locally. They aren't previews of generated images.
function modeArt(mode) {
  const defs=[], key=id=>mode+'-'+id, fill=id=>'url(#'+key(id)+')';
  function tone(id,colors,attrs='x2="0%" y2="100%"',tag='linearGradient'){
    defs.push(`<${tag} id="${key(id)}" ${attrs}>${colors.split(' ').map((c,i,l)=>
      `<stop offset="${i/(l.length-1)}" stop-color="#${c}"/>`).join('')}</${tag}>`);
    return fill(id);
  }
  const radial=(id,colors)=>tone(id,colors,'','radialGradient');
  const path=(d,f,extra='')=>`<path d="${d}" fill="${f}" ${extra}/>`;
  const rect=(x,y,w,h,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const circle=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const steel=tone('steel','efeaff 9798c1 161830 303850 ece8ff 74779d');
  const star=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/10})">${path('M0 -13 Q1 -1 11 0 Q1 1 0 13 Q-1 1 -11 0 Q-1 -1 0 -13','#fffced')}</g>`;
  let a='';
  if(mode==='cinematic'){
    a+=rect(0,0,300,250,tone('sky','30134c 992866 f75554 ff9a4f ffcb85 521748 180e2e'));
    a+=circle(174,95,70,tone('sun','fff4bf ffa662 ff575e'));
    a+=repeat(6,i=>rect(102,100+i*8,145,1+0.4*i,'#ed534c'));
    a+=path('M0 92 L21 87 58 102 81 103 116 119 204 101 232 103 279 81 300 79 V175 H0Z','#b33150');
    a+=repeat(37,i=>rect(i*8.4,128-((i*29)%31),10,53,i%2?'#7b2554':'#611d48'));
    const palm=`<path d="M-8 156 Q2 85 -3 0 L2 0 Q9 92 0 156Z"/>${repeat(8,i=>path('M0 0 Q24 -41 63 -11 Q50 -13 46 -10 L38 -14 41 -9 32 -13 36 -8 23 -10 26 -6 Q10 -7 0 4','#211133',`transform="rotate(${-130+i*38}) scale(${i%2?.74:1} 1)"`))}`;
    a+=`<g fill="#211133"><g transform="translate(34 25) rotate(-10)">${palm}</g><g transform="translate(268 58) scale(.75)">${palm}</g><g transform="translate(78 77) scale(.46)">${palm}</g></g>`;
    a+=rect(0,140,300,130,tone('road','7b2854 2e1247 b34264 130f26'));
    a+=repeat(46,i=>rect((i*97)%310,145+i*2,(i*23)%105,1.5,'#ff9970','opacity=".36"'));
    a+=`<g transform="rotate(-5 150 161)">`;
    const tire=(x,y,r)=>circle(x,y,r,'#100f22')+circle(x,y,r*.73,steel)+circle(x,y,r*.59,'#241632')+repeat(16,i=>path(`M${x} ${y} l-1 -${r*.59} 4 0Z`,'#e5cee3',`transform="rotate(${22.5*i} ${x} ${y})"`))+circle(x,y,r*.24,steel);
    a+=path('M4 151 L10 138 95 128 127 96 Q137 89 195 93 L233 121 283 127 294 145 287 178 8 179Z',tone('body','ffd1a4 f97474 602255 290f37 8f245b 321538'));
    a+=path('M105 127 L132 98 Q163 93 183 97 L192 123Z M189 97 L199 98 226 121 201 122Z',tone('glass','190e2b 4a1838 be4c50'));
    a+=path('M10 138 L99 126 228 122 280 128 175 142Z',tone('hood','fa926b 9a3068 371c52'));
    a+=path('M10 140 L176 144 290 134 M14 167 L174 176 289 165 M131 96 L181 94 195 125','none','stroke="#ffd1ad" stroke-width="2.5"');
    a+=tire(202,169,27)+tire(269,160,18);
    a+=path('M9 142 H176 V174 L8 169Z','#130f22')+rect(54,144,78,27,steel)+repeat(20,i=>rect(56+3.7*i,146,2,23,'#161427'));
    for(const x of [12,32,134,154]) a+=rect(x,146,18,13,'#ffc587')+rect(x+2,148,14,9,'#fffddd');
    a+=path('M5 168 L176 175 174 183 7 177Z',steel)+rect(81,170,26,12,'#181320')+star(153,150,13)+star(37,153,9)+'</g>';
  } else if(mode==='candid') {
    a+=rect(0,0,300,250,tone('sky','116080 53d7db c7f8ed 2d81af 14335f'));
    a+=circle(76,75,45,'#aefefe');
    for(let i=0;i<15;i++) a+=rect(i*21,52+((i*91)%85),22,210,i%2?'#205779':'#1e7694','opacity=".78"');
    a+=repeat(54,i=>rect((i*27)%310,60+(i*53)%137,3+(i%9),2,'#7afdf6','opacity=".62"'));
    a+=`<g transform="translate(147 119) rotate(-13)">`;
    a+=rect(-113,-52,226,135,'#091733','rx="11" stroke="#4c92b2" stroke-width="3"');
    a+=rect(-94,-72,44,17,'#12172a','rx="3"')+rect(60,-63,33,12,'#0d2131','rx="5"');
    a+=repeat(14,i=>rect(-92+i*3,-69,1.5,14,'#6686a9'));
    a+=path('M-112 -18 V-52 H-35 L-21 -78 H28 L37 -53 H110 V-18Z',tone('plate','d8ffff 95d9ec 4d859e 163149 88e5eb'));
    a+=rect(-21,-69,48,18,'#11223b','rx="3"')+rect(-16,-67,36,11,'#cfe4ed')+rect(-93,-37,27,11,'#101830','rx="2"');
    a+=rect(69,-43,30,19,'#214968','rx="4"')+rect(72,-41,20,12,'#86fcff')+circle(-76,1,6,'#ff604d');
    a+=circle(7,12,66,'#070e22')+circle(7,12,61,steel)+circle(7,12,58,'#0e1425');
    a+=repeat(72,i=>rect(6.5,-45,1,7,'#5983a4',`transform="rotate(${5*i} 7 12)"`));
    a+=circle(7,12,46,'#070f1c','stroke="#86b6d4" stroke-width="2"')+circle(7,12,40,radial('glass','070d24 102949 016a85 0a1125'));
    a+=circle(7,12,23,'#060e27')+path('M-30 8 Q-26 -32 19 -21 Q-3 -18 -9 -2Z','#8fe7ed','opacity=".76"')+circle(21,29,7,'#d0bbff','opacity=".66"')+star(93,-43,16)+'</g>';
  } else if(mode==='vogue') {
    a+=rect(0,0,300,250,tone('back','ffcda3 ffa066 d34537 64142c'));
    a+=circle(157,106,105,tone('sun','fff2bd fed18b ff734b'));
    a+=path('M0 198 L94 161 Q131 143 119 119 Q77 78 121 36 Q181 0 204 52 Q212 65 209 77 L225 101 Q226 105 214 106 L216 113 212 117 215 121 209 124 Q212 142 196 141 L174 139 Q162 152 195 166 L274 203 300 260 H0Z',tone('face','581b25 a4352d 301427 150e25'));
    a+=path('M93 122 Q52 124 57 84 Q32 54 69 30 Q72 4 108 13 Q128 -8 154 13 Q193 10 210 50 Q188 47 180 58 Q158 59 152 84 L129 121Z','#170f22');
    a+=circle(66,65,47,'#181024')+circle(107,41,45,'#181024')+circle(146,37,38,'#181024');
    a+=path('M145 56 Q158 27 196 39 M65 106 Q33 102 30 66 M82 72 Q99 38 145 27','none','stroke="#732036" stroke-width="3"');
    a+=path('M165 72 L226 67 220 89 Q185 113 170 80 L138 79 138 74Z','#130e20','stroke="#f9a069" stroke-width="2"');
    a+=path('M179 75 L201 71 181 90Z M206 71 L210 71 191 93Z','#fc957b','opacity=".52"');
    a+=path('M190 115 L210 111 217 114 211 117 216 121 204 122Z','#fd5144');
    a+=path('M0 241 L13 193 102 147 166 193 194 162 285 201 300 250Z','#2b142a');
    a+=path('M61 177 L93 139 163 193 116 183 148 238Z M191 161 L252 184 206 188 210 241 165 194Z','#b73439');
    a+=circle(137,89,9,'#fbd479')+circle(138,123,30,'none','stroke="#fda657" stroke-width="7"')+circle(138,123,30,'none','stroke="#fff5b3" stroke-width="2"')+star(116,145,13)+star(207,68,10);
  } else {
    a+=rect(0,0,300,250,radial('space','ebbbff b57dfc 5723ab 150f42'));
    a+=repeat(44,i=>circle(i*79%301,i*121%213,0.5+i%4/3,'#fff5fd','opacity=".72"'));
    a+=circle(148,104,92,'none','stroke="#ffa1fb" stroke-width="1.4"')+circle(148,104,106,'none','stroke="#ffc2fb" opacity=".6"');
    a+=path('M-5 173 L98 130 253 130 310 180 V260 H-5Z',tone('land','ffcaff 9f3fed 210e48'));
    a+=repeat(31,i=>path(`M149 121 L${(i-15)*38+150} 254`,'none','stroke="#341d77" stroke-width="1.3"'))+repeat(9,i=>rect(0,140+i*i*1.7,300,1,'#542086'));
    const chrome=tone('chrome','ffdaff b696ff 4933a2 130e49 ce8aff ffeaff 8fe8ff 461d9b d880f9 fff6ff','x1="25%" x2="50%" y2="100%"');
    a+=circle(150,99,71,chrome)+path('M79 95 Q110 48 159 84 Q205 121 220 75 Q221 10 154 58 Q91 71 79 95', '#2e1468','opacity=".8"');
    a+=path('M80 97 Q118 45 162 84 Q204 118 221 78 Q207 128 156 91 Q121 60 80 102Z','#ffeeff');
    a+=`<ellipse cx="150" cy="100" rx="127" ry="35" fill="none" stroke="${chrome}" stroke-width="9" transform="rotate(-26 150 100)"/>`;
    a+=circle(45,60,20,chrome)+circle(239,128,25,chrome)+star(171,30,13)+star(84,104,12)+star(243,61,14);
  }
  return `<svg aria-hidden="true" viewBox="0 0 300 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${a}</svg>`;
}
