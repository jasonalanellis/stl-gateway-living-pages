(() => {
  const id = 'G-HPSJ44X7GV';
  const key = 'guide_metrics';
  const city = 'stlgl';
  const service = 'cleantownandcountry.com';
  const page = location.pathname;
  const params = new URLSearchParams(location.search);
  const tags = new URLSearchParams();
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
    const value = params.get(key);
    if (/^(first100_sdlg|first100_stlgl|north-park|la-jolla|delmar-loop|central-west-end|publisher|merchant_group|owner_referral|maya|nico|kate|marcus|partner|guide|sdlg|stlgl|facebook|instagram|partner|website|email|social|referral|qr|family|weekend|neighborhood|market|dogs|guide|direct|(?:maya|nico|kate|marcus|guide|partner)[_-]\d{4}-\d{2}-\d{2}|\d{4}-\d{2}-\d{2})$/.test(value || '')) tags.set(key,value);
  }
  let enabled = false;
  let referrer = '';
  try { referrer = new URL(document.referrer).origin; } catch {}
  if (!tags.has('utm_source') && referrer !== location.origin) {
    if (/^https:\/\/(www\.|m\.|l\.)?(facebook|instagram)\.com$/.test(referrer)) {
      tags.set('utm_source',referrer.includes('facebook')?'facebook':'instagram');
      tags.set('utm_medium','social');
    }
  }
  function track(name, data = {}) {
    if (enabled) window.gtag('event',name,{send_to:id,edition:city,...data});
  }
  function start() {
    if (enabled || !/^G-[A-Z0-9]+$/.test(id)) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{ad_storage:'denied',ad_personalization:'denied',ad_user_data:'denied',analytics_storage:'granted'});
    window.gtag('js',new Date());
    window.gtag('config',id,{page_location:location.origin+page+(tags.size?'?'+tags:''),page_referrer:referrer,allow_google_signals:false,allow_ad_personalization_signals:false});
    const tag = document.createElement('script');
    tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
    const issue = tags.get('utm_campaign');
    if (tags.get('utm_medium')==='email' && tags.get('utm_source')===city && /^\d{4}-\d{2}-\d{2}$/.test(issue || '')) {
      const marker = 'guide_issue_' + issue;
      let seen = false;
      try {
        seen = sessionStorage.getItem(marker)==='1';
        sessionStorage.setItem(marker,'1');
      } catch {
        seen = referrer===location.origin || performance.getEntriesByType('navigation')[0]?.type==='reload';
      }
      if (!seen) track('issue_visit',{issue});
    }
    if (page==='/subscribe/') track('signup_page');
  }
  let choice = null;
  try {choice=localStorage.getItem(key)} catch {}
  if (choice==='yes') start();
  const box=document.createElement('div');
  box.className='edition-links';
  function show() {
    box.innerHTML='<p>May we use Google Analytics cookies to see which guides and links readers use? <a href="/privacy.html">Privacy</a></p><button type="button" value="yes">Allow analytics</button> <button type="button" value="no">No thanks</button>';
  }
  function settings() {
    box.innerHTML='<button type="button" value="edit">Analytics preferences</button>';
  }
  if (choice) settings(); else show();
  box.onclick=e=>{
    if (e.target.tagName!=='BUTTON') return;
    const value=e.target.value;
    if (value==='edit') return show();
    try {localStorage.setItem(key,value)} catch {}
    if (value==='yes') start();
    else {
      try {
        for (const key of Object.keys(sessionStorage)) {
          if (key.startsWith('guide_issue_')) sessionStorage.removeItem(key);
        }
      } catch {}
      enabled=false;window['ga-disable-'+id]=true;
      for(const item of document.cookie.split(';')) {
        const name=item.split('=')[0].trim();
        if (/^_ga($|_)/.test(name)) document.cookie=name+'=;Max-Age=0;path=/;domain='+location.hostname;
      }
    }
    settings();
    if (value==='yes' && window['ga-disable-'+id]) location.reload();
  };
  document.body.append(box);
  const guide = document.querySelector('.place');
  if (guide) {
    if (!tags.has('utm_source')) tags.set('utm_source','website');
    if (!tags.has('utm_campaign')) tags.set('utm_campaign',guide.dataset.slug);
    if (!tags.has('utm_content')) tags.set('utm_content','direct');
  }
  for (const a of document.links) {
    if (a.origin===location.origin && ['/subscribe/','/add-listing/'].includes(a.pathname) || a.hostname==='subscribe-forms.beehiiv.com') {
      for (const [k,v] of tags) {const u=new URL(a.href);u.searchParams.set(k,v);a.href=u.href}
    }
  }
  const frame=document.querySelector('iframe[src^="https://subscribe-forms.beehiiv.com/"]');
  if(frame && tags.size){const u=new URL(frame.src);for(const [k,v] of tags)u.searchParams.set(k,v);frame.src=u.href}
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if (!a || a.protocol!=='https:' && a.origin!==location.origin) return;
    if(a.origin===location.origin && a.pathname==='/subscribe/') track('signup_click');
    else if(a.hostname==='subscribe-forms.beehiiv.com') track('signup_form_open');
    else if (a.hostname.replace(/^www\./,'')===service) track('service_referral',{link_domain:service});
    else if (a.origin!==location.origin) track('organizer_click',{link_domain:a.hostname});
  },true);
})();
