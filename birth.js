
/* Numeric entry and per-part pickers for all three birth-date forms.
   The source input retains its ID, ISO value and native date constraints. */
(() => {
  'use strict';
  const fields='input#birth,input#ap-date,input#x-born';
  const names=['年','月','日'];
  const sizes=[4,2,2];
  const two=n=>String(n).padStart(2,'0');
  const digits=s=>String(s).normalize('NFKC').trim();
  const daysIn=(y,m)=>m===2?(!y||y%400===0||y%4===0&&y%100!==0?29:28):[4,6,9,11].includes(m)?30:31;
  function parseWhole(value){
    const s=digits(value);
    const match=s.match(/^(\d{4})(\d{2})(\d{2})$/) ||
      s.match(/^(\d{4})\s*[-/年.\s]\s*(\d{1,2})\s*[-/月.\s]\s*(\d{1,2})\s*日?$/);
    return match?[match[1],two(match[2]),two(match[3])]:null;
  }
  function limits(y,m,max){
    const [endY,endM,endD]=max.split('-').map(Number);
    const mMax=+y===endY?endM:12;
    const dMax=+y===endY&&+m===endM?endD:daysIn(+y,+m);
    return [endY,mMax,dMax];
  }
  function validate(parts,min,max){
    const [y,m,d]=parts,[year,month,day]=parts.map(Number);
    const [endY,endM,endD]=limits(year,month,max);
    const message=['','',''];
    if(y.length!==4||year<+min.slice(0,4)||year>endY)message[0]=`请输入 ${min.slice(0,4)} 至 ${endY} 年之间的四位年份`;
    if(month<1||month>12)message[1]='月份应在 1 至 12 之间';
    else if(month>endM)message[1]='出生日期不能晚于今天';
    if(day<1||day>daysIn(year,month))message[2]=month===2&&day===29?'这一年不是闰年，2 月只有 28 天':`日期应在 1 至 ${daysIn(year,month)} 之间`;
    else if(day>endD)message[2]='出生日期不能晚于今天';
    parts.forEach((v,i)=>{if(!v)message[i]=`请填写出生${names[i]}`});
    const iso=[y,two(m),two(d)].join('-');
    if(!message.some(Boolean)&&iso<min)message[0]='出生日期不能早于 '+min;
    return {message,iso:message.some(Boolean)?'':iso};
  }
  function upgrade(source){
    const box=source.parentElement;
    if(source.dataset.birthFields||!box?.matches('label'))return;
    const id=source.id, initial=source.value;
    const min=source.min||'1900-01-01',max=source.max||new Date(Date.now()+8*3600000).toISOString().slice(0,10);
    const host=document.createElement('div');
    host.className='bf-date';
    host.innerHTML=`<div class="bf-title"><label for="${id}-y">出生日期</label><small>可输入、点选或粘贴</small></div>
      <div class="bf-parts" role="group" aria-label="出生日期">${names.map((part,i)=>`
      <div class="bf-part">
       <input type="text" id="${id}-${'ymd'[i]}" inputmode="numeric" autocomplete="off" enterkeyhint="${i===2?'done':'next'}" required
         placeholder="${['YYYY','MM','DD'][i]}" aria-label="出生${part}" aria-describedby="${id}-error">
       <span class="bf-pick"><span aria-hidden="true">${part}</span><select aria-label="选择出生${part}" title="选择出生${part}"></select></span>
      </div>`).join('')}</div><div class="bf-error" id="${id}-error" aria-live="polite" hidden></div>`;
    const parts=[...host.querySelectorAll('input')], menus=[...host.querySelectorAll('select')],error=host.querySelector('.bf-error');
    source.dataset.birthFields='1';source.hidden=true;source.required=false;
    host.append(source);
    box.replaceWith(host);
    host.parentElement.classList.add('bf-row');
    const read=()=>parts.map(p=>p.value);
    const fill=a=>parts.forEach((p,i)=>p.value=a[i]||'');
    let showIncomplete=false,badPaste='';
    function sync(){
      const values=read(),{message,iso}=validate(values,min,max);
      source.value=badPaste?'':iso;
      if(badPaste)message[0]=badPaste;
      const until=limits(values[0],values[1],max);
      let visible='';
      parts.forEach((p,i)=>{
        const menu=menus[i];
        if(+menu.dataset.last!==until[i]){
          let html=`<option value="" disabled>选择${names[i]}</option>`;
          for(let x=i?1:until[0];i?x<=until[i]:x>=+min.slice(0,4);i?x++:x--){
            html+=`<option value="${two(x)}">${x} ${names[i]}</option>`;
          }
          menu.innerHTML=html;
          menu.dataset.last=until[i];
        }
        menu.value=+values[i]>0&&+values[i]<=until[i]?two(values[i]):'';
        if(menu.selectedIndex<0)menu.value='';
        p.setCustomValidity(message[i]);
        const display=!!message[i]&&(showIncomplete||values[i].length>=sizes[i]||badPaste!==''&&i===0);
        p.setAttribute('aria-invalid',display?'true':'false');
        if(display&&!visible)visible=message[i];
      });
      if(error.textContent!==visible)error.textContent=visible;
      error.hidden=!visible;
    }
    function applyAll(a){
      badPaste='';showIncomplete=true;
      fill(a);sync();
      const target=parts.find(p=>!p.validity.valid)||parts[2];
      target.focus({preventScroll:true});target.select();
    }
    function handle(i){
      const cur=parts[i],text=digits(cur.value),whole=parseWhole(text);
      if(whole){applyAll(whole);return}
      if(!/^\d*$/.test(text)||text.length>sizes[i]){
        cur.value='';badPaste='请填写数字，或粘贴完整日期，如 2000-02-29';sync();return;
      }
      badPaste='';cur.value=text;sync();
      if(i<2&&text.length===sizes[i]&&cur.validity.valid&&document.activeElement===cur){
        parts[i+1].focus({preventScroll:true});parts[i+1].select()
      }
    }
    parts.forEach((p,i)=>{
      p.addEventListener('input',e=>{if(!e.isComposing)handle(i)});
      p.addEventListener('compositionend',()=>handle(i));
      p.addEventListener('focus',()=>p.select());
      p.addEventListener('invalid',()=>{showIncomplete=true;sync()});
      p.addEventListener('blur',()=>{
        if(i>0&&p.value.length===1)p.value=two(p.value);
        sync()
      });
      p.addEventListener('paste',e=>{
        const string=e.clipboardData?.getData('text');
        if(!string)return;
        e.preventDefault();
        const a=parseWhole(string);
        if(a){applyAll(a);return}
        p.value=string;handle(i)
      });
      p.addEventListener('keydown',e=>{
        if(e.isComposing)return;
        if(i>0&&e.key==='Backspace'&&p.value===''){
          e.preventDefault();parts[i-1].focus();parts[i-1].select()
        }else if(i<2&&['Enter','/','-','.',' '].includes(e.key)&&p.value&&p.validity.valid){
          e.preventDefault();parts[i+1].focus();parts[i+1].select()
        }
      });
      menus[i].addEventListener('change',()=>{
        badPaste='';p.value=menus[i].value;sync()
      });
    });
    const load=value=>{badPaste='';showIncomplete=false;fill(value.split('-'));sync()};
    source.addEventListener('change',()=>load(source.value));
    source.form?.addEventListener('reset',()=>queueMicrotask(()=>load(initial)));
    load(initial);
  }
  function mount(root=document){
    if(!root?.querySelectorAll)return;
    if(root.matches?.(fields))upgrade(root);
    root.querySelectorAll(fields).forEach(upgrade);
  }
  function watch(){
    mount();
    if(typeof MutationObserver==='undefined')return;
    const observer=new MutationObserver(records=>{
      for(const entry of records)for(const node of entry.addedNodes)if(node.nodeType===1)mount(node);
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  window.BirthFields=Object.freeze({mount});
  if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});
})();

