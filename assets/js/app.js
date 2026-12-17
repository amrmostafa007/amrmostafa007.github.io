(function(){
  const root = document.documentElement;
  const STORAGE_KEY = 'jbfz_prefs';
  function loadPrefs(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}'); } catch(e){ return {}; } }
  function savePrefs(p){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch(e){} }
  const prefs = loadPrefs();

  // Theme
  function applyTheme(theme){
    if (theme === 'dark') root.setAttribute('data-theme','dark');
    else root.removeAttribute('data-theme');
  }
  const initialTheme = prefs.theme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initialTheme);
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', function(){
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    const p = loadPrefs(); p.theme = next; savePrefs(p);
  });

  // Font size
  const minSize = 16, maxSize = 26, defaultSize = 19;
  function applyFontSize(size){
    size = Math.max(minSize, Math.min(maxSize, size));
    root.style.setProperty('--font-size', size + 'px');
    return size;
  }
  let fontSize = Number(prefs.fontSize) || defaultSize;
  fontSize = applyFontSize(fontSize);
  function setFontSize(next){ fontSize = applyFontSize(next); const p = loadPrefs(); p.fontSize = fontSize; savePrefs(p); }
  const dec = document.getElementById('font-decrease');
  const inc = document.getElementById('font-increase');
  const reset = document.getElementById('font-reset');
  if (dec) dec.addEventListener('click', function(){ setFontSize(fontSize - 1); });
  if (inc) inc.addEventListener('click', function(){ setFontSize(fontSize + 1); });
  if (reset) reset.addEventListener('click', function(){ setFontSize(defaultSize); });

  // Sidebar toggle (mobile)
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const menuBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('sidebar-close');
  function openSidebar(){ if(sidebar) sidebar.classList.add('open'); if(overlay) overlay.classList.add('show'); if(menuBtn) menuBtn.setAttribute('aria-expanded','true'); }
  function closeSidebar(){ if(sidebar) sidebar.classList.remove('open'); if(overlay) overlay.classList.remove('show'); if(menuBtn) menuBtn.setAttribute('aria-expanded','false'); }
  if (menuBtn) menuBtn.addEventListener('click', openSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (overlay) overlay.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeSidebar(); });

  // Sidebar groups
  document.querySelectorAll('.nav-group-toggle').forEach(function(btn){
    btn.addEventListener('click', function(){
      const group = btn.closest('.nav-group');
      const open = group.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Sidebar filter
  const filter = document.getElementById('sidebar-filter');
  if (filter){
    filter.addEventListener('input', function(){
      const q = filter.value.trim().toLowerCase();
      document.querySelectorAll('.nav-group').forEach(function(group){
        const items = group.querySelectorAll('.nav-item');
        let any = false;
        items.forEach(function(item){
          const text = item.textContent.toLowerCase();
          const match = !q || text.indexOf(q) !== -1;
          item.style.display = match ? '' : 'none';
          if (match) any = true;
        });
        group.style.display = any ? '' : 'none';
        if (q && any) { group.classList.add('open'); group.querySelector('.nav-group-toggle').setAttribute('aria-expanded','true'); }
      });
    });
  }

  // Copy code buttons
  document.querySelectorAll('.copy-code-btn').forEach(function(btn){
    btn.addEventListener('click', async function(){
      const wrap = btn.closest('.code-block-wrap');
      const code = wrap ? wrap.querySelector('pre code') : null;
      if (!code) return;
      const text = code.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch(e){
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch(err) {}
        document.body.removeChild(ta);
      }
      const old = btn.textContent;
      btn.textContent = 'تم النسخ';
      btn.classList.add('copied');
      setTimeout(function(){ btn.textContent = old; btn.classList.remove('copied'); }, 1500);
    });
  });

  // Reading progress
  const progress = document.getElementById('reading-progress');
  function updateProgress(){
    if (!progress) return;
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const scrollHeight = doc.scrollHeight - doc.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progress.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // Back to top
  const backTop = document.getElementById('back-to-top');
  function updateBackTop(){ if(!backTop) return; backTop.classList.toggle('show', (window.scrollY || document.documentElement.scrollTop) > 500); }
  window.addEventListener('scroll', updateBackTop, {passive:true});
  if (backTop) backTop.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  updateBackTop();

  // TOC active section
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  if (tocLinks.length){
    const headings = tocLinks.map(function(a){
      const id = a.getAttribute('href').slice(1);
      return {a:a, el: document.getElementById(id)};
    }).filter(function(x){ return x.el; });
    function updateToc(){
      let current = null;
      const offset = 100;
      headings.forEach(function(h){
        const rect = h.el.getBoundingClientRect();
        if (rect.top <= offset) current = h;
      });
      tocLinks.forEach(function(a){ a.classList.remove('active'); });
      if (current) current.a.classList.add('active');
    }
    window.addEventListener('scroll', updateToc, {passive:true});
    updateToc();
  }
})();