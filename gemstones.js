
/* Small, locally rendered bead previews. The same lighting and pattern seed are
   used in the catalogue, saved designs and their full-size PNG exports. */
(()=>{
'use strict';
const groups='水晶 发晶兔毛 幽灵异象 其他石英 玛瑙玉髓 碧玉 长石 黑曜石 绿柱石 碧玺 石榴石 萤石 蓝绿矿石 粉紫矿石 彩色宝石 其他矿石 玉石 有机宝石 天然玻璃 人工与处理'.split(' ');
const normalize=q=>String(q).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f·\s'’.-]/g,'').replace(/髮/g,'发').replace(/鈦/g,'钛').replace(/靈/g,'灵').replace(/綠/g,'绿').replace(/黃/g,'黄').replace(/紅/g,'红').replace(/藍/g,'蓝').replace(/寶/g,'宝').replace(/紋/g,'纹').replace(/螢/g,'萤').replace(/瑪/g,'玛').replace(/璽/g,'玺').replace(/銀/g,'银').replace(/龍/g,'龙');
const search=stones.map(([name,en,e,keys,,,color,family,aliases])=>[name,en,e+'元素',keys,family,aliases].map(normalize).join('|'));
function match(i,q){
 return String(q).trim().split(/\s+/).every(t=>{
  const key=normalize(t),short=key.replace(/^天然/,'').replace(/(手链|手串|圆珠)$/,'');
  return search[i].includes(key)||!!short&&search[i].includes(short);
 });
}
// Artificial materials remain available for lookup and design.
const pools=Object.fromEntries(elements.map(e=>[e,stones.flatMap(([name,,el,,,,,group],i)=>el===e&&group!=='人工与处理'&&name!=='朱砂'?[i]:[])]));
const pick=(e,seed)=>pools[e][Math.floor(Math.abs(seed))%pools[e].length];
const cache=new Map(),size=220;
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t)),sq=x=>x*x;
const smooth=t=>t*t*(3-2*t);
function random(seed){
 let x=seed+123;
 return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
}
const rnd=random(4),map=Float32Array.from({length:65536},()=>rnd()-.5);
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b),p=a&255,q=(a+1)&255,lo=(b&255)<<8,hi=((b+1)&255)<<8;
 return mix(mix(map[lo+p],map[lo+q],u),mix(map[hi+p],map[hi+q],u),v);
}
const hair={rutile:'#f4ba38',silver:'#f2f4ff',black:'#261b28',copper:'#b24921',green:'#18613c',rabbit:'#ffead3'};
function image(i){
 if(cache.has(i))return cache.get(i);
 const g=stones[i],type=g[10],col=parseInt(i===4?'221f2b':g[6].slice(1),16),r0=col>>16,g0=col>>8&255,b0=col&255;
 const can=document.createElement('canvas');can.width=can.height=size;
 const ctx=can.getContext('2d'),pixels=ctx.createImageData(size,size),out=pixels.data;
 const rng=random(211+i*7919),tx=rng()*90,ty=rng()*90,theta=rng()*2.3-.65,co=Math.cos(theta),si=Math.sin(theta);
 const glass=['clear','crack','split','rainbow','star','phantom','band','dot','melon',...Object.keys(hair)].includes(type);
 const silky=['silk','striated','pearl','metal','gold','moon'].includes(type);
 const harsh=type==='crack'?1.25:glass?.47:silky?.09:.32;
 const white=type==='pearl',rimSize=white?.16:.32;
 for(let h=0;h<size;h++)for(let w=0;w<size;w++){
  const x=(w+.5-110)/109,y=(h+.5-110)/109,rr=x*x+y*y;
  if(rr>1)continue;
  const p=(w+size*h)*4,z=Math.sqrt(1-rr),bend=1.25-.29*z;
  const u=(x*co-y*si)*bend,v=(x*si+y*co)*bend,X=u+tx,Y=v+ty;
  const n=noise(X*3,Y*3),f=n+.55*noise(7*X,7*Y)+.28*noise(16*X,16*Y)+.13*noise(33*X,33*Y)+.07*noise(70*X,70*Y);
  const fine=noise(64*X,64*Y),j=rng()-.5;
  let r=r0,gc=g0,b=b0,k=1+harsh*f,light=(fine+j)*5,shift=0;
  switch(type){
   case 'pearl':case 'moon':{
    const m=.5+.5*Math.sin(10*z+x*6+f*2);
    r+=17*m-12;gc+=9-13*m;b+=23*(1-m)-5;
    const wash=Math.exp(-6*sq(.8*x-.52*y-.06+.1*f)-1.9*sq(y+.03));
    k+=.09*wash-.09;light+=52*wash;
    if(!white){b+=86*wash;r-=55*wash;gc+=9*wash}
    break;
   }
   case 'flash':case 'rainbow':case 'opal':{
    const a=type==='opal'?noise(11*X+f,11*Y)*18:6*u+f*3.6+v;
    const glow=type==='flash'?clamp((.58-Math.abs(u+.18*f))*2+f):type==='opal'?clamp(.12+noise(7*X,7*Y)*2):.38+.19*f;
    r=mix(r,140+113*Math.sin(a-1.6),glow);
    gc=mix(gc,178+66*Math.sin(a+2),glow);
    b=mix(b,170+86*Math.cos(a),glow);break;
   }
   case 'halo':case 'melon':{
    const d=Math.sqrt(sq(x+.09)+sq(y-.08))+.03*f;
    if(type==='melon'){
     shift=clamp((d-.66)*17);
     r=mix(r,65,shift);gc=mix(gc,155,shift);b=mix(b,88,shift);
     light+=125*Math.exp(-170*sq(d-.65));
    }else{
     const a=d*15+.2;
     r+=23*(1+Math.cos(a));gc+=25*(1+Math.sin(a));b+=31*(1+Math.cos(a-3));k+=.17*Math.sin(a*3);
    }break;
   }
   case 'surf':{
    const surf=noise(X*3+f*.85,Y*3+n+.5*f)+fine*.022;
    light+=125*clamp((.1-Math.abs(surf))*12)+clamp(.52+f)*28;
    k+=.3*surf;break;
   }
   case 'phantom':{
    const d=Math.abs(x+.065)*.72-y+.13*f+.042*fine;
    const mist=clamp(.23+d*.79);
    shift=clamp((d-.48+f*.17)*6);
    if(g[0]==='千层幽灵'||g[0]==='金字塔幽灵')light+=Math.pow(.5+.5*Math.cos(d*32),4)*62;
    if(g[0]==='彩幽灵'){r+=88*Math.sin(8*d);b+=35*Math.cos(10*d)}
    k+=.45*noise(51*X,51*Y)*(1-shift);
    light+=77*mist+43*Math.exp(-sq((d-.5)*14));
    r=mix(r,135,.36*shift);gc=mix(gc,154,.32*shift);b=mix(b,164,.36*shift);
    break;
   }
   case 'lace':case 'band':case 'malachite':{
    const t=type==='band'?v+f*.023:Math.hypot(u+.78,v+.25)+.11*f+.14*n;
    const wave=Math.cos(18*t+ty)*.4+Math.cos(38*t)*.27+Math.cos(67*t)*.14+Math.cos(124*t)*.09;
    k+=wave*(type==='malachite'?.82:.37);light+=Math.pow(clamp(.7+wave),6)*(type==='malachite'?24:68);
    if(type==='band'&&g[0]==='彩萤石'&&Math.sin(6*t+2)>.24){r=80;gc=189;b=160}
    break;
   }
   case 'silk':case 'striated':case 'metal':case 'gold':{
    const band=Math.exp(-sq((u+f*.055-.08)*(type==='silk'?6:3)));
    const threads=noise(110*X+f,4*Y)+.5*noise(27*X,3*Y);
    k+=threads*.53;
    if(type==='striated'){light+=clamp((threads-.1)*2)*59;break}
    if(type==='gold'){r+=band*139;gc+=band*99;b+=band*27}
    else light+=band*(type==='silk'?115:98);
    light+=band*52*j+threads*34;
    break;
   }
   case 'vein':case 'crack':case 'flower':case 'spots':case 'snow':{
    const a=noise(5*X+f,5*Y+f*.7)+fine*.035;
    if(type==='vein'){const path=clamp((.041-Math.abs(a))*28);if(['蓝纹石','方钠石'].includes(g[0]))light+=115*path;else k-=path*.66;light+=Math.max(0,f)*92}
    if(type==='spots'){const spot=clamp((a-.12)*8);k-=spot*.66;if(g[0]==='血石')r+=293*spot}
    if(type==='snow'||type==='flower')light+=clamp((a-.18+fine*.15)*9)*(type==='snow'?149:97);
    if(type==='crack')light+=clamp((.028-Math.abs(a))*30)*115;
    break;
   }
   case 'lapis':case 'dot':case 'glitter':{
    const fleck=type==='glitter'?j+.25*f:noise(30*X,30*Y)+fine*.31;
    const a=clamp((fleck-(type==='dot'?.25:.39))*10);
    if(type==='dot'){r+=27*a;gc-=80*a;b-=83*a;if(g[0]==='绿草莓晶'){r-=90*a;gc+=55*a}}
    else{r+=187*a;gc+=152*a;b+=79*a}
    if(type==='lapis')light+=clamp((Math.abs(f)-.44)*9)*66;
    break;
   }
   case 'split':
    shift=clamp((v+.12+.12*f)*4);r=mix(r,b0,shift);gc=mix(gc,r0,shift);b=mix(b,g0,shift);
    if(g[0]==='紫黄晶'){r=mix(r,233,shift);gc=mix(gc,165,shift);b=mix(b,55,shift)}
    if(g[0]==='碧玺'){r=mix(r,205,shift);gc=mix(gc,58,shift);b=mix(b,98,shift)}
    break;
   case 'cloud':light+=Math.max(0,f-.08)*80;break;
  }
  const dot=clamp(-.47*x-.66*y+z*.62);
  const shade=glass?.5+dot*.4+.18*z+.25*y:.51+.51*dot+.08*z;
  const bottom=Math.exp(-20*sq(y-.57+.4*x)-3*sq(x-.25));
  const rim=Math.pow(1-z,3)*rimSize;
  k*=shade*(.64+.36*smooth(clamp(z*2.5)));
  light+=glass?48*bottom+23*clamp(f+.08):11*bottom;
  light+=rim*285+24*Math.exp(-sq((z-.28)*13))*clamp(y+x*.5);
  const fog=(white?110:65)*Math.exp(-5*sq(x+.34)-5*sq(y+.54));
  light+=fog*.75;
  out[p]=r*k+light;out[p+1]=gc*k+light*1.02;out[p+2]=b*k+light*1.06+4;
  out[p+3]=255*clamp((1-rr)*55);
 }
 ctx.putImageData(pixels,0,0);
 ctx.translate(110,110);ctx.save();ctx.beginPath();ctx.arc(0,0,106,0,Math.PI*2);ctx.clip();
 if(hair[type]){
  const fuzz=type==='rabbit',num=fuzz?410:g[0].includes('钛')?39:72;
  for(let j=0;j<num;j++){
   const x=rng()*260-130,y=rng()*260-130,angle=fuzz?theta+rng()*.5:theta+Math.floor(rng()*3)+rng()*.24;
   const a=Math.cos(angle)*112,b=Math.sin(angle)*112;
   ctx.lineWidth=fuzz?.5+rng()*.6:.6+rng()*(num<40?5:1.7);
   ctx.strokeStyle=g[0]==='福禄寿发晶'?['#6c964f','#b14827','#f4ba38'][j%3]:fuzz&&j%2?g[6]:hair[type];ctx.globalAlpha=rng()*.62+.18;
   ctx.beginPath();ctx.moveTo(x-a,y-b);ctx.quadraticCurveTo(x,y+(fuzz?40:0),x+a,y+b);ctx.stroke();
   if(!fuzz){ctx.lineWidth=.55;ctx.strokeStyle='#fff8d9';ctx.stroke()}
  }
 }
 ctx.globalAlpha=1;
 if(type==='glitter'||type==='dot'||type==='lapis'||type==='opal'){
  for(let j=0;j<(type==='glitter'?650:145);j++){
   ctx.fillStyle=j%3?'#fff9e5':'#ffca72';ctx.globalAlpha=.1+rng()*.82;
   ctx.beginPath();ctx.arc(rng()*220-110,rng()*220-110,.25+Math.pow(rng(),3)*1.65,0,Math.PI*2);ctx.fill();
  }
 }
 ctx.restore();
 function gloss(x,y,rx,ry,angle,opacity){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry);
  const a=ctx.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'rgba(255,255,255,'+opacity+')');a.addColorStop(.68,'rgba(250,255,255,'+opacity*.76+')');a.addColorStop(1,'rgba(227,251,255,0)');
  ctx.fillStyle=a;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 gloss(-38,-57,42,23,-.56,white?.32:.25);
 gloss(-39,-61,24,10,-.55,white?.5:.93);
 gloss(-66,-38,6,11,.61,.62);
 gloss(60,51,28,6,-.93,.26);
 if(type==='star'){
  for(let j=0;j<3;j++)gloss(-16,-15,82,3,theta+j*Math.PI/3,.97);
  gloss(-16,-15,14,14,0,.96);
 }
 if(cache.size>=56)cache.delete(cache.keys().next().value);
 cache.set(i,can);return can;
}
function paint(el){
 if(!el.isConnected||el.firstChild)return;
 el.append(image(+el.dataset.id).cloneNode(false));
 el.firstChild.getContext('2d').drawImage(image(+el.dataset.id),0,0);
}
const watcher=typeof IntersectionObserver==='function'?new IntersectionObserver(items=>{
 for(const {target,isIntersecting} of items)if(isIntersecting){watcher.unobserve(target);paint(target)}
},{rootMargin:'120px'}):null;
class GemPreview extends HTMLElement{
 connectedCallback(){if(watcher)watcher.observe(this);else paint(this)}
 disconnectedCallback(){watcher?.unobserve(this)}
}
customElements.define('gem-preview',GemPreview);
window.GemCatalog=Object.freeze({match,image,groups,normalize,pick});
})();

