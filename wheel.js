
const zodiacPaths=[
'M-10 -2C-14 -11 -5 -14 -2 -7Q0 -2 0 11Q0 -2 2 -7C5 -14 14 -11 10 -2',
'M-10 -10C-7 -10 -7 -4 0 -4S7 -10 10 -10M0 -4A7.5 7.5 0 1 0 .1 -4',
'M-10 -10Q0 -6 10 -10M-10 10Q0 6 10 10M-5 -8Q-3 0 -5 8M5 -8Q3 0 5 8',
'M10 -6Q-4 -13 -10 -3C-12 3 -1 3 -3 -3Q-4 -7 -9 -5M-10 6Q4 13 10 3C12 -3 1 -3 3 3Q4 7 9 5',
'M-6 0A4 4 0 1 0 -5.9 0Q-12 -11 -2 -11C14 -11 -4 10 6 10Q9 10 10 7',
'M-12 -7Q-9 -11 -8 -6V6M-8 -5Q-3 -15 -2 -6V6M-2 -5Q3 -15 4 -6V4Q4 9 10 10M4 -1C12 -11 15 2 1 11',
'M-11 8H11M-11 3H-4A7 7 0 1 1 4 3H11',
'M-12 -6Q-10 -12 -8 -6V7M-8 -5Q-3 -14 -2 -6V7M-2 -5Q3 -14 4 -6V4Q4 12 11 6L11 3M8 4L11 3 13 6',
'M-9 10L10 -9M0 -9H10V1M-9 -2L2 9',
'M-12 -7Q-9 -12 -7 -5L-5 3Q-2 -12 2 -10C4 -6 -2 9 7 8A4 4 0 1 0 3 4Q-2 10 -6 11',
'M-11 0L-6 -6 -3 -2 2 -7 5 -3 11 -8M-11 8L-6 2 -3 6 2 1 5 5 11 0',
'M-8 -10Q1 0 -8 10M8 -10Q-1 0 8 10M-10 0H10'
];
const plKeys=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','asc','mc'];
const plNames=['太阳','月亮','水星','金星','火星','木星','土星','天王星','海王星','冥王星','上升','天顶'];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const coord=(a,r)=>[Math.sin(a*Math.PI/180)*r,-Math.cos(a*Math.PI/180)*r].map(x=>+x.toFixed(3))
const circ=(r,w=.9,o=1,d='',c='#e3bd7e')=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-dasharray="${d||'none'}"/>`;
const rot=(angle,inset,str)=>`<g transform="rotate(${angle}) translate(0,${-inset})">${str}</g>`;
const burst=(r,fill='#ffdf9d')=>`<path d="M0 -10Q.7 0 7 0Q.7 0 0 10Q-.7 0 -7 0Q-.7 0 0 -10" transform="scale(${r/10})" fill="${fill}"/>`;
const sym=(i,size=1)=>`<path transform="scale(${size})" d="${zodiacPaths[i]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const glyph=i=>`<svg class="icon" viewBox="-14 -14 28 28" aria-hidden="true">${sym(i)}</svg>`;
function wheel(s){
 const wax=s.phase<180,cut=Math.abs(Math.cos(s.phase*Math.PI/180))*64;
 const shadow=`M0 -64A64 64 0 0 ${wax?0:1} 0 64 A${cut.toFixed(3)} 64 0 0 ${(s.illum<.5)===wax?0:1} 0 -64Z`;
 let x=87;const rand=()=>((x=(x*16807)%2147483647)/2147483647);
 const W=`<svg viewBox="-280 -280 560 560" xmlns="http://www.w3.org/2000/svg" class="wheel" aria-hidden="true">
 <defs>
 <radialGradient id="atmos"><stop stop-color="#c9ae64" stop-opacity=".32"/><stop offset=".53" stop-color="#0d3438" stop-opacity=".28"/><stop offset=".87" stop-color="#031920" stop-opacity=".65"/><stop offset="1" stop-color="#1f6161" stop-opacity=".01"/></radialGradient>
 <linearGradient id="brass" x2=".9" y2=".5"><stop stop-color="#aa7441"/><stop offset=".32" stop-color="#ffe8a5"/><stop offset=".63" stop-color="#c29757"/><stop offset="1" stop-color="#ffdc8e"/></linearGradient>
 <radialGradient id="orb" cx=".29" cy=".26" r=".76"><stop stop-color="#fffbe5"/><stop offset=".32" stop-color="#ffeab4"/><stop offset=".78" stop-color="#d39d56"/><stop offset="1" stop-color="#84561d"/></radialGradient>
 <radialGradient id="light"><stop stop-color="#ffd481" stop-opacity=".76"/><stop offset=".36" stop-color="#f5bf58" stop-opacity=".31"/><stop offset=".78" stop-color="#e5ae62" stop-opacity=".08"/><stop offset="1" stop-color="#d49140" stop-opacity="0"/></radialGradient>
 <clipPath id="disc"><circle r="64"/></clipPath></defs>
 <circle r="255" fill="url(#atmos)"/>
 ${many(240,i=>`<circle cx="${(rand()-.5)*560}" cy="${(rand()-.5)*526}" r="${rand()*1.2}" fill="#ffeac7" opacity="${.2+rand()*.8}"/>`)}
 ${many(15,i=>rot(i*23+5,155+rand()*122,burst(2+rand()*5)))}
 ${circ(243,.7,.73)}${circ(251,.5,.58,'1 4')}${circ(232,1.5,1,'','url(#brass)')}${circ(228,.75,.8)}
 ${circ(213,1,.92)}${circ(210,.6,.75)}${circ(166,1.4,1,'','url(#brass)')}${circ(162,.7)}${circ(152,.6,.8,'1 4')}
 ${many(360,i=>rot(i,228,`<path d="M0 1V${i%10===0?14:i%5===0?10:5}" stroke="#ffda96" stroke-width="${i%5===0?1.25:.7}" opacity="${i%5===0?1:.72}"/>`))}
 ${many(12,i=>rot(30*i,166,`<path d="M0 0V-44" stroke="#d3aa6b" stroke-width=".8"/><path d="M-3 -22L0 -29 3 -22 0 -15Z" fill="#d9b375"/><circle cy="-66" r="3" fill="#f7d797"/>`))}
 ${many(12,i=>{let a=255-i*30;return rot(a,188,`<g transform="rotate(${-a})" color="#ffe0a0">${sym(i,1.1)}</g>`)})}
 ${many(4,i=>rot(i*90,236,`<path d="M0 -37L7 -7 28 0 7 7 0 24 -7 7 -28 0 -7 -7Z" fill="#0c3032" stroke="#f7cb85"/><circle r="26" fill="url(#light)"/>${burst(30)}<circle r="4" fill="#fff5c9"/>`))}
 ${many(4,i=>rot(i*90+45,243,`<circle r="19" fill="url(#light)"/>${burst(13)}<circle r="2" fill="#fff"/>`))}
 ${circ(140,.8,.66)}${circ(108,.6,.75)}${circ(102,.6,.7,'2 4')}
 ${many(3,i=>`<ellipse rx="157" ry="85" transform="rotate(${60*i+30})" fill="none" stroke="#ffdf98" stroke-width=".7" opacity=".61"/>`)}
 ${many(12,i=>rot(30*i,139,burst(i%3?5:10)))}
 ${many(144,i=>rot(i*2.5,73,`<path d="M0 0V-${(i%12?i%3?9:18:51)+Math.round(rand()*13)}" stroke="#ffcf80" opacity="${i%3?.6:.98}" stroke-width="${i%3?.75:1.3}"/>`))}
 ${[s.sun,s.moon,s.venus,s.mars,s.jupiter,s.saturn].map((v,i)=>rot(270-v,[140,126,108,152,145,112][i],`<circle r="${i?17:29}" fill="url(#light)"/><circle fill="url(#orb)" stroke="#ead098" stroke-width=".6" r="${[10,7,5,4,8,6][i]}"/>${i===5?'<ellipse rx="11" ry="3" fill="none" stroke="#eecf8a" transform="rotate(23)"/>':''}`)).join('')}
 <circle r="129" fill="url(#light)"/>${circ(72,1,.93)}${circ(68,.6,.98)}
 <g clip-path="url(#disc)" transform="rotate(14)"><image x="-65" y="-65" width="130" height="130" href="moon.webp"/><path d="${shadow}" fill="#041d25" opacity=".91"/></g>${circ(64,1,.95)}
 </svg>`;
 return W;
}
function chartSvg(s,hasTime,selected=-1){
 const start=hasTime?s.asc:0, angle=v=>270+start-v;
 const positions=plKeys.slice(0,10).map((key,i)=>({a:angle(s[key]),i}));
 const used=[];
 for(const obj of positions){
    let r=174;
    while(used.some(u=>Math.abs(u.r-r)<31&&Math.cos((obj.a-u.a)*Math.PI/180)>.966))r-=34;
    obj.r=r;used.push(obj)
 }
 let links='';
 for(let a of used)for(let b of used)if(a.i<b.i){
    let diff=Math.abs(((a.a-b.a+540)%360)-180), color=Math.abs(90-diff)<5||diff>174?'#db8877':Math.abs(diff-120)<6||Math.abs(diff-60)<4?'#71ccbf':'';
    if(color)links+=`<path d="M${coord(a.a,99)}L${coord(b.a,99)}" stroke="${color}" stroke-width="1.6" opacity=".69"/>`
 }
 return `<svg class="chart" viewBox="-263 -263 526 526" role="img" aria-label="黄道十二星座与行星落点">
 ${circ(247,1.4)}${circ(241,.7)}${circ(201,1)}${circ(195,.6,.7)}${circ(99,.7,.8)}
 ${many(180,i=>rot(angle(i*2),201,`<path d="M0 0v${i%5?4:9}" stroke="#ddbb7c" opacity=".75"/>`))}
 ${many(12,i=>rot(angle(i*30),201,'<path d="M0 0v-40" stroke="#977b52"/>')+rot(angle(i*30+15),220,`<g transform="rotate(${-angle(i*30+15)})" color="#f7d59c">${sym(i,1.22)}</g>`))}
 ${hasTime?many(12,i=>rot(270-i*30,99,`<path d="M0 0V-96" stroke="#e4c58c" opacity="${i%3?.36:1}"/>`)+rot(255-i*30,84,`<text dy=".35em" text-anchor="middle" fill="#bdb9a9" font-size="14" transform="rotate(${i*30-255})">${i+1}</text>`)):''}
 ${links}
 ${used.map(({a,i,r})=>rot(a,r,`<path d="M0 0V${r-195}" stroke="#eccd8a" stroke-width=".85"/><circle cy="${r-195}" r="2.75" fill="#ffdf9f"/><circle r="15" fill="${selected===i?'#f0d79a':'#0b282c'}" stroke="${selected===i?'#fbddb0':'#8f8660'}"/><text transform="rotate(${-a})" text-anchor="middle" dy=".35em" font-size="18" fill="${selected===i?'#051c22':'#ffe8b9'}">${'日月水金火木土天海冥'[i]}</text>`)).join('')}
 </svg>`
}

