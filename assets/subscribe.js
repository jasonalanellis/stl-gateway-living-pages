const form = document.querySelector('#reader-signup');
const button = form.querySelector('button');
const notice = form.querySelector('[role=status]');
const city = form.dataset.city;
const tags = new URLSearchParams(location.search);
const valid = (key, options, fallback) => options.includes(tags.get(key)) ? tags.get(key) : fallback;
const areas = city === 'sdlg' ? ['north-park','la-jolla'] : ['delmar-loop','central-west-end'];
const content = tags.get('utm_content') || '';
button.disabled = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  notice.textContent = 'Sending your request…';
  const data = {
    reader:true, city, email:form.querySelector('#reader-email').value.trim(),
    consent:form.elements.consent.checked, trap:form.elements.trap.value,
    source:valid('utm_source',['website','social','instagram','facebook','qr','partner','referral','email'],'website'),
    campaign:valid('utm_campaign',[...areas,'family','weekend','neighborhood','market','dogs','guide'],'direct'),
    content:/^(direct|guide|partner|maya|nico|kate|marcus)([-_]\d{4}-\d{2}-\d{2})?$/.test(content) ? content : 'direct'
  };
  try {
    const result = await fetch('https://yglaxwekbyfjmbhcwqhi.supabase.co/functions/v1/city-vendor-intake',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)
    });
    if (result.status !== 202 || (await result.json()).result !== 'received') throw Error();
    form.reset();
    notice.textContent = 'Request received. If you’re new, check your inbox and spam folder in a few minutes and confirm your email to start receiving the guide.';
    if (localStorage.getItem('guide_metrics') === 'yes' && window.gtag) window.gtag('event','signup_requested',{edition:city,neighborhood:data.campaign});
  } catch {
    notice.textContent = 'We couldn’t confirm your request. Try again or use the hosted form below.';
    button.disabled = false;
  }
});
