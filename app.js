
'use strict';
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal');
const shapes={
 people:'<circle cx="8" cy="8" r="4"/><path d="M1 21a7 7 0 0 1 14 0M15 4a4 4 0 0 1 0 8M17 14q6 1 6 7"/>',
 num:'<path d="M5 5h14L5 19h14ZM12 2v20M4 12h16"/>',
 beads:'<circle cx="12" cy="12" r="8" stroke-width="4.4" stroke-linecap="round" stroke-dasharray=".1 5"/><path d="M12 7v10M7 12h10"/>',
 dice:'<path d="M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M12 7h.1M7 13h.1M16 16h.1M18 12h.1"/>',
 poster:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="m7 11 5-5 5 5-5 5ZM8 19h8"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 book:'<path d="M5 3.5H20v17H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM3 18.5a2 2 0 0 1 2-2h15M9 4v7l2.5-2 2.5 2V4"/>',
 moon:'<path d="M20.8 14.8A9.25 9.25 0 0 1 9.2 3.1a9.25 9.25 0 1 0 11.6 11.7Z"/><path d="m16 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
 sun:'<circle cx="12" cy="12" r="5.4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3m11.4 11.4L20 20m0-16-2.3 2.3M6.3 17.7 4 20"/>',
 prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 star:'<path d="M10 2q0 9 9 10-9 1-9 10-1-9-9-10 8-1 9-10ZM19 2v6m-3-3h6m-3 11v5m-2.5-2.5h5"/>',
 gem:'<path d="M6 4h12l4 6-10 11L2 10ZM2 10h20M12 21 8 10l4-6 4 6-4 11"/>',
 deck:'<rect x="7" y="2.5" width="13" height="18" rx="2"/><path d="M4 5 2 19q-.2 1.7 2 2l6 1M13.5 7l1.2 3.2 2.8 1.3-2.8 1.3-1.2 3.2-1.2-3.2-2.8-1.3 2.8-1.3Z"/>',
 fav:'<path d="M12 21 3.4 12.2C-2 6.3 6.6-1.3 12 5.7c5.4-7 14 0.6 8.6 6.5Z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/>',
 edit:'<path d="m4 16 13-13 4 4-13 13-5 1Zm10-10 4 4"/>',
 plus:'<path d="M12 3v18M3 12h18"/>'
};
const ic=(name,size=20)=>`<svg class="icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[name]}</svg>`;
const esc=t=>String(t??'').replace(/[<>&"']/g,v=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[v]));
const pad=n=>('0'+n).slice(-2);
const dayStr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
const relative=d=>d===today()?'今日':'当日';
const dateText=d=>`${d.slice(0,4)} 年 ${Number(d.slice(5,7))} 月 ${Number(d.slice(8,10))} 日　星期${'日一二三四五六'[new Date(d+'T12:00').getDay()]}`;
const pages=['home','tarot','chart','stones','journal','synastry','calendar','guardian','bracelet','dice','numbers','poster','learn'],names=['首页','塔罗占卜','个人星盘','水晶图鉴','星象手记','双人合盘','月相日历','守护水晶','手链 DIY','占星骰子','生命灵数','每日命运卡','知识库'];
const activePage=()=>Math.max(0,pages.indexOf(location.hash.slice(1)));
let initialDay=today(),activeDay=initialDay,profile=read('profile',null),notes=read('notes',[]),favs=read('favs',[]),filters='全部',selectedBody=0,tarot=null,spreadId=0,question='',reverse=true,daySign=-1,noteDraft=null,toastTimer,profileFrom='';
function read(k,fallback){try{return JSON.parse(localStorage.getItem('astrarium:'+k))??fallback}catch{return fallback}}
function save(k,val){try{localStorage.setItem('astrarium:'+k,JSON.stringify(val));return true}catch{toast('浏览器未能保存，当前页面仍可使用');return false}}
function toast(t){let p=$('#toast');if(modal.open)modal.append(p);else document.body.append(p);p.textContent=t;p.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>p.classList.remove('show'),2400)}
function pop(title,body,extra=''){
 if($('#toast'))document.body.append($('#toast'));
 modal.className=extra;
 modal.innerHTML=`<div class="mhead"><h2 id="modalTitle">${title}</h2><button class="round" data-a="close" aria-label="关闭">${ic('close')}</button></div><div class="mbody">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
modal.addEventListener('click',e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}});
function goto(i){modal.close();if(i===activePage())render(true);else location.hash=pages[i]}
const sky=()=>Sky.calc(new Date(activeDay+'T04:00Z'));
function natal(){return Sky.calc(new Date(Date.parse(profile.date+'T'+(profile.unknown?'12:00':profile.time)+'Z')-profile.zone*3600000),profile.lat,profile.lon)}
const pageSets=[[0],[1],[2,5,6],[3,7,8],[4],[9,10,11,12]];
function groupOf(i){return pageSets.findIndex(set=>set.includes(i))}
function toolLinks(){
 const ids=[5,6,7,8,9,10,11,12];
 const iconMap=['people','cal','gem','beads','dice','num','poster','book'];
 return `<section class="wrap utility" aria-label="更多工具">${ids.map((i,k)=>`<a href="#${pages[i]}">${ic(iconMap[k],22)}${names[i]}</a>`).join('')}</section>`
}
function sectionNav(tab){
 const list=pageSets[groupOf(tab)];
 return list.length>1?`<div class="sectionnav" aria-label="同类工具">${list.map(i=>`<a ${i===tab?'aria-current="page"':''} href="#${pages[i]}">${names[i]}</a>`).join('')}</div>`:''
}
function nav(){
 let tab=activePage();
 $('#header').innerHTML=`<div class="top wrap"><a class="brand" href="#home"><img src="mark.svg" width="48" height="48" alt=""><span>西玄天象仪<small>ASTRARIUM</small></span></a>
 <nav aria-label="主导航">${[0,1,2,3,9].map(i=>`<a href="#${pages[i]}" ${groupOf(tab)===groupOf(i)?'aria-current="page"':''}>${({0:'首页',1:'塔罗',2:'星盘',3:'水晶',9:'探索'})[i]}</a>`).join('')}</nav>
 <div class="userbar"><a class="journal-link ${tab===4?'gold':''}" href="#journal" aria-label="星象手记">${ic('book',21)}<span>星象手记</span></a><button class="round profile" data-a="profile" aria-label="出生资料" title="出生资料">${profile?glyph(sign(natal().sun)):ic('user',19)}</button></div></div>`;
 document.title='西玄天象仪 · '+(tab?names[tab]:'今日天象');
}
function render(top=false){
 nav();const tab=activePage();main.className=pages[tab];
 const views=[home,tarotPage,chartPage,stonesPage,journalPage,AstroPlus.synastry,AstroPlus.calendar,AstroPlus.guardian,Studio.bracelet,Extras.dice,Extras.numbers,Studio.poster,Extras.learn];
 main.innerHTML=sectionNav(tab)+views[tab]();
 if(tab===8||tab===11)Studio.mount();
 if(top)window.scrollTo(0,0)
}
function dateBar(){
 return `<div class="datebar"><button data-a="offset" data-v="-1" aria-label="前一天" ${activeDay==='1900-01-01'?'disabled':''}>${ic('prev',16)}</button>
 <button class="date" data-a="date" title="切换日期">${dateText(activeDay)}</button>
 <button data-a="offset" data-v="1" aria-label="后一天" ${activeDay==='2050-12-31'?'disabled':''}>${ic('next',16)}</button>${relative(activeDay)!=='今日'?'<button class="toToday" data-a="today">今天</button>':''}</div>`
}
function phaseIcon(s){return `<svg class="icon" viewBox="-12 -12 24 24" width="21" height="21" aria-hidden="true"><circle r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M0 -9 A9 9 0 0 ${s.phase<180?1:0} 0 9 A${Math.abs(9*Math.cos(s.phase*Math.PI/180))} 9 0 0 ${(s.illum<.5)===(s.phase<180)?0:1} 0 -9Z" fill="currentColor"/></svg>`}
function sparkleField(){return `<div class="sparkles" aria-hidden="true">${many(33,i=>`<svg style="left:${(i*13.87+4)%99}%;top:${(i*39.731+5)%84}%;width:${i%5===0?15:i%3===0?8:4}px;animation-delay:-${i*.61}s" viewBox="-10 -10 20 20">${burst(10)}</svg>`)}</div>`}
function home(){
 let s=sky(),p=phaseIndex(s),n=relative(activeDay);
 return `<div class="landscape"></div>${sparkleField()}
 <div class="hero wrap"><div class="intro">
 ${dateBar()}
 <h1>${n}天象</h1>
 <div class="placements"><span>${ic('sun',22)}太阳${signName(s.sun)}</span><i></i><span>${ic('moon',21)}月亮${signName(s.moon)}</span><i></i><span>${phaseIcon(s)}${phaseNames[p]}</span></div>
 <p class="quote">${phases[p][1]}<br>${traits[sign(s.moon)][3]}</p>
 <div class="hero-actions"><button class="primary hero-btn" data-a="daily">${ic('star',21)}查看${n}运势</button><a class="calendar-link" href="#calendar">${ic('cal',19)}月相日历</a></div>
 </div><button class="instrument" aria-label="查看月相与行星位置" data-a="sky" title="查看月相与行星位置">${wheel(s)}</button></div>
 <div class="wrap portals">${['TAROT','ASTROLOGY','CRYSTALS'].map((title,i)=>`<a href="#${pages[i+1]}" class="portal p${i}"><div class="picture"></div><div class="portal-body"><div class="micro">${title}</div><h2>${names[i+1]}</h2><div class="tiny-rule"><b></b></div><p>${['抽取牌阵，倾听内心','解读你的本命星图','探索四元素的象征'][i]}</p></div></a>`).join('')}</div>${toolLinks()}`;
}
function pageHead(en,cn,desc=''){return `<div class="pagehead"><div class="micro">${en}</div><h1>${cn}</h1>${desc?`<p>${desc}</p>`:''}</div>`}
function setDay(d){
 if(!d||d<'1900-01-01'||d>'2050-12-31'){toast('请选择 1900 至 2050 年内的日期');return}
 activeDay=d;modal.close();render()
}
function skyInfo(){
 let s=sky(),p=phaseIndex(s);
 pop(`${relative(activeDay)}星历`,`<p class="muted">${dateText(activeDay)} · 北京时间正午</p>
 <div class="moonbox">${wheel(s)}<div><h3>${phaseNames[p]} · ${Math.round(s.illum*100)}% 照明</h3><p>${phases[p][2]}</p></div></div>
 ${positionList(s,false,false)}
 <p class="subtle">盘面中心显示月相，外圈为黄道十二星座。金色圆点标记日、月、金、火、木、土的黄经方向。数值均为近似值。</p>
 <button class="primary full" data-a="daily">${ic('star')}查看${relative(activeDay)}运势</button>`)
}
function selector(id,options,on,attr=''){return `<select id="${id}" ${attr}>${options.map(([k,v])=>`<option value="${esc(k)}" ${String(on)===String(k)?'selected':''}>${esc(v)}</option>`).join('')}</select>`}
function profileForm(from=''){
 profileFrom=from;
 const b=profile||{date:'',time:'',unknown:false,city:'北京',zone:8,lat:39.904,lon:116.407};
 pop('出生资料',`<p class="muted">用出生时刻与地点绘制本命盘。资料仅保存在当前浏览器。</p>
 <form id="profileForm" class="vstack">
 <div class="formrow"><label>出生日期<input id="birth" type="date" min="1900-01-01" max="${today()}" value="${esc(b.date)}" required></label><label>出生时间<input id="birthTime" type="time" value="${esc(b.time)}" ${b.unknown?'disabled':''} required></label></div>
 <label class="check"><input type="checkbox" id="unknown" ${b.unknown?'checked':''}>不确定出生时间</label>
 <div class="formrow"><label>出生地${selector('city',[...Object.keys(cities).map(v=>[v,v]),['other','其他地点（手动填写）']],b.city)}</label>
 <label>出生时的 UTC 时差<input id="zone" type="number" step=".25" min="-12" max="14" value="${b.zone}" required></label></div>
 <div class="formrow" id="locationFields" ${b.city==='other'?'':'hidden'}><label>纬度（北正南负）<input id="lat" required type="number" min="-89.99" max="89.99" step="any" value="${b.lat}"></label><label>经度（东正西负）<input id="lon" required type="number" min="-180" max="180" step="any" value="${b.lon}"></label></div>
 <div class="subtle">北京时间为 UTC+8，夏令时请按出生当天填写。不确定时间时按当地正午估算，月亮等落座可能有偏差，隐藏上升、天顶和宫位。</div>
 <button type="submit" class="primary full">${ic('star')}保存并查看${from==='daily'?'日运':'星盘'}</button>${profile?'<button type="button" data-a="clearProfile" class="text-btn">清除出生资料</button>':''}</form>`)
}
function formatPos(x){let z=Math.floor((x%30)*60);return `${signName(x)} ${Math.floor(z/60)}°${pad(z%60)}′`}
function positionList(s,hasTime,native=true){
 return `<div class="positions">${plKeys.slice(0,hasTime?12:10).map((k,i)=>`<${native?`button data-a="planet" data-v="${i}" class="${selectedBody===i?'chosen':''}"`:'div'}><b>${plNames[i]}</b><span>${formatPos(s[k])}</span>${native&&hasTime&&i<10?`<small>${Math.floor(((s[k]-s.asc+360)%360)/30)+1} 宫</small>`:''}</${native?'button':'div'}>`).join('')}</div>`
}
function chartPage(){
 if(!profile)return `<div class="wrap no-profile"><div class="onboard"><div class="micro">NATAL CHART</div><h1>个人星盘</h1><p>输入出生日期、时间和地点，看看你的太阳、月亮与上升星座。还可以结合当日星象，读一份个人日运。</p><div class="actions"><button data-a="profile" class="primary">${ic('star')}绘制我的星盘</button><button class="secondary" data-a="daily">先看星座日运</button></div><p class="subtle">不记得准确时间也可以。资料只保存在本机。</p></div><div class="sample">${wheel(sky())}</div></div>`;
 let s=natal(),hasTime=!profile.unknown,j=selectedBody,k=plKeys[j],tr=traits[sign(s[k])];
 return `<div class="wrap inside">${pageHead('NATAL CHART','个人星盘')}
 <div class="center profile-line">${esc(profile.date)}　${profile.unknown?'时间未知':esc(profile.time)}　${profile.city==='other'?`${profile.lat}°, ${profile.lon}°`:esc(profile.city)}　UTC${profile.zone>=0?'+':''}${profile.zone}<button data-a="profile" class="link">${ic('edit',16)}修改资料</button></div>
 <div class="chartgrid"><div><div class="chartwrap">${chartSvg(s,hasTime,selectedBody)}</div><div class="legend">青线 · 六合 / 三合　　红线 · 四分 / 对分</div></div>
 <div class="panel"><div class="planet-text"><h2>${glyph(sign(s[k]))}${plNames[j]} · ${signName(s[k])}</h2><p>${planetReading(j,tr)}</p></div>${positionList(s,hasTime)}
 <button class="primary full" data-a="daily">${ic('star')}查看个人日运</button>
 </div></div>
 <p class="subtle center">选择行星可查看对应解读。热带黄道 · ${hasTime?'等宫制 · ':''}位置为近似计算。${hasTime?'':'按出生地正午估算，月亮等可能跨星座，未计算上升、天顶和宫位。'}</p></div>`
}
function pickStone(e,seed){const a=stones.map((g,i)=>g[2]===e?i:-1).filter(i=>i>=0);return a[Math.floor(seed)%a.length]}
function gemArt(i){return `<div class="gemArt" style="--tint:${stones[i][6]}"><div style="background-position:${(i%3)*50}% ${Math.floor(i/3)*50}%"></div></div>`}
function stoneBanner(i,words,from=''){let g=stones[i];return `<button class="stone-banner" data-a="stone" data-v="${i}" data-origin="${from}">${gemArt(i)}<span><small>${words} · ${g[2]}元素</small><strong>${g[0]}　${g[3]}</strong></span>${ic('gem')}</button>`}
function dayReading(){
 let s=sky(),p=phaseIndex(s),b=profile?natal():null,personal=daySign===-1&&!!b,base=personal?sign(b.sun):daySign,has=base>=0;
 let id=relative(activeDay),m=sign(s.moon),sun=has?base:sign(s.sun),seed=Math.floor(Date.parse(activeDay)/864e5),e=element(s.moon),g=pickStone(e,Math.abs(seed+sun));
 let parts=[['人际与情感',traits[(m+sun+sign(s.venus))%12][4]],['学习与工作',traits[(sign(s.mercury)+sun+p)%12][5]],['独处与休息',traits[(m+sun+p)%12][6]]];
 let link='',focus=phases[p][2];
 if(personal){
    const a=Math.abs(((s.moon-b.sun+540)%360)-180),zone=Math.floor(((s.moon-b.sun+360)%360)/30);
    let relation=['重新出发','厘清需求','试着开口','关照内心','表达自己','整理日常','倾听彼此','守好边界','打开眼界','安排目标','寻找同伴','适时休息'][zone];
    focus=`行运月亮与本命太阳相距约 ${Math.round(a)}°，今天可以从「${relation}」开始。${traits[sign(b.sun)][3]}`;
    parts[0][1]=traits[(zone+sign(b.venus)+m)%12][4];parts[1][1]=traits[(zone+sign(b.mercury)+sign(s.mercury))%12][5];parts[2][1]=traits[(sign(b.moon)+p+m)%12][6];
    link=`本命太阳${signName(b.sun)} · 月亮${signName(b.moon)}${profile.unknown?'（估算）':''}`;
 }else if(has){focus=traits[sun][3]+phases[p][2]}
 let opt=[[ -1,b?'我的本命盘':'通用日运'],...signs.map((ss,i)=>[i,ss+'座'])];
 const name=personal?'个人日运':has?signs[sun]+'座日运':id+'运势';
 return {s,p,b,link,parts,focus,opt,name,g}
}
function fateData(){
 const {p,name,g,focus}=dayReading();
 const drawn=tarot?.draft&&tarot.day===activeDay?tarot.cards[0]:notes.find(n=>n.day===activeDay&&n.type==='tarot')?.cards?.[0];
 return {day:activeDay,title:name+' · '+phases[p][0],focus,gem:g,card:drawn||null}
}
function daily(){
 const {s,p,b,link,parts,focus,opt,name,g}=dayReading();
 noteDraft={type:'daily',day:activeDay,gem:g,title:name+' · '+phases[p][0],detail:[phaseNames[p]+' · 太阳'+signName(s.sun)+' · 月亮'+signName(s.moon),focus,...parts.map(x=>x.join('　')),'水晶 · '+stones[g][0]].join('\n')};
 pop(name,`<div class="row"><span class="muted">${activeDay.replaceAll('-',' / ')}</span>${selector('daySign',opt,daySign,'aria-label="日运星座"')}</div>
 <div class="daily-block"><h3>${phaseIcon(s)}${phaseNames[p]} · ${phases[p][0]}</h3><p class="subtle">${link||`太阳${signName(s.sun)} · 月亮${signName(s.moon)}`}</p><p>${focus}</p></div>
 ${parts.map(([title,t])=>`<div class="advice"><b>${title}</b><span>${t}</span></div>`).join('')}
 ${stoneBanner(g,'月亮'+signName(s.moon),'daily')}
 <div class="actions"><button class="primary" data-a="goDraw">${ic('deck')}抽一张指引牌</button><button class="secondary" data-a="record">${ic('book',18)}写入手记</button></div>
 <button data-a="toPoster" class="link full">${ic('poster',17)}制作每日命运卡</button>
 ${!b?'<button data-a="dailyProfile" class="link full">填写出生资料，查看个人日运</button>':''}
 <p class="subtle">基于北京时间正午星象与预写的象征解读生成，仅供娱乐与自我探索。</p>`)
}


function layout(spread){
 return `<svg viewBox="0 0 132 104" fill="none" aria-hidden="true">${spreads[spread][3].map(([x,y,rot=0],i)=>`<g transform="translate(${19+x*20} ${14+y*18.8}) rotate(${rot})"><rect x="-8.4" y="-12" width="16.8" height="24" rx="2" fill="#0c292d" stroke="currentColor" stroke-width="1.3"/>${burst(4,'currentColor')}</g>`).join('')}</svg>`
}
function tarotPage(){
 if(tarot)return reading();
 return `<div class="wrap inside">${pageHead('TAROT','塔罗占卜','想好问题，抽完牌后查看 AI 综合解读。')}
 <div class="spreadlist">${spreads.map(([label,hint,slots],i)=>`<button class="spread ${spreadId===i?'chosen':''}" data-a="spread" data-v="${i}" aria-pressed="${spreadId===i}">${layout(i)}<div><h3>${label}<small>${slots.length} 张</small></h3><p>${hint}</p></div></button>`).join('')}</div>
 <div class="askbox panel"><label for="question">想问塔罗的问题<span>选填</span></label>
 <input id="question" type="text" maxlength="120" value="${esc(question)}" placeholder="例如，面对这次选择，我忽略了什么？">
 <div class="row"><label class="check"><input type="checkbox" id="reverse" ${reverse?'checked':''}>含逆位</label><span>${spreads[spreadId][0]} · 共 ${spreads[spreadId][2].length} 张</span></div>
 <button data-a="begin" class="primary full">${ic('deck')}洗牌并开始</button></div></div>`
}
function begin(context=null){
 Oracle.cancel();
 let source=Array.from({length:78},(_,i)=>i);
 for(let i=77;i>0;i--){let j=Math.floor(Math.random()*(i+1));[source[i],source[j]]=[source[j],source[i]]}
 tarot={spreadId,question,reverse,cards:[],source,day:context?.day||activeDay,context};render(true)
}
function tarotResult(c,j,index){
 const d=Deck[c.id],side=c.rev?'逆位':'正位', [kw,meaning]=d[c.rev?'down':'up'].split('｜');
 return `<article class="meaning"><div class="mini-card ${c.rev?'rev':''}">${cardArt(c.id)}</div>
 <div><div class="kicker">${j+1} · ${spreads[index][2][j]}</div><h3>${d.name}<small>${side} · ${d.element}元素</small></h3><b>${kw}</b><p>${meaning}</p><p class="prompt">${d[c.rev?'askDown':'askUp']}</p></div></article>`
}
function reading(){
 const {spreadId:i,cards,question:q}=tarot,sp=spreads[i],n=sp[2].length,left=n-cards.length,show=!left;
 const info=show?`牌面已揭晓 · ${n} 张`:`还需抽 ${left} 张 · ${cards.length} / ${n}`;
 return `<div class="wrap inside reading">${pageHead('TAROT',sp[0],esc(tarot.context?tarot.context.day+'　'+tarot.context.title:q||sp[1]))}
 ${tarot.restored?'<p class="center gold">已恢复上次抽牌。你可以直接阅读下方解读，或写入手记。</p>':''}
 <div class="readbar"><button class="text-btn" data-a="endDraw">更换牌阵</button><span aria-live="polite">${info}</span><button class="text-btn" data-a="resetDraw">${show?'重新抽牌':'重新洗牌'}</button></div>
 ${n>3?spatialTable(tarot):`<div class="tableau size${n}">${sp[2].map((slot,j)=>{
    const c=cards[j],d=c?Deck[c.id]:null;
    return `<div class="card-place"><${c?'button':'div'} class="slot" ${c?`data-a="enlarge" data-v="${j}" aria-label="查看${d.name}的解读"`:''}>${c?`<div class="flipped ${c.rev?'rev':''}">${cardArt(c.id)}</div>`:`<span>${pad(j+1)}</span>`}</${c?'button':'div'}><small>${slot}</small>${c?`<div>${d.name} · ${c.rev?'逆':'正'}</div>`:''}</div>`
 }).join('')}</div>`}
 ${show?'<div class="subtle center">点选牌面，可放大查看单张解读</div>':''}
 ${show?`<div class="actions center"><button class="primary" data-a="record">${ic('book',18)}写入手记</button><button data-a="readMore" class="secondary">AI 综合解牌</button></div>
 <section class="result panel" id="result">${Oracle.panel(tarot)}<h2>逐牌解读</h2>${cards.map((c,j)=>tarotResult(c,j,i)).join('')}${tarot.context?`<div class="daily-block"><h3>${esc(tarot.context.title)}</h3><p class="note-content">${esc(tarot.context.detail)}</p></div>`:''}${stoneBanner(readingGem(tarot),`来自「${Deck[cards[n-1].id].name}」`,'reading')}<button class="secondary full" data-a="record">${ic('book')}写入手记</button></section>`:
 `<div class="pick"><p>凭直觉点选一张牌，翻开「${sp[2][cards.length]}」</p><div class="fan">${many(13,j=>`<button style="--j:${j-6}" data-a="pick" data-v="${j}" aria-label="抽取第 ${j+1} 张牌">${cardArt(-1)}</button>`)}</div><button class="secondary" data-a="autoDraw">${ic('star',18)}自动抽取${cards.length?'剩余牌':''}</button></div>`}</div>`
}
function readingGem(t){const id=t.cards[t.cards.length-1].id;return pickStone(Deck[id].element,id)}
function draw(j){
 const n=spreads[tarot.spreadId][2].length;
 if(tarot.cards.length>=n)return;
 let id=tarot.source.splice(j,1)[0];tarot.cards.push({id,rev:tarot.reverse&&Math.random()<.5});
 if(tarot.cards.length===n)finishReading();
}
function finishReading(){
   const {spreadId,day,question,cards}=tarot;
   noteDraft={type:'tarot',spreadId,day,question,cards:cards.slice(),title:`${spreads[spreadId][0]} · ${cards[0].rev?'逆位':''}${Deck[cards[0].id].name}`,detail:cards.map(c=>Deck[c.id].name+(c.rev?'（逆）':'（正）')).join('　')};
   noteDraft.gem=readingGem(tarot);
   if(tarot.context){
     noteDraft.sky=tarot.context.detail;
     noteDraft.title=tarot.context.title+' · '+Deck[cards[0].id].name;
     noteDraft.detail+='\n'+tarot.context.detail;
   }
   tarot.draft=noteDraft;Oracle.collect(tarot)
}
function stonesPage(){
 const r=['全部','火','土','风','水','已收藏'];
 const matches=stones.map((g,i)=>i).filter(i=>filters==='全部'||(filters==='已收藏'?favs.includes(i):stones[i][2]===filters));
 return `<div class="wrap inside">${pageHead('CRYSTALS','水晶图鉴','选一颗水晶，看看它的元素与象征。')}
 <div class="tabs">${r.map(f=>`<button class="${filters===f?'chosen':''}" data-a="filter" data-v="${f}">${f==='已收藏'?ic('fav',16):''}${f}${f.length===1?'元素':''}</button>`).join('')}</div>
 <div class="stones-grid">${matches.map(i=>`<button data-a="stone" data-v="${i}" class="stone panel">${favs.includes(i)?ic('fav'):''}${gemArt(i)}<h2>${stones[i][0]}</h2><p>${stones[i][2]}元素 · ${stones[i][3]}</p></button>`).join('')}</div>
 ${!matches.length?'<div class="center empty"><p>还没有收藏水晶。</p><button class="secondary" data-a="filter" data-v="全部">浏览全部水晶</button></div>':''}</div>`
}
let currentStone,stoneOrigin;
function stone(i,from){
 currentStone=i;stoneOrigin=from;
 let g=stones[i],loved=favs.includes(i);
 pop(`${g[0]} <small>${g[1]}</small>`,`<div class="stoneinfo">${gemArt(i)}<h3>${g[2]}元素 · ${g[3]}</h3><p>${g[4]}</p></div><div class="daily-block"><b>给自己的小练习</b><p>${g[5]}</p></div>
 <div class="actions"><button class="secondary ${loved?'liked':''}" data-a="favorite">${ic('fav',19)}${loved?'已收藏':'收藏水晶'}</button><button class="primary" data-a="logStone">${ic('book',19)}写入手记</button></div>
 <button data-a="makeBracelet" class="link full">${ic('beads',18)}用${g[0]}设计手链</button>${from==='daily'?'<button class="link full" data-a="daily">返回日运</button>':''}<p class="subtle">元素归类取自这本图鉴的象征设定，供审美与自我探索使用。</p>`)
}
function journalPage(){
 return `<div class="wrap inside log">${pageHead('JOURNAL','星象手记','记录每一次抽牌、观星，和当时的心情。')}
 <div class="row"><span class="muted">本机共 ${notes.length} 篇</span><button class="secondary" data-a="write">${ic('plus',17)}新建手记</button></div>
 ${!notes.length?`<div class="empty panel center">${ic('book',39)}<h2>第一篇手记，留给今天</h2><p>抽完一组牌或看过日运后，点「写入手记」就能保存在这里。</p><button class="primary" data-a="daily">查看日运</button></div>`:
 `<div class="notes">${notes.map((n,i)=>`<button class="panel" data-a="note" data-v="${i}"><div class="kicker">${ic(({tarot:'deck',daily:'sun',stone:'gem',text:'book'})[n.type],17)}${esc(n.day)}</div><h3>${esc(n.title)}</h3><p>${esc(n.text||n.question||n.detail)}</p></button>`).join('')}</div>`}
 <p class="subtle center">手记仅保存在当前浏览器，清除网站数据后将一同删除。</p></div>`
}
function editNote(n,index=-1){
 noteDraft={...n};
 pop(index<0?'写入手记':'编辑手记',`<form id="noteForm" data-index="${index}" class="vstack">
 <div class="row"><span class="muted">${esc(n.day)}</span></div>
 <label>标题<input id="noteTitle" maxlength="120" required value="${esc(n.title)}"></label>
 ${n.question?`<b>${esc(n.question)}</b>`:''}${n.detail?`<div class="savedInfo">${esc(n.detail)}</div>`:''}
 <label>此刻的想法<textarea id="noteText" rows="5" placeholder="记下你想留给自己的话……" maxlength="4000" ${n.type==='text'?'required':''}>${esc(n.text||'')}</textarea></label>
 <button type="submit" class="primary">${ic('book',18)}保存手记</button></form>`)
}
function openNote(index){
 let n=notes[index];
 pop('手记详情',`<div class="kicker">${esc(n.day)}</div><h3>${esc(n.title)}</h3><p class="note-content">${esc(n.text||'')}</p>${n.question?`<b>${esc(n.question)}</b>`:''}
 ${n.report?`<div class="daily-block"><b>AI 综合解牌</b><p class="note-content">${esc(n.report)}</p></div>`:''}
 ${n.type==='tarot'?n.cards.map((c,i)=>tarotResult(c,i,n.spreadId)).join('')+(n.sky?`<p class="note-content daily-block">${esc(n.sky)}</p>`:'')+(Number.isInteger(n.gem)?`<p class="muted">塔罗水晶 · ${stones[n.gem][0]}　${stones[n.gem][3]}</p>`:''):`<p class="note-content muted">${esc(n.detail)}</p>`}
 <div class="actions"><button class="secondary" data-a="deleteNote" data-v="${index}">删除</button><button class="primary" data-a="editNote" data-v="${index}">${ic('edit',18)}编辑手记</button></div>`,'detail')
}
function confirmAction(text,action,i=0){
 pop('请确认',`<p>${text}</p><div class="actions"><button class="secondary" data-a="close">取消</button><button class="primary" data-a="${action}" data-v="${i}">确认</button></div>`)
}


document.addEventListener('change',e=>{
 let t=e.target;
 if(t.id==='unknown')$('#birthTime').disabled=t.checked;
 if(t.id==='city'){
  const c=cities[t.value];$('#locationFields').hidden=!!c;
  $('#lat').value=c?c[0]:'';$('#lon').value=c?c[1]:'';if(c)$('#zone').value=8
 }
 if(t.id==='daySign'){daySign=+t.value;daily()}
 if(t.id==='reverse')reverse=t.checked;
});
document.addEventListener('input',e=>{if(e.target.id==='question')question=e.target.value});
document.addEventListener('submit',e=>{
 if(!['profileForm','noteForm'].includes(e.target.id))return;
 e.preventDefault();
 if(e.target.id==='profileForm'){
    profile={date:$('#birth').value,time:$('#birthTime').value,unknown:$('#unknown').checked,city:$('#city').value,lat:+$('#lat').value,lon:+$('#lon').value,zone:+$('#zone').value};
    save('profile',profile);daySign=-1;selectedBody=0;modal.close();
    if(profileFrom==='daily'){render();daily()}else if([5,7,8,10].includes(activePage()))render(true);else goto(2);
 }
 if(e.target.id==='noteForm'){
    const title=$('#noteTitle').value.trim(),text=$('#noteText').value.trim(),index=+e.target.dataset.index;
    if(!title||(!text&&noteDraft.type==='text')){toast('请填写标题和手记内容');return}
    let n={...noteDraft,title,text},list=notes.slice();
    if(index<0)list.unshift(n);else list[index]=n;
    notes=list;modal.close();if(activePage()===4)render();if(save('notes',list))toast('已保存到星象手记')
 }
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,v,origin}=el.dataset,i=Number(v);
 switch(a){
 case 'close':modal.close();break;
 case 'sky':skyInfo();break;
 case 'about':pop('关于西玄天象仪',`<p>这是一座随日历转动的私人观星台。日运以北京时间每日正午为准，本命盘依据出生当地时间与 UTC 时差计算，采用热带黄道、地心黄经和等宫制。</p><p>行星位置、月相和照明比例均为近似值。时间范围为 1900 至 2050 年，靠近星座交界时结果可能有偏差。星盘中的青线对应约 60°、120°，红线对应约 90°、180°。</p><p>日运由预写的星象主题和练习组合而成。个人日运还会用到本命太阳、月亮、水星、金星。塔罗从 78 张牌中随机抽取，同一牌阵内不重复，问题主题由本机分类模型识别，综合解读结合牌位、元素、正逆位和预写内容。可选的生成式解读只在点击加载后下载模型，在浏览器中推理。塔罗、星座解读与水晶象征仅供娱乐和自我反思。</p><p class="muted">出生资料、收藏、手记、手链设计、投骰记录只存放在当前浏览器。清除出生资料不会清除已保存的手记。</p>`);break;
 case 'date':pop('选择日期',`<label>天象日期（北京时间）<input id="newDay" type="date" min="1900-01-01" max="2050-12-31" value="${activeDay}"></label><div class="actions"><button class="secondary" data-a="today">回到今天</button><button class="primary" data-a="setDay">查看天象</button></div>`); break;
 case 'setDay':if($('#newDay').validity.valid)setDay($('#newDay').value);else toast('日期超出范围');break;
 case 'today':setDay(today());break;
 case 'offset':{let d=new Date(activeDay+'T12:00');d.setDate(d.getDate()+i);setDay(dayStr(d));break}
 case 'daily':if(activePage()===2)daySign=-1;daily();break;
 case 'toPoster':goto(11);break;
 case 'dailyProfile':profileForm('daily');break;
 case 'profile':profileForm();break;
 case 'clearProfile':confirmAction('清除本机的出生资料？已写入手记的解读会保留。','clearConfirmed');break;
 case 'clearConfirmed':profile=null;daySign=-1;selectedBody=0;save('profile',null);modal.close();render();break;
 case 'planet':selectedBody=i;render();break;
 case 'goDraw':
   if(tarot&&tarot.cards.length)confirmAction('开始新的一牌指引会结束当前牌阵，已保存的手记不受影响。','oneCard');
   else oneCard();break;
 case 'oneCard':modal.close();oneCard();break;
 case 'spread':spreadId=i;render();break;
 case 'begin':begin();break;
 case 'pick':draw(i);render();break;
 case 'autoDraw':while(tarot.cards.length<spreads[spreadId][2].length)draw(0);render();break;
 case 'resetDraw':if(tarot.cards.length)confirmAction('重新洗牌后，本次尚未保存的牌面将被替换。','reshuffle');else {begin(tarot.context);toast('已重新洗牌')}break;
 case 'reshuffle':modal.close();begin(tarot.context);break;
 case 'endDraw':if(tarot.cards.length)confirmAction('返回选择牌阵？本次尚未保存的牌面将被清除。','endConfirmed');else{tarot=null;render(true)}break;
 case 'endConfirmed':Oracle.cancel();modal.close();tarot=null;render(true);break;
 case 'enlarge':enlargeCard(i);break;
 case 'readMore':$('#result').scrollIntoView({behavior:'smooth'});break;
 case 'filter':filters=v;render();break;
 case 'stone':stone(i,origin);break;
 case 'favorite':favs=favs.includes(currentStone)?favs.filter(x=>x!==currentStone):[...favs,currentStone];if(activePage()===3)render();stone(currentStone,stoneOrigin);save('favs',favs);break;
 case 'record':editNote(modal.open?noteDraft:tarot.draft);break;
 case 'makeBracelet':modal.close();Studio.useStone(currentStone);break;
 case 'logStone':{let g=stones[currentStone];editNote({type:'stone',day:activeDay,title:g[0]+' · '+g[3],detail:g[5]});break}
 case 'write':editNote({type:'text',day:today(),title:'今日随笔'});break;
 case 'note':openNote(i);break;
 case 'editNote':editNote(notes[i],i);break;
 case 'deleteNote':confirmAction('确定删除这篇手记？删除后无法恢复。','deleted',i);break;
 case 'deleted':notes.splice(i,1);save('notes',notes);modal.close();render();break;
 }
});
function oneCard(){modal.close();tarot=null;spreadId=0;question='';goto(1);begin(noteDraft?.type==='daily'?noteDraft:null)}
function refreshDay(){
 if(document.visibilityState==='visible'&&today()!==initialDay){
  if(activeDay===initialDay){activeDay=today();if(activePage()===0)render()}
  initialDay=today()
 }
}
document.addEventListener('visibilitychange',refreshDay);
setInterval(refreshDay,60000);
window.addEventListener('hashchange',()=>{modal.close();render(true)});
Oracle.restore();
render(true)


function spatialTable(t){
 const sp=spreads[t.spreadId],count=sp[2].length;
 const coords={
 4:[[15,50],[85,50],[50,24],[50,76]],
 5:[[50,76],[32,50],[13,23],[68,50],[87,23]],
 7:[[50,15],[18,68],[82,68],[50,85],[82,32],[18,32],[50,50]],
 10:[[36,50],[36,50,90],[36,82],[10,50],[36,18],[62,50],[88,87],[88,62.33],[88,37.67],[88,13]]
 };
 return `<div class="spatial cards-${count}">${coords[count].map(([x,y,r=0],j)=>{
  const c=t.cards[j],isNext=t.cards.length===j;
  const tag=c?'button':'div',caption=(j+1)+' · '+sp[2][j]+(c?' · '+Deck[c.id].name+(c.rev?' 逆位':' 正位'):'');
  return `<${tag} class="place ${isNext?'next-place':''} ${r?'crossing':''}" ${c?`data-a="enlarge" data-v="${j}"`:''} title="${caption}" aria-label="${caption}" style="left:${x}%;top:${y}%;--angle:${r}deg">
  ${c?`<div class="flipped ${c.rev?'rev':''}">${cardArt(c.id)}</div><span class="order">${j+1}</span>`:`<span class="place-num">${pad(j+1)}</span>`}</${tag}>`
 }).join('')}</div>`
}
function enlargeCard(j){
 const c=tarot.cards[j],card=Deck[c.id],str=card[c.rev?'down':'up'].split('｜');
 pop(`${spreads[tarot.spreadId][2][j]} <small>${j+1} / ${tarot.cards.length}</small>`,`<div class="large-card center"><div class="card-show ${c.rev?'rev':''}">${cardArt(c.id)}</div>
 <h2>${card.name}<small>${c.rev?'逆位':'正位'} · ${card.element}元素</small></h2><b>${str[0]}</b>
 <p>${str[1]}</p><p class="prompt">${card[c.rev?'askDown':'askUp']}</p>
 ${tarot.cards.length>1?`<div class="actions"><button class="secondary" data-a="enlarge" data-v="${(j-1+tarot.cards.length)%tarot.cards.length}">上一张</button><button class="secondary" data-a="enlarge" data-v="${(j+1)%tarot.cards.length}">下一张</button></div>`:''}</div>`)
}

