/* ==========================================================================
   Skena e Batllavës: mali, liqeni dhe 20 shtëpizat A-frame.
   Vila e klientit ndizet me dritë qelibari.
   Përdoret edhe nga faqja edhe nga kartelat për printim (një burim i vetëm).
   ========================================================================== */
(function (root) {
  'use strict';

  function rng(seed) {                       // mulberry32: i njëjti rezultat çdo herë
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }

  /* Vija e kreshtës: zhvendosje e pikës së mesit, që të duket si mal i vërtetë */
  function ridge(seed, W, base, amp, rough, bottom) {
    var r = rng(seed), N = 64, h = [], i;
    for (i = 0; i <= N; i++) h.push(0);
    h[0] = r() * 0.6; h[N] = r() * 0.6;
    var step = N, scale = 1;
    while (step > 1) {
      var half = step / 2;
      for (i = half; i < N; i += step) h[i] = (h[i - half] + h[i + half]) / 2 + (r() - 0.5) * scale;
      scale *= rough; step = half;
    }
    var mn = Math.min.apply(null, h), mx = Math.max.apply(null, h), pts = [[-10, bottom]];
    for (i = 0; i <= N; i++) {
      var n = Math.pow((h[i] - mn) / (mx - mn), 1.35);
      pts.push([-10 + i * (W + 20) / N, base - amp * n]);
    }
    pts.push([W + 10, bottom]);
    return pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ');
  }

  /* Pozicionet e 20 shtëpizave: 3 rreshta, vila 1 përpara majtas -> vila 20 prapa djathtas */
  function cabinSlots(W, H) {
    var rows = [
      { n: 6, y: 0.755, w: 25, x0: 56,  x1: 344, seed: 11 },   // përpara: vilat 1-6
      { n: 7, y: 0.675, w: 19.5, x0: 48, x1: 352, seed: 22 },  // mes: vilat 7-13
      { n: 7, y: 0.600, w: 15, x0: 62,  x1: 338, seed: 33 }    // pas: vilat 14-20
    ];
    var out = [], idx = 1;
    rows.forEach(function (row) {
      var r = rng(row.seed);
      for (var i = 0; i < row.n; i++) {
        var t = row.n === 1 ? 0.5 : i / (row.n - 1);
        var x = row.x0 + (row.x1 - row.x0) * t + (r() - 0.5) * 9;
        var y = H * row.y + (r() - 0.5) * H * 0.014 + Math.sin(t * 3.1) * H * 0.012;
        out.push({ n: idx++, x: x * W / 400, y: y, w: row.w * W / 400 });
      }
    });
    return out;
  }

  function cabin(c, lit, dim) {
    var w = c.w, h = w * 1.22, x = c.x, y = c.y;
    var P = function (px, py) { return f(px) + ',' + f(py); };
    var o = '';
    o += '<rect x="' + f(x - w * 0.66) + '" y="' + f(y - 0.2) + '" width="' + f(w * 1.32) + '" height="' + f(Math.max(1.2, w * 0.07)) + '" fill="#04100e"/>';          // tarraca
    o += '<polygon points="' + P(x - w / 2, y) + ' ' + P(x, y - h) + ' ' + P(x + w / 2, y) + '" fill="#0a221f"/>';                                                     // çatia
    o += '<polygon points="' + P(x - w * 0.27, y - w * 0.05) + ' ' + P(x, y - h * 0.76) + ' ' + P(x + w * 0.27, y - w * 0.05) + '" fill="' +
         (lit ? '#ffe2ae' : 'rgba(255,208,140,' + dim + ')') + '"/>';                                                                                                 // xhami
    o += '<line x1="' + f(x) + '" y1="' + f(y - h * 0.76) + '" x2="' + f(x) + '" y2="' + f(y - w * 0.05) + '" stroke="#0a221f" stroke-width="' + f(Math.max(.5, w * 0.03)) + '"/>';
    o += '<polyline points="' + P(x - w / 2, y) + ' ' + P(x, y - h) + ' ' + P(x + w / 2, y) + '" fill="none" stroke="rgba(200,232,238,' + (lit ? 0.7 : 0.34) + ')" stroke-width="' + (lit ? 1 : 0.7) + '" stroke-linejoin="round"/>';
    return o;
  }

  function pine(x, y, s, fill) {
    var t1 = f(x) + ',' + f(y - s) + ' ' + f(x - s * 0.34) + ',' + f(y - s * 0.52) + ' ' + f(x + s * 0.34) + ',' + f(y - s * 0.52);
    var t2 = f(x) + ',' + f(y - s * 0.78) + ' ' + f(x - s * 0.42) + ',' + f(y - s * 0.22) + ' ' + f(x + s * 0.42) + ',' + f(y - s * 0.22);
    var t3 = f(x) + ',' + f(y - s * 0.46) + ' ' + f(x - s * 0.5) + ',' + f(y) + ' ' + f(x + s * 0.5) + ',' + f(y);
    return '<g fill="' + fill + '"><polygon points="' + t1 + '"/><polygon points="' + t2 + '"/><polygon points="' + t3 + '"/></g>';
  }

  /* render(villa, {H, uid}) -> fjalë SVG. H = lartësia në njësi (gjerësia është 400). */
  function render(villa, opts) {
    opts = opts || {};
    var W = 400, H = opts.H || 470, uid = opts.uid || 's';
    var lakeTop = H * 0.815;
    var id = function (n) { return uid + '-' + n; };
    var s = '';

    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' +
      (opts.label || 'Batllava Premium Resort') + '">';

    s += '<defs>' +
      '<linearGradient id="' + id('sky') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#081a2e"/><stop offset=".36" stop-color="#143a56"/>' +
        '<stop offset=".6" stop-color="#3a6e86"/><stop offset=".74" stop-color="#d79d66"/><stop offset=".82" stop-color="#f0c48c"/></linearGradient>' +
      '<linearGradient id="' + id('lake') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#2b6b8a"/><stop offset=".25" stop-color="#17506e"/><stop offset="1" stop-color="#0a2a3d"/></linearGradient>' +
      '<linearGradient id="' + id('hill') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#14403a"/><stop offset="1" stop-color="#0b2824"/></linearGradient>' +
      '<radialGradient id="' + id('glow') + '"><stop offset="0" stop-color="#ffd596" stop-opacity=".95"/>' +
        '<stop offset=".35" stop-color="#ffbe6e" stop-opacity=".42"/><stop offset="1" stop-color="#ffbe6e" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id('mist') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#cfe6ee" stop-opacity="0"/><stop offset=".5" stop-color="#cfe6ee" stop-opacity=".34"/><stop offset="1" stop-color="#cfe6ee" stop-opacity="0"/></linearGradient>' +
    '</defs>';

    /* qielli */
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id('sky') + ')"/>';

    /* yjet */
    var r = rng(7), stars = '';
    for (var i = 0; i < 42; i++) {
      var sx = r() * W, sy = r() * H * 0.46, sr = 0.35 + r() * 0.75;
      stars += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(sr) + '" fill="#fff" opacity="' + f(0.25 + r() * 0.65) + '"/>';
    }
    s += '<g>' + stars + '</g>';

    /* malet */
    s += '<polygon points="' + ridge(3, W, H * 0.60, H * 0.40, 0.58, H) + '" fill="#2a5870"/>';
    s += '<g class="mist m1"><ellipse cx="120" cy="' + f(H * 0.52) + '" rx="190" ry="' + f(H * 0.05) + '" fill="url(#' + id('mist') + ')"/></g>';
    s += '<polygon points="' + ridge(9, W, H * 0.665, H * 0.27, 0.6, H) + '" fill="#1a4350"/>';
    s += '<g class="mist m2"><ellipse cx="290" cy="' + f(H * 0.585) + '" rx="210" ry="' + f(H * 0.045) + '" fill="url(#' + id('mist') + ')"/></g>';

    /* shpati */
    var slope = 'M-10,' + f(H * 0.575) + ' C 90,' + f(H * 0.55) + ' 190,' + f(H * 0.585) + ' 290,' + f(H * 0.56) +
      ' S 400,' + f(H * 0.57) + ' 412,' + f(H * 0.555) + ' L412,' + f(lakeTop + 4) + ' L-10,' + f(lakeTop + 4) + ' Z';
    s += '<path d="' + slope + '" fill="url(#' + id('hill') + ')"/>';

    /* pemë në skaje */
    var rp = rng(21), trees = '';
    for (var t = 0; t < 14; t++) {
      var left = t < 8;
      var px = left ? 6 + rp() * 70 : 330 + rp() * 70;
      var py = H * (0.62 + rp() * 0.18);
      trees += pine(px, py, 26 + rp() * 26, '#071d1a');
    }
    s += '<g>' + trees + '</g>';

    /* liqeni */
    s += '<rect y="' + f(lakeTop) + '" width="' + W + '" height="' + f(H - lakeTop) + '" fill="url(#' + id('lake') + ')"/>';
    var rl = rng(5), streaks = '';
    for (var k = 0; k < 22; k++) {
      var ky = lakeTop + 4 + Math.pow(rl(), 1.3) * (H - lakeTop - 6);
      var kw = 14 + rl() * 56 * (0.4 + (ky - lakeTop) / (H - lakeTop));
      var kx = rl() * (W - kw);
      streaks += '<rect x="' + f(kx) + '" y="' + f(ky) + '" width="' + f(kw) + '" height="1.1" rx=".55" fill="#bfe4ee" opacity="' + f(0.1 + rl() * 0.28) + '"/>';
    }
    s += '<g>' + streaks + '</g>';

    /* shtëpizat */
    var slots = cabinSlots(W, H), litSlot = null, rc = rng(99);
    /* disa dritare të tjera ndriçojnë paksa, që mali të duket i gjallë */
    slots.forEach(function (c) { c.dim = rc() < 0.25 ? 0.7 : 0.24; if (c.n === villa) litSlot = c; });
    /* vizatohen nga prapa kah përpara */
    var ordered = slots.slice().sort(function (a, b) { return a.y - b.y; });
    var back = '';
    ordered.forEach(function (c) { if (c.n !== villa) back += cabin(c, false, c.dim); });
    s += '<g>' + back + '</g>';

    if (litSlot) {
      var gy = litSlot.y - litSlot.w * 0.55, gr = Math.max(34, litSlot.w * 2.7);
      s += '<g class="lit">' +
        '<circle class="glow" cx="' + f(litSlot.x) + '" cy="' + f(gy) + '" r="' + f(gr) + '" fill="url(#' + id('glow') + ')"/>' +
        cabin(litSlot, true, 1) +
        '</g>';
      /* pasqyrimi në liqen */
      var rx = litSlot.x;
      s += '<g class="reflect" stroke="#ffd08a" stroke-linecap="round" fill="none">' +
        '<path d="M' + f(rx - 5) + ',' + f(lakeTop + 5) + ' q5,3 10,0" stroke-width="1.4" opacity=".55"/>' +
        '<path d="M' + f(rx - 8) + ',' + f(lakeTop + 11) + ' q8,3 16,0" stroke-width="1.2" opacity=".38"/>' +
        '<path d="M' + f(rx - 11) + ',' + f(lakeTop + 17) + ' q11,3 22,0" stroke-width="1" opacity=".24"/>' +
        '</g>';
    }

    /* pemë përpara */
    var rf = rng(77), front = '';
    for (var q = 0; q < 6; q++) {
      var fx = q < 3 ? -2 + rf() * 34 : 372 + rf() * 36;
      front += pine(fx, lakeTop + 6 + rf() * 8, 40 + rf() * 26, '#04120f');
    }
    s += '<g>' + front + '</g>';

    s += '</svg>';
    return s;
  }

  /* Etiketa A-frame me numrin e vilës */
  function tag(villa, opts) {
    opts = opts || {};
    var uid = opts.uid || 't';
    var two = String(villa).length > 1;
    var solid = opts.solid !== false;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 130" class="aframe-tag" role="img" aria-label="Villa ' + villa + '">';
    s += '<defs>' +
      '<linearGradient id="' + uid + '-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2ae"/><stop offset="1" stop-color="#d9a35f"/></linearGradient>' +
      '<linearGradient id="' + uid + '-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14403a"/><stop offset="1" stop-color="#08221f"/></linearGradient>' +
      '</defs>';
    var outer = 'M60,4 C62.2,4 63.9,5.3 64.9,7.4 L113.6,115.4 C115.3,119.2 112.6,123.4 108.4,123.4 H11.6 C7.4,123.4 4.7,119.2 6.4,115.4 L55.1,7.4 C56.1,5.3 57.8,4 60,4 Z';
    s += '<path d="' + outer + '" fill="' + (solid ? 'url(#' + uid + '-fill)' : 'rgba(8,34,31,.55)') + '" stroke="url(#' + uid + '-edge)" stroke-width="2"/>';
    s += '<path d="' + outer + '" transform="translate(60 123.4) scale(.86) translate(-60 -123.4)" fill="none" stroke="#ffe2ae" stroke-opacity=".38" stroke-width="1"/>';
    s += '<text x="60" y="69" text-anchor="middle" font-family="\'Pinyon Script\', cursive" font-size="21" fill="#ffe2ae">Villa</text>';
    s += '<text x="60" y="' + (two ? 108 : 110) + '" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-weight="600" font-size="' + (two ? 44 : 54) + '" fill="#fff8ec" ' +
      'style="font-variant-numeric:lining-nums">' + villa + '</text>';
    s += '</svg>';
    return s;
  }

  root.BatllavaScene = { render: render, tag: tag, slots: cabinSlots };
})(typeof window !== 'undefined' ? window : this);
