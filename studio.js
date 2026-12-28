/* Both downloads are drawn locally, on the preview canvas. */
(()=>{
'use strict';

const $=s=>document.querySelector(s),TAU=2*Math.PI,ivory='#fff2d6',gold='#efcf93';
const serif='"Astral","Songti SC",STSong,"Noto Serif CJK SC",serif';
const brandCN='星帷',brandEN='A S T E R V E I L';
const sans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const accent=['#6921a7','#d96995','#8a9ead','#e88b11','#151a29','#259ebd','#bf3110','#087658','#728bce'];
const light=['#dfbaff','#ffdce5','#f4ffff','#fff1a7','#8292aa','#b8f4ff','#ffab5d','#8be6ac','#fffbe8'];
const deep=['#20063d','#7a2851','#344254','#5e2907','#01030a','#052844','#581102','#013127','#263251'];
const colors=[
 ['星野','#062226','#0b605c','#f4d591','#edfff8'],
 ['暮紫','#211332','#583f83','#f4cb96','#fdecff'],
 ['绯霞','#331923','#8b4254','#ffdcaa','#fff1db']
];
const templates=[[0,8,2,0,5,8],[1,8,2,1,0,8],[2,8,5,2,4,5],[3,6,2,3,4,2],[4,0,2,4,3,4],[5,2,8,5,7,2],[6,3,4,6,3,2],[7,2,3,7,4,2],[8,0,2,8,5,2]];
const validGem=i=>Number.isInteger(i)&&i>=0&&i<stones.length;
const pageSize=9;
let pickerQuery='',pickerGroup='',pickerPage=0;
const sampleCache=new Map();
function beadImage(i){
 if(!window.GemCatalog?.image)return null;
 if(!sampleCache.has(i)){
  const bead=window.GemCatalog.image(i);
  if(!bead)return null;
  if(sampleCache.size>=48)sampleCache.delete(sampleCache.keys().next().value);
  sampleCache.set(i,bead)
 }
 return sampleCache.get(i)
}
const validDraft=d=>d&&Array.isArray(d.beads)&&d.beads.length>=10&&d.beads.length<=32&&d.beads.every(validGem)&&[6,8,10,12,14].includes(d.mm)&&typeof d.name==='string';
let designs=[],initialized=false;

function fillPattern(i,total){
 // Preserve every original arrangement. Additional center stones repeat symmetrically with elemental accents.
 const accents={风:[8,5],水:[8,0],火:[3,4],土:[4,7]};
 const pattern=templates[i]||(()=>{const [a,b]=accents[stones[i][2]]||[8,4];return [i,a,2,i,b,i]})();
 return Array.from({length:total},(_,k)=>pattern[Math.min(k,total-k)%pattern.length])
}
 
const cloneDraft=d=>({name:d.name,mm:d.mm,beads:d.beads.slice()});
let chain={name:'月落星河',mm:10,beads:fillPattern(0,20)};
function init(){
 if(initialized)return;
 const list=read('bracelets',[]);
 designs=Array.isArray(list)?list.filter(validDraft):[];
 if(designs.length){chain=cloneDraft(designs[0]);focusStone(chain.beads[0])}
 initialized=true
}
let selected=0,nextMode=false,history=[],theme=0,nickname='',includeCard=true,renderId=0;
let fates=null;
const n=()=>chain.beads.length;
const index=i=>(i+n())%n();
const inner=()=>((Math.PI*chain.mm*(1/Math.sin(Math.PI/n())-1))/10).toFixed(1);
const spec=()=>`${n()} 颗 · ${chain.mm} mm · 内围约 ${inner()} cm`;
const countList=()=>stones.map((g,i)=>[g[0],chain.beads.filter(j=>i===j).length]).filter(g=>g[1]).sort((a,b)=>b[1]-a[1]);
const chainName=()=>chain.name.trim()||'星石手链';
const imgCache=new Map();
function image(key,source=key){
 if(!imgCache.has(key))imgCache.set(key,new Promise(resolve=>{
  let img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=source
 }));
 return imgCache.get(key)
}
function tarotImage(i){
 if(!imgCache.has('face'+i)){
  const art=cardArt(i).replace('width="100%"','width="540" height="900"');
  return image('face'+i,'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(art))
 }
 return imgCache.get('face'+i)
}
function drawText(c,s,x,y,size,col=ivory,font=serif,w=900,weight=700){
 c.font=`${weight} ${size}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(String(s),x,y,w)
}
function stops(g,colors){for(const [a,col] of colors)g.addColorStop(a,col);return g}
function disc(c,x,y,r,f,stroke=null,width=1){
 c.beginPath();c.arc(x,y,r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,x,y,x2,y2,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function sparkle(c,x,y,r,col){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+1,y,x+.78*r,y);c.quadraticCurveTo(x+1,y,x,y+r);c.quadraticCurveTo(x-1,y,x-.78*r,y);c.quadraticCurveTo(x-1,y,x,y-r);c.fillStyle=col;c.fill()
}
function halo(c,x,y,r,color){disc(c,x,y,r,stops(c.createRadialGradient(x,y,0,x,y,r),[[0,color],[1,color.slice(0,7)+'00']]))}
function rand(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function stars(c,w,h,seed,col,count){
 const random=rand(seed);for(let i=0;i<count;i++){
  const x=random()*w,y=random()*h;c.globalAlpha=.2+random()*.8;
  if(i%21===0)sparkle(c,x,y,4+random()*8,col);else disc(c,x,y,random()*1.65,col)
 }c.globalAlpha=1
}
function roundBox(c,x,y,w,h,r,stroke,fill,width=1){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function cropGem(c,img,i,x,y,r,zoom=1){
 if(!img)return;
 const dw=img.width/3,dh=img.height/3,sw=dw/zoom,sh=dh/zoom;
 c.drawImage(img,dw*(i%3+.5)-sw/2,dh*(Math.floor(i/3)+.5)-sh/2,sw,sh,x-r,y-r,2*r,2*r)
}
function pearl(c,img,i,k,x,y,r){
 
 const canvas=beadImage(i);
 if(canvas){c.drawImage(canvas,x-r,y-r,r*2,r*2);return}
 if(i>=9){
  const tint=stones[i][6];
  disc(c,x,y,r,stops(c.createRadialGradient(x-r*.4,y-r*.43,1,x,y,r),[[0,'#fffce7'],[.18,tint],[.63,tint],[.95,'#101d2f'],[1,tint]]));return
 }
 const random=rand(1531+k*576+i*99);
 
 c.save();c.translate(x,y);c.scale(r/100,r/100);
 disc(c,0,0,100,stops(c.createRadialGradient(-20,-34,1,0,0,103),[[0,light[i]],[.6,accent[i]],[.91,deep[i]],[1,light[i]]]));
 c.clip();c.save();c.rotate(random()*TAU);
 c.globalAlpha=.47;c.globalCompositeOperation='overlay';cropGem(c,img,i,0,0,120,2.0+random()*.6);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 for(let j=0;j<7;j++){
  c.rotate(random()*.35);c.beginPath();const v=random()*180-90;
  c.moveTo(-110,v);c.bezierCurveTo(-25,v-46,50,v+54,104,v);c.lineWidth=random()*9+.8;
  c.strokeStyle=j%3===0?deep[i]+'22':light[i]+(i===4?'10':'24');c.stroke()
 }
 for(let j=0;j<55;j++)disc(c,random()*200-100,random()*200-100,random()*1.8,light[i]+(i===7?'b0':'45'));
 c.restore();
 c.globalCompositeOperation='screen';
 halo(c,23,65,68,i===4?'#99b5cf40':light[i]+'cb');
 halo(c,-27,-34,42,'#ffffff55');c.rotate(-.56);
 const shine=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()};
 shine(3,-61,48,23,'#ffffff36');shine(-1,-65,29,13,'#ffffffe3');shine(46,-43,6,4,'#ffffffbe');
 shine(-44,66,13,4,'#ffffff76');c.lineWidth=2.7;c.strokeStyle='#ffffffe2';c.beginPath();c.arc(0,0,91,1.26*Math.PI,1.58*Math.PI);c.stroke();
 c.restore()
}
function point(k){
 const a=TAU*k/n();return [500+362*Math.sin(a),500-362*Math.cos(a)]
}
function paintSignature(c,x,y,size,col,maxWidth){
 const latin='Georgia,serif',cnSize=Math.round(size*1.15),gap=size*2;
 c.save();
 c.font=`700 ${cnSize}px ${serif}`;const cn=c.measureText(brandCN).width;
 c.font=`400 ${size}px ${latin}`;const en=c.measureText(brandEN).width;
 const width=cn+gap+en,scale=Math.min(1,maxWidth/width);
 c.translate(x,y);c.scale(scale,scale);
 drawText(c,brandCN,-(en+gap)/2,0,cnSize,col,serif,cn+1,700);
 sparkle(c,(cn-en)/2,0,size*.48,col);
 drawText(c,brandEN,(cn+gap)/2,0,size,col,latin,en+1,400);
 c.restore()
}
function paintChain(canvas,img){
 const c=canvas.getContext('2d');c.save();c.scale(canvas.width/1000,canvas.height/1000);
 c.fillStyle='#05191e';c.fillRect(0,0,1000,1000);halo(c,475,400,590,'#15504c');stars(c,1000,1000,3215,gold,290);
 disc(c,500,500,448,null,'#d6ba7938',1.2);
 c.setLineDash([2,10]);disc(c,500,500,463,null,'#ecce9066',2.2);c.setLineDash([]);
 for(let k=0;k<4;k++){let a=TAU*k/4;sparkle(c,500+448*Math.sin(a),500-448*Math.cos(a),23,gold)}
 disc(c,500,500,362,null,'#b59453',6);
 const r=362*Math.sin(Math.PI/n())*.982;
 for(let k=0;k<n();k++){const [x,y]=point(k);halo(c,x+6,y+14,r*1.52,'#00070afa')}
 chain.beads.forEach((i,k)=>{let [x,y]=point(k);pearl(c,img,i,k,x,y,r)});
 const cap=362-r-32;
 disc(c,500,500,cap,null,'#ecc78b33');sparkle(c,500,373,25,gold);
 for(let d of [-1,1])line(c,500+35*d,373,500+112*d,373,gold+'85',1.6);
 drawText(c,chainName(),500,475,60,ivory,serif,cap*1.65);
 drawText(c,`${n()} 颗  /  ${chain.mm} mm`,500,554,34,gold,sans,cap*1.4,400);
 paintSignature(c,500,620,22,gold,cap*1.42);
 c.restore()
}


function fitLines(c,t,max){
 const lines=[];let line='';
 for(const ch of t){
  if(line&&c.measureText(line+ch).width>max&&!/[。！？，”、；：」）]/u.test(ch)){const carry=/[「（“]$/u.test(line)?line.slice(-1):'';lines.push(carry?line.slice(0,-1):line);line=carry}
  line+=ch
 }
 if(line)lines.push(line);return lines
}
function paintMoon(c,img,s,x,y,r,col,bg){
 halo(c,x,y,r*1.7,col+'66');c.save();c.translate(x,y);c.rotate(.17);
 disc(c,0,0,r,col);c.clip();if(img)c.drawImage(img,-r,-r,2*r,2*r);
 const wax=s.phase<180,ratio=Math.cos(s.phase*Math.PI/180);
 c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2,wax);
 for(let j=0;j<=100;j++){const a=Math.PI/2-j*Math.PI/100;c.lineTo((wax?1:-1)*r*Math.cos(a)*ratio,r*Math.sin(a))}
 c.fillStyle=bg+'e6';c.fill();c.restore();disc(c,x,y,r,null,col,1.7)
}
function paintPoster(canvas,data,card,assets){
 const c=canvas.getContext('2d'),[,base,bright,accent,letters]=colors[theme],[bg,moon,img,art]=assets;
 const s=sky(),p=phaseIndex(s),g=stones[data.gem],k=card?Deck[card.id]:null;
 c.fillStyle=base;c.fillRect(0,0,1080,1620);
 if(bg){let w=bg.width*1000/bg.height;c.drawImage(bg,(1080-w)*.55,0,w,1000)}
 c.fillStyle=stops(c.createLinearGradient(0,0,0,1000),[[0,base+'aa'],[.42,bright+(theme?'88':'22')],[.7,base+'58'],[.89,base+'e9'],[1,base]]);c.fillRect(0,0,1080,1000);
 halo(c,540,1275,570,bright+'61');stars(c,1080,1620,Number(data.day.replace(/-/g,'')),accent,310);
 roundBox(c,36,36,1008,1548,37,accent+'a5',null,2);roundBox(c,46,46,988,1528,31,accent+'63');
 for(const x of [76,1004])for(const y of [79,1541])sparkle(c,x,y,19,accent);
 drawText(c,data.day.replaceAll('-','  /  '),540,115,38,accent,'Georgia,serif',820,400);
 const header=nickname.trim()?`${nickname.trim()}的命运卡`:'每日命运卡';
 drawText(c,header,540,213,72,ivory,serif,864);
 const x=540,y=464;
 for(let r of [128,138,167,176])disc(c,x,y,r,null,accent+(r===128?'e8':'9a'),1.5);
 for(let i=0;i<120;i++){
  const a=i*TAU/120,len=i%10?i%5?5:14:22;
  line(c,x+Math.cos(a)*164,y+Math.sin(a)*164,x+Math.cos(a)*(164-len),y+Math.sin(a)*(164-len),accent+'b8',2);
  if(i%30===0)sparkle(c,x+Math.cos(a)*177,y+Math.sin(a)*177,22,accent)
 }
 paintMoon(c,moon,s,x,y,114,accent,base);
 for(const [xx,title,val] of [[210,'太阳',signName(s.sun)],[870,'月亮',signName(s.moon)]]){
  sparkle(c,xx,y-88,16,accent);drawText(c,title,xx,y-19,31,accent,sans,220,400);drawText(c,val,xx,y+40,46,ivory,serif,230)
 }
 c.shadowColor='#001318';c.shadowBlur=14;
 drawText(c,`${phaseNames[p]}  ·  ${data.title}`,540,719,44,ivory,serif,870);c.shadowBlur=0;
 const focus=String(data.focus||phases[p][2]).trim();let size=38,lines=[];
 do{c.font=`${size}px ${sans}`;lines=fitLines(c,focus,820);if(lines.length<=3||size<=28)break;size-=2}while(true);
 const clauses=focus.match(/[^，。！？；]+[，。！？；]?/gu);
 if(clauses?.length===lines.length&&clauses.every(v=>c.measureText(v).width<857))lines=clauses;
 else {
  const target=c.measureText(focus).width/lines.length+size*.85;
  const balanced=fitLines(c,focus,Math.min(850,target));
  if(balanced.length===lines.length)lines=balanced
 }
 const dy=Math.min(58,193/lines.length);
 lines.forEach((v,j)=>drawText(c,v,540,868+(j-(lines.length-1)/2)*dy,size,letters,sans,872,400));
 for(let d of [-1,1])line(c,540+30*d,996,540+411*d,996,accent+'96',1.4);
 sparkle(c,540,996,19,accent);
 const left=card?322:540,right=card?758:540;
 if(card){
  line(c,540,1056,540,1422,accent+'6e',1.2);
  c.save();c.translate(left,1167);if(card.rev)c.rotate(Math.PI);
  if(art)c.drawImage(art,-81,-135,162,270);else sparkle(c,0,0,77,accent);c.restore();
  drawText(c,`${k.name} · ${card.rev?'逆位':'正位'}`,left,1368,38,ivory,serif,390);
  drawText(c,k[card.rev?'down':'up'].split('｜')[0],left,1432,35,accent,sans,390,400)
 }
 
 halo(c,right,1176,200,g[6]+'72');
 if(data.gem<9&&img){
  c.save();c.globalCompositeOperation='screen';cropGem(c,img,data.gem,right,1176,145);c.restore()
 }else{
  disc(c,right,1176,129,null,accent+'6e',1.5);disc(c,right,1176,136,null,accent+'50',1);
  sparkle(c,right+129,1176,15,accent);sparkle(c,right-129,1176,15,accent);
  pearl(c,img,data.gem,0,right,1176,117)
 }
 
 drawText(c,g[0]+' · '+g[2]+'元素',right,1368,38,ivory,serif,396);
 drawText(c,g[3],right,1432,35,accent,sans,390,400);
 paintSignature(c,540,1524,27,accent,760)
}


const act=(op,v='')=>`data-studio="${op}" data-sv="${v}"`;

function stoneSwatch(i,small=false){
 const color=stones[i][6];
 const fallback=`--st-b:${accent[i]||color};--st-d:${deep[i]||'#101c28'};--st-l:${light[i]||'#f5f3ef'}`;
 const px=small?44:96;
 return `<span class="st-gem" style="${fallback}" aria-hidden="true"><canvas width="${px}" height="${px}" data-st-bead="${i}"></canvas></span>`
}
function mountSwatches(scope){
 if(!scope?.querySelectorAll)return;
 scope.querySelectorAll('canvas[data-st-bead]:not([data-painted])').forEach(canvas=>{
  const pearl=beadImage(Number(canvas.dataset.stBead));
  if(!pearl)return;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(pearl,0,0,canvas.width,canvas.height);
  canvas.dataset.painted='true'
 })
}
const groups=()=>window.GemCatalog?.groups||[...new Set(stones.map(g=>g[7]).filter(Boolean))];
function filterGroups(){
 const counts=new Map();
 for(const g of stones)counts.set(g[7],(counts.get(g[7])||0)+1);
 const used=new Set(chain.beads),loved=new Set(typeof favs==='undefined'?[]:favs);
 const all=[['','全部分类',stones.length],['@chain','本串用料',used.size],['@favs','我的收藏',loved.size],...groups().map(k=>[k,k,counts.get(k)])];
 return all.map(([key,name,count])=>`<option value="${esc(key)}" ${pickerGroup===key?'selected':''}>${esc(name)}${count!=null?' · '+count:''}</option>`).join('')
}
function matchingStones(){
 const q=pickerQuery.trim(),fold=v=>String(v||'').toLowerCase().replace(/[\s·-]/g,'');
 const ids=stones.map((g,i)=>i).filter(i=>{
  if(pickerGroup==='@chain'&&!chain.beads.includes(i))return false;
  if(pickerGroup==='@favs'&&(typeof favs==='undefined'||!favs.includes(i)))return false;
  if(pickerGroup&&pickerGroup[0]!=='@'&&pickerGroup!==stones[i][7])return false;
  if(!q)return true;
  if(window.GemCatalog?.match)return window.GemCatalog.match(i,q);
  return [0,1,2,3,7,8].some(pos=>fold(stones[i][pos]).includes(fold(q)))
 });
 if(q){
  const term=fold(q);
  const rank=i=>{
   const [cn,en]=stones[i],aliases=String(stones[i][8]||'').split(/\s+/);
   if(fold(cn)===term)return 0;
   if([en,...aliases].some(v=>fold(v)===term))return 1;
   if(fold(cn).startsWith(term)||fold(en).startsWith(term))return 2;
   return 3
  };
  ids.sort((a,b)=>rank(a)-rank(b))
 }
 return ids
}
function focusStone(i){
 pickerQuery='';pickerGroup='';pickerPage=Math.floor(i/pageSize)
}
function paletteOptions(){
 const ids=matchingStones(),total=ids.length,pages=Math.ceil(total/pageSize);
 pickerPage=Math.max(0,Math.min(pages-1,pickerPage));
 const first=pickerPage*pageSize;
 const nav=pages>1?`<div class="st-pagenav">
 <button aria-label="上一页水晶" ${act('page',-1)} ${pickerPage===0?'disabled':''}>${ic('prev',16)}</button>
 <select id="st-jump" aria-label="切换水晶页码">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${pickerPage===i?'selected':''}>${i+1} / ${pages}</option>`).join('')}</select>
 <button aria-label="下一页水晶" ${act('page',1)} ${pickerPage+1>=pages?'disabled':''}>${ic('next',16)}</button></div>`:'';
 const tiles=ids.slice(first,first+pageSize).map(i=>{
  const t=stones[i],alias=String(t[8]||'').trim().split(/\s+/).find(k=>k.includes(pickerQuery.trim())&&pickerQuery.trim()&&!t[0].includes(pickerQuery.trim()));
  const hint=[t[0],t[1],t[8],t[7],t[3]].filter(Boolean).join(' · ');
  return `<button ${act('replace',i)} aria-label="替换为${esc(t[0])}" aria-pressed="${chain.beads[selected]===i}" title="${esc(hint)}">${stoneSwatch(i)}<span>${esc(t[0])}</span>${alias?`<small>${esc(alias)}</small>`:''}</button>`
 }).join('');
 const empty=pickerGroup==='@favs'&&!pickerQuery.trim()?'还没有收藏，先去水晶图鉴收藏喜欢的水晶。':'没找到匹配的水晶，可以缩短关键词或切换分类。';
 return `<div class="st-resultbar"><span role="status">${total?`共 ${total} 种`:'暂无匹配'}${pickerQuery||pickerGroup?`<button ${act('reset')} class="st-clear">重置</button>`:''}</span>${nav}</div>
 ${total?`<div class="st-palette">${tiles}</div>`:`<div class="st-none"><p>${empty}</p><button ${act('reset')}>查看全部水晶</button></div>`}`
}
function palette(){
 return `<div class="st-find"><input type="search" id="st-search" maxlength="64" autocomplete="off" aria-label="搜索中文、别名或英文" placeholder="中文、别名或英文" value="${esc(pickerQuery)}">
 <select id="st-category" aria-label="水晶分类">${filterGroups()}</select></div>
 <div id="st-results">${paletteOptions()}</div>`
}
function refreshPalette(){
 const results=$('#st-results');if(!results)return;
 const prior=document.activeElement;
 results.innerHTML=paletteOptions();mountSwatches(results);
 if(prior?.id==='st-jump')$('#st-jump')?.focus({preventScroll:true});
 else if(prior?.dataset?.studio==='page'){
  const to=results.querySelector(`[data-studio="page"][data-sv="${prior.dataset.sv}"]:not(:disabled)`)||results.querySelector('#st-jump');
  to?.focus({preventScroll:true})
 }
}
 
function archive(){
 return designs.length?`<section class="st-archive"><h2>我的设计 <small>保存在本机</small></h2><div>${designs.map((d,i)=>`<div class="st-design"><button ${act('load',i)}><span>${d.beads.slice(0,8).map(i=>stoneSwatch(i,true)).join('')}</span><strong>${esc(d.name)}</strong><small>${d.beads.length} 颗 · ${d.mm} mm</small></button><button ${act('remove',i)} class="text-btn" aria-label="删除设计 ${esc(d.name)}">删除</button></div>`).join('')}</div></section>`:''
}
function buttons(){
 return chain.beads.map((id,i)=>{
  const [x,y]=point(i);
  return `<button type="button" class="st-tap" style="left:${x/10}%;top:${y/10}%;width:${72.4*Math.sin(Math.PI/n())}%" ${act('select',i)} aria-pressed="${i===selected}" aria-label="选中第 ${i+1} 颗，${stones[id][0]}" title="${i+1} · ${stones[id][0]}"></button>`
 }).join('')
}
function switcher(what,label,val,min,max){
 const curr=what==='count'?n():chain.mm;
 return `<div class="st-switch"><span>${label}</span><div><button ${act(what,-1)} aria-label="减小${label}" ${curr<=min?'disabled':''}>−</button><b>${val}</b><button ${act(what,1)} aria-label="增大${label}" ${curr>=max?'disabled':''}>+</button></div></div>`
}
function editor(){
 const gem=window.AstroPlus?.stoneIndex?.();
 return `<div class="st-grid">
 <div class="st-left">
  <div id="st-ring"><canvas id="st-bracelet" width="1600" height="1600" role="img" aria-label="${esc(chainName())}，${spec()}"></canvas>${buttons()}</div>
  <div class="st-selection row">
   <button ${act('step',-1)} class="round" aria-label="选中前一颗">${ic('prev',16)}</button>
   <strong aria-live="polite">第 ${selected+1} 颗 · ${stones[chain.beads[selected]][0]}</strong>
   <button ${act('step',1)} class="round" aria-label="选中后一颗">${ic('next',16)}</button>
  </div>
  <div class="st-chosen"><span>${esc(stones[chain.beads[selected]][1])}</span> · ${esc(stones[chain.beads[selected]][3])}</div>
  <div class="st-group"><button ${act('swap',-1)}>向前换位</button><button ${act('swap',1)}>向后换位</button><button ${act('undo')} ${history.length?'':'disabled'}>撤销</button></div>
 </div>
 <div class="st-settings panel">
  <div class="row"><h3>挑选水晶</h3><label class="check"><input id="st-auto" type="checkbox" ${nextMode?'checked':''}>替换后选下一颗</label></div>
  ${palette()}
  <div class="st-group st-modes"><button ${act('random')}>随机配色</button>${validGem(gem)?`<button ${act('guardian',gem)}>${ic('star',16)}本命配色</button>`:'<a href="#guardian">匹配守护水晶</a>'}</div>
  <button class="st-centerstone" ${act('guardian',chain.beads[selected])}>${ic('gem',16)} 以${esc(stones[chain.beads[selected]][0])}为主石重新搭配</button>
  ${validGem(gem)?`<p class="subtle">本命配色以${stones[gem][0]}为主石，保留当前颗数和珠径。</p>`:''}
  <div class="st-pair">${switcher('count','颗数',n(),10,32)}${switcher('diam','珠径',chain.mm+' mm',6,14)}</div>
  <p class="subtle">内围约 ${inner()} cm，按圆珠紧密排列估算，实际尺寸可能有差异。</p>
  <label class="st-name">设计名称<input id="st-name" maxlength="14" value="${esc(chain.name)}" placeholder="为手链取一个名字"></label>
  <div class="actions"><button class="secondary" ${act('save')}>保存设计</button><button class="primary" ${act('download')} disabled>下载效果图</button></div>
 </div>
 </div><div class="st-bom"><b>用料清单</b> ${countList().map(([s,q])=>`<span>${s} × ${q}</span>`).join('')}</div>${archive()}`
}
function bracelet(){init();return `<div class="wrap inside st-wrap">${pageHead('CRYSTAL STUDIO','水晶手链 DIY','点选一颗圆珠，再从水晶库中选择水晶替换。')}<section id="st-editor">${editor()}</section></div>`}
const validCard=c=>c&&Number.isInteger(c.id)&&c.id>=0&&c.id<78;
function discoverFate(){
 fates={...window.fateData()};
 if(!validCard(fates.card)){
  const card=read('studioCard:'+fates.day,null);
  fates.card=validCard(card)?card:null
 }
}
function posterOptions(){
 return `<div class="st-grid st-post-grid">
 <div class="st-post-wrap"><canvas id="st-poster" width="1080" height="1620" role="img" aria-label="${esc(fates.day+' '+fates.title+' '+fates.focus)}"></canvas></div>
 <div class="st-settings panel">
  <div class="st-calendar">${dateBar()}</div>
  <label class="st-name">卡片署名<input id="st-nickname" maxlength="12" placeholder="昵称，可不填" value="${esc(nickname)}"></label>
  <h3>海报主题</h3>
  <div class="st-theme">${colors.map(([name,bg,glow],i)=>`<button ${act('theme',i)} style="--st-hue:${glow};--st-base:${bg}" aria-pressed="${theme===i}">${name}</button>`).join('')}</div>
  <div class="st-readout">${gemArt(fates.gem)}<div><small>${esc(fates.title)}</small><b>${stones[fates.gem][0]} · ${stones[fates.gem][3]}</b></div></div>
  ${fates.card?`<label class="check"><input type="checkbox" id="st-include" ${includeCard?'checked':''}>展示${Deck[fates.card.id].name} · ${fates.card.rev?'逆位':'正位'}</label>`:`<button ${act('draw')} class="secondary full">${ic('deck',18)}为这一天抽一张牌</button>`}
  <button class="primary full" ${act('download')} disabled>下载命运卡 PNG</button>
  <p class="subtle">图片尺寸为 1080 × 1620 像素，不展示出生日期、地点或手记内容。分享前请核对署名和卡片文字。</p>
 </div></div>`
}
function poster(){
 discoverFate();
 return `<div class="wrap inside st-wrap">${pageHead('DAILY ORACLE','每日命运卡','把这一天的星象、塔罗与水晶，留在一张卡片里。')}<section id="st-maker">${posterOptions()}</section></div>`
}
async function mount(){
 const can=$('#st-bracelet')||$('#st-poster');if(!can)return;
 const id=++renderId,btn=$('[data-studio="download"]');btn.disabled=true;
 const ready=document.fonts?.load?.('700 28px Astral',brandCN+'水晶手链'+(can.id==='st-bracelet'?chainName():stones[fates.gem][0])).catch(()=>null);
 try{
  if(can.id==='st-bracelet'){
   mountSwatches($('#st-editor'));
   const [img]=await Promise.all([window.GemCatalog?.image?null:image('crystals.webp'),ready]);if(renderId!==id||!can.isConnected)return;
   paintChain(can,img)
  }else{
   const card=includeCard?fates.card:null;
   const assets=await Promise.all([image('bg.webp'),image('moon.webp'),image('crystals.webp'),card?tarotImage(card.id):null,ready]);
   if(renderId!==id||!can.isConnected)return;
   paintPoster(can,fates,card,assets)
  }
  btn.disabled=false
 }catch{if(id===renderId)toast('图片暂时无法生成，请刷新页面重试')}
}
function refresh(){
 const edit=$('#st-editor'),make=$('#st-maker');
 const button=document.activeElement;
 const focus=button?.dataset?.studio?`[data-studio="${button.dataset.studio}"][data-sv="${button.dataset.sv}"]`:null;
 if(edit)edit.innerHTML=editor();else if(make)make.innerHTML=posterOptions();
 mount();if(focus)$(focus)?.focus({preventScroll:true})
}
function snapshot(){
 history.push({draft:cloneDraft(chain),selected});if(history.length>50)history.shift()
}
function matchGem(i){
 if(!validGem(i))return;
 snapshot();focusStone(i);chain.beads=fillPattern(i,n());chain.name=stones[i][0]+'之环';selected=0
}
function useStone(i){init();
 matchGem(i);if(typeof modal!=='undefined'&&modal.open)modal.close();
 if(location.hash==='#bracelet')refresh();else location.hash='bracelet'
}
function storeDesign(){
 const d=cloneDraft(chain);d.name=chainName();
 if(designs.length&&JSON.stringify(designs[0])===JSON.stringify(d)){toast('这份设计已保存');return}
 designs.unshift(d);
 if(save('bracelets',designs))toast('已保存到本机的「我的设计」')
}
function download(){
 const isRing=!!$('#st-bracelet'),can=$('#st-bracelet')||$('#st-poster');
 const base=isRing?chainName().replace(/[\\/:*?"<>|]/g,'_'):'每日命运卡-'+fates.day;
 try{
  can.toBlob(blob=>{
   if(!blob){toast('图片导出失败，请重试');return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=base+'.png';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  },'image/png')
 }catch{toast('图片导出失败，请检查本地图片是否已加载')}
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-studio]');if(!t||t.disabled)return;
 const op=t.dataset.studio,v=+t.dataset.sv;
 if(['count','diam','replace','swap','random','load'].includes(op))snapshot();
 switch(op){
  case 'select':selected=v;break;
  case 'page':pickerPage+=v;refreshPalette();return;
  case 'reset':pickerGroup='';pickerQuery='';pickerPage=0;
   if($('#st-search'))$('#st-search').value='';
   if($('#st-category'))$('#st-category').value='';
   refreshPalette();$('#st-search')?.focus({preventScroll:true});return;
  case 'step':selected=index(selected+v);break;
  case 'replace':chain.beads[selected]=v;if(nextMode)selected=index(selected+1);break;
  case 'count':if(v>0&&n()<32){chain.beads.splice(selected+1,0,chain.beads[selected]);selected++}
    else if(v<0&&n()>10){chain.beads.splice(selected,1);selected%=n()}break;
  case 'diam':chain.mm=Math.min(14,Math.max(6,chain.mm+v*2));break;
  case 'swap':{const to=index(selected+v),b=chain.beads;[b[selected],b[to]]=[b[to],b[selected]];selected=to;break}
  case 'undo':if(history.length){const last=history.pop();chain=last.draft;selected=last.selected}break;
  case 'random':{
   const items=stones.map((_,i)=>i),seq=[];
   while(seq.length<3)seq.push(items.splice(Math.floor(Math.random()*items.length),1)[0]);
   chain.beads=Array.from({length:n()},(_,i)=>seq[[0,1,2,0,1,0][Math.min(i,n()-i)%6]]);selected=0;break
  }
  case 'guardian':matchGem(v);break;
  case 'save':storeDesign();break;
  case 'load':chain=cloneDraft(designs[v]);selected=0;focusStone(chain.beads[0]);$('#st-editor').scrollIntoView({block:'start'});break;
  case 'remove':pop('删除设计',`<p>要从本机删除「${esc(designs[v].name)}」吗？</p><div class="actions"><button class="secondary" data-a="close">取消</button><button class="primary" ${act('confirmed',v)}>删除</button></div>`);return;
  case 'confirmed':modal.close();designs.splice(v,1);save('bracelets',designs);break;
  case 'draw':if(!fates.card){fates.card={id:Math.floor(Math.random()*78),rev:Math.random()<.5};includeCard=true;save('studioCard:'+fates.day,fates.card)}break;
  case 'theme':theme=v;break;
  case 'download':download();return;
  default:return
 }
 refresh()
});

 document.addEventListener('change',e=>{
  if(e.target.id==='st-category'){pickerGroup=e.target.value;pickerPage=0;refreshPalette()}
  if(e.target.id==='st-jump'){pickerPage=Number(e.target.value);refreshPalette()}
 });
 document.addEventListener('compositionend',e=>{
  if(e.target.id==='st-search'){pickerQuery=e.target.value;pickerPage=0;refreshPalette()}
 });
 document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='st-search'&&!e.isComposing){pickerQuery=t.value;pickerPage=0;refreshPalette()}
 if(t.id==='st-name'){chain.name=t.value;mount()}
 if(t.id==='st-nickname'){nickname=t.value;mount()}
 if(t.id==='st-auto')nextMode=t.checked;
 if(t.id==='st-include'){includeCard=t.checked;mount()}
});
window.Studio={bracelet,poster,mount,useStone};

})();
