(()=>{
'use strict';

 const planet=[
  ['太阳','Sun','自我与意愿','你想由自己决定的那件事','如果暂时放下旁人的评价，你想为哪个选择署名？'],
  ['月亮','Moon','情绪与归属','你需要怎样的照顾','今天哪一个瞬间让你松了口气？'],
  ['水星','Mercury','沟通与理解','信息有没有被准确传达','哪一句话还需要换种说法，才不会被误解？'],
  ['金星','Venus','喜爱与价值','什么值得你投入时间','你享受的是过程本身，还是得到的肯定？'],
  ['火星','Mars','行动与勇气','你愿意主动争取的事','有什么小行动能替你说出心里的愿望？'],
  ['木星','Jupiter','视野与成长','眼前还有哪些可能性','从谁的经历里，你能看到另一条路？'],
  ['土星','Saturn','责任与边界','承诺和实际能力的距离','哪一项责任可以换一种更持久的方式承担？'],
  ['天王星','Uranus','独立与改变','哪些惯例有了新的做法','如果可以改一条规则，你会从哪里动手？'],
  ['海王星','Neptune','想象与共情','期待与现实的交界','把愿望与已经发生的事分别写下，你发现了什么？'],
  ['冥王星','Pluto','放下与转变','你仍想牢牢掌握的部分','放松一点控制，能给什么腾出位置？'],
  ['北交点','North Node','成长与尝试','一项尚不熟练的新能力','哪个从未试过的小变化值得给一次机会？'],
  ['南交点','South Node','习惯与经验','过去的办法是否仍适合当下','什么老办法仍然可靠，又有哪些可以暂时放下？']
 ];
 const signPatterns=[
  ['Aries','直率','做一次简短的尝试','先行动，再根据反馈修正。遇到分歧时，为不同的反应速度留点余地。'],
  ['Taurus','稳健','从手里已有的资源开始','新计划可以先在熟悉的小范围里落地，再逐步加码。稳定的节奏也需要调整的空间。'],
  ['Gemini','好奇','向两个立场不同的人提问','听见不同的版本能补上盲点。收集信息后，记得也给自己的判断留一点时间。'],
  ['Cancer','关怀','先照顾此刻的感受','安稳的环境能让心里话更容易说出来。照顾周围的人时，也问问自己的需要。'],
  ['Leo','热忱','让自己的心意被看见','表达喜悦和展示作品，都是分享自我的方式。把掌声也留给一路协作的人。'],
  ['Virgo','细致','从一个能核实的细节着手','梳理步骤能把大问题拆小。动手前约定什么算完成，免得一直在同一个角落打磨。'],
  ['Libra','平衡','听完两方意见后说出自己的偏好','考虑不同的立场有助于合作。自己的意愿也值得在讨论中占有位置。'],
  ['Scorpio','深入','顺着反复出现的感受往下问','留意被忽略的情绪和动机。对他人的猜测，最好经过一次真诚的交谈再下结论。'],
  ['Sagittarius','开阔','把时间尺度拉长一点','换个文化背景或人生阶段来看，答案可能会不同。宏大的愿望也可以从眼前的一步开始。'],
  ['Capricorn','务实','定一个可以检查进度的小目标','责任感让长期投入成为可能。留意计划里有没有真正属于自己的休息时间。'],
  ['Aquarius','独立','想出一种和惯例不同的做法','从群体的视角观察问题，试着提出替代方案。别忘了听听受改变影响的人的感受。'],
  ['Pisces','共情','用图像或几句话表达直觉','想象力可以容纳看似矛盾的感受。把听到的事实和心里的联想分别记下来。']
 ];
 const house=[
  ['自我与形象','你如何介绍自己、做决定和迈出第一步','写一句你真心愿意用来介绍自己的话。'],
  ['资源与价值','你的时间、物品和个人价值感','列出本周最值得投入时间的两件事。'],
  ['学习与交流','日常对话、短途往来和新知识','选一次最近的对话，看看双方各自听到了什么。'],
  ['家庭与根基','居住空间、家庭记忆和内心的安稳感','把常待的角落布置成让自己感到放松的样子。'],
  ['创作与心动','喜欢的事物、浪漫体验和个人创意','留一小段时间，做一件不必交作品的创作。'],
  ['日常与分工','反复出现的任务、协作和生活节奏','把明天最费力的一项日常任务拆成三个步骤。'],
  ['伴侣与合作','一对一的关系、约定与彼此期待','想一句能和对方确认彼此期待的开场白。'],
  ['信任与共享','共同承担的责任、亲密感和私人边界','把共同事务中需要先征求同意的部分标出来。'],
  ['远方与信念','长途探索、深入学习和理解世界的方式','为一个你深信的观点找一种不同的解释。'],
  ['事业与方向','长期目标、职业方向和公众角色','记下希望半年后的自己能展示的一项成果。'],
  ['朋友与群体','朋友圈、团队和共同理想','约一位伙伴聊聊你们对共同目标的不同期待。'],
  ['独处与潜意识','隐秘的感受、休息和正在告别的事','给自己十分钟独处，写下一个反复浮现的念头。']
 ];
 const aspects=[
  ['合相','Conjunction',0,'汇合','两个主题聚到同一个方向，既能互相加强，也可能一时难以分辨各自的需要。','日月合相可以用来观察个人意愿与情绪需求在哪些地方相近。'],
  ['六合','Sextile',60,'配合','两个主题之间有交流的机会。主动探索或建立联系时，更容易注意到这种配合。','水星与金星六合时，可以从表达、审美和协作的联系来读。'],
  ['四分相','Square',90,'张力','两种需要在时间安排或处理方式上相互牵制。可以先弄清两边各自想保留什么。','火星与土星四分时，可以观察急于开始和顾及规则之间的冲突。'],
  ['三合相','Trine',120,'流动','两个主题相处得自然，有时也容易把擅长的事视为理所当然。','月亮与金星三合时，可以留意自己表达关心的方式。'],
  ['对分相','Opposition',180,'两端','两个主题在相对的方向上彼此呼应。尝试轮流从两端看同一件事。','太阳与月亮对分时，可以留意想做的事与想得到的照顾能否兼顾。']
 ];
 const elementText=[
  ['Fire','热情与行动','火象征动力、尝试与表现。它常用来描述还没有十足把握，也愿意先跨出一步的时刻。','给愿望配一个能在今天做完的动作。'],
  ['Earth','稳定与积累','土象征身体感受、资源和持久的投入。当计划需要落地时，可以借它来检视现实条件。','盘点手边的人力、时间和工具。'],
  ['Air','思考与交流','风象征信息、对话和多样的观点。它也提醒我们，听到更多声音以后仍可以保有自己的判断。','把最想问的问题写成一句清晰的话。'],
  ['Water','情绪与连接','水象征感受、直觉与共情。用它来回顾关系时，可以练习分清自己的情绪与对他人情绪的猜想。','给今天最明显的感受取个名字。']
 ];
 const nums={
  1:['开创','你可能更享受自己做决定和带头试验的过程。给同伴说出不同意见的机会，也能帮你走得更远。','遇到空白时，愿意先起个头。','给搁置已久的想法做一次小规模尝试。'],
  2:['协作','你容易听到言外之意，也重视人与人的相处。练习在照顾整体气氛的同时表达自己的立场。','擅长听出两个人各自的在意之处。','找一位愿意互相反馈的伙伴，把期待和分工说清。'],
  3:['表达','故事、画面或谈话能让你的感受变得具体。挑一个喜欢的主题，练习把作品带到最后一步。','善于把抽象的想法说得生动。','选一种喜欢的表达方式，留下一件完整作品。'],
  4:['秩序','你可能从可预期的安排中获得踏实感。为变化预留时间，往往比把日程排得严丝合缝更实用。','能把杂乱的信息整理成清楚的步骤。','从一件重复做的事开始，建立适合自己的习惯。'],
  5:['探索','新鲜的环境和选择会点燃好奇心。给每次试验一个短期限，走过一段再判断要不要继续。','面对临时变化，常能想到第二种办法。','接触一个陌生领域，记下它如何改变了你的看法。'],
  6:['关怀','你对周围的需要比较敏感，也重视承诺。答应帮忙前，先看看自己还有多少精力。','能留意日常生活里容易被忽略的需要。','和身边的人一起商量分工，也为自己争取照顾。'],
  7:['求知','你可能喜欢一个人把问题琢磨透。给思考设一个停靠点，让想法有机会被实际验证。','习惯透过表面追问事情的原因。','定下一个值得研究的问题，按月整理新的发现。'],
  8:['统筹','你在意想法怎样变成可见的成果。留意过程中的合作与边界，给不同形式的贡献留出位置。','容易看到目标、资源与时间之间的联系。','为一个重要目标列出里程碑，定期核对付出与收获。'],
  9:['完成','你可能很在意一件事对更多人的意义。把关怀放在具体、可持续的行动中，也允许自己告别。','能从不同立场寻找一件事的整体意义。','整理没有收尾的项目，决定哪些该完成，哪些可以放下。'],
  11:['灵感','你可能对语气、氛围和细微的变化格外敏锐。把直觉写下来，日后再核对当时忽略的线索。','常能把难以说清的感觉转化成灵感。','建一个灵感簿，每月挑一个想法做成小样。'],
  22:['建造','你容易想象一个长远计划的全貌。给它找一个合适的伙伴，再缩小到本周能完成的一部分。','能够从远处的目标倒推出眼前所需的准备。','让一个长期构想有具体的时间表和可展示的初稿。'],
  33:['分享','你可能愿意把亲身经验传给需要的人。在分享前先听对方的问题，给彼此留下选择的自由。','擅长用亲身经历和耐心帮助别人理解难点。','把积累的经验整理成可以反复使用的小指南。']
 };
 const mk=(action,label,cls='secondary',v='')=>`<button type="button" class="${cls}" data-xtra="${action}" data-index="${v}">${label}</button>`;
 const planetSymbols=[
  'M0 -9a9 9 0 1 1 0 18a9 9 0 1 1 0-18M0 -1.2a1.2 1.2 0 1 1 0 2.4a1.2 1.2 0 1 1 0-2.4',
  'M4 -10A10.8 10.8 0 1 0 4 10A11.5 11.5 0 0 1 4 -10Z',
  'M-5 -11A5 5 0 0 0 5 -11M0 -6a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11M0 5v6M-4 8h8',
  'M0 -10a6.7 6.7 0 1 1 0 13.4a6.7 6.7 0 1 1 0-13.4M0 3.4v8M-4.4 7h8.8',
  'M-3 -3.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13M1.8 -1.8L10 -10H2M10 -10v8',
  'M-7 -5C-12 -11 0 -14 0 -6Q0 .5 -9 5H9M5 -10v21',
  'M-9 -7h9M-5 -11V3C-3 -5 9 -7 5 2C3 6 -1 10 5 11',
  'M0 -7v12M-6 -2H6M-10 -9H-6V5H-10M10 -9H6V5H10M0 5a3 3 0 1 1 0 6a3 3 0 1 1 0-6',
  'M0 -11V11M-8 -8C-9 7 9 7 8 -8M-4 7H4M-2 -8L0 -11L2 -8',
  'M0 -11a4 4 0 1 1 0 8a4 4 0 1 1 0-8M-8 -6a8 8 0 0 0 16 0M0 2V11M-5 7H5',
  'M-5 5C-16 -14 16 -14 5 5M-5 5a3 3 0 1 1 -6 0a3 3 0 1 1 6 0M5 5a3 3 0 1 1 6 0a3 3 0 1 1 -6 0',
  'M-5 -5C-16 14 16 14 5 -5M-5 -5a3 3 0 1 1 -6 0a3 3 0 1 1 6 0M5 -5a3 3 0 1 1 6 0a3 3 0 1 1 -6 0'
 ];
 const path=d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
 const dieMark=(kind,i)=>kind===0?path(planetSymbols[i]):kind===1?sym(i):`<text fill="currentColor" text-anchor="middle" font-family="Georgia, serif" font-size="22" y="7">${i+1}</text>`;
 const dieName=(kind,i)=>[planet[i][0],signs[i]+'座',`第 ${i+1} 宫`][kind];
 const colorways=[['#4d2049','#904575','#35122c'],['#134b50','#328879','#062524'],['#182c50','#466495','#091934']];
 // Each visible face is a pentagon. The radial proportions are those of a face-on dodecahedron.
 function dieSvg(k,i){
  const r=42,R=42*(1+Math.sqrt(5))/2,u='xdie'+k;
  const pts=Array.from({length:5},(_,j)=>coord(72*j,r)),outer=Array.from({length:10},(_,j)=>coord(36*j,R));
  const col=colorways[k];
  return `<svg viewBox="-78 -78 156 156" aria-hidden="true" class="x-die">
   <defs><linearGradient id="${u}base" x1="0" x2=".48" y1="0" y2="1"><stop stop-color="${col[1]}"/><stop offset=".58" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[2]}"/></linearGradient>
   <linearGradient id="${u}rim" x2=".35" y2=".9"><stop stop-color="#fff2ca"/><stop offset=".64" stop-color="#d1a56d"/><stop offset="1" stop-color="#805d3f"/></linearGradient>
   <radialGradient id="${u}tint" fx=".25" fy=".13"><stop stop-color="#ffefc8" stop-opacity=".33"/><stop offset=".7" stop-color="${col[0]}" stop-opacity=".03"/><stop offset="1" stop-color="${col[2]}" stop-opacity=".3"/></radialGradient></defs>
   <polygon points="${outer.join(' ')}" fill="url(#${u}base)" stroke="url(#${u}rim)" stroke-width="2.5" stroke-linejoin="round"/>
   ${many(5,j=>{const c=[pts[j],outer[j*2],outer[j*2+1],outer[(j*2+2)%10],pts[(j+1)%5]].join(' ');
     return `<polygon points="${c}" fill="${j===4?'#fff3d0':'#00040e'}" fill-opacity="${[.05,.3,.49,.2,.16][j]}" stroke="url(#${u}rim)" stroke-width="1.3"/>
     <g transform="rotate(${36+j*72}) translate(0 -49) scale(.85 .51)" color="#e9ce94" opacity=".72">${dieMark(k,(i+1+2*j)%12)}</g>`})}
   <polygon points="${pts.join(' ')}" fill="url(#${u}base)" stroke="url(#${u}rim)" stroke-width="2.1"/>
   <polygon points="${pts.join(' ')}" transform="scale(.9)" stroke="#ffdfa0" stroke-width=".65" fill="none"/>
   <polygon points="${outer.join(' ')}" fill="url(#${u}tint)"/>
   ${many(5,j=>rot(j*72,33,burst(3.5)))}
   <g transform="scale(1.95)" color="#ffe5ac">${dieMark(k,i)}</g>
   </svg>`;
 }
 const dieTopics=['行星','星座','宫位'],explain=['关注什么','如何回应','发生在哪'];
 let prompt='',current=null,held=[false,false,false],history=[];
 let didRestore=false;
 function validThrow(v){return v&&Array.isArray(v.faces)&&v.faces.length===3&&v.faces.every(i=>Number.isInteger(i)&&i>=0&&i<12)&&typeof v.day==='string'}
 function restoreRolls(){
  if(didRestore)return;
  const raw=read('astroDice',[]);
  history=Array.isArray(raw)?raw.filter(validThrow).slice(0,12):[];
  didRestore=true;
 }
 function readRoll({faces:[p,z,h]}){
  const obj=planet[p],way=signPatterns[z],scene=house[h];
  return [`在「${scene[0]}」这个领域里，${obj[0]}提示你留意${obj[3]}。可以借用${signs[z]}座的${way[1]}，${way[2]}。`,obj[4],scene[2]];
 }
 const rollTitle=x=>x.faces.map((f,i)=>dieName(i,f)).join(' · ');
 function table(){
  const faces=current?.faces||[0,6,6];
  const meanings=[planet[faces[0]][2],signPatterns[faces[1]][1],house[faces[2]][0]];
  return faces.map((n,k)=>`<button type="button" class="x-die-btn" data-xtra="hold" data-index="${k}" aria-pressed="${held[k]}" ${!current?'disabled':''}>
    <span>${dieTopics[k]}</span>${dieSvg(k,n)}<strong>${current?dieName(k,n):explain[k]}</strong>
    <small>${current?meanings[k]:'待投掷'}</small>${current?`<span class="x-lock">${held[k]?'已保留':'保留此骰'}</span>`:''}</button>`).join('');
 }
 function diceResult(){
  if(!current)return '<p class="subtle center">第一次投掷后，可点选一至两枚骰子保留结果，只重投其他骰子。</p>';
  let [focus,ask,act]=readRoll(current);
  return `<section class="panel x-reading"><div class="kicker">${esc(current.day)}</div><h2>${rollTitle(current)}</h2>
    ${current.ask?`<p class="x-ask">「${esc(current.ask)}」</p>`:''}
    <p>${focus}</p><div class="x-pair"><section><b>问问自己</b><p>${ask}</p></section><section><b>试试这一步</b><p>${act}</p></section></div>
    ${mk('save-dice',ic('book',17)+'写入手记','secondary full')}</section>`;
 }
 function showHistory(){
  if(!history.length)return '';
  return `<details class="x-history panel"><summary>最近投掷 · ${history.length} 组</summary><p class="subtle">此处只在本机保留最近 12 组骰面。保存问题和想法可写入手记。</p>
   ${history.map((x,i)=>mk('past',`<span>${rollTitle(x)}</span><small>${esc(x.day)}</small>`,'x-hist-row',i)).join('')}
   ${mk('eraseRolls','清空投掷历史','text-btn')}</details>`;
 }
 function dice(){
  restoreRolls();
  return `<div class="wrap inside x-extras x-narrow">${pageHead('ASTRO DICE','占星骰子','用三枚十二面骰，换个角度看看心里的问题。')}
   <form class="panel x-dice-form" id="x-roll-form"><label>想问的事<small>选填</small><input name="ask" autocomplete="off" maxlength="120" value="${esc(prompt)}" placeholder="我可以怎样面对这次变化？"></label>
   <div id="x-dice" class="x-dice">${table()}</div>
   <div class="center"><button class="primary" type="submit" id="x-throw">${ic('star',19)}${current?'重新投掷':'投掷三骰'}</button></div></form>
   <div id="x-dice-note" aria-live="polite">${diceResult()}</div><div id="x-recent">${showHistory()}</div></div>`;
 }
 function redrawDice(animate){
  $('#x-dice').innerHTML=table();
  if(animate)$('#x-dice').querySelectorAll('[aria-pressed="false"] .x-die').forEach(e=>e.classList.add('x-tumble'));
  $('#x-throw').innerHTML=ic('star',19)+(held.includes(true)?'重投其余骰子':'重新投掷');
  $('#x-dice-note').innerHTML=diceResult();
  $('#x-recent').innerHTML=showHistory();
 }
 function throwDice(){
  const faces=held.map((x,i)=>x?current.faces[i]:Math.floor(Math.random()*12));
  current={day:today(),ask:prompt.trim(),faces};
  history=[{day:current.day,faces},...history].slice(0,12);
  save('astroDice',history);
  redrawDice(true);
 }


 const master=n=>[11,22,33].includes(n);
 const numName=['生命路径数','生日数','个人流年'];
 function calcDigits(raw,isDay=false){
  let digits=String(raw).replace(/\D/g,''),n=Number(digits);
  const sums=[];
  if(isDay&&(n<10||master(n)))sums.push(String(n));
  else do{
   const next=Array.from(digits).reduce((tot,v)=>tot+Number(v),0);
   sums.push(Array.from(digits).join(' + ')+' = '+next);
   n=next;digits=String(n);
  }while(n>9&&!master(n));
  return {n,sums};
 }
 function numerology(d,y){
  return [calcDigits(d),calcDigits(d.slice(-2),true),calcDigits(d.slice(-5)+'-'+y)];
 }
 const nowYear=()=>+today().slice(0,4);
 function figure(n){
  return `<svg class="x-nummark" viewBox="-62 -62 124 124" aria-hidden="true">${circ(53,1,.78)}${circ(49,.8,.68,'1 3')}${circ(41,.6,.62)}
  ${many(8,k=>rot(k*45,53,burst(k%2?4:8)))}
  <text x="0" text-anchor="middle" fill="currentColor" y="16" font-family="Georgia,serif" font-size="50">${n}</text></svg>`;
 }
 function numberResult(day,year){
  let parts=numerology(day,year);
  return `<div class="x-yearrow"><span>${esc(day)} 出生</span><div>${mk('yr-prev',ic('prev',16)+'<span class="x-vhide">上一年</span>','round')}<b>${year} 年</b>${mk('yr-next',ic('next',16)+'<span class="x-vhide">下一年</span>','round')}</div></div>
   <div class="x-nums">${parts.map(({n,sums},idx)=>`<article class="panel x-ncard"><h3>${numName[idx]}</h3>${figure(n)}<b>${master(n)?'主数 · ':''}${nums[n][0]}</b><p>${nums[n][idx+1]}</p>
   <div class="x-math"><small>${['出生年月日','出生日','出生月日与所选年'][idx]}</small>${sums.map(v=>`<span>${v}</span>`).join('')}</div></article>`).join('')}</div>
   <div class="actions center">${mk('save-num',ic('book',18)+'写入手记')}</div>`;
 }
 function numbers(){
  const b=profile?.date||'',yr=nowYear();
  return `<div class="wrap inside x-extras">${pageHead('NUMEROLOGY','生命灵数','从生日出发，探索长期倾向、日常优势与年度主题。')}
  <form class="panel x-nform" id="x-num-form"><label>出生日期<input type="date" id="x-born" max="${today()}" min="1900-01-01" required value="${esc(b)}"></label>
   <label>查看年份<input type="number" inputmode="numeric" id="x-yr" min="1900" max="2199" step="1" required value="${yr}"></label>
   <button type="submit" class="primary">${ic('star',18)}计算灵数</button></form>
   <div aria-live="polite" id="x-num-result" ${b?`data-born="${esc(b)}" data-year="${yr}"`:''}>${b?numberResult(b,yr):''}</div>
   <details class="x-guide" ${b?'':'open'}><summary>计算方法与主数</summary>
   <p>生命路径数将公历出生年月日的每一位数字相加。生日数只取出生日。个人流年取出生月日和所选公历年份，按当年 1 月至 12 月来读。</p>
   <p>每次相加后，若得到 11、22 或 33，就保留为主数。其他两位数继续相加，直到剩下一位。生日数直接遇到 11 或 22 也会保留。</p>
   <p>例如 1990 年 1 月 1 日的生命路径数为 1 + 9 + 9 + 0 + 0 + 1 + 0 + 1 = 21，再把 2 和 1 相加得到 3。</p>
   <p>这里使用逐位相加的算法。灵数仅是一种象征性的自我探索练习，修改此处的生日不会更改你的星盘资料。</p></details></div>`;
 }
 function compute(){
  const form=$('#x-num-form'),date=$('#x-born').value,y=+$('#x-yr').value,area=$('#x-num-result');
  if(!form.reportValidity())return;
  if(y<+date.slice(0,4)){toast('请选择出生当年或以后的年份');return}
  area.dataset.born=date;area.dataset.year=String(y);area.innerHTML=numberResult(date,y);
 }
 function stepYear(by){
  const newYear=+$('#x-yr').value+by;
  if(newYear>2199||newYear<1900)return toast('可选年份为 1900 至 2199 年');
  if(newYear<+$('#x-born').value.slice(0,4))return toast('已经是出生年份');
  $('#x-yr').value=String(newYear);compute();
 }
 function noteNumbers(){
  const {born,year}=$('#x-num-result').dataset;
  const text=numerology(born,year).map(({n,sums},i)=>`${numName[i]} ${n} · ${nums[n][0]}\n${sums.join('\n')}\n${nums[n][i+1]}`).join('\n\n');
  editNote({type:'text',day:today(),title:`${year} 年 · 生命灵数`,text:`${born} 出生\n\n${text}`});
 }
 const categories=['全部','塔罗','牌阵','星座','行星与交点','宫位','相位','元素','月相','水晶','灵数','已收藏'];
 const suits=['大阿尔卡那','权杖','圣杯','宝剑','星币'];
 const suitInfo=['人生阶段与内在课题','行动、创意与意志','情感、联结与想象','思考、沟通与判断','资源、日常与实践'];
 const cnNums='一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ');
 const phaseWords=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
 const phaseInfo=['日月黄经相近，月球朝向地球的一侧主要处在暗面。','新月过后，月面明亮的部分逐渐增多，形成细弯的月牙。','月亮在黄经上领先太阳约 90°，可见月面约一半受到照亮。','受光区域超过半个可见月面，并继续扩大。','日月黄经相差约 180°，面向地球的月面几乎全部被照亮。','满月之后，亮面逐渐减少，仍超过可见月面的一半。','月亮相对太阳的黄经差接近 270°，受光部分约占可见月面的一半。','亮面继续缩小，直到下一个新月。'];
 const aspectsAliases=['合','六分相','刑相 刑克 直角','拱相 三分相','对冲 冲相'];
 function library(){
  const all=[];
  function add(cat,index,name,en,kw,body,art,aliases=''){
    const group=categories[cat],id=cat+'-'+index;
    const search=[name,en,group,kw,body.flat().join(' '),aliases].join(' ').normalize('NFKC').toLowerCase();
    all.push({cat,index,id,name,en,kw,body,art,search,group});
  }
  Deck.forEach((d,i)=>{
   const suite=i<22?0:1+Math.floor((i-22)/14),[kw,up]=d.up.split('｜'),[downKw,down]=d.down.split('｜');
   add(1,i,d.name,d.en,kw,[[suits[suite]+' · '+d.element+'元素',suitInfo[suite]],['正位 · '+kw,up+' '+d.askUp],['逆位 · '+downKw,down+' '+d.askDown]],
    ()=>cardArt(i),suite?`小阿尔卡那 ${suits[suite]}${(i-22)%14+1} ${(i-22)%14===0?suits[suite]+'王牌':''}`:'大牌');
  });
  spreads.forEach(([name,desc,slots],i)=>add(2,i,name,'',`${slots.length} 张牌`,[['适用问题',desc],['抽牌顺序',slots.map((s,j)=>`${j+1}. ${s}`).join('　')],['阅读方式','先读每个位置的主题，再将牌义代入。把不同位置给出的提示连成一个具体行动。']],()=>layout(i)));
  signPatterns.forEach(([en,kw,method,body],i)=>add(3,i,signs[i]+'座',en,`${elements[i%4]}象 · ${kw}`,[['元素与模式',`${elements[i%4]}元素 · ${['基本','固定','变动'][i%3]}星座`],['表达风格',body],['尝试方向',method+'。'+traits[i][5]]],()=>glyph(i)));
  planet.forEach(([name,en,kw,meaning,ask],i)=>add(4,i,name,en,kw,[['象征意义',`${name}让人思考${meaning}。`],['阅读提示',i>=10?'月球轨道平面与黄道面的交线产生两个交点。南北交点在黄道上相对，常用于回顾习惯和新的尝试。':'把星座看作表达方式，把宫位看作生活领域，再把这个主题放到具体情境里。'],['自问',ask]],()=>`<svg viewBox="-14 -14 28 28">${dieMark(0,i)}</svg>`));
  house.forEach(([kw,body,act],i)=>add(5,i,`第${cnNums[i]}宫`,`House ${i+1}`,kw,[['生活领域',body+'。'],['阅读提示','观察落入这个宫位的星体，它们分别带来不同的关注点。空宫也有对应的生活主题。'],['练习',act]],()=>figure(i+1),`第${i+1}宫 ${i+1}宫`));
  aspects.forEach(([name,en,angle,kw,body,ex],i)=>add(6,i,name,en,`${angle}° · ${kw}`,[['理想角度',`两个星体之间最短的黄经夹角接近 ${angle}°。实际角度与理想角度之间允许的偏差称为容许度。`],['象征意义',body],['阅读示例',ex]],()=>`<svg viewBox="-20 -20 40 40">${circ(15,.8,.6)}${path('M0 -15V0L'+coord(angle,15))}<circle cy="-15" r="2" fill="currentColor"/>${rot(angle,15,'<circle r="2" fill="currentColor"/>')}</svg>`,aspectsAliases[i]));
  elementText.forEach(([en,kw,body,act],i)=>add(7,i,elements[i]+'元素',en,kw,[['象征意义',body],['星座',signs.filter((_,j)=>j%4===i).map(n=>n+'座').join(' · ')],['塔罗花色与图鉴水晶',suits[[1,4,3,2][i]]+' · '+stones.filter(g=>g[2]===elements[i]).map(g=>g[0]).join(' · ')],['练习',act]],()=>`<svg viewBox="-15 -15 30 30"><g transform="rotate(${i%2?180:0})">${path('M0 -10L11 9H-11Z'+([1,2].includes(i)?'M-9 -1H9':''))}</g></svg>`));
  phases.forEach(([kw,phrase,body],i)=>add(8,i,phaseNames[i],phaseWords[i],kw,[['观察月亮',phaseInfo[i]],['象征主题',phrase],['练习',body]],()=>phaseIcon({phase:i*45,illum:(1-Math.cos(Math.PI*i/4))/2})));
  stones.forEach(([name,en,el,kw,desc,act,,family,aliases,material],i)=>add(9,i,name,en,kw,[[el+'元素',desc],[family,material],['相关名称',aliases],['练习',act],['图鉴说明','元素归类是这本图鉴中的象征设定，仅用于审美和自我探索。']],()=>gemArt(i),aliases));
  Object.entries(nums).forEach(([id,[kw,life,birth,yr]])=>add(10,+id,`灵数 ${id}`,'',master(+id)?'主数 · '+kw:kw,[['生命路径',life],['生日数',birth],['个人流年',yr]],()=>figure(+id)));
  return all;
 }
 let list,marked=[],cat=0,term='',suit=-1,page=0,visible=[];
 const count=12;
 function initList(){
  if(list)return;
  list=library();
  const stored=read('knowledgeBookmarks',[]);
  if(Array.isArray(stored))marked=list.filter(item=>stored.includes(item.id)).map(item=>item.id);
 }
 function results(){
  const terms=term.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  const match=x=>terms.every(t=>x.search.includes(t));
  let arr=list.filter(x=>match(x)&&(cat===0||(cat===categories.length-1?marked.includes(x.id):x.cat===cat))&&(cat!==1||suit===-1||x.index<22&&suit===0||x.index>=22&&1+Math.floor((x.index-22)/14)===suit));
  if(term.trim()){
    const rank=x=>terms.reduce((s,t)=>s+(x.name.toLowerCase()===t?8:x.name.includes(t)?5:x.en.toLowerCase().includes(t)?3:x.kw.includes(t)?2:0),0);
    arr.sort((a,b)=>rank(b)-rank(a));
  }else if(!cat){
   // Place a representative of each topic on the first screen.
   const ids=['1-17','3-0','4-1','5-6','7-2','9-0','6-3','2-1','8-4','10-11','1-1','1-22'];
   arr=[...ids.map(k=>list.find(x=>x.id===k)),...arr.filter(v=>!ids.includes(v.id))];
  }
  return arr;
 }
 function filtersBar(){
  return `<div class="x-filters" role="group" aria-label="知识分类">${categories.map((c,i)=>`<button data-xtra="topic" data-index="${i}" type="button" aria-pressed="${cat===i}">${c}</button>`).join('')}</div>`+
   (cat===1?`<div class="x-filters x-suits" role="group" aria-label="塔罗分类">${['全部牌',...suits].map((s,i)=>`<button data-xtra="suit" data-index="${i-1}" type="button" aria-pressed="${suit===i-1}">${s}</button>`).join('')}</div>`:'');
 }
 function markupResults(){
  visible=results();
  const total=Math.ceil(visible.length/count);
  if(!total)return `<div class="empty center"><p>${cat===categories.length-1&&!term?'点开任意条目即可收藏，方便随时回看。':'没有找到匹配条目，请换个词或查看全部主题。'}</p>${mk('clear-search','浏览全部')}</div>`;
  page=Math.max(0,Math.min(page,total-1));
  const rows=visible.slice(page*count,(page+1)*count);
  return `<div class="x-hit"><span>共 ${visible.length} 条</span><span>第 ${page+1} / ${total} 页</span></div>
   <div class="x-catalog">${rows.map((x,j)=>`<button type="button" class="x-entry panel" data-xtra="entry" data-index="${page*count+j}">
    <span class="x-art x-kind${x.cat}">${x.art()}</span><span class="x-entry-text"><small>${x.group}${marked.includes(x.id)?' · 已收藏':''}</small><strong>${x.name}</strong><span>${x.kw}</span></span></button>`).join('')}</div>
   ${total>1?`<div class="actions center">${page?mk('prev','上一页'):''}${page+1<total?mk('next','下一页'):''}</div>`:''}`;
 }
 function learn(){
  initList();
  return `<div class="wrap inside x-extras x-library">${pageHead('ARCANA LIBRARY','神秘学知识库','查一张牌，或从星盘上的一个符号开始。')}
   <div class="x-find"><input id="x-search" type="search" aria-label="搜索知识条目" placeholder="搜索牌名、星座、含义或英文名" maxlength="100" value="${esc(term)}">${mk('random',ic('star',17)+'随心读')}</div>
   <div id="x-topics">${filtersBar()}</div><div id="x-matches" aria-live="polite">${markupResults()}</div></div>`;
 }
 function refreshList(reset=true){
  if(reset)page=0;
  $('#x-topics').innerHTML=filtersBar();$('#x-matches').innerHTML=markupResults();
 }
 let opened=null,readingList=[];
 function openEntry(idx){
  const x=readingList[idx];if(!x)return;
  opened=x;
  const liked=marked.includes(x.id);
  pop(`${x.name}${x.en?`<small>${x.en}</small>`:''}`,`<div class="x-open-entry">
   <div class="x-art x-kind${x.cat}">${x.art()}</div>
   <div class="center x-key">${x.group} · ${x.kw}</div>
   ${x.body.map(([head,text])=>`<section><b>${head}</b><p>${text}</p></section>`).join('')}
   <div class="actions center">
   ${readingList.length>1?mk('switch-entry','上一条','secondary',(idx+readingList.length-1)%readingList.length):''}
   ${mk('bookmark',ic('fav',16)+(liked?'已收藏':'收藏'),liked?'secondary liked':'secondary',idx)}
   ${readingList.length>1?mk('switch-entry','下一条','secondary',(idx+1)%readingList.length):''}</div></div>`);
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='x-search'){term=e.target.value;page=0;$('#x-matches').innerHTML=markupResults()}
  if(e.target.form?.id==='x-roll-form')prompt=e.target.value;
 });
 document.addEventListener('submit',e=>{
  if(e.target.id==='x-roll-form'){e.preventDefault();prompt=e.target.elements.ask.value;throwDice()}
  if(e.target.id==='x-num-form'){e.preventDefault();compute()}
 });
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-xtra]');if(!el)return;
  const a=el.dataset.xtra,i=+el.dataset.index;
  switch(a){
   case 'hold':
    if(!current)return;
    if(!held[i]&&held.filter(Boolean).length===2)return toast('至少留一枚骰子用于投掷');
    held[i]=!held[i];el.setAttribute('aria-pressed',String(held[i]));el.querySelector('.x-lock').textContent=held[i]?'已保留':'保留此骰';
    $('#x-throw').innerHTML=ic('star',19)+(held.includes(true)?'重投其余骰子':'重新投掷');break;
   case 'past':current=history[i];held.fill(false);redrawDice(false);$('#x-dice').scrollIntoView({block:'center'});break;
   case 'eraseRolls':pop('清空投掷历史',`<p>清除本机保存的骰面记录？已写入手记的内容会保留。</p><div class="actions"><button class="secondary" data-a="close">取消</button>${mk('confirm-erase','确认清空','primary')}</div>`);break;
   case 'confirm-erase':history=[];save('astroDice',history);modal.close();$('#x-recent').innerHTML='';break;
   case 'save-dice':editNote({type:'text',day:current.day,title:'占星骰子 · '+rollTitle(current),text:[current.ask,...readRoll(current)].filter(Boolean).join('\n\n')});break;
   case 'yr-prev':stepYear(-1);break;
   case 'yr-next':stepYear(1);break;
   case 'save-num':noteNumbers();break;
   case 'topic':cat=i;suit=-1;refreshList();break;
   case 'suit':suit=i;refreshList();break;
   case 'clear-search':cat=0;suit=-1;term='';$('#x-search').value='';refreshList();break;
   case 'prev':case 'next':page+=a==='next'?1:-1;refreshList(false);$('#x-topics').scrollIntoView({block:'start'});break;
   case 'entry':readingList=visible.slice();openEntry(i);break;
   case 'random':readingList=(visible.length?visible:list).slice();openEntry(Math.floor(Math.random()*readingList.length));break;
   case 'switch-entry':openEntry(i);break;
   case 'bookmark':{
    if(!opened)return;
    marked=marked.includes(opened.id)?marked.filter(k=>k!==opened.id):[...marked,opened.id];
    if($('#x-matches'))refreshList(false);
    openEntry(i);save('knowledgeBookmarks',marked);break;
   }
  }
 });
 window.Extras={dice,numbers,learn};

})();
