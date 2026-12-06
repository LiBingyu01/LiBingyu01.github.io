(() => {
  document.documentElement.classList.add('js');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  menu.hidden = false;
  function closeMenu() { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  menu.addEventListener('click', () => { const open=menu.getAttribute('aria-expanded')!=='true'; menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open); });
  nav.addEventListener('click', e => { if(e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => {if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});

  const tabs=[...document.querySelectorAll('.publication-tab')];
  const panels=[...document.querySelectorAll('.publication-group')];
  const input=document.querySelector('#paper-search');
  const status=document.querySelector('#search-status');
  const more=document.querySelector('.show-publications');
  let expanded=false;
  document.querySelector('.publication-search').hidden=false;
  function filter(){
    const panel=panels.find(p=>!p.hidden); if(!panel)return;
    const query=input.value.trim().toLocaleLowerCase();
    const articles=[...panel.querySelectorAll('.publication')];
    let matches=0;
    articles.forEach(article=>{
      const matchesQuery=article.textContent.toLocaleLowerCase().includes(query);
      if(matchesQuery)matches++;
      article.hidden=!matchesQuery || (!query && !expanded && matches>3);
    });
    status.textContent=query?(matches?`${matches} matching publication${matches===1?'':'s'} in this direction`:'No matching publications in this direction. Try another term or tab.'):'';
    panel.dataset.results = String(articles.filter(a => !a.hidden).length);
    more.hidden=Boolean(query)||articles.length<=3;
    more.textContent=expanded?'Show fewer publications':`View all ${articles.length} publications`;
    more.setAttribute('aria-expanded',String(expanded));
    more.setAttribute('aria-controls',panel.id);
  }
  function select(tab){
    tabs.forEach(t=>{const yes=t===tab;t.setAttribute('aria-selected',String(yes));t.tabIndex=yes?0:-1;});
    panels.forEach(p=>p.hidden=p.id!==tab.getAttribute('aria-controls'));
    expanded=false;filter();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',e=>{
      let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
      e.preventDefault();select(tabs[n]);tabs[n].focus();
    });
  });
  more.addEventListener('click',()=>{expanded=!expanded;filter();});input.addEventListener('input',filter);select(tabs[0]);

  function showLinkedPanel(hash) {
    const tab = tabs.find(item => '#' + item.getAttribute('aria-controls') === hash);
    if (!tab) return;
    input.value = '';
    select(tab);
  }
  document.querySelectorAll('.research-overview a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) showLinkedPanel(link.hash);
    });
  });
  window.addEventListener('hashchange', () => showLinkedPanel(location.hash));
  showLinkedPanel(location.hash);

  const lightbox=document.querySelector('#imageLightbox');
  const closeButton=document.querySelector('.lightbox-close');
  const background=[document.querySelector('main'),document.querySelector('header'),document.querySelector('.skip-link')];
  let trigger = null;
  function open(img, button) {
    if (trigger) return;
    trigger = button;
    const preview = new Image();
    preview.alt = img.alt;
    preview.src = img.currentSrc || img.src;
    lightbox.append(preview);
    if (img.dataset.full) {
      const original = new Image();
      original.alt = img.alt;
      // A late load can only replace the thumbnail from this opening.
      original.onload = () => preview.replaceWith(original);
      original.src = img.dataset.full;
    }
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    closeButton.focus({ preventScroll: true });
    background.forEach(el => { el.inert = true; });
    document.body.style.overflow = 'hidden';
  }
  function close() {
    background.forEach(el => { el.inert = false; });
    document.body.style.overflow = '';
    trigger?.focus({ preventScroll: true });
    trigger = null;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.querySelector('img')?.remove();
  }
  document.querySelectorAll('.pub-image').forEach(wrap=>{
    const img=wrap.querySelector('img');
    const button=document.createElement('button');button.type='button';button.className='zoom-button';button.setAttribute('aria-label',`Enlarge ${img.alt}`);
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
    const showFigure = () => open(img, button);
    button.addEventListener('click', showFigure);
    img.addEventListener('click', showFigure);
    wrap.append(button);
  });
  closeButton.addEventListener('click',close);lightbox.addEventListener('click',e=>{if(e.target===lightbox)close();});
  document.addEventListener('keydown',e=>{if(lightbox.classList.contains('open')){if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();closeButton.focus();}}});
  const navLinks=[...nav.querySelectorAll('a')];const sections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  let queued=false;
  function active(){queued=false;let current='about';const reached=sections.filter(s=>s.getBoundingClientRect().top<180).sort((a,b)=>a.offsetTop-b.offsetTop); if(reached.length){const last=reached[reached.length-1];const tied=reached.filter(s=>Math.abs(s.offsetTop-last.offsetTop)<2);current=(tied.find(s=>'#'+s.id===location.hash)||tied[0]).id;}navLinks.forEach(a=>{const yes=a.hash==='#'+current;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(active);}},{passive:true});window.addEventListener('hashchange',active);active();
  const details=[...document.querySelectorAll('details')];let old=[];
  window.addEventListener('beforeprint',()=>{old=details.map(d=>d.open);details.forEach(d=>d.open=true);});
  window.addEventListener('afterprint',()=>details.forEach((d,i)=>d.open=old[i]||false));
})();
