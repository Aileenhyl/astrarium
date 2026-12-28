
(()=>{
'use strict';
const {groups,match,normalize}=GemCatalog;
const state={query:'',family:'',element:'',onlyLoved:false,page:0};
const pageSize=20;
const ids=stones.map((_,i)=>i);
const features='紫水晶 粉晶 金发晶 绿幽灵 月光石 海蓝宝 黑曜石 草莓晶 黄虎眼石 白水晶 黄水晶 彩萤石 拉长石 紫锂辉石 西瓜碧玺 红玉髓 绿东陵石 青金石 太阳石 超七水晶'.split(' ').map(name=>stones.findIndex(g=>g[0]===name)).filter(i=>i>=0);
const order=[...features,...ids.filter(i=>!features.includes(i))];
const counts=groups.map(k=>ids.filter(i=>stones[i][7]===k).length);
const cleanQuery=()=>normalize(state.query);
function foundAlias(i,q){
 const g=stones[i];
 if(!q||normalize(g[0]).includes(q))return '';
 return g[8].split(/\s+/).find(a=>normalize(a).includes(q))||'';
}
function results(){
 const {query,family,element,onlyLoved}=state,q=cleanQuery();
 let list=(family?ids:order).filter(i=>(!family||stones[i][7]===family)&&(!element||stones[i][2]===element)&&(!onlyLoved||favs.includes(i))&&match(i,query));
 if(q){
  const rank=i=>{
   const g=stones[i],name=normalize(g[0]),en=normalize(g[1]),alias=normalize(foundAlias(i,q));
   return name===q||en===q?5:alias===q?4:name.startsWith(q)?3:name.includes(q)||en.includes(q)?2:alias?1:0;
  };
  list.sort((a,b)=>rank(b)-rank(a));
 }
 return list;
}
function resultsHTML(){
 const {family,element,query,onlyLoved}=state,list=results(),q=cleanQuery(),total=Math.ceil(list.length/pageSize);
 const page=state.page=Math.max(0,Math.min(state.page,total-1));
 const reset=family||element||query||onlyLoved?'<button type="button" class="cat-clear" data-cat="clear">清空筛选</button>':'';
 const counter=`<div class="cat-count"><div role="status">共 <b>${list.length}</b> 款${reset}</div>${total>1?`<span>第 ${page+1} / ${total} 页</span>`:''}</div>`;
 if(!list.length)return counter+`<div class="empty center">${ic(onlyLoved?'fav':'gem',36)}<h3>${onlyLoved&&!favs.length?'还没有收藏水晶':'没有匹配的款式'}</h3><p>${onlyLoved&&!favs.length?'打开水晶详情，点「收藏水晶」即可在这里找到它。':'试试更短的名字、常用别名或其他分类。'}</p><button type="button" class="secondary" data-cat="clear">浏览全部</button></div>`;
 const cards=list.slice(page*pageSize,(page+1)*pageSize).map(i=>{
  const g=stones[i],a=foundAlias(i,q),liked=favs.includes(i);
  return `<button type="button" data-a="stone" data-v="${i}" class="panel stone" style="--tint:${g[6]}">
    <span class="cat-family">${g[7]}</span>${liked?ic('fav',16):''}
    ${gemArt(i,true)}<h2>${g[0]}</h2>
    <p>${a?'相关名 · '+esc(a):g[2]+'元素 · '+g[3]}</p>
   </button>`;
 }).join('');
 const pager=total<2?'':`<div class="cat-pager"><button data-cat="prev" ${page===0?'disabled':''}>${ic('prev',16)}上一页</button>
 <label><select aria-label="跳到指定页" id="cat-page">${Array.from({length:total},(_,j)=>`<option value="${j}" ${j===page?'selected':''}>${j+1} / ${total}</option>`).join('')}</select></label>
 <button data-cat="next" ${page===total-1?'disabled':''}>下一页${ic('next',16)}</button></div>`;
 return counter+`<div class="stones-grid">${cards}</div>`+pager;
}
function page(){
 const {query,family,element,onlyLoved}=state;
 return `<div class="wrap inside cat-page">${pageHead('CRYSTALS','水晶图鉴',`${groups.length} 个分类 · ${stones.length} 款晶石与手链材质`)}
 <div class="cat-bar">
  <label class="cat-search"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg>
   <input type="search" id="cat-query" maxlength="72" placeholder="搜索名称、别名或英文名" autocomplete="off" aria-label="搜索水晶名称、别名或英文名" value="${esc(query)}">
  </label>
  <select aria-label="选择水晶分类" id="cat-family"><option value="">全部分类</option>${groups.map((g,i)=>`<option ${g===family?'selected':''} value="${g}">${g} · ${counts[i]}</option>`).join('')}</select>
  <button type="button" data-cat="loved" aria-pressed="${onlyLoved}">${ic('fav',17)}已收藏</button>
 </div>
 <div class="cat-elements" role="group" aria-label="按元素筛选">${['',...elements].map(e=>`<button type="button" data-cat="element" data-value="${e}" aria-pressed="${element===e}">${e?`<span class="cat-el-${elements.indexOf(e)}"></span>${e}元素`:'全部'}</button>`).join('')}</div>
 <div id="cat-results">${resultsHTML()}</div>
 <p class="center subtle cat-note">图鉴按常见品种、外观和商名收录，含玉石与人工材质。珠色和纹理为示意，不能用于实物鉴定。</p></div>`;
}
function refresh(first=true){
 if(first)state.page=0;
 const el=$('#cat-results');if(el)el.innerHTML=resultsHTML();
}
function toPage(n){
 state.page=n;refresh(false);
 const top=$('.cat-bar');
 if(top?.getBoundingClientRect().top<0)top.scrollIntoView({block:'start'});
}
document.addEventListener('input',e=>{
 if(e.target.id==='cat-query'){state.query=e.target.value;refresh()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='cat-family'){state.family=e.target.value;refresh()}
 if(e.target.id==='cat-page')toPage(+e.target.value);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cat]');if(!b)return;
 switch(b.dataset.cat){
  case 'prev':toPage(state.page-1);break;
  case 'next':toPage(state.page+1);break;
  case 'loved':state.onlyLoved=!state.onlyLoved;b.setAttribute('aria-pressed',state.onlyLoved);refresh();break;
  case 'element':state.element=b.dataset.value;
   b.parentElement.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',item===b));refresh();break;
  case 'clear':Object.assign(state,{query:'',family:'',element:'',onlyLoved:false,page:0});render();break;
 }
});
window.StoneCatalog=Object.freeze({page,refresh});
})();

