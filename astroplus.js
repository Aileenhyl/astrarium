(() => {
  'use strict';

  // All day boundaries are fixed UTC+8. Keep the second chart in page memory.
  const DAY = 86400000, HOUR = DAY / 24;
  const wrap = x => (x % 360 + 360) % 360;
  const diff = (a,b) => wrap(a-b+180)-180;
  const localIso = t => new Date(t + HOUR*8).toISOString();
  const dateKey = t => localIso(t).slice(0,10);
  const timeOf = t => localIso(t).slice(11,16);
  const monthDay = t => {
    const d = dateKey(t);
    return Number(d.slice(5,7))+' 月 '+Number(d.slice(8))+' 日';
  };
  const at = t => Sky.calc(new Date(t));
  const roundPct = s => Math.round(s.illum*100);
  const longitudeName = degree => signName(degree)+' '+Math.floor(degree%30)+'°';
  const apPage = (en,cn,body) => `<div class="wrap inside ap-shell">${pageHead(en,cn)}${body}</div>`;
  const needChart = msg => `<div class="panel ap-empty"><img src="mark.svg" width="70" alt=""><h2>先绘制你的本命盘</h2><p>${msg}</p><button class="primary" data-a="profile">${ic('star',19)}填写出生资料</button><div class="subtle">出生时间不确定时可勾选对应选项。</div></div>`;
  const calcPerson = data => Sky.calc(new Date(Date.parse(data.date+'T'+(data.unknown?'12:00':data.time)+'Z') - data.zone*HOUR),data.lat,data.lon);
  // Bracket lunar crossings, and use central-difference Mercury speed to
  // find transitions. Signed circular differences avoid a discontinuity at 0°.
  function crossing(lo,hi,test) {
    while(hi-lo>500) {
      const mid = Math.floor((lo+hi)/2);
      if(test(mid))hi=mid;else lo=mid;
    }
    return hi;
  }
  const isRetro = t => diff(at(t+3*HOUR).mercury,at(t-3*HOUR).mercury) < 0;
  const monthCache = new Map();
  function monthInfo(key) {
    if(monthCache.has(key))return monthCache.get(key);
    const start = Date.parse(key+'-01T00:00+08:00');
    const [year,m] = key.split('-').map(Number);
    const end = Date.UTC(year,m,1)-8*HOUR;
    const days = [],events = [],retroPeriods = [];
    for(let lo=start;lo<end;lo+=DAY){
      const hi=lo+DAY, noon=lo+DAY/2;
      const s=at(noon),morning=at(lo),evening=at(hi);
      const dayEvents=[];
      for(const [field,step] of [['phase',90],['moon',30],['sun',30]]){
        const goal=wrap(Math.ceil(morning[field]/step)*step);
        if(diff(evening[field],goal)<=0)continue;
        const time = crossing(lo,hi,t=>diff(at(t)[field],goal)>=0);
        const event = {time,field,goal};
        if(field==='phase'){
          event.title=phaseNames[goal/45];
          events.push(event);
        }else event.title=(field==='moon'?'月亮':'太阳')+'进入'+signName(goal);
        dayEvents.push(event);
      }
      days.push({date:dateKey(noon),s,dayEvents,retro:isRetro(noon)});
    }
    let since=null,t=start-36*DAY,retro=isRetro(t);
    for(;t<end+145*DAY;t+=DAY) {
      const next = isRetro(t+DAY);
      if(next===retro)continue;
      const time = crossing(t,t+DAY,v=>isRetro(v)===next);
      if(next)since=time;
      else if(since!==null && time>=start)retroPeriods.push({since,until:time});
      if(time>=start&&time<end) {
        const event = {time,field:'mercury',title:next?'水星开始逆行':'水星恢复顺行'};
        days[Math.floor((time-start)/DAY)].dayEvents.push(event);
      }
      retro=next;
      if(time>=end && retroPeriods.length)break;
    }
    for(const d of days)d.dayEvents.sort((a,b)=>a.time-b.time);
    const data={days,events,retroPeriods,start,end,offset:(new Date(start+8*HOUR).getUTCDay()+6)%7};
    if(monthCache.size>12)monthCache.clear();
    monthCache.set(key,data);
    return data;
  }
  function moonIcon(s) {
    const waxing=s.phase<180, r=Math.abs(Math.cos(s.phase*Math.PI/180)*49);
    const outline=`M50 1 A49 49 0 0 ${waxing?0:1} 50 99 A${r.toFixed(4)} 49 0 0 ${(s.illum<.5)===waxing?0:1} 50 1Z`;
    return `<span class="ap-moon" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${outline}" fill="#102933" opacity=".93"/><circle cx="50" cy="50" r="49" stroke="#f4d292" stroke-opacity=".65" stroke-width="2" fill="none"/></svg></span>`;
  }
  function calCell(d){
    const evt=d.dayEvents.find(v=>v.field==='phase');
    const station=d.dayEvents.find(v=>v.field==='mercury');
    const text=evt?.title || (station?station.title:'');
    const now=d.date===today(),chosen=d.date===activeDay;
    const desc=`${d.date} ${text||phaseNames[phaseIndex(d.s)]}，正午照明 ${roundPct(d.s)}%${d.retro?'，水星逆行':''}${now?'，今天':''}`;
    return `<button type="button" class="ap-cell${now?' ap-now':''}${chosen?' ap-selected':''}${evt?' ap-main-phase':''}" title="${desc}" aria-label="${desc}" aria-pressed="${chosen}" data-ap="day" data-ap-id="${d.date}">
      <span class="ap-day-number">${Number(d.date.slice(-2))}</span>${moonIcon(d.s)}
      ${evt?`<small>${text}</small>`:''}${d.retro||station?'<i></i>':''}
    </button>`;
  }
  function dayDetails(d){
    const {date,s,dayEvents,retro}=d;
    const p=phaseIndex(s);
    return `<section class="panel ap-day-detail" aria-live="polite">
      <div class="ap-detail-head">${moonIcon(s)}<div><div class="ap-small">${monthDay(Date.parse(date))} · 星期${'日一二三四五六'[new Date(date).getUTCDay()]}</div>
      <h2>${phaseNames[p]} <small>${roundPct(s)}% 照明</small></h2></div></div>
      <div class="ap-placements"><span>${ic('sun',17)}${longitudeName(s.sun)}</span><span>${ic('moon',17)}${longitudeName(s.moon)}</span></div>
      <div class="ap-schedule">${dayEvents.map(e=>`<div><time>${timeOf(e.time)}</time><span>${e.title}</span></div>`).join('')}<div><time>正午</time><span>水星${retro?'逆行':'顺行'} · ${longitudeName(s.mercury)}</span></div></div>
      <p>${phases[p][1]}</p><button class="primary full" data-a="daily">${ic('star',18)}查看${relative(date)}运势</button>
    </section>`;
  }
  function mercuryInfo(m){
    const period=m.retroPeriods.find(v=>v.since<m.end)||m.retroPeriods[0];
    if(!period)return '';
    const inMonth=period.since<m.end;
    return `<section class="panel ap-mercury"><h3>${inMonth?'水星逆行时段':'下次水星逆行'}</h3>
      ${[period.since,period.until].map((v,i)=>{
        const key=dateKey(v);
        const stamp=`${key.slice(0,4)!==activeDay.slice(0,4)?key.slice(0,4)+' 年 ':''}${monthDay(v)}　${timeOf(v)}`;
        const disabled=key<'1900-01-01'||key>'2050-12-31';
        return `<button data-ap="day" data-ap-id="${key}" ${disabled?'disabled':''}><b>${i?'结束':'开始'}</b><time>${stamp}</time></button>`;
      }).join('')}
      <p class="subtle">逆行指从地球看，水星的黄经暂时减小。</p>
    </section>`;
  }
  function calendar(){
    const info=monthInfo(activeDay.slice(0,7));
    const d=info.days[Number(activeDay.slice(-2))-1];
    const [y,m]=activeDay.split('-').map(Number);
    const yearOpt=Array.from({length:151},(_,i)=>[i+1900,(i+1900)+' 年']);
    const monthOpt=Array.from({length:12},(_,i)=>[i+1,(i+1)+' 月']);
    return apPage('LUNAR CALENDAR','月相日历',`<div class="ap-cal">
      <div class="panel ap-grid-shell">
        <div class="ap-switch">
          <button class="round" data-ap="month" data-ap-id="-1" aria-label="上个月" ${y===1900&&m===1?'disabled':''}>${ic('prev',16)}</button>
          ${selector('ap-year',yearOpt,y,'aria-label="年份"')}${selector('ap-month',monthOpt,m,'aria-label="月份"')}
          <button class="round" data-ap="month" data-ap-id="1" aria-label="下个月" ${y===2050&&m===12?'disabled':''}>${ic('next',16)}</button>
          <button class="link" data-ap="day" data-ap-id="${today()}">今天</button>
        </div>
        <div class="ap-days">${'一二三四五六日'.split('').map(s=>`<span class="ap-week">${s}</span>`).join('')}${'<span></span>'.repeat(info.offset)}${info.days.map(calCell).join('')}</div>
        <div class="ap-key"><span><i></i>水星逆行或转向</span><span>北京时间 · 正午月相</span></div>
      </div>
      ${dayDetails(d)}
      <section class="panel ap-phases"><h3>本月主要月相</h3><div>${info.events.map(e=>`<button data-ap="day" data-ap-id="${dateKey(e.time)}">${moonIcon(at(e.time))}<span>${e.title}<small>${Number(dateKey(e.time).slice(-2))} 日 ${timeOf(e.time)}</small></span></button>`).join('')}</div></section>
      ${mercuryInfo(info)}
      </div><p class="subtle center">月相图以北半球视角示意。主要月相按日月黄经差每过 90° 标记一次，事件时刻均为近似值。</p>`);
  }


  const colors=['#eba27d','#9ac698','#efce8b','#82c9dc'];
  const motifs=['把热情变成一次真实的尝试','给在意的事留出稳定的节奏','给好奇心留一点空间','听见感受，也说出自己的需要'];
  const weights=[3,3,2,2,2,1,1,1,1,1,2];
  function distribution(){
    const positions=natal();
    const list=elements.map((e,i)=>({e,i,count:0,members:[]}));
    plKeys.slice(0,profile.unknown?10:11).forEach((k,j)=>{
      const row=list[sign(positions[k])%4];
      row.count+=weights[j];
      row.members.push({j,title:plNames[j],sign:signName(positions[k]),weight:weights[j]});
    });
    const total=list.reduce((n,t)=>n+t.count,0);
    list.forEach(t=>{t.share=t.count*100/total;t.pct=Math.floor(t.share)});
    const rem=100-list.reduce((n,t)=>n+t.pct,0);
    [...list].sort((a,b)=>(b.share-b.pct)-(a.share-a.pct)).slice(0,rem).forEach(t=>t.pct++);
    const sorted=[...list].sort((a,b)=>b.count-a.count||(a.members[0]?.j??99)-(b.members[0]?.j??99));
    const highest=sorted[0],lowest=sorted[3];
    function chooseStone(t){
      const pool=stones.map((s,i)=>s[2]===t.e?i:-1).filter(i=>i>=0);
      return pool[(sign(positions.sun)+sign(positions.moon))%pool.length];
    }
    return {list,highest,lowest,total,mainStone:chooseStone(highest),accentStone:chooseStone(lowest)};
  }
  function stoneIndex(){return profile?distribution().mainStone:null}
  function ring(list,highest){
    let start=0;
    const arcs=list.map(t=>{
      const length=t.share;
      const out=length?`<circle cx="90" cy="90" r="74" pathLength="100" fill="none" stroke="${colors[t.i]}" stroke-width="11" stroke-dasharray="${Math.max(.01,length-.65)} 100" stroke-dashoffset="${-start}" transform="rotate(-90 90 90)"/>`:'';
      start+=length;
      return out
    }).join('');
    return `<div class="ap-donut"><svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="84" fill="none" stroke="#e7c287" stroke-width=".7" stroke-dasharray="1 3"/>${arcs}<circle cx="90" cy="90" r="64" fill="none" stroke="#e7c28766"/></svg><div><strong style="color:${colors[highest.i]}">${highest.e}</strong>主导元素</div></div>`
  }
  function guardian(){
    if(!profile)return apPage('GUARDIAN CRYSTAL','本命守护水晶',needChart('根据本命星盘的四元素分布，挑选一颗守护水晶和一颗搭配石。'));
    const {list,highest,lowest,total,mainStone:g,accentStone}=distribution();
    const stone=stones[g],tie=list.filter(t=>t.count===highest.count).length>1;
    return apPage('GUARDIAN CRYSTAL','本命守护水晶',`<div class="ap-stone-layout">
      <section class="panel ap-guard" style="--ap-tint:${stone[6]}">
        <button class="ap-gem" data-a="stone" data-v="${g}" aria-label="查看${stone[0]}详情">${gemArt(g)}</button>
        <h2>${stone[0]}</h2><div class="ap-small">${stone[1]}　·　${stone[3]}</div>
        <p>你的星盘中，${highest.e}元素${tie?'并列':''}占比最高，达到 ${highest.pct}%。用这颗${stone[0]}提醒自己，${motifs[highest.i]}。</p>
        <div class="actions center"><button class="secondary" data-a="stone" data-v="${g}">水晶详情</button><a class="primary" href="#bracelet" data-ap="bracelet" data-ap-id="${g}">${ic('gem',19)}设计手链</a></div>
      </section>
      <section class="panel ap-score"><div class="row"><h2>四元素分布</h2><button class="link" data-a="profile">${ic('edit',15)}出生资料</button></div>
        <div class="ap-split">${ring(list,highest)}<div class="ap-bars">${list.map(t=>`<div style="--ap-color:${colors[t.i]}"><b>${t.e}</b><span><i style="width:${t.share}%"></i></span>${t.pct}%</div>`).join('')}</div></div>
        <details><summary>查看星体落座与权重</summary>
          ${list.map(t=>`<div class="ap-line"><strong style="color:${colors[t.i]}">${t.e} · ${t.count} 分</strong><span>${t.members.map(b=>`${b.title}${b.sign}（${b.weight}）`).join('、')||'没有落入这一元素的星体'}</span></div>`).join('')}
          <p class="subtle">日、月各 3 分，水星、金星、火星和上升各 2 分，其余五颗行星各 1 分，共 ${total} 分。同分优先看太阳，再按月亮和行星顺序选择。同元素内按日月星座序号之和选石。</p>
        </details>
        ${profile.unknown?'<p class="subtle">出生时间未知，月亮按当地正午估算，未计入上升。</p>':''}
        ${stoneBanner(accentStone,'搭配石')}
        <p class="subtle">用${lowest.e}元素的${stones[accentStone][0]}作点缀，给星盘中占比较低的元素留一个位置。</p>
      </section>
    </div><p class="center subtle">配石规则取自本图鉴，供审美与自我探索使用。</p>`);
  }


  let partner=null,editing=false,selected=0;
  const aspects=[
    [0,'合相',6,'靠近','你们可能很快注意到彼此相似的地方，也容易把自己的偏好当成共同点。'],
    [60,'六合',4,'启发','彼此的不同长处可以互相启发。试着发出邀请，在回应里了解对方愿意参与多少。'],
    [90,'四分',5,'磨合','在同一个问题上，你们的第一反应可能各有方向。把希望对方做到的事说具体。'],
    [120,'三合',5,'默契','相处中可能出现合拍的时刻。把顺利的那次经历说出来，看看对方最在意哪一步。'],
    [180,'对分',6,'互补','你们可能各自看到了同一件事的一面。轮流站在彼此的立场上描述一次。']
  ];
  const topics=[
    ['自我与方向','各说一件最近最想尝试的事，看看哪一步可以一起走。'],
    ['情绪与陪伴','下次心情低落时，你希望有人陪你说话，还是给你留一点独处时间？'],
    ['沟通与理解','聊完重要话题，试着复述对方最在意的一点，再请对方补充。'],
    ['欣赏与亲近','回想一次被关心的瞬间，说说当时是哪一个小动作打动了你。'],
    ['行动与节奏','选一件小事，各自说出合适的开始时间，再一起商量分工。'],
    ['成长与探索','互换一件对方没试过的爱好，约一次不追求结果的体验。'],
    ['责任与边界','说清楚各自愿意承担的部分，给临时调整也留一点空间。']
  ];
  const modes=['主动尝试','稳步推进','交流想法','留意感受'];
  const synKeys=unknown=>unknown?[0,2,3,4,5,6]:[0,1,2,3,4,5,6,10];
  function matchRows(a,b){
    const rows=[];
    for(const i of synKeys(profile.unknown))for(const j of synKeys(partner.unknown)){
      const x=a[plKeys[i]],y=b[plKeys[j]],distance=Math.abs(diff(x,y));
      const aspect=aspects.find(asp=>Math.abs(distance-asp[0])<=asp[2]);
      if(aspect)rows.push({i,j,x,y,aspect,distance,gap:Math.abs(distance-aspect[0])});
    }
    return rows.sort((u,v)=>u.gap-v.gap);
  }
  function partnerFields(){
    const p=partner||{date:'',time:'',city:'北京',zone:8,unknown:false};
    return `<form class="ap-pair-form" id="ap-partner">
      <div class="row"><h2>对方的出生资料</h2>${partner?'<button type="button" data-ap="cancel" class="link">取消</button>':''}</div>
      <div class="formrow"><label>出生日期<input type="date" min="1900-01-01" max="${today()}" value="${esc(p.date)}" id="ap-date" required></label><label>出生时间<input type="time" id="ap-time" value="${esc(p.time)}" ${p.unknown?'disabled':''} required></label></div>
      <label class="check"><input type="checkbox" id="ap-unknown" ${p.unknown?'checked':''}>不确定对方的出生时间</label>
      <div class="formrow"><label>出生地${selector('ap-city',[...Object.keys(cities).map(v=>[v,v]),['other','其他地点']],p.city)}</label><label>出生时 UTC 时差<input id="ap-zone" type="number" step=".25" min="-12" max="14" value="${p.zone}" required></label></div>
      <div class="formrow" id="ap-loc" ${p.city==='other'?'':'hidden'}><label>纬度（北正南负）<input id="ap-lat" type="number" min="-89.99" max="89.99" step="any" value="${p.lat??''}" ${p.city==='other'?'':'disabled'} required></label><label>经度（东正西负）<input id="ap-lon" type="number" min="-180" max="180" step="any" value="${p.lon??''}" ${p.city==='other'?'':'disabled'} required></label></div>
      <div class="subtle">请征得对方同意。资料仅用于本页计算，刷新页面后清除。北京时间为 UTC+8，夏令时请手动调整。</div>
      <button class="primary" type="submit">${ic('star')}生成双人合盘</button>
    </form>`;
  }
  function synWheel(a,b,rows,chosen){
    const marks=['日','月','水','金','火','木','土','','','','升'];
    const start=270+(profile.unknown?0:a.asc);
    const pos=(x,r)=>coord(start-x,r);
    const labelBand=(s,r,unknown,color,isA)=>{
      const used=[];
      return synKeys(unknown).map(i=>{
        const v=s[plKeys[i]],sep=2*Math.asin(15/r)*180/Math.PI;
        let offset=0;
        while(used.some(old=>Math.abs(diff(v+offset,old))<sep))offset=offset>0?-offset:Math.abs(offset)+2;
        used.push(v+offset);
        const dot=pos(v,r+17),xy=pos(v+offset,r);
        const active=(isA?chosen?.i:chosen?.j)===i;
        return `<path d="M${dot}L${xy}" stroke="${color}" stroke-width=".85"/><circle cx="${dot[0]}" cy="${dot[1]}" fill="${color}" r="2.5"/><g transform="translate(${xy})"><circle r="13.5" fill="${active?color:'#07242a'}" stroke="${color}" stroke-width="1.25"/><text dy=".34em" font-size="16" text-anchor="middle" fill="${active?'#07242a':color}">${marks[i]}</text></g>`
      }).join('')
    };
    return `<svg viewBox="-256 -256 512 512" role="img" aria-label="双人星盘，外圈是我的星体，内圈是对方的星体">
      ${circ(247,1.4)}${circ(241,.7)}${circ(201,1)}${circ(155,.7,.55)}${circ(106,.8,.51)}
      ${many(12,i=>rot(start-i*30,201,'<path d="M0 0v-40" stroke="#ad905e"/>')+rot(start-i*30-15,220,`<g transform="rotate(${15+i*30-start})" color="#eac587">${sym(i,1.12)}</g>`))}
      ${rows.map(r=>`<path d="M${pos(r.x,177)}L${pos(r.y,132)}" stroke="${r===chosen?'#fff0bf':'#9bceb9'}" opacity="${r===chosen?1:.18}" stroke-width="${r===chosen?2.5:1.2}"/>`).join('')}
      ${labelBand(a,177,profile.unknown,'#f2cf8c',true)}
      ${labelBand(b,132,partner.unknown,'#84d4cc',false)}
      ${burst(16)}
    </svg>`;
  }
  function person(data,s,isA){
    const loc=data.city==='other'?[data.lat,data.lon].join('°, ')+'°':data.city;
    const utc='UTC'+(data.zone>=0?'+':'')+data.zone;
    return `<div class="ap-person"><div class="row"><h3>${isA?'我':'对方'}</h3><button class="link" ${isA?'data-a="profile"':'data-ap="edit"'}>${ic('edit',15)}修改资料</button></div>
      <div class="ap-small">${esc(data.date)}　${data.unknown?'时间未知':esc(data.time)} · ${esc(loc)} · ${esc(utc)}</div>
      <div class="ap-person-signs"><span>太阳${signName(s.sun)}</span><span>月亮${signName(s.moon)}${data.unknown?'（估算）':''}</span>${data.unknown?'':`<span>上升${signName(s.asc)}</span>`}</div></div>`;
  }
  function meaning(i,x){
    const t=traits[sign(x)],mode=modes[sign(x)%4];
    return ({0:t[0],1:'需要'+t[1],2:'说话可能'+t[2],3:'可能欣赏'+t[2]+'的人',4:'面对挑战，倾向于'+mode,5:'在成长中重视'+mode,6:'处理责任时重视'+mode,10:'初次见面时显得'+t[2]})[i];
  }
  function pairResult(a,b,rows){
    const sel=rows[selected]||rows[0];
    const key=sel&&[sel.i,sel.j].find(i=>i!==0&&i!==10)||0;
    return `<div class="ap-pair-result"><div class="ap-dual"><div>${synWheel(a,b,rows,sel)}</div><div class="ap-small"><b>外圈 · 我</b>　<span>内圈 · 对方</span></div></div>
      <div class="panel ap-insights"><h2>跨盘相位<small>共 ${rows.length} 组</small></h2>
        ${sel?`<div class="ap-focus" aria-live="polite"><strong>${topics[key][0]} · ${sel.aspect[3]}</strong>
          <p>我的${plNames[sel.i]}落在${signName(sel.x)}，${meaning(sel.i,sel.x)}。对方的${plNames[sel.j]}落在${signName(sel.y)}，${meaning(sel.j,sel.y)}。</p>
          <p>${sel.aspect[4]}</p><div class="ap-small">${topics[key][1]}</div></div>
          <div class="ap-aspects">${rows.map((r,i)=>`<button data-ap="aspect" data-ap-id="${i}" aria-pressed="${r===sel}"><span>${plNames[r.i]}</span><b>${r.aspect[1]} · ${r.aspect[0]}°</b><span>${plNames[r.j]}</span><small>偏差 ${r.gap.toFixed(1)}°</small></button>`).join('')}</div>
          <p class="subtle">左列为我的星体，右列为对方的星体。点选一组相位查看解读。</p>`:'<p>两张星盘在当前角度范围内未形成主要相位。可以从下方的落座对照开始。</p>'}
      </div></div>`;
  }
  function synastry(){
    const page=value=>apPage('SYNASTRY','双人合盘',value);
    if(!profile){partner=null;editing=false;selected=0;return page(needChart('先填写你的出生资料，再输入对方的信息，对照两张星盘中的相位与相处方式。'))}
    const a=natal();
    if(!partner||editing)return page(`<div class="panel ap-setup">${person(profile,a,true)}${partnerFields()}</div>`);
    const b=calcPerson(partner),rows=matchRows(a,b);
    const dimensions=[
      [profile.unknown||partner.unknown?0:1,'情绪与陪伴','谈一谈，最近有什么时刻让你感到被理解？'],
      [2,'沟通与理解','遇到意见不一，先各用一句话说清自己最在意的部分。'],
      [3,'欣赏与亲近','交换一件你希望对方留意的小事，看看你们如何表达关心。'],
      [4,'行动与节奏','各自选一件适合一起做的小事，把时间、分工和期待说清楚。']
    ];
    return page(`<div class="ap-profiles panel">${person(profile,a,true)}${person(partner,b,false)}</div>
      ${pairResult(a,b,rows)}
      <div class="ap-dimensions">${dimensions.map(([i,name,t])=>`<section class="panel"><h3>${name}</h3><p><b>我 · ${plNames[i]}${signName(a[plKeys[i]])}</b>　${meaning(i,a[plKeys[i]])}</p><p><span>对方 · ${plNames[i]}${signName(b[plKeys[i]])}</span>　${meaning(i,b[plKeys[i]])}</p><p class="ap-small">${t}</p></section>`).join('')}</div>
      <p class="subtle center">按黄经夹角偏差排列，合相和对分取 6°，三合与四分取 5°，六合取 4°。${profile.unknown||partner.unknown?'未知出生时间的一方按当地正午估算，合盘中不使用该方的月亮与上升。':''}解读只作交流参考。</p>
      <div class="actions center"><button data-ap="reset" class="secondary">清除对方资料</button></div>`);
  }

  function pickMonth(delta=0){
    const y=+$('#ap-year').value,m=+$('#ap-month').value +delta;
    const d=Math.min(+activeDay.slice(-2),new Date(Date.UTC(y,m,0)).getUTCDate());
    setDay(dateKey(Date.UTC(y,m-1,d)));
  }
  document.addEventListener('change',e=>{
    const t=e.target;
    if(t.id==='ap-city'){
      const hide=t.value!=='other';
      $('#ap-loc').hidden=hide;
      $('#ap-lat').disabled=$('#ap-lon').disabled=hide;
      if(hide)$('#ap-zone').value=8;
    }
    if(t.id==='ap-unknown')$('#ap-time').disabled=t.checked;
    if(t.id==='ap-year'||t.id==='ap-month')pickMonth();
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='ap-partner')return;
    e.preventDefault();
    const city=$('#ap-city').value;
    const [lat,lon]=cities[city]||[+$('#ap-lat').value,+$('#ap-lon').value];
    partner={date:$('#ap-date').value,time:$('#ap-time').value,city,unknown:$('#ap-unknown').checked,zone:+$('#ap-zone').value,lat,lon};
    selected=0;editing=false;render(true);
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-a="clearConfirmed"]')){partner=null;editing=false;selected=0}
    const t=e.target.closest('[data-ap]');
    if(!t)return;
    const {ap,apId}=t.dataset;
    if(ap==='bracelet'&&window.Studio?.useStone&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();window.Studio.useStone(+apId);return}
    if(ap==='month')pickMonth(+apId);
    if(ap==='day'){
      const inGrid=t.classList.contains('ap-cell');
      setDay(apId);
      if(!inGrid)$('#ap-year')?.closest('.ap-grid-shell')?.scrollIntoView({block:'nearest'});
      else document.querySelector('.ap-selected')?.focus({preventScroll:true});
    }
    if(ap==='edit'||ap==='cancel'||ap==='reset'){
      if(ap==='reset'){partner=null;selected=0}
      editing=ap==='edit';render(true);
    }
    if(ap==='aspect'){
      const list=t.closest('.ap-aspects'),scroll=list.scrollTop;
      selected=+apId;render();
      const target=$('.ap-aspects');
      if(target){target.scrollTop=scroll;target.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}
    }
  });
  window.AstroPlus=Object.freeze({synastry,calendar,guardian,stoneIndex});

})();
