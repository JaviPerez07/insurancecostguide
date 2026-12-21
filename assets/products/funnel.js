(function () {
  var el = document.getElementById('pf-data');
  if (!el) return;
  var d; try { d = JSON.parse(el.textContent); } catch (e) { return; }
  var root = document.documentElement;
  root.style.setProperty('--pf-acc', d.acc);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var arrow = '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-5 5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(name) { try { if (window.gtag) window.gtag('event', name, { product: d.sku }); } catch (e) {} }

  function card() {
    return '<div class="pf-card pf-rv" style="--a:' + d.acc + '">' +
      '<a class="pf-media" href="' + d.url + '" aria-label="' + esc(d.name) + '"><img src="' + d.img + '" alt="' + esc(d.name) + ' preview" width="1000" height="700" loading="lazy" decoding="async"></a>' +
      '<div><p class="pf-kicker"><i></i>' + esc(d.kicker) + '</p>' +
      '<p class="pf-title">' + esc(d.title) + '</p><p class="pf-text">' + esc(d.text) + '</p>' +
      '<ul class="pf-checks">' + d.checks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      '<div class="pf-row"><a class="pf-btn" data-pf="buy" href="' + d.buy + '" rel="nofollow">Get it for $' + d.price + arrow + '</a>' +
      '<a class="pf-btn pf-ghost" data-pf="more" href="' + d.url + '">See what is inside</a></div>' +
      '<p class="pf-note">One-time payment · instant download · 14-day refund</p></div></div>';
  }

  if (d.mode === 'content') {
    var slots = document.querySelectorAll('.pf-slot');
    for (var i = 0; i < slots.length; i++) slots[i].innerHTML = card();
  }

  // reveal on scroll
  var rv = document.querySelectorAll('.pf-rv');
  if (reduce || !('IntersectionObserver' in window)) {
    for (var j = 0; j < rv.length; j++) rv[j].classList.add('pf-in');
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pf-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    for (var k = 0; k < rv.length; k++) io.observe(rv[k]);
  }

  // sticky bar
  if ((d.mode === 'content' || d.mode === 'sales') && !sessionStorage.getItem('pf-x-' + d.sku)) {
    var bar = document.createElement('div');
    bar.className = 'pf-bar';
    bar.setAttribute('role', 'complementary');
    bar.setAttribute('aria-label', d.name);
    var target = d.mode === 'sales' ? d.buy : d.url;
    var label = d.mode === 'sales' ? 'Get it for $' + d.price : 'See it · $' + d.price;
    bar.innerHTML = '<img src="' + d.img + '" alt="" width="64" height="45" loading="lazy">' +
      '<div class="pf-bt">' + esc(d.name) + '<span>' + esc(d.bar) + '</span></div>' +
      '<a class="pf-btn" data-pf="bar" href="' + target + '"' + (d.mode === 'sales' ? ' rel="nofollow"' : '') + '>' + label + arrow + '</a>' +
      '<button class="pf-x" type="button" aria-label="Close">×</button>';
    document.body.appendChild(bar);
    bar.querySelector('.pf-x').addEventListener('click', function () { bar.classList.remove('pf-show'); sessionStorage.setItem('pf-x-' + d.sku, '1'); setTimeout(function () { bar.remove(); }, 600); });
    var cardsInView = 0;
    if ('IntersectionObserver' in window) {
      var hide = new IntersectionObserver(function (es) { es.forEach(function (e) { cardsInView += e.isIntersecting ? 1 : -1; }); upd(); });
      document.querySelectorAll('.pf-card,.pf-buybox,.pf-final').forEach(function (n) { hide.observe(n); });
    }
    var ticking = false;
    function upd() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      var show = p > (d.mode === 'sales' ? 0.12 : 0.3) && p < 0.97 && cardsInView <= 0;
      bar.classList.toggle('pf-show', show);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; upd(); }); } }, { passive: true });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pf]');
    if (a) track('pf_' + a.getAttribute('data-pf'));
  });

  // thank-you page: Stripe sends the buyer here with ?session_id=cs_...
  if (d.mode === 'dl') {
    var sid = new URLSearchParams(location.search).get('session_id') || '';
    var dl = document.querySelector('a[download]');
    if (/^cs_(live|test)_/.test(sid) && dl) {
      var ok = document.getElementById('pf-ok');
      if (ok) ok.hidden = false;
      track('pf_purchase');
      if (!sessionStorage.getItem('pf-dl-' + sid)) {
        sessionStorage.setItem('pf-dl-' + sid, '1');
        setTimeout(function () { dl.click(); }, 900);
      }
    }
  }
})();
