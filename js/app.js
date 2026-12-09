/* ==========================================================================
   Batllava Premium Resort — porosia nga vila
   Pa server: porosia hapet e shkruar në WhatsApp / Viber nga telefoni i klientit.
   ========================================================================== */
(function () {
  'use strict';

  var M = window.BATLLAVA_MENU, Scene = window.BatllavaScene;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tekstet ---------- */
  var T = {
    sq: {
      welcome: 'Mirë se vini', heroSub: 'Zgjidhni nga menuja dhe dërgoni porosinë. Restoranti e merr me numrin e vilës suaj.',
      changeVilla: 'Ndrysho vilën', searchPh: 'Kërko në menu', viewOrder: 'Shiko porosinë', yourOrder: 'Porosia juaj',
      close: 'Mbyll', noteLabel: 'Shënim për kuzhinën', notePh: 'p.sh. pa qepë, alergji, pa pikante',
      whenLabel: 'Kur e doni?', asap: 'Sa më shpejt', atTime: 'Në një orë', total: 'Totali',
      sendWa: 'Dërgo me WhatsApp', sendVb: 'Dërgo me Viber',
      hint: 'WhatsApp e shkruan porosinë vetë. Në Viber porosia kopjohet, ju vetëm e ngjitni (Paste) dhe e dërgoni.',
      copyOrder: 'Kopjo porosinë', backToOrder: 'Kthehu te porosia', newOrder: 'Porosi e re',
      pickTitle: 'Në cilën vilë jeni?', pickText: 'Zgjidhni numrin e vilës suaj. Restoranti e merr porosinë me këtë numër.',
      cancel: 'Anulo', questions: 'Pyetje? Telefononi', villa: 'Villa',
      add: 'Shto', less: 'Hiq një', more: 'Shto një', closedNow: 'Jashtë orarit', closedNote: 'Tani nuk shërbehet',
      noResults: 'Nuk u gjet asgjë për “{q}”. Provoni një fjalë tjetër.',
      sentWaTitle: 'Biseda u hap', sentWaText: 'Porosia është e shkruar në WhatsApp. Shtypni Dërgo atje, përndryshe restoranti nuk e merr.',
      sentVbTitle: 'Porosia u kopjua', sentVbText: 'Në Viber shtypni gjatë fushën e mesazhit, zgjidhni Ngjit (Paste) dhe shtypni Dërgo.',
      openWa: 'Hap WhatsApp përsëri', openVb: 'Hap Viber përsëri',
      copied: 'Porosia u kopjua', copyFail: 'Nuk u kopjua. Shtypni gjatë tekstin dhe zgjidhni Kopjo.',
      needTime: 'Zgjidhni orën.', needVilla: 'Zgjidhni vilën tuaj.',
      bfClosed: 'Mëngjesi shërbehet vetëm deri në 10:00. Hiqeni nga porosia.',
      orderTitle: 'Porosi e re', atTimeMsg: 'Në orën {t}', asapMsg: 'Sa më shpejt', ordered: 'Porositur', total2: 'Totali'
    },
    en: {
      welcome: 'Welcome', heroSub: 'Pick from the menu and send your order. The restaurant receives it with your villa number.',
      changeVilla: 'Change villa', searchPh: 'Search the menu', viewOrder: 'View order', yourOrder: 'Your order',
      close: 'Close', noteLabel: 'Note for the kitchen', notePh: 'e.g. no onions, allergies, not spicy',
      whenLabel: 'When would you like it?', asap: 'As soon as possible', atTime: 'At a set time', total: 'Total',
      sendWa: 'Send via WhatsApp', sendVb: 'Send via Viber',
      hint: 'WhatsApp writes the order for you. With Viber the order is copied, you just paste it and send.',
      copyOrder: 'Copy order', backToOrder: 'Back to order', newOrder: 'New order',
      pickTitle: 'Which villa are you in?', pickText: 'Choose your villa number. The restaurant receives the order with it.',
      cancel: 'Cancel', questions: 'Questions? Call', villa: 'Villa',
      add: 'Add', less: 'Remove one', more: 'Add one', closedNow: 'Not now', closedNote: 'Not served right now',
      noResults: 'Nothing found for “{q}”. Try another word.',
      sentWaTitle: 'Chat opened', sentWaText: 'Your order is written in WhatsApp. Press Send there, otherwise the restaurant does not receive it.',
      sentVbTitle: 'Order copied', sentVbText: 'In Viber, press and hold the message field, choose Paste, then press Send.',
      openWa: 'Open WhatsApp again', openVb: 'Open Viber again',
      copied: 'Order copied', copyFail: 'Could not copy. Press and hold the text and choose Copy.',
      needTime: 'Please choose a time.', needVilla: 'Please choose your villa.',
      bfClosed: 'Breakfast is served until 10:00 only. Please remove it from your order.',
      orderTitle: 'New order', atTimeMsg: 'At {t}', asapMsg: 'As soon as possible', ordered: 'Ordered', total2: 'Total'
    }
  };

  /* ---------- gjendja ---------- */
  var KEY = 'batllava-order-v1';
  var state = { villa: null, cart: {}, note: '', when: 'asap', time: '', lang: 'sq' };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in state) if (k in saved) state[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function tr(key) { return (T[state.lang] && T[state.lang][key]) || T.sq[key] || key; }

  /* ---------- artikujt dhe ID-të ---------- */
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var cents = function (p) { return Math.round(p * 100); };
  var money = function (c) { return (c / 100).toFixed(2) + ' €'; };

  var BY_ID = {}, ORDER = [];
  M.categories.forEach(function (c) {
    c.items.forEach(function (it) {
      if (it.sub) return;
      var id = c.id + '/' + slug(it.sq), n = 2, base = id;
      while (BY_ID[id]) id = base + '-' + (n++);
      it._id = id; it._cat = c;
      it._s = norm([it.sq, it.en, it.dsq, it.den, it.code].join(' '));
      BY_ID[id] = it; ORDER.push(it);
    });
  });
  Object.keys(state.cart).forEach(function (id) { if (!BY_ID[id]) delete state.cart[id]; });

  /* ---------- vila nga adresa (QR) ---------- */
  function villaFromUrl() {
    var p = new URLSearchParams(location.search);
    var v = p.get('vila') || p.get('villa') || p.get('v');
    if (!v) { var m = /(?:vila|villa|v)[=\/-]?(\d{1,2})/i.exec(location.hash); if (m) v = m[1]; }
    var n = parseInt(v, 10);
    return n >= 1 && n <= M.villas ? n : null;
  }
  var urlVilla = villaFromUrl();
  if (urlVilla) {
    /* një skanim i ri nga një vilë tjetër = porosi e re */
    if (state.villa && state.villa !== urlVilla) { state.cart = {}; state.note = ''; state.when = 'asap'; state.time = ''; }
    state.villa = urlVilla;
  }
  if (!(state.villa >= 1 && state.villa <= M.villas)) state.villa = null;
  save();

  /* ---------- ora e Kosovës ---------- */
  function nowParts() {
    try {
      var d = new Date(), o = { timeZone: M.timezone };
      var h = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: M.timezone }).format(d);
      var hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: M.timezone }).format(d);
      return { h: parseInt(h, 10) % 24, hm: hm };
    } catch (e) { var x = new Date(); return { h: x.getHours(), hm: ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2) }; }
  }
  function breakfastOpen() { return M.breakfastUntilHour == null || nowParts().h < M.breakfastUntilHour; }
  function isClosed(it) { return !!it._cat.until && !breakfastOpen(); }

  /* ---------- HERO ---------- */
  function renderHero() {
    var v = state.villa;
    $('#scene').innerHTML = Scene.render(v || 0, { H: 470, uid: 'hero', label: 'Batllava Premium Resort' + (v ? ' · Villa ' + v : '') });
    $('#tagSlot').innerHTML = Scene.tag(v || '–', { uid: 'tg' });
    document.title = (v ? tr('villa') + ' ' + v + ' · ' : '') + 'Batllava Premium Resort';
    $('#sheetVilla').innerHTML = v ? '<strong>' + tr('villa') + ' ' + v + '</strong>' : '';
  }

  /* ---------- KATEGORITË + MENUJA ---------- */
  var RIDGE = '<svg class="ridge" width="74" height="12" viewBox="0 0 74 12" aria-hidden="true"><path d="M1 11 13 3l8 6L35 1l12 9 8-5 18 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var CLOCK = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var MINUS = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function L(it, k) { return state.lang === 'en' ? (it[k === 's' ? 'en' : 'den'] || it[k === 's' ? 'sq' : 'dsq']) : it[k === 's' ? 'sq' : 'dsq']; }

  function renderRail() {
    $('#rail').innerHTML = M.categories.map(function (c) {
      return '<button type="button" data-cat="' + c.id + '">' + esc(state.lang === 'en' ? c.en : c.sq) + '</button>';
    }).join('');
  }

  function ctlHtml(it) {
    var q = state.cart[it._id] || 0, name = L(it, 's');
    if (isClosed(it)) return '<button type="button" class="add" disabled aria-label="' + esc(tr('closedNow') + ': ' + name) + '">' + CLOCK + '</button>';
    if (!q) return '<button type="button" class="add" data-act="add" aria-label="' + esc(tr('add') + ': ' + name) + '">' + PLUS + '</button>';
    return '<div class="step" role="group" aria-label="' + esc(name) + '">' +
      '<button type="button" data-act="dec" aria-label="' + esc(tr('less') + ': ' + name) + '">' + MINUS + '</button>' +
      '<output>' + q + '</output>' +
      '<button type="button" data-act="inc" aria-label="' + esc(tr('more') + ': ' + name) + '">' + PLUS + '</button></div>';
  }
  function itemHtml(it) {
    var ds = L(it, 'd');
    return '<li class="item' + (state.cart[it._id] ? ' has' : '') + '" data-id="' + esc(it._id) + '" data-s="' + esc(it._s) + '">' +
      '<div class="main"><div class="line"><span class="nm">' + (it.code ? '<span class="code">' + esc(it.code) + '</span>' : '') + esc(L(it, 's')) + '</span>' +
      '<i class="lead" aria-hidden="true"></i><span class="pr">' + money(cents(it.p)) + '</span></div>' +
      (ds ? '<p class="ds">' + esc(ds) + '</p>' : '') + '</div><div class="ctl">' + ctlHtml(it) + '</div></li>';
  }
  function renderMenu() {
    var html = M.categories.map(function (c) {
      var note = state.lang === 'en' ? c.noteEn : c.noteSq;
      var closed = c.until && !breakfastOpen();
      if (closed) note = (note ? note + ' · ' : '') + tr('closedNote');
      var lis = c.items.map(function (it) {
        return it.sub ? '<li class="sub">' + esc(state.lang === 'en' ? it.en : it.sq) + '</li>' : itemHtml(it);
      }).join('');
      return '<section class="cat' + (closed ? ' closed' : '') + '" id="cat-' + c.id + '" data-cat="' + c.id + '" aria-labelledby="h-' + c.id + '">' +
        '<h2 class="cat-title" id="h-' + c.id + '">' + esc(state.lang === 'en' ? c.en : c.sq) + '</h2>' + RIDGE +
        (note ? '<p class="cat-note">' + esc(note) + '</p>' : '') + '<ul class="items">' + lis + '</ul></section>';
    }).join('');
    $('#menu').innerHTML = html;
    observeSections();
    applyFilter();
  }

  /* ---------- kërkimi ---------- */
  function applyFilter() {
    var q = norm($('#q').value.trim()), tokens = q ? q.split(/\s+/) : [], any = false;
    $$('#menu .cat').forEach(function (sec) {
      var vis = 0;
      $$('.item', sec).forEach(function (li) {
        var s = li.getAttribute('data-s'), show = tokens.every(function (t) { return s.indexOf(t) > -1; });
        li.hidden = !show; if (show) vis++;
      });
      $$('.sub', sec).forEach(function (sb) {
        var n = sb.nextElementSibling, show = false;
        while (n && !n.classList.contains('sub')) { if (!n.hidden) { show = true; break; } n = n.nextElementSibling; }
        sb.hidden = !show;
      });
      sec.hidden = vis === 0; if (vis) any = true;
    });
    var nr = $('#noResults');
    nr.hidden = any || !q;
    nr.textContent = tr('noResults').replace('{q}', $('#q').value.trim());
  }
  var qTimer;
  $('#q').addEventListener('input', function () { clearTimeout(qTimer); qTimer = setTimeout(applyFilter, 80); });

  /* ---------- scroll-spy ---------- */
  var io = null;
  function setActive(id) {
    $$('#rail button').forEach(function (b) {
      var on = b.dataset.cat === id;
      if (on) { b.setAttribute('aria-current', 'true'); var r = $('#rail'); r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.clientWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      else b.removeAttribute('aria-current');
    });
  }
  function observeSections() {
    if (io) io.disconnect();
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !$('#q').value) setActive(e.target.dataset.cat); });
    }, { rootMargin: '-100px 0px -68% 0px', threshold: 0 });
    $$('#menu .cat').forEach(function (s) { io.observe(s); });
  }
  $('#rail').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cat]'); if (!b) return;
    if ($('#q').value) { $('#q').value = ''; applyFilter(); }
    var sec = $('#cat-' + b.dataset.cat);
    if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- shporta ---------- */
  function totals() {
    var n = 0, c = 0;
    Object.keys(state.cart).forEach(function (id) { var q = state.cart[id]; n += q; c += q * cents(BY_ID[id].p); });
    return { n: n, c: c };
  }
  function cartEntries() {
    return ORDER.filter(function (it) { return state.cart[it._id]; }).map(function (it) { return { it: it, q: state.cart[it._id] }; });
  }
  var lastCount = 0;
  function updateBar() {
    var t = totals();
    $('#cartbar').hidden = t.n === 0;
    $('#cartCount').textContent = t.n;
    $('#cartTotal').textContent = money(t.c);
    $('#sheetTotal').textContent = money(t.c);
    if (t.n !== lastCount && !reduceMotion) { var b = $('#cartCount'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    lastCount = t.n;
  }

  function setQty(id, q) {
    if (q <= 0) delete state.cart[id]; else state.cart[id] = Math.min(q, 99);
    save();
    var li = $('#menu .item[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (li) {
      var it = BY_ID[id], had = li.contains(document.activeElement), act = had && document.activeElement.getAttribute('data-act');
      var out = $('output', li);
      if (out && q > 0) { out.textContent = q; if (!reduceMotion) { out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); } }
      else {
        $('.ctl', li).innerHTML = ctlHtml(it);
        if (had) { var nb = $('[data-act="' + (act === 'add' ? 'inc' : act) + '"]', li) || $('[data-act]', li); if (nb) nb.focus({ preventScroll: true }); }
      }
      li.classList.toggle('has', q > 0);
    }
    updateBar();
    if ($('#cartDlg').open) { if (!totals().n) closeCart(); else renderLines(); }
  }

  $('#menu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var li = b.closest('.item'); if (!li) return;
    var id = li.dataset.id, q = state.cart[id] || 0;
    if (b.dataset.act === 'dec') setQty(id, q - 1); else setQty(id, q + 1);
  });

  /* ---------- fleta e porosisë ---------- */
  var dlg = $('#cartDlg');
  function renderLines(focusSel) {
    $('#lines').innerHTML = cartEntries().map(function (e) {
      var it = e.it, name = L(it, 's');
      return '<li data-id="' + esc(it._id) + '"><span class="l-name">' + (it.code ? '<span class="code">' + esc(it.code) + '</span>' : '') + esc(name) + '</span>' +
        '<span class="l-sum">' + money(e.q * cents(it.p)) + '</span><span class="l-unit">' + money(cents(it.p)) + ' × ' + e.q + '</span>' +
        '<div class="step" role="group" aria-label="' + esc(name) + '">' +
        '<button type="button" data-act="dec" aria-label="' + esc(tr('less') + ': ' + name) + '">' + MINUS + '</button><output>' + e.q + '</output>' +
        '<button type="button" data-act="inc" aria-label="' + esc(tr('more') + ': ' + name) + '">' + PLUS + '</button></div></li>';
    }).join('');
    if (focusSel) { var f = $(focusSel, $('#lines')); if (f) f.focus({ preventScroll: true }); }
  }
  $('#lines').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var li = b.closest('li'), id = li.dataset.id, q = state.cart[id] || 0, act = b.dataset.act;
    setQty(id, act === 'dec' ? q - 1 : q + 1);
    if (dlg.open && $('#lines li[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]')) {
      var f = $('#lines li[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"] [data-act="' + act + '"]'); if (f) f.focus({ preventScroll: true });
    }
  });

  function showView(v) {
    $('#viewOrder').hidden = v !== 'order'; $('#sheetFoot').hidden = v !== 'order'; $('#viewSent').hidden = v !== 'sent';
    $('#cartTitle').hidden = false;
  }
  function openCart() {
    if (!state.villa) { openPicker(false); return; }
    if (!totals().n) return;
    renderLines(); showView('order');
    $('#note').value = state.note || '';
    var r = $('input[name="when"][value="' + state.when + '"]'); if (r) r.checked = true;
    $('#whenTime').value = state.time || ''; $('#whenTime').hidden = state.when !== 'time';
    $('#sendHint').textContent = tr('hint');
    if (!dlg.open) { dlg.showModal(); dlg.focus({ preventScroll: true }); }
    document.body.classList.add('lock');
  }
  function closeCart() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { document.body.classList.remove('lock'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCart(); });   /* klik në sfond */
  $('#cartOpen').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);

  $('#note').addEventListener('input', function () { state.note = this.value; save(); });
  $$('input[name="when"]').forEach(function (r) {
    r.addEventListener('change', function () {
      state.when = this.value; save();
      $('#whenTime').hidden = state.when !== 'time';
      if (state.when === 'time') $('#whenTime').focus();
    });
  });
  $('#whenTime').addEventListener('input', function () { state.time = this.value; save(); });

  /* ---------- mesazhi ---------- */
  function buildMessage() {
    var t = totals(), lines = [];
    lines.push('🏔️ *BATLLAVA PREMIUM RESORT*');
    lines.push('🏡 *VILLA ' + state.villa + '* · ' + T.sq.orderTitle);
    lines.push('');
    cartEntries().forEach(function (e) {
      lines.push('• ' + e.q + '× ' + (e.it.code ? '[' + e.it.code + '] ' : '') + e.it.sq + ' — ' + money(e.q * cents(e.it.p)));
    });
    lines.push('');
    lines.push('💶 *' + T.sq.total2 + ': ' + money(t.c) + '*');
    var note = (state.note || '').trim();
    if (note) lines.push('📝 ' + note);
    lines.push('⏰ ' + (state.when === 'time' && state.time ? T.sq.atTimeMsg.replace('{t}', state.time) : T.sq.asapMsg));
    lines.push('🕐 ' + T.sq.ordered + ': ' + nowParts().hm);
    return lines.join('\n');
  }

  function ready() {
    if (!state.villa) { closeCart(); openPicker(false); return false; }
    if (!totals().n) return false;
    if (!breakfastOpen() && cartEntries().some(function (e) { return e.it._cat.until; })) { toast(tr('bfClosed'), 4200); return false; }
    if (state.when === 'time' && !state.time) { toast(tr('needTime')); $('#whenTime').focus(); return false; }
    return true;
  }

  function copyText(text) {
    var legacy = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
    };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  var lastMsg = '';
  function showSent(kind, msg, openUrl) {
    lastMsg = msg;
    $('#sentTitle').textContent = tr(kind === 'wa' ? 'sentWaTitle' : 'sentVbTitle');
    $('#sentText').textContent = tr(kind === 'wa' ? 'sentWaText' : 'sentVbText');
    var box = $('#sentMsg'); box.value = msg; box.hidden = kind !== 'vb';
    var act = $('.sent-actions'), old = $('#sentOpen'); if (old) old.remove();
    var a = document.createElement('a'); a.id = 'sentOpen'; a.className = 'open'; a.href = openUrl; a.rel = 'noopener';
    if (kind === 'wa') a.target = '_blank';
    a.textContent = tr(kind === 'wa' ? 'openWa' : 'openVb'); act.insertBefore(a, act.firstChild);
    showView('sent');
  }

  $('#sendWa').addEventListener('click', function () {
    if (!ready()) return;
    var msg = buildMessage(), url = 'https://wa.me/' + M.phoneIntl + '?text=' + encodeURIComponent(msg);
    var w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (e) {}
    if (!w) location.href = url;
    showSent('wa', msg, url);
  });
  $('#sendVb').addEventListener('click', function () {
    if (!ready()) return;
    var msg = buildMessage(), url = 'viber://chat?number=%2B' + M.phoneIntl;
    copyText(msg).then(function (ok) { toast(ok ? tr('copied') : tr('copyFail'), ok ? 2400 : 4500); });
    showSent('vb', msg, url);
    setTimeout(function () { location.href = url; }, 600);
  });
  $('#sentCopy').addEventListener('click', function () {
    copyText(lastMsg).then(function (ok) {
      toast(ok ? tr('copied') : tr('copyFail'), ok ? 2200 : 4500);
      if (!ok) { var b = $('#sentMsg'); b.hidden = false; b.focus(); b.select(); }
    });
  });
  $('#sentBack').addEventListener('click', function () { showView('order'); });
  $('#sentNew').addEventListener('click', function () {
    state.cart = {}; state.note = ''; state.when = 'asap'; state.time = ''; save();
    closeCart(); renderMenu(); updateBar();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- zgjedhja e vilës ---------- */
  var pick = $('#villaDlg'), AFRAME = '<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M20 2.5 37 31.5H3L20 2.5Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 14 27 31.5H13L20 14Z" fill="currentColor" opacity=".55"/></svg>';
  function openPicker(allowCancel) {
    $('#pickGrid').innerHTML = Array.apply(null, Array(M.villas)).map(function (_, i) {
      var n = i + 1;
      return '<button type="button" data-v="' + n + '"' + (state.villa === n ? ' aria-current="true"' : '') + ' aria-label="' + tr('villa') + ' ' + n + '">' + AFRAME + n + '</button>';
    }).join('');
    $('#pickClose').hidden = !(allowCancel && state.villa);
    if (!pick.open) { pick.showModal(); pick.focus({ preventScroll: true }); }
  }
  pick.addEventListener('cancel', function (e) { if (!state.villa) e.preventDefault(); });
  $('#pickClose').addEventListener('click', function () { pick.close(); });
  $('#pickGrid').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-v]'); if (!b) return;
    state.villa = parseInt(b.dataset.v, 10); save(); pick.close(); renderHero();
    toast(tr('villa') + ' ' + state.villa);
    var url = new URL(location.href); url.searchParams.set('vila', state.villa);
    try { history.replaceState(null, '', url); } catch (e2) {}
  });
  $('#tagBtn').addEventListener('click', function () { openPicker(true); });

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('#toast'), host = document.querySelector('dialog[open]') || document.body;
    if (t.parentNode !== host) host.appendChild(t);
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, ms || 2200);
  }

  /* ---------- gjuha ---------- */
  function applyLang() {
    document.documentElement.lang = state.lang;
    $$('[data-i18n]').forEach(function (n) { n.textContent = tr(n.getAttribute('data-i18n')); });
    $$('[data-i18n-ph]').forEach(function (n) { n.placeholder = tr(n.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', tr(n.getAttribute('data-i18n-aria'))); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === state.lang ? 'true' : 'false'); });
    $('#q').setAttribute('aria-label', tr('searchPh'));
    $('#sendHint').textContent = tr('hint');
  }
  function renderAll() {
    applyLang(); renderHero(); renderRail(); renderMenu(); updateBar();
    var first = $('#rail button'); if (first) first.setAttribute('aria-current', 'true');
    if (dlg.open && $('#viewOrder') && !$('#viewOrder').hidden) renderLines();
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { state.lang = b.dataset.lang; save(); renderAll(); });
  });

  /* ---------- fillimi ---------- */
  $('#callLink').href = 'tel:+' + M.phoneIntl; $('#callLink').textContent = M.phoneDisplay;
  renderAll();
  if (!state.villa) openPicker(false);

  /* mëngjesi mbyllet në 10:00 — rifresko gjendjen pa e ringarkuar faqen */
  var bfWas = breakfastOpen();
  function tick() { var now = breakfastOpen(); if (now !== bfWas) { bfWas = now; renderMenu(); } }
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
})();
