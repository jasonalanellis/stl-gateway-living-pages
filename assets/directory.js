(() => {
  const list = document.querySelector('#businesses');
  if (list) {
    const search = document.querySelector('#filter');
    const tiles = Array.from(list.querySelectorAll('article'));
    const status = document.querySelector('#matches');
    const refresh = () => {
      const phrase = search.value.toLowerCase().trim();
      let n = 0;
      for (const tile of tiles) {
        tile.hidden = !tile.textContent.toLowerCase().includes(phrase);
        if (!tile.hidden) n++;
      }
      status.textContent = n ? n + (n===1?' business':' businesses') : 'No matches yet. Try a neighborhood, or suggest a business below.';
    };
    document.querySelector('#filters').hidden = false;
    search.addEventListener('input',refresh);
    refresh();
  }
  const form = document.querySelector('#suggest');
  if (!form) return;
  const review = document.querySelector('#review');
  const select = form.elements.category;
  const auto = () => {
    const id = location.hash.slice(1);
    if (Array.from(select.options).some(o=>o.value===id) && id) {
      select.value=id;
      form.scrollIntoView({block:'start'});
      form.elements.business.focus({preventScroll:true});
    }
  };
  addEventListener('hashchange',auto);
  document.querySelectorAll('[data-category]').forEach(a=>a.addEventListener('click',()=>{
    if(a.hash===location.hash) auto();
  }));
  auto();
  form.addEventListener('input',e=>{
    review.hidden=true;
    e.target.setCustomValidity('');
  });
  const submit=form.querySelector('button[type=submit]');
  submit.disabled=false;
  const show=(heading,text)=>{
    review.querySelector('.welcome')?.remove();
    review.querySelector('h2').textContent=heading;
    review.querySelector('p').textContent=text;
    review.hidden=false;review.focus();
  };
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(submit.disabled)return;
    const fields=Object.fromEntries(new FormData(form));
    fields.permission=form.elements.permission.checked;
    fields.city=form.dataset.city;
    const fail=(field,reason)=>{
      form.elements[field].setCustomValidity(reason);
      form.elements[field].reportValidity();
    };
    let site;
    try {site=new URL(fields.website)} catch {return fail('website','Enter a public HTTPS website.')}
    if (site.protocol!=='https:' || !site.hostname.includes('.') || site.username || site.password || site.search || site.hash)
      return fail('website','Use a public HTTPS address without tracking parameters or login details.');
    submit.disabled=true;submit.textContent='Submitting…';
    try {
      const res=await fetch('https://yglaxwekbyfjmbhcwqhi.supabase.co/functions/v1/city-vendor-intake',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)
      });
      const data=await res.json();
      if(res.status===201 && /^[0-9a-f-]{36}$/.test(data.result)){
        form.reset();form.hidden=true;
        show('Received for review','Your business is not published. Keep this reference for the editor. '+data.result);
        const welcome=document.createElement('div');
        welcome.className='welcome';
        const note=document.createElement('p');
        note.textContent='Welcome to '+form.dataset.brand+'. I’m Jason, the publisher and a fellow small business owner. If you’d like a local introduction, tell me who you’d like to meet and what you could offer them. I’ll ask both sides before sharing contact details.';
        const invite=document.createElement('a');
        invite.href='mailto:'+form.dataset.editor+'?subject='+encodeURIComponent('Optional introduction request · '+data.result)+'&body='+encodeURIComponent('I would like to meet …\nI can offer …\nMy neighborhood is …');
        invite.textContent='Ask Jason for an introduction by email';
        const fine=document.createElement('p');
        fine.className='fine';
        fine.textContent='Optional. This has no bearing on listing approval and does not subscribe you to a newsletter.';
        welcome.append(note,invite,fine);
        review.append(welcome);
      }else if(res.status===422)show('Category excluded','Cleaning businesses are not eligible for this directory.');
      else if(res.status===400)show('Check your details','Check each field and use your business homepage without tracking links.');
      else throw Error();
    } catch {
      show('Submission unconfirmed','Please contact the editor below before retrying.');
    } finally {
      submit.disabled=false;submit.textContent='Submit for review →';
    }
  });
})();
