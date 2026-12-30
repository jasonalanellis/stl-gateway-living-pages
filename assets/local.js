(() => {
 const controls=document.querySelector('#controls'), rows=[...document.querySelectorAll('[data-item]')];
 function expire(){
  document.querySelectorAll('[data-until]').forEach(e=>{if(Date.now()>=Date.parse(e.dataset.until))e.remove()});
 }
 expire();
 const atlas=document.querySelector('#atlas');
 if(atlas)atlas.querySelectorAll('a').forEach(a=>a.addEventListener('click',ev=>{
  ev.preventDefault();const frame=atlas.querySelector('iframe');frame.hidden=false;frame.src=a.href;
  atlas.querySelectorAll('a').forEach(other=>other.removeAttribute('aria-current'));a.setAttribute('aria-current','true');
 }));
 if(!controls){setInterval(expire,60000);return;}
 controls.hidden=false;
 const field=controls.querySelector('input'), menu=controls.querySelector('select');
 function filter(){
  const q=field.value.trim().toLowerCase().split(/\s+/);
  let count=0;
  for(const el of rows){
   const alive=!el.hasAttribute('data-event')||el.querySelector('a[data-until]');
   el.hidden=!alive||(menu.value&&el.dataset.item!==menu.value)||!q.every(v=>el.textContent.toLowerCase().includes(v));
   if(!el.hidden)count++;
  }
  document.querySelector('#result').textContent=count?count+' matches':'No matches. Try another day or a shorter search.';
  document.querySelectorAll('.listing').forEach(box=>{if(box.querySelector('[data-event]')) box.parentElement.hidden=!box.querySelector('[data-item]:not([hidden])')});
 }
 field.addEventListener('input',filter);menu.addEventListener('change',filter);filter();
 setInterval(()=>{expire();filter()},60000);
})();
