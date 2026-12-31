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
  const exchange=()=>{
    const enabled=form.elements.network.checked;
    document.querySelector('#exchange').hidden=!enabled;
    for(const name of ['need','offer']){
      const field=form.elements[name];
      field.required=enabled;field.disabled=!enabled;
      if(!enabled)field.setCustomValidity('');
    }
  };
  form.elements.network.addEventListener('change',exchange);
  exchange();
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
    fields.welcome=form.elements.welcome.checked;
    fields.network=form.elements.network.checked;
    const tags = new URLSearchParams(location.search);
    const campaign = [tags.get('utm_source'),tags.get('utm_campaign'),tags.get('utm_content')||'direct'].join('.').replace(/_(?=\d{4}-)/,'-');
    if (/^(publisher|merchant_group|owner_referral|social|website|instagram|facebook|qr)\.(first100_sdlg|first100_stlgl|north-park|la-jolla|delmar-loop|central-west-end)\.(guide|partner|maya|nico|kate|marcus|direct)(-\d{4}-\d{2}-\d{2})?$/.test(campaign)) fields.campaign=campaign;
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
        show('Received for review','Your business is not published. The editor will review it.');
        review.querySelector('p').append(' We’ll email your receipt. '+(fields.network?'Jason will review possible introductions privately.':'')+' Reference '+data.result);
      }else if(res.status===422)show('Category excluded','Cleaning businesses are not eligible for this directory.');
      else if(res.status===400)show('Check your details','Check your email and homepage. Leave links and contact details out of your private answers.');
      else throw Error();
    } catch {
      show('Submission unconfirmed','Please contact the editor below before retrying.');
    } finally {
      submit.disabled=false;submit.textContent='Submit for review →';
    }
  });
})();
