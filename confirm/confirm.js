const code = location.hash.slice(1);
history.replaceState(null, '', location.pathname);
const button = document.querySelector('button');
const notice = document.querySelector('#notice');
const title = document.querySelector('h1');
function invalid() {
  title.textContent = 'Check your confirmation link';
  notice.textContent = 'Open the latest link from your email. This link may be incomplete or expired.';
  button.hidden = true;
}
if (!/^[a-f0-9]{64}$/.test(code)) invalid();
else button.disabled = false;
button.onclick = async () => {
  button.disabled = true;
  notice.textContent = 'Confirming…';
  try {
    const response = await fetch('https://yglaxwekbyfjmbhcwqhi.supabase.co/functions/v1/city-vendor-intake', {
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify({confirm:code}),
      signal:AbortSignal.timeout(20000)
    });
    if (response.status === 410) return invalid();
    if (!response.ok || (await response.json()).result !== 'confirmed') throw Error();
    button.hidden = true;
    title.textContent = 'Email confirmed';
    notice.textContent = 'Thank you. We’ll finish processing your request in the next few minutes.';
  } catch {
    notice.textContent = 'We couldn’t verify your request. Please try again.';
    button.disabled = false;
  }
};
