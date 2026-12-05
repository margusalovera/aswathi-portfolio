(function () {
  // Mobile menu
  var menu = document.getElementById('menu');
  var links = document.getElementById('navlinks');
  menu.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }
  });

  // Nav: sliding pill indicator that follows the active section and the hovered link
  var ind = links.querySelector('.nav-ind');
  function moveInd(a) {
    if (!ind) return;
    if (!a || window.innerWidth <= 820) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { moveInd(a); links.classList.add('is-hovering'); a.classList.add('is-hover'); });
    a.addEventListener('mouseleave', function () { links.classList.remove('is-hovering'); a.classList.remove('is-hover'); moveInd(links.querySelector('a.is-active')); });
  });
  window.addEventListener('resize', function () { moveInd(links.querySelector('a.is-active')); });

  // Nav shadow + active link
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    var navMap = {};
    links.querySelectorAll('a').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.values(navMap).forEach(function (a) { a.classList.remove('is-active'); });
        var target = navMap[en.target.id] || (en.target.id === 'concept' ? navMap.work : null);
        if (target) target.classList.add('is-active');
        if (!links.classList.contains('is-hovering')) moveInd(target);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
    ['hero', 'concept', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

    // Reveal on scroll
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rev.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sec-head, .decks, .player, .vgrid, .press, .substack, .about, .contact').forEach(function (el) {
      el.classList.add('reveal'); rev.observe(el);
    });
  }

  // Brand tabs
  var tabs = document.querySelectorAll('#work .tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on);
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  // Category chips
  document.querySelectorAll('.panel').forEach(function (panel) {
    var chips = panel.querySelectorAll('.chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.filter;
        chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); });
        panel.querySelectorAll('.tile').forEach(function (t) { t.hidden = f !== 'all' && t.dataset.cat !== f; });
      });
    });
  });

  // Film players: parts per film, auto-advance, one film tab at a time
  var players = document.querySelectorAll('.player');
  function pauseAll() { players.forEach(function (pl) { var v = pl.querySelector('video'); if (v && !v.paused) v.pause(); }); }
  players.forEach(function (pl) {
    var video = pl.querySelector('video');
    var parts = pl.querySelectorAll('.part');
    parts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        parts.forEach(function (b) { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', b === btn); });
        video.poster = btn.dataset.poster;
        video.src = btn.dataset.src;
        video.play().catch(function () {});
      });
    });
    video.addEventListener('ended', function () {
      var i = Array.prototype.findIndex.call(parts, function (b) { return b.classList.contains('is-on'); });
      if (i > -1 && i < parts.length - 1) parts[i + 1].click();
    });
  });
  var ftabs = document.querySelectorAll('.ftab');
  ftabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      pauseAll();
      ftabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on);
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  // Lightbox
  var lb = document.getElementById('lb');
  var stage = lb.querySelector('.lb-stage');
  var cap = lb.querySelector('.lb-cap');
  var prev = lb.querySelector('.lb-prev');
  var next = lb.querySelector('.lb-next');
  var kicker = lb.querySelector('.lb-kicker');
  var count = lb.querySelector('.lb-count');
  var ext = lb.querySelector('.lb-ext');
  var source = lb.querySelector('.lb-source');
  var brandEl = lb.querySelector('.lb-brand');
  var desc = lb.querySelector('.lb-desc');
  var list = [], idx = 0, lastFocus = null;

  function visibleInGroup(group) {
    return Array.prototype.filter.call(document.querySelectorAll('[data-group="' + group + '"]'), function (el) {
      return el.offsetParent !== null || el.closest('.tile') === null;
    });
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    var el = list[idx];
    stage.innerHTML = '';
    var node;
    if (el.dataset.type === 'video') {
      node = document.createElement('video');
      node.controls = true; node.autoplay = true; node.playsInline = true;
      node.poster = el.dataset.poster; node.src = el.dataset.src;
    } else {
      node = document.createElement('img');
      node.src = el.dataset.src; node.alt = el.dataset.title || '';
    }
    stage.appendChild(node);
    cap.textContent = el.dataset.title || '';
    var card = el.closest('.tile, .vcard, .press-card') || el;
    var k = card.querySelector('.tile-kicker');
    var panel = el.closest('.panel');
    var tab = panel && panel.id ? document.querySelector('[aria-controls="' + panel.id + '"]') : null;
    var brand = tab ? tab.textContent.trim() : panel && panel.classList.contains('concept-panel') ? 'Spec ads' : el.closest('#photos') ? 'Photography' : el.closest('#writing') ? 'The Hindu' : el.closest('#film') ? 'Film' : 'Aswathi Haridas';
    var cat = k ? k.textContent : el.closest('#photos') ? 'Photo' : '';
    if (panel && panel.classList.contains('concept-panel') && k) { brand = k.textContent; cat = 'Spec ad'; if (brand === 'Comics') cat = 'Comic strip'; }
    source.textContent = brand;
    brandEl.textContent = brand;
    kicker.textContent = cat || '–';
    kicker.parentNode.hidden = !cat;
    var d = card.querySelector('.vcard-desc, .post-desc');
    desc.textContent = d ? d.textContent : '';
    desc.hidden = !d;
    var link = card.querySelector('.tile-link');
    ext.hidden = !link;
    if (link) ext.href = link.href;
    var isVideo = el.dataset.type === 'video';
    lb.classList.toggle('is-video', isVideo);
    lb.querySelector('.lb-cta').hidden = ext.hidden;
    count.textContent = list.length > 1 ? (idx + 1) + ' of ' + list.length : '';
    prev.hidden = next.hidden = list.length < 2;
  }
  function open(el) {
    lastFocus = el;
    list = visibleInGroup(el.dataset.group);
    if (!list.length) list = [el];
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    pauseAll();
    show(Math.max(0, list.indexOf(el)));
    lb.querySelector('.lb-close').focus();
  }
  function close() {
    lb.hidden = true; stage.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-type][data-src]');
    if (el && !el.classList.contains('part')) { e.preventDefault(); open(el); }
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  prev.addEventListener('click', function () { show(idx - 1); });
  next.addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && list.length > 1) show(idx - 1);
    if (e.key === 'ArrowRight' && list.length > 1) show(idx + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null || list.length < 2 || stage.querySelector('video')) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Resume pop-up
  var resume = document.getElementById('resume');
  var resumeCard = resume.querySelector('.resume-card');
  var resumeFrom = null;
  function openResume(btn) {
    resumeFrom = btn; resume.hidden = false; document.body.style.overflow = 'hidden';
    resumeCard.scrollTop = 0; resumeCard.focus();
  }
  function closeResume() {
    resume.hidden = true; document.body.style.overflow = '';
    if (resumeFrom) resumeFrom.focus();
  }
  document.querySelectorAll('[data-resume]').forEach(function (b) { b.addEventListener('click', function () { openResume(b); }); });
  resume.querySelectorAll('[data-resume-close]').forEach(function (b) { b.addEventListener('click', closeResume); });
  resume.addEventListener('click', function (e) { if (e.target === resume) closeResume(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !resume.hidden) closeResume(); });

  // Hero: typing line
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var typed = document.querySelector('.typed');
  if (typed) {
    var words = typed.dataset.words.split('|');
    if (reduce) { typed.textContent = words[0]; }
    else {
      var w = 0, c = 0, deleting = false;
      (function tick() {
        var word = words[w];
        if (!deleting) {
          c++; typed.textContent = word.slice(0, c);
          if (c === word.length) { deleting = true; return setTimeout(tick, 1700); }
          return setTimeout(tick, 70 + Math.random() * 50);
        }
        c--; typed.textContent = word.slice(0, c);
        if (c === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        setTimeout(tick, 35);
      })();
    }
  }

  // Hero: floating things drift at different speeds as you scroll, content eases away
  var hero = document.getElementById('hero');
  if (hero && !reduce) {
    var fls = hero.querySelectorAll('.fl');
    var heroText = hero.querySelector('.hero-text');
    var heroSide = hero.querySelector('.hero-side');
    var ticking = false;
    var onHeroScroll = function () {
      ticking = false;
      var y = window.scrollY;
      var h = hero.offsetHeight || 1;
      if (y > h * 1.5) return;
      fls.forEach(function (f) { f.style.setProperty('--py', (y * parseFloat(f.dataset.speed || 0)).toFixed(1) + 'px'); });
      var t = Math.min(y / h, 1);
      heroText.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
      heroText.style.opacity = (1 - t * 0.9).toFixed(3);
      if (heroSide) {
        heroSide.style.transform = 'translate3d(0,' + (y * 0.08).toFixed(1) + 'px,0) scale(' + (1 - t * 0.05).toFixed(3) + ')';
        heroSide.style.opacity = (1 - t * 0.7).toFixed(3);
      }
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onHeroScroll); } }, { passive: true });
    onHeroScroll();
  }

  // Portrait: tilt toward the pointer, image drifts on scroll
  var hp = document.querySelector('.hero-photo.is-filled');
  if (hp && !reduce) {
    var frame = hp.querySelector('.hp-frame');
    var cutImg2 = hp.querySelector('.hp-cut');
    hp.addEventListener('pointermove', function (e) {
      var r = hp.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (cutImg2) cutImg2.style.rotate = 'y ' + ((x - .5) * 6).toFixed(2) + 'deg';
      frame.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      frame.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
      frame.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
      frame.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
    });
    hp.addEventListener('pointerleave', function () { frame.style.setProperty('--rx', '0deg'); frame.style.setProperty('--ry', '0deg'); });
    var cutImg = hp.querySelector('.hp-cut');
    window.addEventListener('scroll', function () {
      var y = window.scrollY; if (y > 1200) return;
      if (cutImg) cutImg.style.translate = '0 ' + (-y * 0.06).toFixed(1) + 'px';
    }, { passive: true });
  }

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
