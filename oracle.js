
/* Local intent model and card combination engine. Trains on the fixed labelled
   examples below, never on visitors' questions. The optional generative
   extension runs in its own module worker on explicit request. */
window.Oracle=(()=>{
 const intents=[
  ['感情','他喜欢我吗|她对我的感觉|还要不要和前任复合|恋爱感情很迷茫|感情爱情恋爱|感情状况|分手后我们还能和好吗|和对象吵架|暧昧期适合表白吗|暗恋的人有机会吗|男朋友和女朋友|对方会主动联系我吗|爱情缘分和婚姻|最近的桃花怎么样|什么时候脱单|异地恋失恋约会|我们之间的关系如何|我和他合适吗|我喜欢的人不回消息|相亲结婚伴侣|还爱我吗|我的正缘|另一半的想法|love romance',
    '先把想象中的答案放到一边。对方说过什么、做过什么？哪一件事让你感到被尊重？',
    ['发出一次具体、可以被拒绝的邀请，看看彼此是否愿意一起安排时间。','回想最近三次相处，写下哪一次让你感到安稳，以及当时具体发生了什么。','把“你到底怎么想”改成“下次遇到这种事，你希望我们怎样沟通”。','给自己的感受取个名字。试着只表达这种感受，给对方留出回应的空间。']],
  ['学业','考试可以通过吗|这学期学习方向|我应该选什么专业|考研考公上岸|研究生复试|升学高考志愿录取|保研出国留学|大学成绩和绩点|论文毕业答辩|备考准备|老师导师课题|读博还是就业|四级六级英语|课程作业|最近要不要报班|我的学业|学业前途|学校学习压力|竞赛比赛能获奖吗|study exam',
    '眼下最不确定的环节，是知识没掌握、时间不够，还是一到关键时刻就慌？先挑一项检验。',
    ['挑一道你总想跳过的题，合上答案试十分钟，记下真正卡住的那一步。','把最近三次失误分类，只为出现次数最多的那一类安排一次练习。','请同学听你用三句话解释最难的知识点，看看哪一句还说不清。','回看最近一次学得顺的时候，找一个可以在下次复习时复用的条件。']],
  ['工作','工作发展和事业方向|事业工作事业|事业职业|是否要换工作或者辞职|跳槽转行面试|职业晋升和升职加薪|找实习应聘校招|创业开店|项目和团队协作|同事领导关系|公司裁员|职场遇到困难|接不接受这份offer|入职转正离职|新岗位发展|求职简历|要不要接新任务|换部门和老板沟通|上班就业|career job work',
    '在意的是成长、回报还是相处方式？选出你最不愿牺牲的一项，把它作为比较标准。',
    ['找一次低成本试做的机会。先做出能给人看的小样，再问一位同行的意见。','核实一项最重要的工作条件，记下对方能承诺的范围和复查时间。','把你的预期和顾虑写成两个问题，找一位做过类似工作的人聊一聊。','回想工作中最有劲和最疲惫的两个时刻，比较当时承担的任务和角色。']],
  ['相处','朋友怎么相处|同学闺蜜绝交|家庭关系父母沟通|室友之间吵架|人际关系被误会|朋友冷战矛盾|家里人不理解|友情和好|社交认识新朋友|妈妈爸爸弟弟姐姐|宿舍同学矛盾|好朋友疏远|亲人之间的隔阂|怎么融入集体|家人不同意|friend family',
    '试着把冲突放回到某个具体场景。你们当时各自想争取什么，又有哪些事还没有问清？',
    ['选一个双方都不忙的时刻，约十分钟只讨论一件事。','找出反复出现的一条分歧，提出一个可以试行一周的小约定。','把自己的理解讲给对方听，再问一句“我哪里理解错了？”','留意哪句话让你感到委屈。下次用“我希望……”说出它背后的需要。']],
  ['选择','两个选择选哪个好|我该如何做决定|二选一哪一个|选择A还是B|要不要搬家|去哪个城市生活|犹豫纠结选项|应该留下还是离开|未来方向怎么选|做出选择|出行旅行计划|买哪个更合适|留在本地还是去外地|做这件事合不合适|是否应该放弃|值不值得尝试|choice decision',
    '把每个选择都放在同一个时间尺度下。一个月后，你想用什么变化判断这一步值得？',
    ['从两个选项各取一件最小可试的事，做完再比较真实感受。','逐项列出两条路会占用的时间、精力和资源，再标出可以撤回的部分。','分别替两个选项写一句最有力的支持理由，再交换立场质疑它。','想象选定之后的一个普通早晨。比较两幅画面里，哪种日常更贴近你的愿望。']],
  ['自我','最近状态不好|情绪压力焦虑|迷茫如何成长|我需要注意什么|今天的运势如何|内心感受与自我|如何获得自信|灵感创作|我很疲惫|我该如何改变|最近心情|拖延想法和行动|我的未来|想要找回生活的节奏|独处和放松|怎么调整自己|self life',
    '把问题缩小到接下来的二十四小时。哪些事在你掌握之中，哪件事值得先挪出一点空间？',
    ['为一个拖延许久的想法留十分钟。结束时，写下刚刚得到的一条新线索。','把最耗心力的一件事拆成三步，先安排第一步的时间和地点。','写两栏，一栏是已经确认的事实，一栏是尚待验证的推测。选一条去核实。','试着给今天的情绪命名，写下引出它的那一幕和当时最需要的支持。']]
 ];
 const features=str=>{const parts=str.toLowerCase().match(/[\u3400-\u9fff]+|[a-z]+/g)||[],bag=new Set;
 for(const p of parts){
   if(/^[a-z]/.test(p))bag.add(p);
   else for(let i=0;i<p.length;i++)for(let n=1;n<=3&&n+i<=p.length;n++)bag.add(p.slice(i,i+n));
 }return [...bag]};
 const docs=intents.map(x=>x[1].split('|').map(features)),vocab=new Map;
 docs.forEach((row,c)=>row.forEach(doc=>doc.forEach(t=>{
   if(!vocab.has(t))vocab.set(t,Array(intents.length).fill(0));vocab.get(t)[c]++
 })));
 function predict(query,index){
   let votes=intents.map(()=>0);
   for(const word of features(query.replace(/最近|如何|怎么样|我的|今天|运势|下周|明天|将来|请问|这个月|明年|今年/g,' '))){
     if(!vocab.has(word))continue;
     const counts=vocab.get(word),df=counts.reduce((a,b)=>a+b,0);
     counts.forEach((n,i)=>{const ratio=(n+.35)/(docs[i].length+.7);
       votes[i]+=(word.length===1?.27:word.length===2?1:1.2)*Math.log(ratio/(df+2.1)*docs.flat().length)});
   }
   const sorted=votes.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);
   return sorted[0].v>1.1&&sorted[0].v-sorted[1].v>.38?sorted[0].i:index===2?0:index===3?4:5;
 }
 function interpret(t){
   const i=t.spreadId,slots=spreads[i][2],intent=t.intent??predict(t.question||'',i),[label,,theme,acts]=intents[intent];
   const ar=t.cards.map((c,j)=>{
    const d=Deck[c.id],[keys,meaning]=d[c.rev?'down':'up'].split('｜');
    return {...c,name:d.name,slot:slots[j],element:d.element,keys,meaning,ask:d[c.rev?'askDown':'askUp'],key:keys.split(' · ')[0]}
   });
   const p=j=>`「${ar[j].name}${ar[j].rev?'逆位':''}」`,k=j=>`“${ar[j].key}”`,last=ar.length-1;
   const focus=[0,1,2,0,6,1][i],main=ar[focus];
   const tie=[
    ()=>`${p(0)}把注意力放在${k(0)}上。${main.meaning}`,
    ()=>`过去的${p(0)}指向${k(0)}，当下的${p(1)}则把${k(1)}推到眼前。想一想，以前的做法还能解决今天的问题吗？把${p(2)}的${k(2)}当作一种可能，看看需要哪些条件才能走到那一步。`,
    ()=>`你在意的${k(0)}来自${p(0)}，而${p(1)}中的${k(1)}是你对对方的印象，还需要向本人确认。两者放在一起，试着用${p(2)}的${k(2)}来描述你们反复经历的相处场景。沟通时可以借鉴${p(3)}。${ar[3].meaning}`,
    ()=>`${p(0)}将比较的重点放在${k(0)}。如果走 A，先判断${p(1)}带来的${k(1)}是否值得你面对${p(2)}提示的${k(2)}。如果走 B，对照${p(3)}的${k(3)}和${p(4)}的${k(4)}。分别写下一种能承受的代价和一条底线，再做决定。`,
    ()=>`从过去的${k(0)}到眼前的${k(1)}，你期待的${k(2)}仍有变化空间。外围的${p(4)}提示${k(4)}，可以尝试用${p(5)}中的${k(5)}应对${p(3)}带来的${k(3)}。中心牌${p(6)}给出的练习是，${ar[6].meaning}`,
    ()=>`中心的${p(0)}与横放的${p(1)}呈现了${k(0)}和${k(1)}之间的张力。回看${k(2)}的根源以及${k(3)}的经历，你想达到的${k(4)}与近期的${k(5)}差在哪里？再把你眼中的${k(6)}与环境中的${k(7)}分开。${p(8)}里的${k(8)}可能影响判断，最后的${p(9)}提供了一个可检验的方向。${ar[9].meaning}`
   ][i]();
   const ranks=elements.map(e=>[e,ar.filter(a=>a.element===e).length]).sort((a,b)=>b[1]-a[1]);
   const most=ranks[0][1]===ranks[1][1]?main.element:ranks[0][0];
   const high=ranks[0][1]!==ranks[1][1]&&ar.length>1;
   const angle=['行动的时机','现实的条件','沟通的方式','心里的感受'][elements.indexOf(most)];
   const detail=high?`${ar.length} 张牌中有 ${ranks[0][1]} 张属于${most}元素，反复出现的主题是${angle}。`:`从${main.slot}位置的${main.name}入手，${most}元素提醒你关注${angle}。`;
   const back=ar.filter(c=>c.rev),sensitive=back.length?`先停在${back[0].slot}的${back[0].name}逆位上，看看是否有一种熟悉的做法已经过度，或一直没能发挥作用。`:'';
   const ask=ar[i===3?0:last].ask;
   const parts=[['牌阵主线',tie],['换个角度',detail+sensitive+theme],['可以试试',acts[elements.indexOf(most)]],['留给自己的问题',ask]];
   return {intent,label,parts,ar,full:parts.map(([a,b])=>a+'　'+b).join('\n')};
 }
 function panel(t){
   const {intent,parts}=interpret(t);
   return `<div class="oracle" id="oracle"><div class="row"><h3>${ic('star',22)} AI 综合解牌</h3>${selector('aiIntent',[['auto','自动识别'],...intents.map((x,i)=>[i,x[0]])],t.intent??'auto','aria-label="问题主题"')}</div>
    <div class="subtle">本机主题分类 · ${intents[intent][0]}　${spreads[t.spreadId][0]} · ${t.cards.filter(c=>c.rev).length} 张逆位</div>
    ${parts.map(([a,b])=>`<section><b>${a}</b><p>${esc(b)}</p></section>`).join('')}
    <details class="ai-detail" ${t.generative?'open':''}><summary>用本地 AI 生成行动建议</summary>
    <p class="subtle">可选的 Qwen 根据问题和本次牌义，在本机补充行动建议。首次使用需从 jsDelivr 和 Hugging Face 下载约 550 MB 运行组件与模型，适合内存充足的电脑，加载可能较慢，内存不足时页面可能退出。开始前会在此标签页临时备份本次抽牌，重要记录建议先写入手记。模型有时会偏题，建议对照原始牌义。</p>
    <div class="ai-answer" aria-live="polite">${esc(t.generative||'')}</div>
    <div class="actions"><button class="secondary" data-oracle="run">${t.generative?'重新生成':'加载并生成'}</button><button class="text-btn" data-oracle="stop" hidden>取消</button></div></details>
    <p class="subtle">综合解牌使用本机分类模型和牌阵规则。选择上方主题可以调整解读，保存手记时一同收录。</p></div>`;
 }
 function collect(t){
    if(t.draft)t.draft.report=interpret(t).full+(t.generative?'\n\n本地模型解读\n'+t.generative:'');
 }
 const recoveryKey='astrarium:pending-reading';
 function clearBackup(){try{sessionStorage.removeItem(recoveryKey)}catch{}}
 function backup(t){
   try{
     sessionStorage.setItem(recoveryKey,JSON.stringify({saved:Date.now(),id:t.spreadId,cards:t.cards,question:t.question,day:t.day,reverse:t.reverse,context:t.context,intent:t.intent}));
     return true;
   }catch{return false}
 }
 function restore(){
   try{
     const raw=sessionStorage.getItem(recoveryKey);if(!raw)return;
     const r=JSON.parse(raw);
     if(location.hash!=='#tarot'||!Number.isInteger(r.id)||!spreads[r.id]||Date.now()-r.saved>3600000||!/^\d{4}-\d{2}-\d{2}$/.test(r.day))return;
     if(!Array.isArray(r.cards)||r.cards.length!==spreads[r.id][2].length||!r.cards.every(c=>Number.isInteger(c.id)&&Deck[c.id]&&typeof c.rev==='boolean'))return;
     if(new Set(r.cards.map(c=>c.id)).size!==r.cards.length)return;
     const context=r.context?.type==='daily'?{type:'daily',day:r.day,title:String(r.context.title),detail:String(r.context.detail)}:null;
     spreadId=r.id;question=String(r.question||'').slice(0,120);reverse=!!r.reverse;
     const intent=Number.isInteger(r.intent)&&intents[r.intent]?r.intent:undefined;
     tarot={spreadId,question,reverse,intent,context,day:r.day,cards:r.cards.slice(),source:[],restored:true};
     finishReading();
   }catch{tarot=null}finally{clearBackup()}
 }
 let worker=null,timeout,job=null;
 function cancel(){clearBackup();if(worker)worker.terminate();worker=null;clearTimeout(timeout);job=null}
 function show(t,msg,running){
    if(t!==tarot||!document.querySelector('#oracle'))return;
    $('#oracle .ai-answer').textContent=msg;
    $('#oracle [data-oracle=run]').disabled=running;
    $('#oracle [data-oracle=stop]').hidden=!running;
 }
 function generate(t){
    if(job)cancel();
    if(!backup(t)){show(t,'此浏览器无法暂存牌面。请先将本次解读保存到手记，并允许标签页存储后再试。',false);return}
    job=t;
    try{
      const {ar,label}=interpret(t);
      const focus=ar[[0,1,3,0,6,9][t.spreadId]];
      const context=ar.length===1?'':ar.map(c=>c.slot+' · '+c.keys).join('；')+'。';
      const request=`我的问题：${t.question||focus.ask}
背景：${label}。${context}
核心提示：${focus.meaning}
根据核心提示，用“你可以”开头，写一个今天就能做的具体行动，带一个例子。只回答两句话，60字以内。`;
      show(t,'正在载入本地模型…',true);
      if(!worker)worker=new Worker('qwen.js',{type:'module'});
      const fail=()=>{show(t,'本地语言模型未能完成解读。请检查网络和设备可用内存，或使用上方已生成的综合解牌。',false);cancel()};
      worker.onerror=fail;
      worker.onmessage=({data})=>{
        if(job!==t)return;
        if(data.error)return fail();
        if(data.unrelated){
           cancel();
           show(t,'模型的建议与这组牌关联较弱，已舍弃。可以先从这个问题想起：'+focus.ask,false);return
        }
        if(data.text){cancel();t.generative=focus.slot+' · '+focus.name+(focus.rev?'逆位':'正位')+'\n'+data.text;collect(t);show(t,t.generative,false);$('#oracle [data-oracle=run]').textContent='重新生成'}
        else show(t,data.status,true);
      };
      timeout=setTimeout(fail,600000);
      worker.postMessage({request})
    }catch{cancel();show(t,'当前浏览器无法启动语言模型，仍可查看综合解牌。',false)}
 }
 document.addEventListener('change',e=>{
   if(e.target.id!=='aiIntent'||!tarot)return;
   if(job)cancel();tarot.intent=e.target.value==='auto'?undefined:+e.target.value;tarot.generative='';
   collect(tarot);$('#oracle').outerHTML=panel(tarot)
 });
 document.addEventListener('click',e=>{
    const a=e.target.closest('[data-oracle]')?.dataset.oracle;if(!a||!tarot)return;
    if(a==='stop'){cancel();show(tarot,tarot.generative||'已取消生成。',false)}
    if(a==='run')generate(tarot)
 });
 window.addEventListener('hashchange',()=>{if(worker)cancel()});
 return {panel,collect,predict,interpret,cancel,restore}
})();

