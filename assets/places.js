const guide = document.querySelector('.place');
const target = document.querySelector('#local-events');
fetch('/calendar.html').then(response => response.text()).then(html => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const event of doc.querySelectorAll('article[data-until]')) {
    const link = event.querySelector('a[href^="https://"]');
    if (!link || !(Date.parse(event.dataset.until)>Date.now()) ||
        !event.textContent.toLowerCase().includes(guide.dataset.area.toLowerCase())) continue;
    const row = document.createElement('a');
    row.href = link.href;
    row.textContent = [event.querySelector('small'),event.querySelector('h3'),event.querySelector('p'),link].map(x=>x?.textContent).join(' · ');
    if (!target.children.length) target.textContent = '';
    target.append(row);
    if (target.children.length===4) break;
  }
}).catch(()=>{});
