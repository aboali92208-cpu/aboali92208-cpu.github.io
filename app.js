// موقع أحمد بن محمد — سكربت الصفحة. لا مفاتيح، لا طلبات لخوادم، ولا يحفظ بيانات الزائر.
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const WA = '966552361659';
  const MAIL = 'manager@growth-salsa.com';

  // Tabs: show one panel, hide the rest (content is static HTML).
  const tabs = (listId, prefix) => {
    const list = $(listId);
    if (!list) return;
    const btns = [...list.querySelectorAll('[role=tab]')];
    const pick = b => {
      btns.forEach(x => {
        const on = x === b;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = $(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    list.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) pick(b); });
    list.addEventListener('keydown', e => {
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') j = (i + 1) % btns.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
      if (j !== null) { e.preventDefault(); pick(btns[j]); btns[j].focus(); }
    });
  };
  tabs('tabs');
  tabs('slist');

  // Article filter
  const filt = $('filt');
  if (filt) filt.addEventListener('click', e => {
    const b = e.target.closest('button[data-f]');
    if (!b) return;
    const f = b.dataset.f;
    filt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('#arts .acard').forEach(c => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
  });

  // Header shadow + reading progress
  const hdr = document.querySelector('header');
  const prog = $('prog');
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (hdr) hdr.classList.toggle('up', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll (content stays visible if this never runs)
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !still) {
    const els = document.querySelectorAll('section h2:not(.lede), .lead, .vcard, .cbox, .private, .tcard, .panel, .pcard, a.acard, details.q, .info, .facts, .sgrid, .fgrid, .kw, .post > *:not(.answer), .qr');
    const io = new IntersectionObserver((list, obs) => {
      list.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el, i) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // already on screen
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  }

  // Consultation form: builds a text summary; nothing is stored or sent by the page itself.
  const form = $('f');
  if (!form) return;
  const vals = n => [...form.querySelectorAll('input[name="' + n + '"]:checked')].map(i => i.value);
  const clip = (s, n) => s.trim().slice(0, n);
  let txt = '';
  const upd = () => {
    const nm = clip($('nm').value, 80), det = clip($('det').value, 800);
    const lines = ['طلب استشارة مجانية — جروث فاست',
      'الاسم / النشاط: ' + (nm || '—'),
      'الخدمة المطلوبة: ' + (vals('s').join('، ') || '—'),
      'الهدف الأساسي: ' + $('goal').value,
      'المنصات المستهدفة: ' + (vals('p').join('، ') || '—'),
      'موعد البدء: ' + $('when').value];
    if (det) lines.push('تفاصيل إضافية: ' + det);
    txt = lines.join('\n');
    $('sum').textContent = txt; // shown as text, never as HTML
    $('wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
    $('ml').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('طلب استشارة مجانية — جروث فاست') + '&body=' + encodeURIComponent(txt);
  };
  const note = m => { $('note').textContent = m; };
  form.addEventListener('input', upd);
  form.addEventListener('change', upd);
  form.addEventListener('submit', e => e.preventDefault());
  $('cp').addEventListener('click', () => {
    const p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject(new Error('no clipboard'));
    p.then(() => note('تم نسخ الملخص.')).catch(() => note('ما قدرت أنسخ تلقائيًا، حدّد النص في الملخص وانسخه يدويًا.'));
  });
  $('dl').addEventListener('click', () => {
    try {
      const u = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = u; a.download = 'طلب-استشارة-جروث-فاست.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 2000);
      note('إذا ما نزل الملف، استخدم «نسخ الملخص».');
    } catch (err) { note('التنزيل غير متاح هنا، استخدم «نسخ الملخص».'); }
  });
  $('wa').addEventListener('click', () => note('يفتح واتساب برسالة جاهزة. الإرسال يتم من جوالك.'));
  upd();
})();
