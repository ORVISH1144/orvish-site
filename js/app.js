/* ORVISH storefront – static site driven by /data/*.json (editable from /admin) */
(function () {
  'use strict';
  var S = {}, P = [], PAGES = [], cart = [], discount = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return (S.currency_symbol || '₹') + Number(n).toLocaleString('en-IN', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var qs = new URLSearchParams(location.search);
  /* share links: ?r=<code> carries the influencer / campaign name in a coded form (made on the admin Share links page), so the
     name is not readable in the link. The codes (s, r, by) are read once and then taken out of the address bar. */
  (function () {
    var r = String(qs.get('r') || '').toLowerCase();
    if (/^[0-9a-z]{2,40}$/.test(r) && !qs.get('by') && window.BigInt) try {
      var x = r.split('').reverse().join(''), ck = x.slice(-1), b = x.slice(0, -1), c = 0, n = BigInt(0), A = '-0123456789abcdefghijklmnopqrstuvwxyz', t = '';
      for (var i = 0; i < b.length; i++) c += b.charCodeAt(i);
      if ((c % 36).toString(36) === ck) {
        for (var j = 0; j < b.length; j++) n = n * BigInt(36) + BigInt(parseInt(b[j], 36));
        var pl = Number(n % BigInt(13)); n = n / BigInt(13);
        while (n > 0) { var d = Number(n % BigInt(38)); if (!d) { t = ''; break; } t = A[d - 1] + t; n = n / BigInt(38); }
        var P = ['', 'ws', 'wa', 'wg', 'is', 'ib', 'ig', 'fs', 'fb', 'yt', 'em', 'sms', 'qr'];
        if (/^[a-z0-9-]{1,30}$/.test(t)) { qs.set('by', t); if (pl && !qs.get('s')) qs.set('s', P[pl]); }
      }
    } catch (e) {}
    if (qs.get('s') || qs.get('r') || qs.get('by')) try {
      var u = new URL(location.href); ['s', 'r', 'by'].forEach(function (x) { u.searchParams.delete(x); });
      history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
    } catch (e) {}
  })();
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var ICONS = {
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 004 0"/>', bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
    cash: '<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M6.500 9.500v5M17.500 9.500v5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    locate: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6 8-6s7 1.5 8 6"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', down: '<path d="M6 9l6 6 6-6"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>'
  };
  var ico = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || ICONS.star) + '</svg>'; };
  var fetchJSON = function (u) { var pre = window.__orvData && window.__orvData[u]; if (pre) { window.__orvData[u] = null; return pre.catch(function () { return fetch(u + '?v=' + Math.floor(Date.now() / 120000)).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }); } return fetch(u + '?v=' + Math.floor(Date.now() / 120000)).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); };

  function applyTheme() {
    var T = S.theme || {}, r = document.documentElement.style;
    if (T.bg) r.setProperty('--bg', T.bg); if (T.ink) r.setProperty('--ink', T.ink);
    if (T.primary) r.setProperty('--maroon', T.primary); if (T.accent) r.setProperty('--gold', T.accent);
    if (T.button_radius != null) r.setProperty('--r-btn', T.button_radius + 'px');
    var single = ['Acme', 'Bebas Neue', 'DM Serif Display'], load = [];
    [['--font-heading', T.heading_font], ['--font-sub', T.subheading_font], ['--font-body', T.body_font]].forEach(function (x) {
      if (!x[1]) return; r.setProperty(x[0], "'" + x[1] + "'," + (x[1] === 'Georgia' ? 'serif' : /Sans|Inter|Poppins|Montserrat|Lato|Roboto|Jost|Outfit/.test(x[1]) ? 'system-ui,sans-serif' : 'Georgia,serif'));
      if (['Georgia', 'Playfair Display', 'DM Sans'].indexOf(x[1]) < 0 && load.indexOf(x[1]) < 0) load.push(x[1]);
    });
    if (load.length) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + load.map(function (f) { return 'family=' + f.replace(/ /g, '+') + (single.indexOf(f) > -1 ? '' : ':wght@400;500;600;700'); }).join('&') + '&display=swap'; document.head.appendChild(l); }
    r.setProperty('--logo-h', (S.logo_height || 38) + 'px');
    if (S.favicon) { var f = document.createElement('link'); f.rel = 'icon'; f.href = S.favicon; document.head.appendChild(f); }
  }
  var HOVER = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  if (HOVER) document.addEventListener('mouseover', function (e) { var a = e.target.closest && e.target.closest('a'); var h = a && a.querySelector('img[data-hov]'); if (h) { h.src = h.dataset.hov; h.removeAttribute('data-hov'); } });
  /* photos, fonts and the page script stay on the phone after the first visit (sw.js) */
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/^\/admin/.test(location.pathname)) addEventListener('load', function () { setTimeout(function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); }, 1500); });
  /* review photos open in a viewer on the same page (a new tab has no way back inside WhatsApp, Instagram and on iPhones);
     ✕, a tap on the dark area or the phone's back button closes it */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.rph'); if (!a) return;
    e.preventDefault(); var src = a.getAttribute('href'); if (!src) return;
    var v = document.createElement('div'); v.className = 'pview'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Customer photo');
    v.innerHTML = '<button type="button" class="pv-x" aria-label="Close">&times;</button><img alt="Customer photo" src="' + esc(src) + '">';
    document.body.appendChild(v); document.body.classList.add('pv-open');
    var closed = false, close = function (fromBack) { if (closed) return; closed = true; v.remove(); document.body.classList.remove('pv-open'); removeEventListener('popstate', onBack); document.removeEventListener('keydown', onKey); if (!fromBack && history.state && history.state.pv) history.back(); };
    var onBack = function () { close(true); }, onKey = function (k) { if (k.key === 'Escape') close(); };
    try { history.pushState({ pv: 1 }, ''); } catch (x) {}
    addEventListener('popstate', onBack); document.addEventListener('keydown', onKey);
    v.addEventListener('click', function (k) { if (k.target.tagName !== 'IMG') close(); });
    v.querySelector('.pv-x').focus();
  });
  /* small one-way messages to the order script, sent the same way as visits (an image request), which every phone browser lets through;
     (the order script only reads these from plain web addresses, so no POST beacon is used) */
  function beacon(u, leaving) {
    try { var i = new Image(); i.src = u; (beacon.k = beacon.k || []).push(i); if (beacon.k.length > 20) beacon.k.shift(); } catch (e) {}
  }
  function logoHTML() { return S.logo ? '<img class="logo-img" ' + oa(S.logo, 600, '200px', [400, 600]) + ' alt="' + esc(S.store_name) + '">' : esc(S.store_name || 'ORVISH'); }
  function waLink(txt) { var n = String(S.whatsapp_number || '').replace(/\D/g, ''); return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(txt || 'Hi, I need help with an order') : ''; }

  /* markdown (small subset) */
  function md(src) {
    var out = [], list = false;
    String(src || '').split(/\n/).forEach(function (l) {
      var t = esc(l).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) { return /^(https?:|mailto:|tel:|\/|page|shop|index)/.test(u) ? '<a href="' + u + '">' + a + '</a>' : m; })
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
      var h = t.match(/^(#{1,4})\s+(.*)/);
      if (/^\s*[-*]\s+/.test(l)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + t.replace(/^\s*[-*]\s+/, '') + '</li>'); return; }
      if (list) { out.push('</ul>'); list = false; }
      if (h) out.push('<h' + (h[1].length + 1) + '>' + h[2] + '</h' + (h[1].length + 1) + '>');
      else if (t.trim()) out.push('<p>' + t + '</p>');
    });
    if (list) out.push('</ul>');
    return out.join('\n');
  }

  /* Meta (Facebook/Instagram) Pixel – active when a Pixel ID is set in admin */
  function fbq_() { if (window.fbq) window.fbq.apply(null, arguments); }
  function metaInit() {
    var id = S.meta_pixel_id && String(S.meta_pixel_id).replace(/\D/g, ''); if (!id || window.fbq) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', id); window.fbq('track', 'PageView');
  }
  /* customer accounts (Firebase Auth + Firestore, free plan) */
  var FB = null, USER = null, PROFILE = null, fbWait = [];
  function loadJS(u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  /* phone numbers: the country code is fixed and always shown; the customer types the 10-digit number */
  var CC = '+91';
  function last10(v) { return String(v || '').replace(/\D/g, '').slice(-10); }
  function fullPhone(v) { var d = last10(v); return d ? CC + d : ''; }
  function phoneField(v, req) { return '<div class="ccph"><span>' + CC + '</span><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9)"' + (req ? ' required' : '') + ' value="' + esc(last10(v)) + '"></div>'; }
  document.addEventListener('input', function (e) { var i = e.target; if (i && i.matches && i.matches('.ccph input')) { var d = i.value.replace(/\D/g, ''); d = d.length > 10 ? d.slice(-10) : d; if (d !== i.value) i.value = d; } });
  /* saved delivery details: kept on this device for everyone, and in the account (Firestore) when logged in */
  /* small WebP copies of the photos (made by tools/optimize_images.py); falls back to the original file if a copy is missing */
  function oi(src, w) {
    var m = /^\/images\/uploads\/([^/?#]+)\.(png|jpe?g)$/i.exec(String(src || '')); if (!m) return src;
    var n = decodeURIComponent(m[1]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); return '/images/opt/' + n + '-' + w + '.webp';
  }
  function oset(src, ws) { return oi(src, ws[0]) === src ? '' : ws.map(function (w) { return oi(src, w) + ' ' + w + 'w'; }).join(', '); }
  /* the attributes of a photo: src (+ srcset when sizes are given) and the fallback to the original file */
  function oa(src, w, sizes, ws) {
    var o = oi(src, w), a = 'src="' + esc(o) + '"'; if (o === src) return a;
    if (sizes) a += ' srcset="' + esc(oset(src, ws || [400, 600, 800, 1200])) + '" sizes="' + sizes + '"';
    return a + ' onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.src=\'' + esc(src).replace(/'/g, '%27') + '\'"';
  }
  function saved(k) { var l = store.get('orvish_details', null) || {}; return (PROFILE && PROFILE[k]) || l[k] || ''; }
  function fillCheckout() {
    var fm = $('#co-form'); if (!fm) return;
    ['name', 'phone', 'email', 'house', 'address', 'city', 'pin'].forEach(function (k) { var i = fm.elements[k]; if (i && !i.value && saved(k)) i.value = k === 'phone' ? last10(saved(k)) : saved(k); });
  }
  function loadProfile() {
    if (!FB || !USER) { PROFILE = null; return Promise.resolve(null); }
    return FB.db.collection('customers').doc(USER.uid).get().then(function (d) { PROFILE = d.exists ? d.data() : null; }).catch(function () { PROFILE = null; }).then(function () {
      fillCheckout();
      /* no address saved yet: look for one from an earlier (guest) order in the background, without holding up the page */
      GUEST_P = PROFILE && PROFILE.address ? Promise.resolve(PROFILE) : guestDetails().then(function (x) { fillCheckout(); return x; });
      return PROFILE;
    });
  }
  /* no saved address in the account yet: take it from an earlier order (also one placed as a guest) with this email or phone */
  var GUEST_NEED_PHONE = false, GUEST_P = Promise.resolve(null);
  function guestDetails(phone) {
    if (!USER || !S.order_webhook_url || !USER.getIdToken) return Promise.resolve(PROFILE);
    var ph = last10(phone || saved('phone') || '');
    return USER.getIdToken().then(function (tok) { return fetch(S.order_webhook_url + '?action=my_details&id_token=' + encodeURIComponent(tok) + (ph.length === 10 ? '&phone=' + ph : '') + '&_=' + Date.now()); }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.found) { GUEST_NEED_PHONE = !!(d && d.need_phone); return PROFILE; }
      GUEST_NEED_PHONE = false; var cur = PROFILE || {}, f = {};
      ['name', 'phone', 'email', 'house', 'address', 'city', 'pin', 'loc'].forEach(function (k) { f[k] = cur[k] || d[k] || ''; });
      if (!cur.address) { f.house = d.house || ''; f.address = d.address || ''; f.city = d.city || ''; f.pin = d.pin || ''; f.loc = d.loc || ''; }
      f.street = f.address; return saveProfile(f).then(function () { return PROFILE; });
    }).catch(function () { return PROFILE; });
  }
  function saveProfile(f) {
    var d = { name: f.name || '', phone: f.phone || '', email: f.email || '', house: f.house || '', address: f.street != null ? f.street : (f.address || ''), city: f.city || '', pin: f.pin || '', loc: f.loc || '', updated: Date.now() };
    store.set('orvish_details', d);
    if (!FB || !USER) return Promise.resolve(false);
    PROFILE = Object.assign({}, PROFILE, d);
    try { return FB.db.collection('customers').doc(USER.uid).set(d, { merge: true }).then(function () { return true; }).catch(function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }
  var fbP = null;
  function fbReady() {
    var c = S.firebase_config; if (!c || !c.apiKey) return Promise.resolve(null);
    if (FB) return Promise.resolve(FB);
    if (fbP) return fbP;
    fbP = fbLoad_(c).then(function (r) { if (!r) fbP = null; return r; }); return fbP;
  }
  function fbLoad_(c) {
    var b = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    return loadJS(b + 'app-compat.js').then(function () { return Promise.all([loadJS(b + 'auth-compat.js'), loadJS(b + 'firestore-compat.js')]); }).then(function () {
      firebase.initializeApp(c); FB = { auth: firebase.auth(), db: firebase.firestore() };
      return new Promise(function (ok) { FB.auth.onAuthStateChanged(function (u) { USER = u; if (u && u.email) { store.set('orvish_em', u.email); if (store.get('orvish_member', '') !== u.email && S.order_webhook_url) { store.set('orvish_member', u.email); var how = ((u.providerData || [])[0] || {}).providerId || 'password'; try { fetch(S.order_webhook_url + '?action=member&email=' + encodeURIComponent(u.email) + '&name=' + encodeURIComponent(u.displayName || '') + '&phone=' + encodeURIComponent(last10(u.phoneNumber || '')) + '&how=' + encodeURIComponent(how.replace('.com', '')) + '&_=' + Date.now()).catch(function () {}); } catch (x) {} } } var a = $('#acct-dot'); if (a) a.style.display = u ? 'block' : 'none'; (u ? loadProfile() : (PROFILE = null, Promise.resolve())).then(function () { ok(FB); }); }); });
    }).catch(function () { return null; });
  }
  /* ---------- delivery location: current location or a pin on the map (OpenStreetMap, no account needed) ---------- */
  function phoneNo() {
    var d = String(S.contact_phone || S.whatsapp_number || '').replace(/\D/g, ''); if (d.length < 8) return null;
    return { tel: '+' + d, text: d.length === 12 && d.slice(0, 2) === '91' ? '+91 ' + d.slice(2, 7) + ' ' + d.slice(7) : '+' + d };
  }
  function etaText() {
    var a = Number(S.delivery_days_min) || 3, b = Math.max(a, Number(S.delivery_days_max) || 6);
    var f = function (n) { return new Date(Date.now() + n * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
    return f(a) + ' – ' + f(b);
  }
  /* the three promises shown under the checkout buttons */
  function trustRow() {
    var rd = Number(S.return_window_days) || 0;
    return '<div class="trust3"><span>' + ico('shield') + '100% authentic</span><span>' + ico('truck') + 'Delivery by ' + new Date(Date.now() + Math.max(Number(S.delivery_days_min) || 3, Number(S.delivery_days_max) || 6) * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</span><span>' + ico(rd ? 'refresh' : 'lock') + (rd ? rd + '-day easy returns' : 'Secure payment') + '</span></div>';
  }
  function refCode(phone) { var t = 'orv' + last10(phone), h = 5381; for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return 'ORV' + ('00000' + h.toString(36).toUpperCase()).slice(-5); }
  function refHTML(phone) {
    var r = S.referral || {}; if (!r.enabled || last10(phone).length !== 10) return '';
    var c = refCode(phone), a = money(Number(r.amount) || 0), msg = 'Use my code ' + c + ' at ' + location.origin + ' and get ' + a + ' off your first ORVISH perfume.';
    return '<div class="refbox"><details class="refnote"><summary aria-label="How referral works">i</summary><ol><li>Send your code to a friend.</li><li>Your friend adds it in the coupon box in their cart. It works on their first order only.</li><li>Your friend gets ' + a + ' off straight away.</li><li>When their order is delivered, we email you a code worth ' + a + ' off your next order.</li><li>You cannot use your own code. One code can be used by many friends.</li></ol></details><b>Give ' + a + ', get ' + a + '</b><p>Share your code with a friend. They type it in the coupon box in their cart and get ' + a + ' off their first order, and you get ' + a + ' off your next one when their order is delivered.</p><div><code>' + c + '</code><a class="btn secondary" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">Share on WhatsApp</a></div></div>';
  }
  /* where the visitor came from (advert or link labels), remembered for 30 days so the order shows it too */
  /* where a visitor came from when the link has no utm_ tags: a short ?s= code on the link (made on the admin "Share links" page),
     the in-app browser of Instagram, Facebook and others, or the app/website the link was opened from */
  var SRC_CODES = { wa: 'WhatsApp', ws: 'WhatsApp status', wg: 'WhatsApp group', ig: 'Instagram', is: 'Instagram story', ib: 'Instagram bio', fb: 'Facebook', fs: 'Facebook story', yt: 'YouTube', em: 'Email', sms: 'SMS', qr: 'QR code', tg: 'Telegram' };
  function srcGuess() {
    var c = String(qs.get('s') || '').toLowerCase(); if (SRC_CODES[c]) return SRC_CODES[c]; if (qs.get('by')) return 'Influencer';
    var u = navigator.userAgent || '';
    if (/Instagram/i.test(u)) return 'Instagram'; if (/FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(u)) return 'Facebook'; if (/WhatsApp/i.test(u)) return 'WhatsApp';
    if (/Snapchat/i.test(u)) return 'Snapchat'; if (/musical_ly|Bytedance|TikTok/i.test(u)) return 'TikTok'; if (/LinkedInApp/i.test(u)) return 'LinkedIn'; if (/Telegram/i.test(u)) return 'Telegram'; if (/Twitter/i.test(u)) return 'X (Twitter)';
    var r = String(document.referrer || '').toLowerCase(); if (!r || r.indexOf(location.hostname.replace(/^www\./, '')) > -1) return '';
    var m = [[/whatsapp|wa\.me/, 'WhatsApp'], [/instagram/, 'Instagram'], [/facebook|fb\.com|fb\.me|com\.facebook/, 'Facebook'], [/android\.gm|mail\.google|gmail/, 'Gmail'], [/youtube|youtu\.be/, 'YouTube'], [/telegram|t\.me\//, 'Telegram'], [/(^|\/\/)(t\.co|x\.com|twitter)/, 'X (Twitter)'], [/linkedin|lnkd/, 'LinkedIn'], [/snapchat/, 'Snapchat'], [/googlequicksearchbox|google\./, 'Google'], [/bing\./, 'Bing'], [/yahoo\./, 'Yahoo'], [/duckduckgo/, 'DuckDuckGo']];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(r)) return m[i][1];
    return '';
  }
  function utm() {
    var u = store.get('orvish_utm', null), g = function (k) { return String(qs.get(k) || '').slice(0, 60); };
    var now = { s: g('utm_source') || (qs.get('gclid') ? 'google-ads' : '') || srcGuess() || (qs.get('fbclid') ? 'Facebook' : ''), m: g('utm_medium'), c: g('utm_campaign') || String(qs.get('by') || '').replace(/[^a-z0-9 _-]/gi, '').slice(0, 40), n: g('utm_content'), t: Date.now() };
    if (now.s || now.c) { store.set('orvish_utm', now); return now; }
    return u && Date.now() - u.t < 2592000000 ? u : { s: '', m: '', c: '', n: '' };
  }
  function utmText() { var u = utm(); return [u.s, u.m, u.c, u.n].filter(Boolean).join(' / '); }
  /* unfinished checkout: the sheet keeps the contact and cart so a reminder can be sent */
  var abT = null, abLast = '';
  function abandon(f) {
    if (!S.order_webhook_url || !cart.length) return;
    var em = String((f && f.email) || (USER && USER.email) || saved('email') || '').trim(), ph = last10((f && f.phone) || saved('phone'));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) && ph.length !== 10) return;
    clearTimeout(abT); abT = setTimeout(function () {
      try {
        var pk = { name: String((f && f.name) || saved('name') || '').slice(0, 60), email: em.slice(0, 120), phone: ph, items: orderLines().join('; ').slice(0, 500), total: totals().total, sid: sessionStorage.getItem('orvish_sid') || '' }, sig = JSON.stringify(pk);
        if (sig === abLast) return; abLast = sig;
        var tok = btoa(unescape(encodeURIComponent(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        new Image().src = S.order_webhook_url + (S.order_webhook_url.indexOf('?') < 0 ? '?' : '&') + 'action=abandon&d=' + tok;
      } catch (e) {}
    }, 2500);
  }
  /* stock counts kept by the order sheet: { product id: bottles left } */
  var STOCK = null;
  function stockLeft(id) { return STOCK && STOCK[id] != null ? Number(STOCK[id]) : null; }
  function loadStock() {
    if (!S.order_webhook_url || !P.some(function (p) { return p.stock != null && p.stock !== ''; })) return;
    fetch(S.order_webhook_url + '?action=stock&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) {
      if (!d || !d.stock) return; var was = JSON.stringify(STOCK || {}); STOCK = d.stock; store.set('orvish_stock', { t: Date.now(), d: STOCK });
      var changed = false; P.forEach(function (p) { var l = stockLeft(p.id); if (l != null) { var so = l <= 0; if ((p.in_stock === false) !== so && !(p.in_stock === false && !so && p._manual_off)) { p.in_stock = !so; changed = true; } } });
      if (changed && was !== JSON.stringify(STOCK) && !$('#checkout-modal.open') && !$('#cart.open')) { var pg = document.body.dataset.page; if (pg === 'product' || pg === 'shop' || pg === 'home') location.reload(); }
      else stockNote();
    }).catch(function () {});
  }
  function stockNote() { var e = $('#stockline'); if (!e) return; var l = stockLeft(e.dataset.pid), low = Number(S.low_stock) || 5; e.innerHTML = l != null && l > 0 && l <= low ? 'Only ' + l + ' left in stock' : ''; }
  function couponText(d) { var n = Number(d.max_uses) || 0; return (Number(d.amount) > 0 ? money(Number(d.amount)) : d.percent + '%') + ' off ' + (Number(d.min_items) > 1 ? 'when you buy ' + d.min_items + ' or more' : 'your order') + (Number(d.max_discount) > 0 ? ', up to ' + money(Number(d.max_discount)) : '') + (n === 1 ? ' · once per customer' : n === 2 ? ' · twice per customer' : n > 2 ? ' · ' + n + ' times per customer' : ''); }
  var onCoupon = null;   /* set by the product page so its coupon cards redraw */
  var pendingQty = 0;    /* quantity chosen on the product page that is not in the cart yet */
  /* coupons with a per-customer limit: uses are remembered on this device as well as checked against the order sheet */
  function usedUp(d) { var n = Number(d && d.max_uses) || 0; return n > 0 && (store.get('orvish_coupon_used', {})[d.code] || 0) >= n; }
  /* The order sheet has the last word on how often a customer used a coupon. When this device thinks a coupon is used up,
     ask the sheet; if the owner gave the customer another turn (or an order was cancelled), the coupon works again. */
  function recheckUsed(d, done) {
    var ph = last10(saved('phone')), em = (USER && USER.email) || saved('email') || '';
    if (!S.order_webhook_url || (ph.length !== 10 && !em)) { if (done) done(false); return; }
    fetch(S.order_webhook_url + '?action=coupon_uses&code=' + encodeURIComponent(d.code) + '&phone=' + encodeURIComponent(ph) + '&email=' + encodeURIComponent(em) + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (j) {
      var n = Number(j && j.uses), cu = store.get('orvish_coupon_used', {}); if (isNaN(n) || n >= (cu[d.code] || 0)) { if (done) done(false); return; }
      cu[d.code] = n; store.set('orvish_coupon_used', cu); if (done) done(!usedUp(d));
    }).catch(function () { if (done) done(false); });
  }
  function timesText(n) { return n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'; }
  function pickedCoupon() { return discount ? discount.code : store.get('orvish_coupon', ''); }
  /* every coupon a customer types or taps goes to the "Coupon tries" tab of the order sheet, in the background */
  function couponLog(code, result, good, how) {
    try {
      if (!S.order_webhook_url || !code) return; if (store.get('orvish_notrack', false)) how = (how || '') + ' (owner device)';
      var k = code + '|' + result, now = Date.now(); if (couponLog.last === k && now - couponLog.t < 4000) return; couponLog.last = k; couponLog.t = now;
      var fm = $('#co-form'), fv = function (n) { return fm && fm.elements[n] ? String(fm.elements[n].value || '').trim() : ''; }, tt = totals();
      var q = { action: 'coupon_log', code: code, result: result, ok: good ? 1 : 0, how: how || '', email: (USER && USER.email) || fv('email') || saved('email'), name: (USER && USER.displayName) || fv('name') || saved('name'), phone: last10(fv('phone') || saved('phone')), items: tt.items, value: tt.sub || tt.total || 0, page: location.pathname, dev: store.get('orvish_did', '') };
      beacon(S.order_webhook_url + '?' + Object.keys(q).map(function (x) { return x + '=' + encodeURIComponent(q[x]); }).join('&') + '&_=' + Date.now());
    } catch (e) {}
  }
  function applyCode(c, pending) {
    var how = applyCode.how; applyCode.how = null;
    c = String(c || '').trim().toUpperCase(); var say = function (x, good) { var m = $('#dc-msg'); if (m && $('#cart').classList.contains('open')) m.textContent = x; else toast(x); if (how && !/^Checking|^Could not/.test(x)) couponLog(c, x, good, how); };
    var f = (S.discount_codes || []).filter(function (d) { return d.code.toUpperCase() === c; })[0], tt = totals(), ok = false;
    if (!c) { discount = null; store.set('orvish_coupon', ''); saveCart(); }
    else if (!f && /^(ORV|TY)[A-Z0-9]{5,8}$/.test(c) && S.order_webhook_url) {   /* a friend's referral code or a thank-you code: the order sheet knows if it is good */
      say('Checking ' + c + '…');
      fetch(S.order_webhook_url + '?action=ref_check&code=' + encodeURIComponent(c) + '&phone=' + encodeURIComponent(last10(saved('phone'))) + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) {
        if (!d || !d.ok) { say(d && d.reason === 'own' ? 'You cannot use your own referral code' : d && d.reason === 'not_new' ? 'Referral codes are for a first order only' : 'This code is not valid'); return; }
        var nd = { code: c, amount: Number(d.amount) || 0, min_items: 1, max_uses: 1, hidden: true, stack_with_bundles: true }, dy = store.get('orvish_dyn', []).filter(function (z) { return z.code !== c; }); dy.push(nd); store.set('orvish_dyn', dy.slice(-5));
        S.discount_codes = (S.discount_codes || []).concat([nd]); applyCode.how = how; applyCode(c, pending);
      }).catch(function () { say('Could not check this code. Please try again.'); });
    }
    else if (!f) say('This code is not valid');
    else if (usedUp(f) && !applyCode.re) { say('Checking ' + f.code + '…'); recheckUsed(f, function (free) { applyCode.re = true; applyCode.how = how; try { applyCode(c, pending); } finally { applyCode.re = false; } }); }
    else if (usedUp(f)) { discount = null; store.set('orvish_coupon', ''); saveCart(); say(f.code + ' can be used ' + timesText(Number(f.max_uses)) + ' per customer and you have already used it'); }
    else {
      store.set('orvish_coupon', f.code);   /* remembered, so it applies as soon as the cart qualifies */
      var min = f.min_items || 1, will = tt.items + (pending || 0);
      if (tt.items < min && will < min) { discount = null; saveCart(); say('Add ' + (min - will) + ' more to use ' + f.code); }
      else if (tt.items < min) { discount = null; saveCart(); toast(f.code + ' selected. It applies when you add to cart'); if (how) couponLog(c, 'Selected, applies when added to cart', true, how); ok = true; }
      else { discount = f; if (!totals().off) { discount = null; saveCart(); say(f.code + ' cannot be used together with bundle prices'); } else { saveCart(); toast(f.code + ' applied'); if (how) couponLog(c, 'Applied', true, how); ok = true; } }
    }
    if (onCoupon) onCoupon();
    return ok;
  }
  var LMAP = null;
  function leaflet() {
    if (window.L) return Promise.resolve();
    var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(c);
    return loadJS('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
  }
  function placeOf(a) {
    a = a || {}; var city = a.city || a.town || a.village || a.municipality || a.county || a.state_district || '';
    var line = [[a.house_number, a.road].filter(Boolean).join(' '), a.neighbourhood, a.suburb || a.city_district, (a.village || a.town) && (a.village || a.town) !== city ? (a.village || a.town) : '', a.state].filter(Boolean);
    return { address: line.filter(function (x, i) { return line.indexOf(x) === i && x !== city; }).join(', '), city: city, pin: String(a.postcode || '').replace(/\D/g, '').slice(0, 6) };
  }
  /* opens the picker; cb gets { address, city, pin, loc:'lat,lng' }. auto = ask for the current location straight away */
  /* optional map pin card at checkout: a small map of the pinned spot, or an invitation to pin it */
  function pinMap(loc) {
    var a = String(loc || '').split(','), lat = Number(a[0]), lon = Number(a[1]); if (!isFinite(lat) || !isFinite(lon)) return '';
    var z = 16, n = Math.pow(2, z), x = (lon + 180) / 360 * n, r = lat * Math.PI / 180, y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n, tx = Math.floor(x), ty = Math.floor(y), px = Math.round((x - tx) * 256), py = Math.round((y - ty) * 256), t = '';
    for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) t += '<img alt="" loading="lazy" src="https://tile.openstreetmap.org/' + z + '/' + (tx + i) + '/' + (ty + j) + '.png" style="left:' + ((i + 1) * 256) + 'px;top:' + ((j + 1) * 256) + 'px">';
    return '<div class="pm-tiles" style="margin-left:' + (-256 - px) + 'px;margin-top:' + (-256 - py) + 'px">' + t + '</div>';
  }
  /* where the typed address is (approximately), so the card can show it before the customer pins */
  var GEO = { q: '', loc: '' }, geoT = null;
  function geoTyped(f, done) {
    var q = [f.address, f.city, f.pin].map(function (x) { return String(x || '').trim(); }).filter(Boolean).join(', ');
    if (q.length < 6) { GEO = { q: q, loc: '' }; return done(); }
    if (q === GEO.q) return done();
    clearTimeout(geoT); geoT = setTimeout(function () {
      var ask = function (qq) { return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=' + encodeURIComponent(qq)).then(function (x) { return x.json(); }).then(function (r) { return r && r[0] ? Number(r[0].lat).toFixed(6) + ',' + Number(r[0].lon).toFixed(6) : ''; }); };
      var tries = [q, [f.city, f.pin].filter(Boolean).join(' '), String(f.pin || '')].filter(function (x, i, a) { return x && String(x).trim().length > 2 && a.indexOf(x) === i; });
      var next = function (i) { if (i >= tries.length) { GEO = { q: q, loc: '' }; return done(); } ask(tries[i]).then(function (l) { if (l) { GEO = { q: q, loc: l, rough: i > 0 }; done(); } else next(i + 1); }).catch(function () { GEO = { q: q, loc: '' }; done(); }); };
      next(0);
    }, 700);
  }
  function pinCard(loc, guess) {
    var m = loc && pinMap(loc), g = !m && guess && guess.loc && pinMap(guess.loc);
    if (g) return '<button type="button" class="pincard" data-pin="add"><span class="pc-map">' + g + '<span class="pc-pin q">' + ico('pin') + '</span><small class="pc-osm">© OpenStreetMap</small></span><span class="pc-tx"><b>Pin your exact location <em>Optional</em></b><span>' + (guess.from === 'last' ? 'Same place as your last order? ' : guess.from === 'gps' ? 'This is roughly where you are now. ' : 'We placed it from the address you typed' + (guess.rough ? ' (area only)' : '') + '. ') + 'Tap to check the pin on your door for faster delivery.</span><span class="pc-go">Confirm on map ' + ico('right') + '</span></span></button>';
    return m ? '<div class="pincard on"><div class="pc-map">' + m + '<span class="pc-pin">' + ico('pin') + '</span><small class="pc-osm">© OpenStreetMap</small></div><div class="pc-tx"><b>' + ico('check') + 'Delivery spot pinned</b><span>The courier will see this exact spot on the map.</span><div class="pc-act"><button type="button" class="link lnk" data-pin="edit">Change pin</button><button type="button" class="link lnk" data-pin="off">Remove</button></div></div></div>'
      : '<button type="button" class="pincard" data-pin="add"><span class="pc-map blank"><span class="pc-pin">' + ico('pin') + '</span></span><span class="pc-tx"><b>Pin your exact location <em>Optional</em></b><span>Helps the courier find your door faster. Takes a few seconds.</span><span class="pc-go">Pin on map ' + ico('right') + '</span></span></button>';
  }
  /* location is blocked: a phone cannot be made to ask again, so show the customer exactly where to switch it on */
  function locHelp() {
    var u = navigator.userAgent || '', ios = /iPhone|iPad|iPod/i.test(u), app = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|Line\//i.test(u), chr = /CriOS/i.test(u);
    var steps = app ? ['Tap the ••• (or share) button at the top of this page', 'Choose <b>Open in browser</b> (Chrome or Safari)', 'Open checkout again and tap <b>Use my current location</b>']
      : ios ? [chr ? 'Open the iPhone <b>Settings</b> app, then <b>Chrome</b> > <b>Location</b> > <b>While Using the App</b>' : 'Open the iPhone <b>Settings</b> app, then <b>Privacy &amp; Security</b> > <b>Location Services</b> (turn it on) > <b>Safari Websites</b> > <b>While Using the App</b>',
        chr ? 'Back here, tap <b>Try again</b> and choose <b>Allow</b>' : 'In Safari tap <b>aA</b> in the address bar > <b>Website Settings</b> > <b>Location</b> > <b>Allow</b>', 'Tap <b>Try again</b> below']
      : ['Tap the <b>lock</b> or <b>settings</b> icon next to orvish.com in the address bar', 'Open <b>Permissions</b> (or Site settings) > <b>Location</b> > <b>Allow</b>', 'Make sure the phone\'s <b>Location</b> is on in the quick settings, then tap <b>Try again</b>'];
    return '<div class="lochelp"><b>' + ico('locate') + 'Allow location to find you automatically</b><ol>' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' + (app ? '' : '<button type="button" class="btn secondary" id="loc-try">Try again</button>') + '<small>Or just search your area above and move the map to your door. Location is optional.</small></div>';
  }
  function pickLocation(cb, auto, start) {
    var m = $('#locm');
    if (!m) { document.body.insertAdjacentHTML('beforeend', '<div class="locm" id="locm" role="dialog" aria-label="Choose delivery location"><div class="locbox"><div class="lochead"><h4>Choose delivery location</h4><button class="icon-btn" id="loc-x" aria-label="Close" style="color:var(--ink)">' + ico('close') + '</button></div>' +
      '<div class="locbar"><input id="loc-q" placeholder="Search area, street or PIN code" autocomplete="off"><button class="btn secondary" id="loc-me" type="button">' + ico('locate') + 'Use my current location</button></div><div class="lochits" id="loc-hits"></div>' +
      '<div class="locmap"><div id="loc-map"></div><div class="locpin" aria-hidden="true">' + ico('pin') + '</div></div><p class="locaddr" id="loc-addr">Move the map so the pin sits on your delivery spot.</p><div class="msg err" id="loc-msg"></div><button class="btn block" id="loc-ok" type="button" disabled>Confirm location</button></div></div>'); m = $('#locm'); }
    var cur = null, tmr = null, seq = 0, addr = $('#loc-addr'), ok = $('#loc-ok'), msg = $('#loc-msg');
    var close = function () { m.classList.remove('open'); };
    $('#loc-x').onclick = close; m.onclick = function (e) { if (e.target === m) close(); };
    ok.disabled = true; msg.textContent = ''; $('#loc-hits').innerHTML = ''; $('#loc-q').value = ''; m.classList.add('open');
    var rev = function () {
      var c = LMAP.getCenter(), n = ++seq; addr.textContent = 'Finding the address…'; ok.disabled = true;
      fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=' + c.lat + '&lon=' + c.lng).then(function (x) { return x.json(); }).then(function (d) {
        if (n !== seq) return; cur = placeOf(d && d.address); cur.loc = c.lat.toFixed(6) + ',' + c.lng.toFixed(6);
        addr.innerHTML = cur.city || cur.address ? '<b>' + esc([cur.city, cur.pin].filter(Boolean).join(' ')) + '</b><br>' + esc(cur.address) : 'Pin placed. You can type the address at checkout.'; ok.disabled = false;
      }).catch(function () { if (n !== seq) return; cur = { address: '', city: '', pin: '', loc: c.lat.toFixed(6) + ',' + c.lng.toFixed(6) }; addr.textContent = 'Pin placed. You can type the address at checkout.'; ok.disabled = false; });
    };
    var me = function () {
      if (!navigator.geolocation) { msg.textContent = 'This browser cannot share its location. Search for your area or move the map instead.'; return; }
      var b = $('#loc-me'); b.disabled = true; msg.textContent = '';
      navigator.geolocation.getCurrentPosition(function (p) { b.disabled = false; LMAP.setView([p.coords.latitude, p.coords.longitude], 17); },
        function (e) { b.disabled = false; if (e && e.code === 1) { msg.innerHTML = locHelp(); var t = $('#loc-try'); if (t) t.onclick = me; try { msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (x) {} } else msg.textContent = 'Could not find your location. Search for your area or move the map instead.'; }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    };
    $('#loc-me').onclick = me;
    $('#loc-q').oninput = function (e) {
      var q = e.target.value.trim(); clearTimeout(tmr); if (q.length < 3) { $('#loc-hits').innerHTML = ''; return; }
      tmr = setTimeout(function () {
        fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&q=' + encodeURIComponent(q)).then(function (x) { return x.json(); }).then(function (r) {
          $('#loc-hits').innerHTML = (r || []).map(function (h) { return '<button type="button" data-lat="' + esc(h.lat) + '" data-lon="' + esc(h.lon) + '">' + esc(h.display_name) + '</button>'; }).join('') || '<p class="msg">No place found. Try a nearby landmark or the PIN code.</p>';
          $$('#loc-hits button').forEach(function (b) { b.onclick = function () { LMAP.setView([Number(b.dataset.lat), Number(b.dataset.lon)], 16); $('#loc-hits').innerHTML = ''; }; });
        }).catch(function () {});
      }, 500);
    };
    ok.onclick = function () { if (!cur) return; close(); cb(cur); };
    leaflet().then(function () {
      var s = String(start || saved('loc') || '').split(','), has = s.length === 2 && !isNaN(Number(s[0])) && !isNaN(Number(s[1]));
      if (LMAP && has) LMAP.setView([Number(s[0]), Number(s[1])], start ? 17 : 16);
      if (!LMAP) {
        LMAP = L.map('loc-map', { zoomControl: true, attributionControl: true }).setView(has ? [Number(s[0]), Number(s[1])] : [20.5937, 78.9629], has ? 16 : 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(LMAP); LMAP.attributionControl.setPrefix(false);
        LMAP.on('moveend', function () { if (LMAP.getZoom() >= 13) LMAP._orvRev(); else { $('#loc-addr').textContent = 'Zoom in and move the map so the pin sits on your delivery spot.'; $('#loc-ok').disabled = true; } });
      }
      LMAP._orvRev = rev; setTimeout(function () { LMAP.invalidateSize(); if (auto || !has) me(); else rev(); }, 60);
    }).catch(function () { msg.textContent = 'The map could not load. Please type your address at checkout.'; });
  }
  function saveLocation(p) {
    var d = {}; ['name', 'phone', 'email', 'house', 'address', 'city', 'pin'].forEach(function (k) { d[k] = saved(k); });
    if (p.address) d.address = p.address; if (p.city) d.city = p.city; if (p.pin) d.pin = p.pin; d.loc = p.loc || '';
    saveProfile(d);
  }
  /* previous / next arrows on product rows that scroll */
  function railNav() {
    $$('.rail').forEach(function (r) {
      if (r.dataset.nav) return; r.dataset.nav = '1'; var w = r.parentNode; w.classList.add('railwrap');
      w.insertAdjacentHTML('beforeend', '<button class="rnav p" data-rail="-1" aria-label="Previous products">' + ico('left') + '</button><button class="rnav n" data-rail="1" aria-label="Next products">' + ico('right') + '</button>');
      var up = function () { w.classList.toggle('scrolls', r.scrollWidth > r.clientWidth + 4); };
      window.addEventListener('resize', up); setTimeout(up, 400); try { new MutationObserver(up).observe(r, { childList: true }); } catch (e) {}
    });
  }
  function purl(id) { return '/p/' + encodeURIComponent(id) + '/'; }
  function pageId() { var m = /^\/p\/([^\/]+)/.exec(location.pathname); return qs.get('id') || (m ? decodeURIComponent(m[1]) : ''); }
  function payLogos() {
    var L = (S.payment_logos || []).filter(function (x) { return x && x.image; });
    if (L.length) return '<div class="paylogos img" aria-label="Accepted payments">' + L.map(function (x) { return '<span class="pl"><img src="' + esc(x.image) + '" alt="' + esc(x.name || 'Payment method') + '" loading="lazy"></span>'; }).join('') + '</div>';
    return '<div class="paylogos" aria-label="Accepted payments"><span class="pl">Cards</span><span class="pl">UPI</span><span class="pl">Net Banking</span><span class="pl">Cash on delivery</span></div>';
  }
  /* reviews (stored in the Google Sheet 'Reviews' tab; only rows marked Approved are shown) */
  var R = null;
  function starsHTML(v) { return '<span class="stars" aria-label="' + v.toFixed(1) + ' out of 5"><span style="width:' + Math.round(v / 5 * 100) + '%">★★★★★</span>★★★★★</span>'; }
  function rateOf(id) { var pp = P.filter(function (x) { return x.id === id; })[0], own = ((pp && pp.reviews) || []).filter(function (x) { return x && x.name && x.review && Number(x.rating); }); var l = own.concat((R || []).filter(function (x) { return x.product_id === id; })); if (!l.length) return null; return { n: l.length, avg: l.reduce(function (a, x) { return a + Number(x.rating || 0); }, 0) / l.length, list: l }; }
  function ratingHTML(id, always) { var x = rateOf(id); return x ? starsHTML(x.avg) + '<small>' + x.avg.toFixed(1) + ' (' + x.n + ')</small>' : always ? starsHTML(0) + '<small>(0)</small>' : ''; }
  function fillRatings() { $$('.rating[data-pid]').forEach(function (e) { e.innerHTML = ratingHTML(e.dataset.pid, e.classList.contains('big')); }); }
  function loadReviews() {
    if (!S.order_webhook_url) return Promise.resolve([]);
    try { var c = JSON.parse(sessionStorage.getItem('orvish_reviews') || 'null'); if (c && Date.now() - c.t < 300000) { R = c.d; return Promise.resolve(R); } } catch (e) {}
    return fetch(S.order_webhook_url + '?action=reviews&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) { R = (d && d.reviews) || []; try { sessionStorage.setItem('orvish_reviews', JSON.stringify({ t: Date.now(), d: R })); } catch (e) {} return R; }).catch(function () { R = []; return R; });
  }
  /* visit tracking for the admin traffic dashboard (page, rough location, source – no names, no IP addresses) */
  function geo() {
    var c = store.get('orvish_geo', null); if (c && c.city && Date.now() - c.t < 43200000) return Promise.resolve(c);
    var save = function (g) { g.t = Date.now(); store.set('orvish_geo', g); return g; };
    var j = function (u) { var ac = window.AbortController ? new AbortController() : null; if (ac) setTimeout(function () { ac.abort(); }, 2000); return fetch(u, ac ? { signal: ac.signal } : {}).then(function (x) { return x.json(); }); };
    var mk = function (c, r, city, zip) { city = String(city || '').trim(); zip = String(zip || '').trim(); if (!c || !city) throw 0; return save({ c: String(c).slice(0, 40), r: String(r || '').slice(0, 40), city: (city + (zip ? ' ' + zip : '')).slice(0, 40) }); };
    return j('https://ipapi.co/json/').then(function (d) { if (!d || d.error) throw 0; return mk(d.country_name, d.region, d.city, d.postal); })
      .catch(function () { return j('https://ipwho.is/').then(function (d) { if (!d || d.success === false) throw 0; return mk(d.country, d.region, d.city, d.postal); }); })
      .catch(function () { return j('https://get.geojs.io/v1/ip/geo.json').then(function (d) { return mk(d.country, d.region, d.city, ''); }); })
      .catch(function () { return fetch('https://www.cloudflare.com/cdn-cgi/trace').then(function (x) { return x.text(); }).then(function (t) { var m = /loc=(\w+)/.exec(t); return { c: m ? m[1] : '', r: '', city: '' }; }).catch(function () { return { c: '', r: '', city: '' }; }); });
  }
  function logVisit(ev, pid) {
    try {
      /* add ?trafficcheck=1 to any page address to see on screen whether this device's visit is recorded */
      var chk = ev === 'view' && qs.get('trafficcheck'), tell = function (m) { if (chk) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 9000); } };
      if (store.get('orvish_notrack', false)) { tell('Not counted: this device has opened the admin, so its visits are left out. Untick "Leave out my own visits" on the traffic page to count it.'); return; }
      if (!(S.firebase_config && S.firebase_config.apiKey) || navigator.webdriver) return;
      /* visit id = device part + '.' + session part (no names, no IP address): lets the dashboard count different devices as well as visits */
      var did = store.get('orvish_did', ''); if (!/^[a-z0-9]{8}$/.test(did)) { did = (Math.random().toString(36) + '00000000').slice(2, 10); store.set('orvish_did', did); }
      var sid = sessionStorage.getItem('orvish_sid'); if (!sid || sid.indexOf(did + '.') !== 0) { sid = did + '.' + (Math.random().toString(36) + '00000000').slice(2, 10); sessionStorage.setItem('orvish_sid', sid); }
      var ref = ''; try { ref = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ''); if (ref === location.hostname.replace(/^www\./, '')) ref = ''; } catch (e) {}
      var by0 = String(qs.get('by') || '').replace(/[^a-z0-9 _-]/gi, '').slice(0, 30);
      var src = ((qs.get('utm_source') || (qs.get('gclid') ? 'google-ads' : '') || srcGuess() || (qs.get('fbclid') ? 'Facebook' : '')) ? (qs.get('utm_source') || (qs.get('gclid') ? 'google-ads' : '') || srcGuess() || 'Facebook') + (by0 ? ' · ' + by0 : '') : (sessionStorage.getItem('orvish_src') || '')).slice(0, 60); if (src) sessionStorage.setItem('orvish_src', src);
      var cfg = S.firebase_config, wait = new Promise(function (ok) { setTimeout(function () { ok(store.get('orvish_geo', null) || { c: '', r: '', city: '' }); }, 2500); });
      Promise.race([geo(), wait]).then(function (g) {
        var sv = function (v) { return { stringValue: String(v || '') }; };
        var doc = { fields: { t: { integerValue: String(Date.now()) }, ev: sv(ev), p: sv(location.pathname.slice(0, 80)), pid: sv(String(pid || '').slice(0, 80)), ref: sv(String(ref || '').slice(0, 60)), src: sv(src), c: sv(String(g.c || '').slice(0, 40)), r: sv(String(g.r || '').slice(0, 40)), city: sv(String(g.city || '').slice(0, 40)), dev: sv(window.innerWidth < 821 ? 'Mobile' : 'Desktop'), sid: sv(sid) } };
        /* a copy goes to the order sheet (Traffic Log tab), which keeps the monthly and yearly totals; sent exactly the way orders are sent */
        if (S.order_webhook_url) { try { var fl = doc.fields; var pk = { ev: ev, utm: utmText().slice(0, 120), p: fl.p.stringValue, pid: fl.pid.stringValue, ref: fl.ref.stringValue, src: fl.src.stringValue, c: fl.c.stringValue, r: fl.r.stringValue, city: fl.city.stringValue, dev: fl.dev.stringValue, sid: sid, em: String((USER && USER.email) || store.get('orvish_em', '') || saved('email') || '').slice(0, 80) }; var tok = btoa(unescape(encodeURIComponent(JSON.stringify(pk)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); new Image().src = S.order_webhook_url + (S.order_webhook_url.indexOf('?') < 0 ? '?' : '&') + 'action=visit&d=' + tok; } catch (e2) {} }
        /* written straight to the database so a quick visit still counts; if that is refused, fall back to the full Firebase library */
        var viaSdk = function () { fbReady().then(function (f) { if (!f) { tell('Not recorded: this device could not reach the traffic database. A content blocker or private mode can cause this.'); return; } var d = {}; Object.keys(doc.fields).forEach(function (k) { d[k] = k === 't' ? Number(doc.fields.t.integerValue) : doc.fields[k].stringValue; }); f.db.collection('visits').add(d).then(function () { tell('Visit recorded (backup way).'); }).catch(function (x) { tell('Not recorded: the database refused this visit (' + ((x && x.code) || 'blocked') + ').'); }); }); };
        fetch('https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) + '/databases/(default)/documents/visits?key=' + encodeURIComponent(cfg.apiKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(doc), keepalive: true }).then(function (r) { if (!r.ok) viaSdk(); else { tell('Visit recorded on the traffic page. Checking the sheet…'); if (chk && S.order_webhook_url) fetch(S.order_webhook_url + '?action=version&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) { tell(d && Number(d.version) >= 13 ? 'Visit recorded on the traffic page and sent to the sheet (script version ' + d.version + '). Look at the Traffic Log tab.' : 'Visit recorded on the traffic page, but the order script that is live is older than version 13, so nothing is written to the sheet. In Apps Script use Deploy > Manage deployments > edit > New version.'); }).catch(function () { tell('Visit recorded on the traffic page. The order script could not be reached to check the sheet.'); }); } }).catch(viaSdk);
      });
    } catch (e) {}
  }
  /* cart (lines are {id, v: variant label, q}) */
  function saveCart() { store.set('orvish_cart', cart); renderCart(); }
  function findP(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function vs(p) { return (p.variants && p.variants.length) ? p.variants : null; }
  function vOf(p, label) { var v = vs(p); return v ? (v.filter(function (x) { return x.label === label; })[0] || v[0]) : null; }
  function bundlePct(p, q) { var b = 0; (p.bundles || []).forEach(function (x) { if (q >= Number(x.qty) && Number(x.percent) > b) b = Number(x.percent); }); return b; }
  function unit(l) { var p = findP(l.id), v = p && vOf(p, l.v), base = v && v.price != null ? Number(v.price) : p.price, bp = bundlePct(p, l.q || 1);
    return { p: p, label: v ? v.label : '', price: bp ? Math.round(base * (100 - bp) / 100) : base, base: base, bp: bp, old: v && v.compare_at_price ? Number(v.compare_at_price) : p.compare_at_price }; }
  function inStock(p, label) { if (p.in_stock === false) return false; var v = vs(p); if (!v) return true; if (label) { var x = vOf(p, label); return x.in_stock !== false; } return v.some(function (x) { return x.in_stock !== false; }); }
  function addToCart(id, q, label) {
    var p = findP(id); if (!p) return; var v = vs(p); if (v && !label) { var f = v.filter(function (x) { return x.in_stock !== false; })[0]; label = f && f.label; }
    if (!inStock(p, label)) return; label = label || '';
    var l = cart.filter(function (x) { return x.id === id && (x.v || '') === label; })[0];
    if (l) l.q += q || 1; else cart.push({ id: id, v: label, q: q || 1 });
    saveCart(); abandon(); toast('Added to cart'); $$('.cart-count').forEach(function (e) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }); logVisit('cart', id); fbq_('track', 'AddToCart', { content_ids: [id], content_name: p.title, content_type: 'product', value: unit({ id: id, v: label }).price * (q || 1), currency: 'INR' });
  }
  /* delivery areas the owner restricts (Admin > Payments, shipping & discounts > Delivery area rules): blocked areas cannot check out, some areas carry an extra delivery charge */
  function areaRule(pin, city, address) {
    pin = String(pin || '').replace(/\D/g, ''); var hay = (' ' + [city, address].join(' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ');
    var rules = S.area_rules || [], hit = null;
    rules.forEach(function (r) {
      if (hit && hit.action === 'block') return;
      var m = String(r.pins || '').split(/[\s,;]+/).filter(Boolean).some(function (p) { p = p.replace(/\D/g, ''); return p && pin.indexOf(p) === 0; }) ||
        String(r.words || '').split(',').map(function (w) { return w.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }).filter(Boolean).some(function (w) { return hay.indexOf(' ' + w + ' ') >= 0; });
      if (m && (!hit || r.action === 'block')) hit = r;
    });
    return hit;
  }
  var areaFee = 0;
  function totals() {
    var items = 0, sub = 0, base = 0, plain = 0;   /* base = at single-bottle prices, plain = items not at a bundle price */
    cart.forEach(function (l) { if (findP(l.id)) { var u = unit(l); items += l.q; sub += u.price * l.q; base += u.base * l.q; if (!u.bp) plain += u.price * l.q; } });
    var off = 0;
    if (discount && items >= (discount.min_items || 1)) {
      off = Number(discount.amount) > 0 ? Math.min(Number(discount.amount), sub) : Math.round((discount.stack_with_bundles === false ? plain : sub) * (Number(discount.percent) || 0) / 100);
      if (Number(discount.max_discount) > 0) off = Math.min(off, Number(discount.max_discount));
    }
    var after = sub - off, thr = S.free_shipping_above || 0;
    var ship = items === 0 ? 0 : (thr && after >= thr ? 0 : (S.shipping_fee || 0)) + (items ? areaFee : 0);
    return { items: items, sub: sub, base: base, bsave: base - sub, off: off, ship: ship, total: after + ship };
  }
  var key = function (l) { return l.id + '|' + (l.v || ''); };
  function renderCart() {
    cart = cart.filter(function (l) { return findP(l.id); });
    if (discount && cart.reduce(function (a, l) { return a + l.q; }, 0) < (discount.min_items || 1)) discount = null;
    if (discount && usedUp(discount)) discount = null;
    if (!discount && cart.length) { var rc = store.get('orvish_coupon', ''), rd = (S.discount_codes || []).filter(function (d) { return d.code === rc && !usedUp(d); })[0]; if (rd && cart.reduce(function (a, l) { return a + l.q; }, 0) >= (rd.min_items || 1)) { discount = rd; if (!totals().off) discount = null; } }
    var t = totals();
    $$('.cart-count').forEach(function (e) { e.textContent = t.items; e.style.display = t.items ? 'grid' : 'none'; });
    var body = $('#cart-body'), foot = $('#cart-foot'); if (!body) return;
    if (!cart.length) { body.innerHTML = '<div class="empty">Your cart is empty.<br><br><a class="btn" href="/shop">Continue shopping</a></div>'; foot.innerHTML = ''; return; }
    var thr = S.free_shipping_above || 0, left = thr - (t.sub - t.off);
    var bar = thr ? '<div class="ship-bar"><p>' + (left > 0 ? 'Add ' + money(left) + ' more for <b>free shipping</b>' : '🎉 You have <b>free shipping</b>') + '</p><i><b style="width:' + Math.min(100, Math.round((t.sub - t.off) / thr * 100)) + '%"></b></i></div>' : '';
    body.innerHTML = bar + cart.map(function (l) {
      var u = unit(l), k = esc(key(l));
      return '<div class="line"><img ' + oa(u.p.images[0], 400) + ' alt=""><div><div class="t">' + esc(u.p.title) + '</div>' + (u.label ? '<div class="vl">' + esc(u.label) + '</div>' : '') + '<div class="price" style="padding:0">' + money(u.price) + '</div>' +
        '<div class="qty sm" style="margin-top:6px"><button data-dec="' + k + '">−</button><span>' + l.q + '</span><button data-inc="' + k + '">+</button></div>' +
        '<br><button class="rm" data-rm="' + k + '">Remove</button></div><div class="price">' + money(u.price * l.q) + '</div></div>';
    }).join('');
    var codes = (S.discount_codes || []).filter(function (d) { return !d.hidden; }), sv = t.off + cart.reduce(function (a, l) { var u = unit(l); return a + (u.old && u.old > u.price ? (u.old - u.price) * l.q : 0); }, 0);
    var chips = codes.filter(function (d) { return !usedUp(d); }).map(function (d) { var on = discount && discount.code === d.code, need = !on && pickedCoupon() === d.code; return '<button type="button" class="' + (on ? 'on' : '') + '" data-coupon="' + esc(d.code) + '" title="' + (on ? 'Tap to remove' : esc(couponText(d))) + '">' + ico(on ? 'check' : 'ticket') + '<b>' + esc(d.code) + '</b><span>' + esc(need ? 'Add ' + Math.max(1, (d.min_items || 1) - t.items) + ' more to use this' : couponText(d)) + '</span>' + (on ? '<em>Applied</em>' : '') + '</button>'; }).join('');
    body.insertAdjacentHTML('beforeend', '<div class="cextra">' + (discount && t.off ?
        '<div class="capp">' + ico('ticket') + '<div><b>' + esc(discount.code) + ' applied</b><small>You save ' + money(t.off) + ' with this coupon</small></div><button type="button" class="lnk" data-coupon="' + esc(discount.code) + '">Remove</button></div>' :
        '<div class="disc"><input id="dc" placeholder="Enter coupon code" aria-label="Coupon code" autocapitalize="characters"><button id="dc-apply" type="button">Apply</button></div>') + '<div class="msg" id="dc-msg"></div>' +
      (chips ? '<details class="cmore"' + (discount ? '' : ' open') + '><summary>' + (discount ? 'Use a different coupon' : 'Available coupons') + '</summary><div class="cchips">' + chips + '</div></details>' : '') +
      '<div class="csum"><div class="row"><span>Subtotal</span><span>' + money(t.base) + '</span></div>' + (t.bsave > 0 ? '<div class="row off"><span>Bundle saving</span><span>−' + money(t.bsave) + '</span></div>' : '') +
      (t.off ? '<div class="row off"><span>Coupon discount</span><span>−' + money(t.off) + '</span></div>' : '') +
      '<div class="row"><span>Shipping</span><span>' + (t.ship ? money(t.ship) : '<b class="free">Free</b>') + '</span></div>' +
      '<div class="row total"><span>Total<small>Inclusive of all taxes</small></span><span>' + money(t.total) + '</span></div>' +
      '</div></div>');
    foot.innerHTML = (sv > 0 ? '<p class="cf-save">You save <b>' + money(Math.round(sv)) + '</b> on this order</p>' : '') + '<button class="btn block cta" id="checkout">' + ico('lock') + 'Secure checkout · ' + money(t.total) + '</button>' + payLogos();
    $$('.cart-n').forEach(function (e) { e.textContent = '(' + t.items + ' item' + (t.items === 1 ? '' : 's') + ')'; });
  }
  /* wakes the order script up early (it is slow on its first answer), so tracking, accounts and checkout answer faster */
  function warm() { if (warm.done || !S.order_webhook_url) return; warm.done = 1; try { fetch(S.order_webhook_url + '?action=version').catch(function () {}); } catch (e) {} }
  function openCart(o) { if (o) warm(); $('#cart').classList.toggle('open', o); $('#ov').classList.toggle('on', o); }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 1800); }

  /* checkout */
  function methods() { var m = []; if (S.razorpay_key_id) m.push(['online', 'Pay online (UPI / Cards / Netbanking)']); if (S.cod_enabled !== false) m.push(['cod', 'Cash on delivery']); if (!m.length) m.push(['cod', 'Pay on delivery / we will contact you']); return m; }
  function openCheckout() {
    var ar0 = areaRule(saved('pin'), saved('city'), saved('address')); areaFee = ar0 && ar0.action === 'extra_fee' ? Number(ar0.extra_fee) || 0 : 0;
    var t = totals(); if (!t.items) return; warm(); logVisit('checkout'); fbq_('track', 'InitiateCheckout', { value: t.total, currency: 'INR', num_items: t.items });
    var m = $('#checkout-modal'), ms = methods();
    /* not logged in: first ask log in, create an account, or continue as a guest */
    var guestOn = !USER && Date.now() - store.get('orvish_guest', 0) < 3600000, who = !!(S.firebase_config && S.firebase_config.apiKey) && !USER && !guestOn;
    var quick = !!(saved('name') && /^[0-9+ ]{10,15}$/.test(saved('phone')) && saved('house') && saved('address') && saved('city') && /^[0-9]{6}$/.test(saved('pin')) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((USER && USER.email) || saved('email')));
    var sum = cart.map(function (l) { var u = unit(l); return '<div class="sum-l"><img ' + oa(u.p.images[0], 400) + ' alt=""><div><b>' + esc(u.p.title) + '</b>' + (u.label ? '<br><small>' + esc(u.label) + '</small>' : '') + '</div><span>×' + l.q + '</span><span>' + money(u.price * l.q) + '</span></div>'; }).join('');
    m.innerHTML = '<div class="box"><button class="icon-btn" style="position:absolute;right:8px;top:8px;color:var(--ink)" data-close-modal>' + ico('close') + '</button><div class="co-title"><h4>Checkout</h4><span class="co-sec">' + ico('lock') + 'Secure</span></div>' +
      '<div class="sum">' + sum + '</div>' +
      (who ? '<div class="co-who" id="co-who"><p class="cw-h">How would you like to check out?</p><a class="btn block" href="/account?next=1" data-go="in">Log in</a><a class="btn secondary block" href="/account?next=1&signup=1" data-go="up">Create an account</a><div class="or"><span>or</span></div><button type="button" class="btn secondary block" id="co-guest">Continue as guest</button><small>No account needed. Track your orders any time with your email and phone number.</small></div>' : guestOn ? '<p class="msg" style="margin:0 0 8px">Checking out as a guest. <a class="link" href="/account?next=1" data-go="in">Log in instead</a></p>' : '') + '<form id="co-form" novalidate' + (who ? ' hidden' : '') + '><h6 class="co-h">Contact &amp; delivery</h6>' + (quick ? '<div class="co-saved" id="co-saved">' + ico('pin') + '<div><b>' + esc(saved('name')) + '</b> · ' + esc(saved('phone')) + '<br>' + esc([saved('house'), saved('address'), saved('city'), saved('pin')].filter(Boolean).join(', ')) + '</div><button type="button" class="link lnk" id="co-change">Change</button></div>' : '') + '<div id="co-fields"' + (quick ? ' hidden' : '') + '><p class="fsec">Contact</p><div class="two ph2"><div class="field"><label>Full name</label><input name="name" required autocomplete="name" value="' + esc(saved('name') || (USER && USER.displayName) || '') + '"></div><div class="field"><label>Phone</label>' + phoneField(saved('phone') || (USER && USER.phoneNumber) || '', true) + '</div></div>' +
      '<div class="field"><label>Email (for your order confirmation)</label><input name="email" type="email" required autocomplete="email" placeholder="name@example.com" value="' + esc((USER && USER.email) || saved('email')) + '"></div>' +
      '<p class="fsec">Delivery address</p><div class="locbtns one"><button type="button" class="btn secondary" id="co-here">' + ico('locate') + 'Use my current location to fill the address</button></div>' +
      '<div class="field"><label>Flat / house no. and building <i class="req">*</i></label><input name="house" required maxlength="80" autocomplete="address-line1" placeholder="e.g. Flat 4B, Sunrise Apartments" value="' + esc(saved('house')) + '"></div>' +
      '<div class="field"><label>Street, area and landmark <i class="req">*</i></label><textarea name="address" rows="2" required minlength="5" autocomplete="address-line2" placeholder="Street, locality, nearby landmark">' + esc(saved('address')) + '</textarea></div>' +
      '<div class="two"><div class="field"><label>City</label><input name="city" required value="' + esc(saved('city')) + '"></div><div class="field"><label>PIN code</label><input name="pin" required pattern="[0-9]{6}" inputmode="numeric" value="' + esc(saved('pin')) + '"></div></div>' +
      (saved('address') ? '<p class="msg" style="margin:0 0 8px">Using your saved address. <button type="button" class="link lnk" id="co-clear">Not this address?</button></p>' : '') + '</div>' +
      '<input type="hidden" name="loc" value=""><div id="co-pin">' + pinCard('', saved('loc') ? { loc: saved('loc'), from: 'last' } : null) + '</div>' +
      '<h6 class="co-h">Payment</h6><div class="pay2">' + ms.map(function (x, i) { var on = x[0] === 'online'; return '<label class="pm"><input type="radio" name="pm" value="' + x[0] + '"' + (i ? '' : ' checked') + '><span class="pmi">' + ico(on ? 'card' : 'cash') + '</span><span class="pmt"><b>' + (on ? 'Pay online' : 'Cash on delivery') + '</b><small>' + (on ? 'UPI, cards, netbanking and wallets' : 'Pay when your order arrives') + '</small></span><span class="pmr"></span></label>'; }).join('') + '</div><div class="csum co">' +
      '<div class="row"><span>Subtotal</span><span>' + money(t.base) + '</span></div>' + (t.bsave > 0 ? '<div class="row off"><span>Bundle saving</span><span>−' + money(t.bsave) + '</span></div>' : '') + (t.off && discount ? '<div class="row"><span>Discount <span class="cotag">' + ico('ticket') + esc(discount.code) + ' applied</span></span><span>−' + money(t.off) + '</span></div>' : '') + '<div class="row"><span>Shipping</span><span>' + (t.ship ? money(t.ship) : 'Free') + '</span></div>' +
      '<div class="row total"><span>Total<small>Inclusive of all taxes</small></span><span>' + money(t.total) + '</span></div></div>' +
      '<p class="co-eta" id="co-eta"></p><div class="msg" id="co-area" hidden></div><div class="msg err" id="co-msg"></div><button class="btn block cta" type="submit" style="margin-top:10px">' + ico('lock') + (ms[0][0] === 'online' ? 'Pay securely · ' : 'Place order · ') + money(t.total) + '</button>' + (ms.some(function (x) { return x[0] === 'online'; }) ? '<p class="co-rzp">Payments are processed securely by Razorpay. We never see your card or UPI PIN.</p>' : '') + '</form></div>';
    $('#cart').classList.remove('open'); m.classList.add('open'); $('#ov').classList.add('on');
    var fm0 = $('#co-form'), flds = $('#co-fields'), sum0 = $('#co-saved');
    $$('[data-go]', m).forEach(function (a) { a.onclick = function () { store.set('orvish_after_login', Date.now()); store.set('orvish_guest', 0); }; });
    if ($('#co-guest')) $('#co-guest').onclick = function () { store.set('orvish_guest', Date.now()); $('#co-who').remove(); fm0.hidden = false; var x = fm0.querySelector('input[name=email]'); if (x && !x.value) x.focus(); };
    var expand = function () { if (flds) flds.hidden = false; if (sum0) sum0.remove(); };
    if ($('#co-change')) $('#co-change').onclick = function () { expand(); fm0.address.focus(); };
    GEO = saved('loc') ? { q: '', loc: saved('loc'), from: 'last', fixed: true } : { q: '', loc: '' };
    var drawPin = function () { var b = $('#co-pin'); if (b) b.innerHTML = pinCard(fm0.loc.value, GEO); };
    var guess = function (ev) { if (fm0.loc.value) return; if (GEO.fixed && !(ev && ev.type)) return; if (GEO.fixed) GEO = { q: '', loc: '' }; geoTyped({ address: fm0.address.value, city: fm0.city.value, pin: fm0.pin.value }, drawPin); };
    ['address', 'city', 'pin'].forEach(function (k) { fm0.elements[k].addEventListener('change', guess); fm0.elements[k].addEventListener('input', function (ev) { clearTimeout(guess.t); guess.t = setTimeout(function () { guess(ev); }, 900); }); });
    guess();
    if ($('#co-clear')) $('#co-clear').onclick = function () { fm0.house.value = ''; fm0.address.value = ''; fm0.city.value = ''; fm0.pin.value = ''; fm0.loc.value = ''; GEO = { q: '', loc: '' }; drawPin(); $('#co-clear').closest('.msg').remove(); fm0.address.focus(); };
    var setLoc = function (pl) { expand(); if (pl.address) fm0.address.value = pl.address; if (pl.city) fm0.city.value = pl.city; if (pl.pin) fm0.pin.value = pl.pin; fm0.loc.value = ''; GEO = pl.loc ? { q: '', loc: pl.loc, from: 'gps', fixed: true } : { q: '', loc: '' }; drawPin(); fm0.house.focus(); toast('Address filled. Add your house or flat number'); };
    /* the map pin only adds the exact spot: the typed address stays; empty boxes are filled in */
    var setPin = function (pl) { fm0.loc.value = pl.loc || ''; if (!fm0.address.value.trim() && pl.address) fm0.address.value = pl.address; if (!fm0.city.value.trim() && pl.city) fm0.city.value = pl.city; if (!fm0.pin.value.trim() && pl.pin) fm0.pin.value = pl.pin; drawPin(); saveProfile(Object.fromEntries(new FormData(fm0))); toast('Delivery spot pinned. Thank you!'); };
    $('#co-here').onclick = function () { pickLocation(setLoc, true); };
    $('#co-pin').addEventListener('click', function (e) { var b = e.target.closest('[data-pin]'); if (!b) return; if (b.dataset.pin === 'off') { fm0.loc.value = ''; GEO = { q: '', loc: '' }; drawPin(); guess({ type: 'off' }); } else pickLocation(setPin, false, fm0.loc.value || GEO.loc || ''); });
    var areaCheck = function (redo) {
      var f = fm0.elements, r = areaRule(f.pin.value, f.city.value, f.address.value), box = $('#co-area'), sb0 = $('#co-form button[type=submit]'), fee = r && r.action === 'extra_fee' ? Number(r.extra_fee) || 0 : 0;
      if (redo && fee !== areaFee) { saveProfile(Object.fromEntries(new FormData(fm0))); return openCheckout(); }
      if (r && r.action === 'block') { box.hidden = false; box.className = 'msg err'; box.textContent = r.message || 'Sorry, we cannot deliver to this area right now.'; sb0.disabled = true; }
      else { sb0.disabled = false; if (r && fee) { box.hidden = false; box.className = 'msg'; box.textContent = r.message || ('An extra delivery charge of ' + money(fee) + ' applies to your area.'); } else { box.hidden = true; } }
    };
    var coEta = function () { var p = String(fm0.elements.pin.value || '').replace(/\D/g, ''), el = $('#co-eta'); if (!el) return; if (!/^[1-9]\d{5}$/.test(p)) { el.innerHTML = ''; return; } etaPin(p).then(function (d) { ETA_LAST[p] = d; if ($('#co-eta')) $('#co-eta').innerHTML = etaHTML(d, p); var rc = fm0.querySelector('input[name=pm][value=cod]'), ro = fm0.querySelector('input[name=pm][value=online]'); if (d && d.ok && d.cod === false && rc && rc.checked && ro) { ro.checked = true; ro.dispatchEvent(new Event('change', { bubbles: true })); } }); };
    fm0.elements.pin.addEventListener('input', function () { if (String(this.value).replace(/\D/g, '').length === 6) coEta(); }); coEta();
    ['pin', 'city'].forEach(function (k) { fm0.elements[k].addEventListener('change', function () { areaCheck(true); }); }); fm0.elements.address.addEventListener('change', function () { areaCheck(true); }); areaCheck(false);
    $$('input[name=pm]', fm0).forEach(function (r) { r.addEventListener('change', function () { var b = $('#co-form button[type=submit]'); if (b) b.innerHTML = ico('lock') + (r.value === 'online' ? 'Pay securely · ' : 'Place order · ') + money(totals().total); }); });
    var pre = function () { var z = fm0.elements; if (discount && Number(discount.max_uses) > 0 && z.phone) couponPre(discount.code, z.phone.value, z.email ? z.email.value : ''); }; pre();
    ['phone', 'email'].forEach(function (n) { if (fm0.elements[n]) fm0.elements[n].addEventListener('change', pre); });
    abandon(); $('#co-form').addEventListener('change', function () { var z = Object.fromEntries(new FormData($('#co-form'))); abandon({ name: z.name, email: z.email, phone: z.phone }); });
    $('#co-form').addEventListener('submit', function (e) { e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)); f.phone = fullPhone(f.phone);
      var short = cart.filter(function (l) { var n = stockLeft(l.id); return n != null && cart.filter(function (x) { return x.id === l.id; }).reduce(function (a, x) { return a + x.q; }, 0) > n; })[0];
      if (short) { var pn = findP(short.id), nl = Math.max(0, stockLeft(short.id)); $('#co-msg').textContent = nl ? 'Only ' + nl + ' of ' + pn.title + ' left in stock. Please reduce the quantity in your cart.' : pn.title + ' has just sold out. Please remove it from your cart.'; return; }
      f.house = String(f.house || '').trim(); f.street = String(f.address || '').trim();
      if (!String(f.name || '').trim() || !f.house || f.street.length < 5 || !/^[0-9]{6}$/.test(f.pin || '') || !/^[6-9][0-9]{9}$/.test(String(f.phone || '').replace(/\D/g, '').slice(-10)) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email || '')) { expand(); $('#co-msg').textContent = !/^[6-9][0-9]{9}$/.test(last10(f.phone)) && last10(f.phone).length === 10 ? 'Please enter a valid mobile number. Indian mobile numbers start with 6, 7, 8 or 9.' : 'Please fill in your flat or house number, street, PIN code, phone and email so we can deliver your order.'; var bad0 = fm0.querySelector('input:invalid,textarea:invalid'); if (bad0) bad0.focus(); return; }
      f.address = f.house + ', ' + f.street;
      var ce = ETA_LAST[f.pin]; if (ce && ce.ok && ce.serviceable === false) { expand(); $('#co-msg').textContent = 'Sorry, couriers do not deliver to PIN ' + f.pin + ' yet. Please check the PIN code or contact us.'; return; }
      if (ce && ce.ok && ce.serviceable && ce.cod === false && f.pm === 'cod') { $('#co-msg').textContent = 'Cash on delivery is not available for PIN ' + f.pin + '. Please choose Pay online.'; return; }
      var blk = areaRule(f.pin, f.city, f.address); if (blk && blk.action === 'block') { areaCheck(false); $('#co-msg').textContent = blk.message || 'Sorry, we cannot deliver to this area right now.'; return; }
      var lim = discount && t.off ? Number(discount.max_uses) || 0 : 0, sb = $('#co-form button[type=submit]'), go = function () { if (f.pm === 'online') {
        payRazorpay(f, t);
      } else emailOrder(f, t); };
      if (!lim || !S.order_webhook_url) return go();
      var lbl = sb.innerHTML; sb.disabled = true; sb.textContent = 'Checking coupon…';
      couponPre(discount.code, f.phone, f.email).then(function (d) {
        sb.disabled = false; sb.innerHTML = lbl;
        if (d && Number(d.uses) >= lim) { var code = discount.code, cu2 = store.get('orvish_coupon_used', {}); cu2[code] = Math.max(cu2[code] || 0, Number(d.uses)); store.set('orvish_coupon_used', cu2); saveProfile(f); applyCode(''); openCheckout(); $('#co-msg').textContent = code + ' can be used ' + timesText(lim) + ' per customer and you have already used it. It has been removed, please check the new total.'; return; }
        go();
      }).catch(function () { sb.disabled = false; sb.innerHTML = lbl; go(); }); });
  }
  /* coupon limit check, started early (when checkout opens or the phone/email is typed) so paying does not wait for it */
  var CPRE = {};
  function couponPre(code, phone, email) {
    var ph = last10(phone), em = String(email || '').trim().toLowerCase(), k = code + '|' + ph + '|' + em;
    if (!S.order_webhook_url || ph.length !== 10) return Promise.resolve(null);
    if (!CPRE[k]) CPRE[k] = fetch(S.order_webhook_url + '?action=coupon_uses&code=' + encodeURIComponent(code) + '&phone=' + ph + '&email=' + encodeURIComponent(em) + '&_=' + Date.now()).then(function (x) { return x.json(); }).catch(function () { delete CPRE[k]; return null; });
    return CPRE[k];
  }
  function orderLines() { return cart.map(function (l) { var u = unit(l); return l.q + ' x ' + u.p.title + (u.label ? ' ' + u.label : '') + ' (' + money(u.price) + ')'; }); }
  function itemsDetail() { return cart.map(function (l) { var u = unit(l); return { id: u.p.id, title: u.p.title, image: u.p.images[0], qty: l.q, price: u.price }; }); }
  function sendOrder(f, t, status, payId, extra) {
    var url = S.order_webhook_url; if (!url) return null;
    var id = 'ORV-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    var items = itemsDetail();
    if (t.off && discount) { var cu = store.get('orvish_coupon_used', {}); cu[discount.code] = (cu[discount.code] || 0) + 1; store.set('orvish_coupon_used', cu); }
    var body = new URLSearchParams({ date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), time: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }), order_id: id, name: f.name, phone: f.phone, email: f.email || '', address: f.address, map: f.loc && /^-?[0-9.]+,-?[0-9.]+$/.test(f.loc) ? 'https://maps.google.com/?q=' + f.loc : '', city: f.city, pin: f.pin, items: orderLines().join('; '), items_json: JSON.stringify(items), total: String(t.total), coupon: t.off && discount ? discount.code + ' (' + money(t.off) + ' off)' : '', payment_status: status, order_status: 'New', source: (utmText() || (function () { try { var h = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ''); return h && h !== location.hostname.replace(/^www\./, '') ? h : ''; } catch (e) { return ''; } })() || 'Direct').slice(0, 120), payment_id: payId || '', rzp_order_id: (extra && extra.o) || '', rzp_signature: (extra && extra.s) || '' });
    try { fetch(url, { method: 'POST', mode: 'no-cors', body: body }).catch(function () {}); } catch (e) {}
    var o = store.get('orvish_orders', []); o.unshift({ id: id, phone: String(f.phone).replace(/\D/g, '').slice(-10), total: t.total, date: Date.now(), items: orderLines().join('; '), items_detail: items }); store.set('orvish_orders', o.slice(0, 20));
    if (FB && USER) { try { FB.db.collection('orders').doc(id).set({ uid: USER.uid, order_id: id, phone: String(f.phone).replace(/\D/g, '').slice(-10), items: orderLines().join('; '), items_detail: items, total: t.total, created: Date.now() }).catch(function () {}); } catch (e) {} }
    saveProfile(f);
    return id;
  }
  function emailOrder(f, t) {
    var oid = sendOrder(f, t, 'COD');
    if (oid) { done({ id: oid, total: t.total, f: f, pay: 'Cash on delivery' }); return; }
    var wa = waLink('Hi, I want to place an order: ' + orderLines().join(', ') + ' Total ' + money(t.total));
    $('#checkout-modal').innerHTML = '<div class="box"><h4>Ordering is unavailable</h4><p>Sorry, we could not place your order online right now.' + (wa ? ' Please order on WhatsApp instead.' : ' Please try again later.') + '</p>' + (wa ? '<a class="btn" href="' + wa + '" target="_blank" rel="noopener">Order on WhatsApp</a>' : '') + '</div>';
  }
  function payRazorpay(f, t) {
    var btn = $('#co-form button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Opening payment…'; }
    var open = function (rzOrder) {
      var go = function () {
        var o = {
          key: S.razorpay_key_id, amount: Math.round(t.total * 100), currency: 'INR', name: S.store_name || 'ORVISH', description: orderLines().join(', ').slice(0, 250),
          prefill: { name: f.name, email: f.email, contact: '+91' + last10(f.phone) },
          notes: { items: orderLines().join(' | ').slice(0, 250), address: (f.address + ', ' + f.city + ' - ' + f.pin).slice(0, 250), phone: f.phone },
          theme: { color: '#761941' },
          modal: { ondismiss: function () { if (btn) { btn.disabled = false; btn.innerHTML = ico('lock') + 'Pay securely · ' + money(t.total); } } },
          handler: function (r) { var oid = sendOrder(f, t, 'Paid', r.razorpay_payment_id, { o: r.razorpay_order_id || '', s: r.razorpay_signature || '' }); done({ id: oid, total: t.total, f: f, pay: 'Paid online', pid: r.razorpay_payment_id }); }
        };
        if (rzOrder) o.order_id = rzOrder;
        new window.Razorpay(o).open();
      };
      if (window.Razorpay) return go();
      var s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = go; s.onerror = function () { toast('Could not load payment. Try again.'); }; document.head.appendChild(s);
    };
    if (!S.order_webhook_url) return open('');
    fetch(S.order_webhook_url + '?action=rzp_order&amount=' + Math.round(t.total * 100) + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) { open(d && d.id ? d.id : ''); }).catch(function () { open(''); });
  }
  function done(o) {
    fbq_('track', 'Purchase', { value: o.total, currency: 'INR' }); logVisit('order');
    cart = []; discount = null; store.set('orvish_coupon', ''); saveCart(); openCart(false); if (onCoupon) onCoupon(); setTimeout(loadStock, 4000);
    var f = o.f || {}, ph = String(f.phone || '').replace(/\D/g, '').slice(-10), row = function (a, b) { return b ? '<div class="row"><span>' + a + '</span><span>' + b + '</span></div>' : ''; };
    $('#checkout-modal').innerHTML = '<div class="box thanks"><div class="tick">' + ico('check') + '</div><h4>Thank you for your order</h4><p>' + esc(S.order_thanks_message || 'Your order has been placed successfully.') + '</p>' +
      '<div class="tsum">' + row('Order ID', o.id ? '<b>' + esc(o.id) + '</b>' : '') + row('Total', '<b>' + money(o.total) + '</b>') + row('Payment', esc(o.pay)) + row('Payment reference', esc(o.pid || '')) + row('Delivering to', esc([f.address, f.city, f.pin].filter(Boolean).join(', '))) + '</div>' +
      (f.email ? '<p class="msg">A confirmation email is on its way to ' + esc(f.email) + '.' + (!USER && o.id ? ' To track it later, open <a class="link" href="/track">Track your order</a> and enter this email and your phone number.' : '') + '</p>' : '') + refHTML(f.phone) +
      '<div class="tact">' + (o.id ? '<a class="btn secondary" href="/track?id=' + encodeURIComponent(o.id) + '&ph=' + encodeURIComponent(ph) + '">Track my order</a><a class="btn secondary" target="_blank" rel="noopener" href="/invoice?id=' + encodeURIComponent(o.id) + '&ph=' + encodeURIComponent(last10(ph)) + '">Invoice</a>' : '') + '<a class="btn" href="/shop">Continue shopping</a></div></div>';
  }

  /* shell */
  function navHTML() {
    return (S.menu || []).map(function (m) {
      var c = m.children || [];
      return '<div class="ni' + (c.length ? ' has' : '') + (m.deal ? ' dl' : '') + '"><a href="' + esc(m.url) + '">' + esc(m.label) + (c.length ? ico('down') : '') + '</a>' +
        (c.length ? '<div class="dd">' + c.map(function (x) { return '<a href="' + esc(x.url) + '">' + esc(x.label) + '</a>'; }).join('') + '</div>' : '') + '</div>';
    }).join('');
  }
  function mobileNavHTML() {
    return (S.menu || []).map(function (m) {
      var c = m.children || [];
      return c.length ? '<details><summary>' + esc(m.label) + '</summary>' + c.map(function (x) { return '<a href="' + esc(x.url) + '">' + esc(x.label) + '</a>'; }).join('') + '</details>' : '<a class="top" href="' + esc(m.url) + '">' + esc(m.label) + '</a>';
    }).join('') + '<a class="top" href="/account">My account</a><a class="top" href="/track">Track your order</a>';
  }
  function shell() {
    var anns = (S.announcements || []).filter(function (x) { return x && String(x).trim(); }); if (!anns.length) $('#announce').style.display = 'none';
    $('#announce').innerHTML = anns.map(function (a, i) { return '<span class="' + (i ? '' : 'on') + '">' + esc(a) + '</span>'; }).join('');
    var ai = 0, sp = $$('#announce span'); if (sp.length > 1) setInterval(function () { sp[ai].classList.remove('on'); ai = (ai + 1) % sp.length; sp[ai].classList.add('on'); }, 4000);
    var ph = phoneNo();
    $('#header').classList.add('h2');
    $('#header').innerHTML = '<div class="wrap"><div class="hleft"><button class="icon-btn burger" id="burger" aria-label="Menu">' + ico('menu') + '</button><button class="hsearch" id="open-search" aria-label="Search">' + ico('search') + '<span>Search for perfumes, brands…</span></button></div>' +
      '<a class="logo" href="/">' + logoHTML() + '</a><div class="actions">' + '<a class="icon-btn acct" href="/account" aria-label="My account">' + ico('user') + '<i id="acct-dot"></i></a><button class="icon-btn" id="open-cart" aria-label="Cart">' + ico('bag') + '<span class="cart-count"></span></button></div></div>' +
      '<div class="navrow"><nav class="nav">' + navHTML() + '</nav></div>';
    var li = function (a) { return (a || []).map(function (l) { return '<li><a href="' + esc(l.url) + '">' + esc(l.label) + '</a></li>'; }).join(''); };
    var cols = (S.footer_columns || []).map(function (c) { return '<div><h6>' + esc(c.title) + '</h6><ul>' + li(c.links) + '</ul></div>'; }).join('');
    $('#footer').innerHTML = '<div class="wrap"><div class="f-top"><div><div class="logo">' + logoHTML() + '</div><p style="font-size:13px;color:#555;margin:6px 0 0">' + esc(S.tagline || '') + '<br>Email : <a href="mailto:' + esc(S.support_email) + '">' + esc(S.support_email) + '</a>' + (ph ? '<br>Phone : <a href="tel:' + esc(ph.tel) + '">' + esc(ph.text) + '</a>' : '') + '</p></div>' +
      '<div class="nl"><h6><em>Get In Touch</em></h6><p style="font-size:13px;margin:0">' + esc(S.footer_newsletter_text) + '</p><form class="news" id="news"><input type="email" placeholder="Email" required><button class="btn" type="submit">Sign up</button></form></div></div>' +
      '<div class="f-grid">' + cols + '</div>' + payLogos() + '<div class="copy">© ' + new Date().getFullYear() + ' ' + esc(S.store_name) + '. All rights reserved.</div></div>';
    document.body.insertAdjacentHTML('beforeend',
      '<div class="mobile-nav" id="mnav">' + mobileNavHTML() + '</div><div class="overlay" id="ov"></div>' +
      '<aside class="drawer" id="cart"><div class="d-head"><h4>Your cart <small class="cart-n"></small></h4><button class="icon-btn" style="color:var(--ink)" id="close-cart">' + ico('close') + '</button></div><div class="d-body" id="cart-body"></div><div class="d-foot" id="cart-foot"></div></aside>' +
      '<div class="modal" id="checkout-modal"></div><div class="search-box" id="sb" role="dialog" aria-label="Search"><div class="sbin"><label class="sfield">' + ico('search') + '<input id="sq" type="search" placeholder="Search perfumes, brands or notes" autocomplete="off" enterkeyhint="search"></label><button class="lnk" id="close-search" type="button">Cancel</button></div>' +
      '<div class="sbody"><div id="sdef">' + ((S.trending || []).length ? '<h6>Trending</h6><div class="trend">' + S.trending.map(function (x) { return '<a href="' + esc(x.url) + '">' + esc(x.label) + '</a>'; }).join('') + '</div>' : '') + '<h6>Popular right now</h6><div class="hits">' + P.filter(function (x) { return x.best_seller; }).concat(P.filter(function (x) { return !x.best_seller; })).slice(0, 4).map(hitHTML).join('') + '</div></div><div class="hits" id="hits"></div></div></div><div class="toast" id="toast"></div>' +
      '<nav class="bnav" id="bnav"><a href="/">' + ico('home') + 'Home</a><a href="/shop">' + ico('grid') + 'Shop</a><button id="b-search">' + ico('search') + 'Search</button><a href="/account">' + ico('user') + 'Account</a><button id="b-cart">' + ico('bag') + 'Cart<span class="cart-count"></span></button></nav>' +
      (waLink() ? '<a class="wa" href="' + waLink() + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><img src="/images/whatsapp.png" alt="WhatsApp"></a>' : ''));
    if (!/orvish/i.test(document.title)) document.title = (document.title ? document.title + ' – ' : '') + 'ORVISH';
    renderCart();
  }
  function hitHTML(p) { return '<a class="hit" href="' + purl(p.id) + '"><img ' + oa(p.images[0], 400) + ' alt="" loading="lazy"><div>' + (p.brand ? '<small>' + esc(p.brand) + '</small>' : '') + '<b>' + esc(p.title) + '</b><span>' + money(p.price) + (pct(p) ? '<s>' + money(p.compare_at_price) + '</s>' : '') + '</span></div></a>'; }
  function closeAll() { openCart(false); var sbx = $('#sb'); if (sbx) sbx.classList.remove('open'); $('#mnav').classList.remove('open'); $('#checkout-modal').classList.remove('open'); var f = $('#fpanel'); if (f) f.classList.remove('open'); $('#ov').classList.remove('on'); }
  function events() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('button,a,[data-close-modal]'); if (!t) return;
      var kk = function (k) { return cart.filter(function (l) { return key(l) === k; })[0]; };
      if (t.id === 'open-cart' || t.id === 'b-cart') openCart(true);
      else if (t.id === 'close-cart') openCart(false);
      else if (t.id === 'burger') { $('#mnav').classList.add('open'); $('#ov').classList.add('on'); }
      else if (t.id === 'open-search' || t.id === 'b-search') { closeAll(); $('#sb').classList.add('open'); $('#ov').classList.add('on'); $('#sq').focus(); }
      else if (t.id === 'close-search') closeAll();
      else if (t.hasAttribute('data-close-modal')) closeAll();
      else if (t.dataset.inc) { kk(t.dataset.inc).q++; saveCart(); }
      else if (t.dataset.dec) { var l = kk(t.dataset.dec); l.q = Math.max(1, l.q - 1); saveCart(); }
      else if (t.dataset.rm) { cart = cart.filter(function (l) { return key(l) !== t.dataset.rm; }); saveCart(); }
      else if (t.dataset.notify) { e.preventDefault(); e.stopPropagation(); notifyGo(t.dataset.notify, t); }
      else if (t.dataset.add) { e.preventDefault(); e.stopPropagation(); addToCart(t.dataset.add, 1); openCart(true); }
      else if (t.id === 'dc-apply') { if (($('#dc').value || '').trim()) { applyCode.how = 'Typed'; applyCode($('#dc').value); } else { $('#dc-msg').textContent = 'Type a coupon code first'; $('#dc').focus(); } }
      else if (t.dataset.coupon) { if (t.dataset.copy) { try { navigator.clipboard.writeText(t.dataset.coupon).catch(function () {}); } catch (x) {} } if (pickedCoupon() !== t.dataset.coupon) applyCode.how = 'Tapped from list'; applyCode(pickedCoupon() === t.dataset.coupon ? '' : t.dataset.coupon, t.dataset.copy ? pendingQty : 0); }
      else if (t.dataset.rail) { var rl = t.parentNode.querySelector('.rail'); if (rl) rl.scrollBy({ left: Number(t.dataset.rail) * rl.clientWidth * .8, behavior: 'smooth' }); }
      else if (t.id === 'checkout') openCheckout();
    });
    $('#ov').addEventListener('click', closeAll);
    var hd = $('#header'), sc = function () { hd.classList.toggle('scrolled', window.scrollY > 30); }; window.addEventListener('scroll', sc, { passive: true }); sc();
    /* footer sign-up: the email goes to the Subscribers tab of the order sheet and gets the event / offer emails */
    $('#news').addEventListener('submit', function (e) {
      e.preventDefault(); var i = e.target.querySelector('input'), b = e.target.querySelector('button'), em = i.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast('Please enter a valid email'); return; }
      if (!S.order_webhook_url) { location.href = 'mailto:' + S.support_email + '?subject=Subscribe&body=Please add ' + encodeURIComponent(em) + ' to your mailing list.'; return; }
      b.disabled = true; b.textContent = '…';
      fetch(S.order_webhook_url + '?action=subscribe&email=' + encodeURIComponent(em) + '&name=' + encodeURIComponent(saved('name') || '') + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.ok) throw 0; e.target.outerHTML = '<p class="news-ok">' + ico('check') + 'Thank you! You are on the list for new collections and offers.</p>'; store.set('orvish_em_sub', em);
      }).catch(function () { b.disabled = false; b.textContent = 'Sign up'; toast('Could not sign you up right now. Please try again.'); });
    });
    $('#sq').addEventListener('input', function (e) {
      var q = e.target.value.toLowerCase().trim(), r = !q ? [] : P.filter(function (p) { return (p.title + ' ' + (p.brand || '') + ' ' + (p.type || '') + ' ' + (p.short_description || '') + ' ' + (p.notes || []).join(' ')).toLowerCase().indexOf(q) > -1; });
      $('#sdef').hidden = !!q && r.length > 0;
      $('#hits').innerHTML = !q ? '' : r.length ? '<h6>' + r.length + (r.length === 1 ? ' product' : ' products') + '</h6>' + r.slice(0, 8).map(hitHTML).join('') + (r.length > 8 ? '<a class="sall" href="/shop?q=' + encodeURIComponent(q) + '">See all ' + r.length + ' results</a>' : '') : '<p class="snone">Nothing matches “' + esc(e.target.value.trim()) + '”. Try a brand, a note such as rose or oud, or pick from below.</p>';
    });
    $('#sq').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.value.trim()) location.href = '/shop?q=' + encodeURIComponent(e.target.value.trim()); if (e.key === 'Escape') closeAll(); });
  }

  function swipe(el, cb) {
    var x0 = null; if (!el) return;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (x0 == null) return; var d = x0 - e.changedTouches[0].clientX; if (Math.abs(d) > 40) cb(d); x0 = null; });
  }
  /* views */
  function pct(p) { return p.compare_at_price && p.compare_at_price > p.price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0; }
  /* "Notify me" for a sold-out perfume: the email goes to the order sheet (Back in stock tab), which emails the customer once it is back */
  /* delivery date for a PIN code, from Shiprocket's couriers (asked through the order script, kept for this visit) */
  var ETA = {}, ETA_LAST = {};
  function etaPin(pin) {
    pin = String(pin || '').replace(/\D/g, ''); if (!/^[1-9]\d{5}$/.test(pin) || !S.order_webhook_url) return Promise.resolve(null);
    if (!ETA[pin]) { var ss = null; try { ss = JSON.parse(sessionStorage.getItem('orvish_eta_' + pin) || 'null'); } catch (e) {} ETA[pin] = ss ? Promise.resolve(ss) : fetch(S.order_webhook_url + '?action=eta&pin=' + pin).then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) { try { sessionStorage.setItem('orvish_eta_' + pin, JSON.stringify(d)); } catch (e) {} } return d; }).then(function (d) { ETA_LAST[pin] = d; return d; }).catch(function () { delete ETA[pin]; return null; }); }
    return ETA[pin];
  }
  function etaDay(d) { var x = new Date(String(d) + 'T12:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function etaHTML(d, pin) {
    if (!d || !d.ok) return '<span>' + ico('truck') + 'Usually delivered in ' + (Number(S.delivery_days_min) || 3) + '–' + (Number(S.delivery_days_max) || 6) + ' days</span>';
    if (!d.serviceable) return '<span class="no">' + ico('close') + 'Sorry, couriers do not deliver to ' + esc(pin) + ' yet. <a class="link" href="' + (waLink('Hi, can you deliver to PIN ' + pin + '?') || '/info/contact/') + '">Ask us</a></span>';
    return '<span>' + ico('truck') + 'Delivery by <b>' + esc(etaDay(d.etd)) + '</b> to ' + esc(pin) + '</span>' + (S.cod_enabled !== false ? '<small>' + (d.cod ? 'Cash on delivery available' : 'Cash on delivery not available for this PIN, pay online') + '</small>' : '');
  }
  function notified(id) { return store.get('orvish_notify', []).indexOf(id) > -1; }
  function notifyBtn(p, cls) { return notified(p.id) ? '<button class="btn notify on ' + (cls || '') + '" type="button" disabled>' + ico('check') + 'We will notify you</button>' : '<button class="btn secondary notify ' + (cls || '') + '" type="button" data-notify="' + esc(p.id) + '">' + ico('bell') + 'Notify me</button>'; }
  function notifyHTML(p) { return '<div class="soldbox"><span class="sold-tag">Sold out</span><p>' + (notified(p.id) ? 'We will email you as soon as this perfume is back in stock.' : 'Coming back soon. Tap Notify me and we will email you the moment it is back in stock.') + '</p>' + notifyBtn(p, 'block') + '</div>'; }
  function notifyWire() {}
  /* logged in: saved at once with the account email. Not logged in: log in first, then it is saved and they come back here. */
  function notifySave(id, email) {
    var p = findP(id); if (!p || !S.order_webhook_url) return Promise.resolve(false);
    return fetch(S.order_webhook_url + '?action=notify&pid=' + encodeURIComponent(p.id) + '&title=' + encodeURIComponent(p.title) + '&email=' + encodeURIComponent(email) + '&name=' + encodeURIComponent(saved('name') || (USER && USER.displayName) || '') + '&phone=' + encodeURIComponent(last10(saved('phone') || (USER && USER.phoneNumber) || '')) + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return false;
      var l = store.get('orvish_notify', []); if (l.indexOf(id) < 0) l.push(id); store.set('orvish_notify', l);
      $$('[data-notify="' + id + '"]').forEach(function (b) { b.outerHTML = notifyBtn(p, b.classList.contains('block') ? 'block' : ''); });
      var sb = $('.soldbox p'); if (sb && $('.soldbox [disabled]')) sb.textContent = 'We will email you as soon as this perfume is back in stock.';
      toast('Done. We will email you when it is back.'); return true;
    }).catch(function () { return false; });
  }
  function notifyGo(id, btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    var reset = function () { if (btn) { btn.disabled = false; btn.innerHTML = ico('bell') + 'Notify me'; } };
    fbReady().then(function () {
      var em = String((USER && USER.email) || (USER && saved('email')) || '').trim();
      if (USER && em) return notifySave(id, em).then(function (ok) { if (!ok) { reset(); toast('Could not save right now. Please try again.'); } });
      if (USER) {   /* logged in with a phone number only: ask for the email once */
        reset(); var mm = $('#checkout-modal'), np = findP(id);
        mm.innerHTML = '<div class="box nbox"><button class="icon-btn" style="position:absolute;right:8px;top:8px;color:var(--ink)" data-close-modal>' + ico('close') + '</button><h4 style="margin-right:36px">Notify me</h4><p>Which email should we use to tell you when <b>' + esc(np.title) + '</b> is back?</p><form class="nform"><input name="email" type="email" required autocomplete="email" placeholder="Your email"><button class="btn" type="submit">Notify me</button></form></div>';
        mm.classList.add('open'); $('#ov').classList.add('on');
        $('.nform', mm).onsubmit = function (e) { e.preventDefault(); var v = this.email.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return; saveProfile(Object.assign({}, PROFILE || {}, { email: v })); notifySave(id, v).then(function () { closeAll(); }); };
        return;
      }
      store.set('orvish_notify_next', { pid: id, t: Date.now(), back: location.pathname });
      location.href = '/account?next=1&notify=' + encodeURIComponent(id);
    });
  }
  function cardHTML(p) {
    var sale = pct(p), so = !inStock(p), href = '' + purl(p.id), multi = vs(p);
    return '<div class="card"><a class="img" href="' + href + '">' + (so ? '' : sale ? '<span class="badge">' + sale + '% off</span>' : (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '')) + (!so && p._deal ? '<span class="badge deal">' + esc(p._deal.badge) + '</span>' : '') + (p.best_seller && !so && !p._deal ? '<span class="badge l">Best seller</span>' : '') +
      '<img loading="lazy" ' + oa(p.images[0], 400, '(max-width:820px) 50vw, 25vw', [400, 600, 800]) + ' alt="' + esc(p.title) + '">' + (p.images[1] && HOVER ? '<img class="alt" alt="" data-hov="' + esc(oi(p.images[1], 600)) + '">' : '') + '</a>' +
      '<div class="meta">' + ((p.notes || []).length ? '<div class="tags">' + p.notes.slice(0, 3).map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</div>' : '') +
      (p.brand ? '<div class="brand">' + esc(p.brand) + '</div>' : '') + '<h5><a href="' + href + '">' + esc(p.title) + '</a></h5><div class="rating" data-pid="' + esc(p.id) + '">' + ratingHTML(p.id) + '</div><div class="price">' + (multi ? '<small>From </small>' : '') + money(p.price) + (sale ? '<s>' + money(p.compare_at_price) + '</s>' : '') + '</div>' +
      (so ? notifyBtn(p, 'block') : multi ? '<a class="btn block" href="' + href + '">Choose options</a>' : '<button class="btn block" data-add="' + esc(p.id) + '">' + ico('bag') + 'Add to cart</button>') + '</div></div>';
  }
  function row(title, list, link) {
    if (!list.length) return '';
    return '<section class="section"><div class="wrap"><div class="sec-head"><h3>' + esc(title) + '</h3>' + (link ? '<a class="link" href="' + esc(link) + '">View all</a>' : '') + '</div><div class="rail">' + list.map(cardHTML).join('') + '</div></div></section>';
  }
  /* Brand film under Best Sellers. Everything is set in Admin > Brand film (data/film.json).
     Its code (js/film.js + css/film.css, about 11 KB) loads only when the section comes near the screen. */
  var FILM = {};
  function filmSlot() {
    var F = FILM || {}; if (F.enabled === false || !P.length) return '';
    var w = F.show_on || 'both';
    return '<section class="section film-sec' + (w === 'phone' ? ' only-phone' : w === 'computer' ? ' only-computer' : '') + '"><div class="wrap">' +
      (F.section_title || F.section_kicker ? '<div class="film-head">' + (F.section_kicker ? '<small>' + esc(F.section_kicker) + '</small>' : '') + (F.section_title ? '<h3>' + esc(F.section_title) + '</h3>' : '') + '</div>' : '') +
      '<div class="film-slot" id="film-slot"></div></div></section>';
  }
  function filmInit() {
    var slot = $('#film-slot'); if (!slot) return;
    var sec = slot.closest('.film-sec'), io = null, done = false;
    if (getComputedStyle(sec).display === 'none') return;
    var go = function () {
      if (done) return; done = true; if (io) io.disconnect();
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/film.css?v=6';
      var css = new Promise(function (ok) { l.onload = ok; l.onerror = ok; }); document.head.appendChild(l);
      Promise.all([css, loadJS('/js/film.js?v=7')]).then(function () {
        /* how much of the film this visitor watched goes next to their Home visit in the Traffic Log: "Home (watched full - x2)" */
        var fulls = 0, began = false, sentPart = false, tell = function (n, leaving) {
          try { if (!S.order_webhook_url || navigator.webdriver) return; var own = store.get('orvish_notrack', false) ? 1 : 0, sid = sessionStorage.getItem('orvish_sid') || ''; if (!sid) { var dd = store.get('orvish_did', '') || 'x'; sid = dd + '.' + (Math.random().toString(36) + '00000000').slice(2, 10); try { sessionStorage.setItem('orvish_sid', sid); } catch (e5) {} }
            beacon(S.order_webhook_url + '?action=film&sid=' + encodeURIComponent(sid) + '&n=' + n + '&own=' + own + '&dev=' + (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop') + '&_=' + Date.now(), leaving); } catch (x) {}
        };
        slot.addEventListener('orvfilm', function (e) { if (e.detail.start) began = true; if (e.detail.full) { fulls++; tell(fulls); } });
        var part = function () { if (began && !fulls && !sentPart) { sentPart = true; tell(0, true); } };
        addEventListener('pagehide', part); document.addEventListener('visibilitychange', function () { if (document.hidden) part(); });
        var r = window.OrvFilm && OrvFilm.mount(slot, { site: S, products: P, film: FILM }, {
          img: function (p) { return oi(p.images[0], 400); }, logo: S.logo ? oi(S.logo, 400) : '', orig: function (p) { return p.images[0]; },
          rating: rateOf, inStock: inStock, productUrl: function (p) { return purl(p.id); }
        });
        if (!r) sec.style.display = 'none';
      }).catch(function () { sec.style.display = 'none'; });
    };
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) go(); }, { rootMargin: '700px 0px' }); io.observe(slot); } else go();
  }
  function home() {
    var sl = S.slides || []; if (!sl.length) $('#slider').style.display = 'none';
    $('#slider').innerHTML = sl.map(function (s, i) {
      return '<div class="slide' + (i ? '' : ' active') + '"><img ' + oa(s.image, 1200, '100vw', [600, 800, 1200]) + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' alt="' + esc(s.caption) + '"><div class="cap">' + (s.caption ? '<p>' + esc(s.caption) + '</p>' : '') + (s.button_label ? '<a class="btn" href="' + esc(s.button_link || '/shop') + '">' + esc(s.button_label) + '</a>' : '') + '</div></div>';
    }).join('') + (sl.length > 1 ? '<button class="s-arrow s-prev" aria-label="Previous">' + ico('left') + '</button><button class="s-arrow s-next" aria-label="Next">' + ico('right') + '</button><div class="dots">' + sl.map(function (_, i) { return '<button class="' + (i ? '' : 'on') + '" aria-label="Slide ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '');
    swipe($('#slider'), function (d) { d > 0 ? $('.s-next') && $('.s-next').click() : $('.s-prev') && $('.s-prev').click(); });
    var cur = 0, slides = $$('.slide', $('#slider')), dots = $$('.dots button'), timer;
    function go(n) {
      if (slides.length < 2) return; n = (n + slides.length) % slides.length;
      slides.forEach(function (s) { s.classList.remove('prev'); }); slides[cur].classList.remove('active'); slides[cur].classList.add('prev');
      slides[n].classList.add('active'); dots.forEach(function (d, i) { d.classList.toggle('on', i === n); }); var old = cur; cur = n;
      setTimeout(function () { if (cur !== old) slides[old].classList.remove('prev'); }, 700);
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 6000); }
    if (slides.length > 1) { $('.s-prev').onclick = function () { go(cur - 1); auto(); }; $('.s-next').onclick = function () { go(cur + 1); auto(); }; dots.forEach(function (d, i) { d.onclick = function () { go(i); auto(); }; }); auto(); }
    if (!(S.ticker || []).length) $('#ticker').style.display = 'none';
    /* promises strip: all side by side on a computer; on a phone one at a time, softly fading to the next */
    var tk = S.ticker || [];
    $('#ticker').innerHTML = '<div class="tk">' + tk.map(function (t, i) { return '<div class="t-item' + (i ? '' : ' on') + '">' + ico(t.icon) + '<span>' + esc(t.text) + '</span></div>'; }).join('') + '</div>';
    if (tk.length > 1) { var tn = 0, tis = $$('#ticker .t-item'); setInterval(function () { if (document.hidden) return; tis[tn].classList.remove('on'); tn = (tn + 1) % tis.length; tis[tn].classList.add('on'); }, 3500); }
    var pick = function (ids) { return (ids || []).map(findP).filter(Boolean); };
    var h = '', best = (S.best_pick || []).length ? pick(S.best_pick) : P.filter(function (p) { return p.best_seller; }), tabs = (S.home_tabs || []).filter(function (t) { return P.some(function (p) { return p.collection === t.collection; }); });
    var bl = best.length ? best : P;
    h += '<section class="section"><div class="wrap"><div class="sec-head"><h3>' + esc(S.best_sellers_title || 'Best Sellers') + '</h3><a class="link" href="/shop?best=1">View all</a></div>' +
      (tabs.length ? '<div class="tabs" id="tabs"><button class="on" data-c="">All</button>' + tabs.map(function (t) { return '<button data-c="' + esc(t.collection) + '">' + esc(t.label) + '</button>'; }).join('') + '</div>' : '') + '<div class="rail" id="best-rail">' + bl.map(cardHTML).join('') + '</div></div></section>';
    h += filmSlot();
    var ct = (S.collection_tiles || []);
    if (ct.length) h += '<section class="section" style="padding-top:8px"><div class="wrap"><div class="tiles">' + ct.map(function (c) { return '<a class="tile" href="' + esc(c.url) + '"><img loading="lazy" src="' + esc(c.image) + '" alt=""><div><h4>' + esc(c.title) + '</h4><p>' + esc(c.text || '') + '</p><span class="btn">' + esc(c.button || 'View products') + '</span></div></a>'; }).join('') + '</div></div></section>';
    /* products picked in the admin come first, then every other product marked for that gender (and unisex ones) */
    var forG = function (ids, g) { var a = pick(ids); P.forEach(function (p) { if ((p.gender === g || p.gender === 'unisex') && a.indexOf(p) < 0) a.push(p); }); return a; };
    h += row(S.men_title || 'For Him', forG(S.him_pick, 'men'), '/shop?gender=men') + row(S.women_title || 'For Her', forG(S.her_pick, 'women'), '/shop?gender=women');
    (S.custom_rows || []).forEach(function (cr) { h += row(cr.title, pick(cr.products)); });
    var rest = P.filter(function (p) { return p.featured !== false; }).slice(0, S.products_on_home || 8);
    if (!P.some(function (p) { return p.gender === 'men' || p.gender === 'women'; })) h += '<section class="section"><div class="wrap"><div class="sec-head"><h3>' + esc(S.home_heading || 'Our products') + '</h3><a class="link" href="/shop">View all</a></div><div class="grid">' + rest.map(cardHTML).join('') + '</div></div></section>';
    var nset = {}; P.forEach(function (p) { (p.notes || []).forEach(function (n) { nset[n] = (nset[n] || 0) + 1; }); });
    var nl = Object.keys(nset).sort(function (a, b) { return nset[b] - nset[a]; }).slice(0, 10);
    if (nl.length) h += '<section class="section scent"><div class="wrap"><div class="sec-head"><h3>Find your scent</h3><p class="sub" style="margin:0">Tap a note you love</p></div><div class="chips">' + nl.map(function (n) { return '<a href="/shop?note=' + encodeURIComponent(n) + '">' + esc(n) + '</a>'; }).join('') + '</div></div></section>';
    var mq = String(S.marquee_text || '').trim();
    if (mq) { var one = '<span>' + esc(mq) + '</span><i>✦</i>'; h += '<div class="bigmq" aria-hidden="true"><div class="track">' + one + one + one + one + '</div></div>'; }
    var sv = S.services || [];
    if (sv.length) h += '<section class="services"><div class="wrap">' + sv.map(function (s) { return '<div>' + ico(s.icon) + '<b>' + esc(s.title) + '</b><span>' + esc(s.text) + '</span></div>'; }).join('') + '</div></section>';
    if (S.home_text) h += '<section class="section"><div class="wrap seo"><h3>' + esc(S.home_text_title || '') + '</h3>' + md(S.home_text) + '</div></section>';
    var bb = S.bottom_banner;
    if (bb && (bb.image || bb.title)) h += '<section class="bigbanner"' + (bb.image ? ' style="background-image:url(\'' + esc(bb.image) + '\')"' : '') + '><div class="bb-in">' + (bb.title ? '<h2>' + esc(bb.title) + '</h2>' : '') + (bb.text ? '<p>' + esc(bb.text) + '</p>' : '') + (bb.button_label ? '<a class="btn" href="' + esc(bb.button_link || '/shop') + '">' + esc(bb.button_label) + '</a>' : '') + '</div></section>';
    $('#home-main').innerHTML = h;
    filmInit();
    var tb = $('#tabs'); if (tb) tb.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); var c = b.dataset.c; $('#best-rail').innerHTML = (bl.filter(function (p) { return !c || p.collection === c; })).map(cardHTML).join('') || '<p class="empty">No products here yet.</p>'; });
  }
  function shop() {
    var f = { q: qs.get('q') || '', c: qs.get('c') || '', gender: qs.get('gender') || '', type: qs.get('type') || '', note: qs.get('note') || '', best: qs.get('best') === '1', deals: qs.get('deals') === '1', stock: false, min: '', max: '', sort: '' };
    var uniq = function (a) { return Array.from(new Set(a.filter(Boolean))); };
    var cols = uniq(P.map(function (p) { return p.collection; })).filter(function (x) { return x !== 'all'; }), types = uniq(P.map(function (p) { return p.type; })), notes = uniq([].concat.apply([], P.map(function (p) { return p.notes || []; })));
    var sel = function (id, lab, opts, val) { return '<label class="fl">' + lab + '<select id="' + id + '"><option value="">All</option>' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (v === val ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>'; };
    var title = f.deals ? DEALS.title : f.best ? (S.best_sellers_title || 'Best Sellers') : f.gender ? ({ men: 'For Him', women: 'For Her', unisex: 'Unisex' }[f.gender] || 'Shop') : f.note ? f.note : f.type ? f.type : f.c ? f.c : 'All products';
    $('#shop-title').textContent = title.charAt(0).toUpperCase() + title.slice(1);
    if (f.deals) $('#toolbar').insertAdjacentHTML('beforebegin', dealsInfo());
    $('#toolbar').innerHTML = '<button class="btn secondary" id="open-f">' + ico('filter') + 'Filter</button><span class="cnt" id="cnt"></span><label class="sortl">Sort <select id="f-s"><option value="">Featured</option><option value="best">Best selling</option><option value="pa">Price: low to high</option><option value="pd">Price: high to low</option><option value="az">A–Z</option></select></label>';
    document.body.insertAdjacentHTML('beforeend', '<aside class="drawer left" id="fpanel"><div class="d-head"><h4>Filter</h4><button class="icon-btn" style="color:var(--ink)" id="close-f">' + ico('close') + '</button></div><div class="d-body">' +
      '<label class="fl chk"><input type="checkbox" id="f-stock"> In stock only</label><label class="fl">Search<input id="f-q" value="' + esc(f.q) + '" placeholder="Name or notes"></label>' +
      '<div class="two"><label class="fl">Min price<input id="f-min" type="number" min="0" placeholder="₹"></label><label class="fl">Max price<input id="f-max" type="number" min="0" placeholder="₹"></label></div>' +
      sel('f-g', 'Gender', [['men', 'For Him'], ['women', 'For Her'], ['unisex', 'Unisex']], f.gender) + (types.length ? sel('f-t', 'Type', types, f.type) : '') + (notes.length ? sel('f-n', 'Notes', notes, f.note) : '') + (cols.length ? sel('f-c', 'Collection', cols, f.c) : '') + '</div><div class="d-foot"><button class="btn block" id="f-apply">Show results</button><button class="btn secondary block" id="f-clear" style="margin-top:8px">Clear all</button></div></aside>');
    function read() { f.q = $('#f-q').value; f.stock = $('#f-stock').checked; f.min = $('#f-min').value; f.max = $('#f-max').value; f.gender = $('#f-g').value; f.type = $('#f-t') ? $('#f-t').value : ''; f.note = $('#f-n') ? $('#f-n').value : ''; f.c = $('#f-c') ? $('#f-c').value : ''; f.sort = $('#f-s').value; }
    function draw() {
      var qq = f.q.toLowerCase().trim();
      var l = P.filter(function (p) {
        return (!f.c || p.collection === f.c) && (!f.gender || p.gender === f.gender) && (!f.type || p.type === f.type) && (!f.note || (p.notes || []).indexOf(f.note) > -1) && (!f.best || p.best_seller) && (!f.deals || p._deal) && (!f.stock || inStock(p)) &&
          (f.min === '' || p.price >= Number(f.min)) && (f.max === '' || p.price <= Number(f.max)) && (!qq || (p.title + ' ' + (p.short_description || '') + ' ' + (p.notes || []).join(' ')).toLowerCase().indexOf(qq) > -1);
      });
      if (f.sort === 'pa') l.sort(function (a, b) { return a.price - b.price; }); if (f.sort === 'pd') l.sort(function (a, b) { return b.price - a.price; }); if (f.sort === 'az') l.sort(function (a, b) { return a.title.localeCompare(b.title); });
      if (f.sort === 'best') l.sort(function (a, b) { return (b.best_seller ? 1 : 0) - (a.best_seller ? 1 : 0); });
      $('#cnt').textContent = l.length + (l.length === 1 ? ' product' : ' products');
      $('#shop-grid').innerHTML = l.length ? l.map(cardHTML).join('') : '<p class="empty" style="grid-column:1/-1">No products found.</p>';
    }
    var fp = $('#fpanel');
    $('#open-f').onclick = function () { fp.classList.add('open'); $('#ov').classList.add('on'); };
    $('#close-f').onclick = $('#f-apply').onclick = function () { read(); draw(); closeAll(); };
    $('#f-clear').onclick = function () { $$('#fpanel input').forEach(function (i) { i.type === 'checkbox' ? i.checked = false : i.value = ''; }); $$('#fpanel select').forEach(function (s) { s.value = ''; }); f.best = false; f.deals = false; read(); draw(); closeAll(); };
    $('#f-s').onchange = function () { read(); draw(); };
    $('#f-q').addEventListener('input', function () { read(); draw(); });
    draw();
  }
  function noteBlock(p) {
    var n = p.note_pyramid; if (!n || !(n.top || n.heart || n.base)) return '';
    return '<div class="notes"><h4>Fragrance notes</h4><div>' + [['Top notes', n.top], ['Heart notes', n.heart], ['Base notes', n.base]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div></div>';
  }
  function highlights(p) {
    var n = p.note_pyramid || {}, rows = [['Brand', p.brand], ['Product type', p.type], ['For', ({ men: 'Men', women: 'Women', unisex: 'Unisex' })[p.gender]], ['Fragrance family', (p.notes || []).join(', ')], ['Top notes', n.top], ['Heart notes', n.heart], ['Base notes', n.base]].filter(function (x) { return x[1]; });
    return rows.length ? '<div class="hl"><h4>Product highlights</h4>' + rows.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' : '';
  }
  function product() {
    var p = findP(pageId()), el = $('#pdp');
    if (!p) { el.innerHTML = '<p class="empty">Product not found. <a class="link" href="/shop">Back to shop</a></p>'; return; }
    document.title = p.title + ' – ORVISH';
    (function () { var rt = rateOf(p.id), m = document.querySelector('meta[name=description]'); if (m) m.content = (p.short_description || p.title) + ' Buy online at ORVISH with express shipping across India.';
      var ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.title, image: p.images.map(function (i) { return new URL(i, location.origin).href; }), description: p.short_description || p.title, sku: p.id, offers: { '@type': 'Offer', url: 'https://www.orvish.com' + purl(p.id), priceCurrency: 'INR', price: p.price, availability: 'https://schema.org/' + (inStock(p) ? 'InStock' : 'OutOfStock') } };
      if (p.brand) ld.brand = { '@type': 'Brand', name: p.brand }; if (rt) ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: rt.avg.toFixed(1), reviewCount: rt.n };
      $$('script[data-static-ld]').forEach(function (x) { x.remove(); }); if (!$('link[rel=canonical]')) { var cn = document.createElement('link'); cn.rel = 'canonical'; cn.href = 'https://www.orvish.com' + purl(p.id); document.head.appendChild(cn); }
      var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc); })();
    fbq_('track', 'ViewContent', { content_ids: [p.id], content_name: p.title, content_type: 'product', value: p.price, currency: 'INR' }); var q = 1, v = vs(p), cur = v ? (v.filter(function (x) { return x.in_stock !== false; })[0] || v[0]).label : '';
    function info() { var u = unit({ id: p.id, v: cur, q: q }), s = u.old && u.old > u.price; return { u: u, s: s, so: !inStock(p, cur) }; }
    function priceHTML() { var i = info(); return money(i.u.price) + (i.s ? '<s>' + money(i.u.old) + '</s> <span class="badge" style="position:static;display:inline-block;margin-left:6px">' + Math.round((1 - i.u.price / i.u.old) * 100) + '% off</span>' : '') + '<small class="tax">' + (i.u.bp ? 'each when you buy ' + q + ' · you save ' + money((i.u.base - i.u.price) * q) + ' · ' : '') + 'Inclusive of all taxes</small>'; }
    var tags = [(p.type || ''), p.gender ? ({ men: 'For Him', women: 'For Her', unisex: 'Unisex' }[p.gender]) : ''].concat(p.notes || []).filter(Boolean);
    el.innerHTML = '<div class="gallery"><div class="main"><img id="mi" ' + oa(p.images[0], 800, '(max-width:820px) 100vw, 50vw', [400, 600, 800, 1200]) + ' width="800" height="800" fetchpriority="high" decoding="async" alt="' + esc(p.title) + '"></div>' + (p.images.length > 1 ? '<div class="thumbs">' + p.images.map(function (im, i) { return '<img class="' + (i ? '' : 'on') + '" ' + oa(im, 400) + ' data-full="' + esc(im) + '" loading="' + (i ? 'lazy' : 'eager') + '" alt="">'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="info"><div class="tags big">' + tags.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</div>' + (p.brand ? '<div class="brand">' + esc(p.brand) + '</div>' : '') + dealBar(p) + '<h1>' + esc(p.title) + '</h1><a class="rating big" href="#reviews" data-pid="' + esc(p.id) + '">' + ratingHTML(p.id, true) + '</a><div class="price" id="pp"></div><div class="stockline" id="stockline" data-pid="' + esc(p.id) + '"></div>' +
      (v ? '<div class="vgrp"><b>Size</b><div id="vopts">' + v.map(function (x) { return '<button class="vopt' + (x.label === cur ? ' on' : '') + (x.in_stock === false ? ' off' : '') + '" data-v="' + esc(x.label) + '">' + esc(x.label) + '</button>'; }).join('') + '</div></div>' : '') +
      '<div id="buyarea"></div><div id="pdx"></div><div class="pay-note"><b>Secure checkout</b> – pay by card, UPI, net banking or cash on delivery</div>' + payLogos() + '<div class="badges">' + (S.product_badges || []).map(function (b) { return '<div>' + ico(b.icon) + '<span>' + esc(b.text) + '</span></div>'; }).join('') + '</div>' +
      highlights(p) + '<h4 class="dh">About this item</h4><div class="desc">' + md(p.description) + '</div>' +
      (p.details || []).map(function (d) { return '<details class="acc"><summary>' + esc(d.title) + '</summary><div>' + md(d.body) + '</div></details>'; }).join('') + '</div>';
    function paint() {
      $('#pp').innerHTML = priceHTML(); var i = info();
      $('#buyarea').innerHTML = i.so ? notifyHTML(p) : (p.bundles && p.bundles.length ? '<div class="bundles"><b>Bundle &amp; save</b>' + p.bundles.filter(function (b) { return Number(b.qty) > 1 && Number(b.percent) > 0; }).sort(function (x, y) { return x.qty - y.qty; }).map(function (b) { var n = Number(b.qty), bu = unit({ id: p.id, v: cur, q: n }); return '<button class="bnd' + (bundlePct(p, q) === Number(b.percent) && q >= n ? ' on' : '') + '" data-q="' + n + '"><span>Buy ' + n + '</span><em>Save ' + Number(b.percent) + '%</em></button>'; }).join('') + '</div>' : '') + '<div class="qty" id="pq"><button data-d="-1">−</button><span>' + q + '</span><button data-d="1">+</button></div><div class="buy-row"><button class="btn gold" id="add">' + ico('bag') + 'Add to cart</button><button class="btn" id="buy">Buy it now</button></div>';
      if (i.so) return;
      $$('#pq button').forEach(function (b) { b.onclick = function () { q = Math.max(1, q + Number(b.dataset.d)); paint(); }; });
      $$('.bnd').forEach(function (b) { b.onclick = function () { q = b.classList.contains('on') ? 1 : Number(b.dataset.q); paint(); }; });
      $('#add').onclick = function () { addToCart(p.id, q, cur); openCart(true); };
      $('#buy').onclick = function () { addToCart(p.id, q, cur); openCheckout(); };
      var sq = $('#s-q'); if (sq) sq.value = String(Math.min(q, 10));
      if ($('#pdx')) pdx();
    }
    function pdx() {
      pendingQty = q;
      var where = [saved('city'), saved('pin')].filter(Boolean).join(' '), tt = totals(), thr = S.free_shipping_above || 0, price = info().u.price * q;
      var free = thr && price >= thr, cs = (S.discount_codes || []).filter(function (d) { return !d.hidden; });
      $('#pdx').innerHTML = '<button class="dlv" id="dlv" type="button">' + ico('pin') + '<span>' + (where ? 'Deliver to <b>' + esc(where) + '</b>' : 'Add your delivery location') + '</span>' + ico('edit') + '</button>' +
        (function () { var ar = areaRule(saved('pin'), saved('city'), saved('address')); return ar && ar.action === 'block' ? '<div class="msg err" style="margin:8px 0">' + esc(ar.message || 'Sorry, we cannot deliver to this area right now.') + '</div>' : ''; })() + '<div class="eta" id="pd-eta">' + ico('truck') + '<span>Standard delivery<b>Arrives ' + etaText() + '</b></span><em>' + (free || !S.shipping_fee ? 'Free' : money(S.shipping_fee)) + '</em></div>' + '<p class="etar" id="pd-etar"></p>' +
        (cs.length ? '<div class="cpn"><h6>' + ico('ticket') + 'Save extra with coupons</h6>' + cs.map(function (d) { return '<div class="cp' + (pickedCoupon() === d.code ? ' on' : '') + '"><div><b>' + esc(couponText(d).replace(/^./, function (c) { return c.toUpperCase(); })) + '</b><small>' + esc(d.code) + '</small></div>' + (function () { if (usedUp(d)) return '<span class="cpb used">Already used</span>'; var on = pickedCoupon() === d.code, have = tt.items + q, need = on && have < (d.min_items || 1); return (on ? '<span class="cpb' + (need ? ' wait' : '') + '">' + (need ? 'Add ' + ((d.min_items || 1) - have) + ' more' : 'Applied') + '</span>' : '') + '<button type="button" data-coupon="' + esc(d.code) + '"' + (on ? ' class="on" aria-label="Remove coupon ' + esc(d.code) + '">' + ico('close') + 'Remove' : ' data-copy="1">' + ico('copy') + 'Copy') + '</button>'; })() + '</div>'; }).join('') + '</div>' : '');
      var pin0 = saved('pin'); if (/^[1-9]\d{5}$/.test(pin0)) etaPin(pin0).then(function (d) { var el = $('#pd-eta'); if (!el || !d || !d.ok || saved('pin') !== pin0) return; if (!d.serviceable) { $('#pd-etar').innerHTML = etaHTML(d, pin0); el.querySelector('b').textContent = 'Not available for ' + pin0; return; } el.querySelector('b').textContent = 'Arrives by ' + etaDay(d.etd); if (S.cod_enabled !== false) el.querySelector('span').insertAdjacentHTML('beforeend', '<small>' + (d.cod ? 'Cash on delivery available' : 'Cash on delivery not available here, pay online') + '</small>'); });
      $('#dlv').onclick = function () { pickLocation(function (pl) { saveLocation(pl); pdx(); }, !where); };
    }
    onCoupon = function () { if ($('#pdx')) pdx(); };
    $$('#vopts button').forEach(function (b) { b.onclick = function () { if (b.classList.contains('off')) return; cur = b.dataset.v; $$('#vopts button').forEach(function (x) { x.classList.toggle('on', x === b); }); paint(); }; });
    paint();
    if (p.images.length > 1) { var gi = 0; swipe($('.gallery .main'), function (d) { gi = (gi + (d > 0 ? 1 : -1) + p.images.length) % p.images.length; $('#mi').removeAttribute('srcset'); $('#mi').src = oi(p.images[gi], 1200); $$('.thumbs img').forEach(function (x, i) { x.classList.toggle('on', i === gi); }); }); }
    $$('.thumbs img').forEach(function (t) { t.onclick = function () { $('#mi').removeAttribute('srcset'); $('#mi').src = oi(t.dataset.full || t.src, 1200); $$('.thumbs img').forEach(function (x) { x.classList.remove('on'); }); t.classList.add('on'); }; });
    var wl = waLink('Hi, I want to order: ' + p.title + ' ' + location.href);
    if (wl) $('#buyarea').insertAdjacentHTML('afterend', '<a class="btn secondary block" style="margin:6px 0 16px" target="_blank" rel="noopener" href="' + wl + '"><img class="wa-i" src="/images/whatsapp.png" alt="">Order on WhatsApp</a>');
    if (inStock(p)) { document.body.insertAdjacentHTML('beforeend', '<div class="sticky-buy"><select id="s-q" aria-label="Quantity">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select><button class="btn gold" id="s-add">' + ico('bag') + 'Add to cart</button><button class="btn" id="s-buy">Buy now</button></div>');
      $('#s-q').onchange = function () { q = Number(this.value) || 1; paint(); }; document.body.classList.add('has-sbuy');
      $('#s-add').onclick = function () { addToCart(p.id, q, cur); openCart(true); }; $('#s-buy').onclick = function () { addToCart(p.id, q, cur); openCheckout(); }; }
    var elig; /* undefined = checking, null = not a buyer, {id, phone} = verified buyer of this product */
    function findBuyer() {
      var has = function (items) { return String(items || '').toLowerCase().indexOf(p.title.toLowerCase()) > -1; };
      return fbReady().then(function () {
        var c = []; if (qs.get('oid') && qs.get('ph')) c.push({ id: qs.get('oid'), phone: qs.get('ph') });
        store.get('orvish_orders', []).forEach(function (o) { if (o.items == null || has(o.items)) c.push({ id: o.id, phone: o.phone }); });
        var more = (FB && USER) ? FB.db.collection('orders').where('uid', '==', USER.uid).get().then(function (q) { q.docs.forEach(function (d) { var o = d.data(); if (has(o.items)) c.push({ id: o.order_id, phone: o.phone }); }); }).catch(function () {}) : Promise.resolve();
        return more.then(function () {
          if (!S.order_webhook_url) return null; c = c.slice(0, 6);
          var next = function (k) {
            if (k >= c.length) return null;
            return fetch(S.order_webhook_url + '?action=track&order_id=' + encodeURIComponent(c[k].id) + '&phone=' + encodeURIComponent(String(c[k].phone).replace(/\D/g, '')) + '&_=' + Date.now()).then(function (x) { return x.json(); })
              .then(function (o) { return (o && o.found && has(o.items) && !/cancel|return/i.test(String(o.order_status || ''))) ? c[k] : next(k + 1); }).catch(function () { return next(k + 1); });
          };
          return next(0);
        });
      }).catch(function () { return null; });
    }
    function drawReviews() {
      var box = $('#reviews'); if (!box) return; var x = rateOf(p.id), mine = store.get('orvish_reviewed', []).indexOf(p.id) > -1;
      var bars = ''; for (var st = 5; st >= 1; st--) { var c = x ? x.list.filter(function (y) { return Math.round(Number(y.rating)) === st; }).length : 0; bars += '<div class="rb">' + starsHTML(st) + '<i><b style="width:' + (x ? Math.round(c / x.n * 100) : 0) + '%"></b></i><span>' + c + '</span></div>'; }
      box.innerHTML = '<h3>Customer reviews</h3>' +
        '<div class="rsum"><div class="ravg">' + starsHTML(x ? x.avg : 0) + '<b>' + (x ? x.avg.toFixed(2) + ' out of 5' : 'No ratings yet') + '</b><small>' + (x ? 'Based on ' + x.n + (x.n === 1 ? ' review' : ' reviews') : 'Be the first to review this perfume after you buy it') + '</small></div><div class="rbars">' + bars + '</div></div>' +
        (mine ? '<p class="msg">Thank you! Your review was sent and will appear here after we approve it.</p>' :
          elig ? '<details class="rform"' + (qs.get('oid') ? ' open' : '') + '><summary class="btn gold block">Write a review</summary><form id="rf"><div class="pick" id="pick">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + n + ' stars">★</button>'; }).join('') + '<span id="pick-t">Tap to rate</span></div>' +
          '<div class="field"><label>Your name</label><input name="name" required maxlength="40"></div><div class="field"><label>Your review</label><textarea name="review" rows="3" required maxlength="800"></textarea></div><div class="field"><label>Photo of the perfume you received (optional)</label><input name="photo" type="file" accept="image/*"></div><input name="website" class="hp" tabindex="-1" autocomplete="off">' +
          '<div class="msg err" id="rmsg"></div><button class="btn" type="submit">Submit review</button></form></details>' :
          '') +
        (x ? '<div class="rlist">' + x.list.slice().reverse().map(function (y) { return '<div class="rev"><div class="rh">' + starsHTML(Number(y.rating)) + '<small>' + esc(y.date || '') + '</small></div><div class="rn"><i>' + ico('user') + '</i><b>' + esc(y.name) + '</b>' + (y.verified ? '<em>Verified</em>' : '') + '</div><p>' + esc(y.review) + '</p>' + (y.photo ? '<a class="rph" href="' + esc(y.photo) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + esc(/^\/images\/uploads\//.test(y.photo) ? oi(y.photo, 400) : y.photo) + '" alt="Customer photo"></a>' : '') + '</div>'; }).join('') + '</div>' : '');
      var rate = 0, f = $('#rf'); if (!f) return;
      $$('#pick button').forEach(function (b) { b.onclick = function () { rate = Number(b.dataset.n); $$('#pick button').forEach(function (z) { z.classList.toggle('on', Number(z.dataset.n) <= rate); }); $('#pick-t').textContent = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][rate]; }; });
      if (/^[1-5]$/.test(qs.get('rate') || '')) { var rb0 = $('#pick button[data-n="' + qs.get('rate') + '"]'); if (rb0) rb0.click(); }
      f.onsubmit = function (e) {
        e.preventDefault(); var d = Object.fromEntries(new FormData(f)); if (d.website) return;
        if (!rate) { $('#rmsg').textContent = 'Please tap the stars to give a rating.'; return; }
        if (!S.order_webhook_url || !elig) { $('#rmsg').textContent = 'Reviews are not available right now.'; return; }
        var sendIt = function (photo) {
          try { fetch(S.order_webhook_url, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ action: 'review', photo: photo || '', product_id: p.id, product: p.title, name: d.name, rating: String(rate), review: d.review, order_id: elig.id, phone: String(elig.phone).replace(/\D/g, ''), date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) }) }).catch(function () {}); } catch (er) {}
          var mm = store.get('orvish_reviewed', []); mm.push(p.id); store.set('orvish_reviewed', mm); drawReviews();
        };
        var file = f.elements.photo && f.elements.photo.files[0]; if (!file) return sendIt('');
        var sbt = f.querySelector('button[type=submit]'); sbt.disabled = true; sbt.textContent = 'Sending…';
        /* the photo is made smaller on the phone before it is sent (longest side 1000 px) */
        var img = new Image(), urlo = URL.createObjectURL(file);
        img.onload = function () { try { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); sendIt(cv.toDataURL('image/jpeg', .8)); } catch (e1) { sendIt(''); } URL.revokeObjectURL(urlo); };
        img.onerror = function () { sendIt(''); }; img.src = urlo;
      };
    }
    findBuyer().then(function (b) { elig = b || null; drawReviews(); if (b && qs.get('oid')) { var rb = $('#reviews'); if (rb) rb.scrollIntoView(); } });
    drawReviews(); loadReviews().then(function () { fillRatings(); drawReviews(); });
    var sn = p.title.split(/ [–-] |,/)[0].trim(), np = p.note_pyramid || {}, auto = [];
    auto.push({ title: 'Is ' + sn + ' 100% authentic?', body: 'Yes. ' + sn + (p.brand ? ' by ' + p.brand : '') + ' sold on ORVISH is 100% authentic and original.' });
    if (np.top || np.heart || np.base) auto.push({ title: 'What does ' + sn + ' smell like?', body: [np.top ? 'It opens with ' + np.top + '.' : '', np.heart ? 'The heart is ' + np.heart + '.' : '', np.base ? 'It dries down to ' + np.base + '.' : ''].filter(Boolean).join(' ') });
    if (p.gender || p.type) auto.push({ title: 'Who is ' + sn + ' for?', body: [p.type ? 'It is ' + (/^[aeiou]/i.test(p.type) ? 'an ' : 'a ') + p.type : 'It is a perfume', p.gender ? ({ men: 'made for men', women: 'made for women', unisex: 'that anyone can wear' })[p.gender] : ''].filter(Boolean).join(' ') + '.' + ((p.notes || []).length ? ' The style is ' + p.notes.join(', ').toLowerCase() + '.' : '') });
    var fq = (p.faqs || []).filter(function (d) { return d && d.q && d.a; }).map(function (d) { return { title: d.q, body: d.a }; }).concat(p.auto_faq === false ? [] : auto, S.faq || []); if (fq.length) $('#faq').innerHTML = '<h3>Frequently asked questions</h3>' + fq.map(function (d, i) { return '<details class="fq"' + (i < 2 ? ' open' : '') + '><summary>' + esc(d.title) + '</summary><div>' + md(d.body) + '</div></details>'; }).join('');
    var rel = P.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    if (rel.length) $('#related').innerHTML = rel.map(cardHTML).join(''); else $('#related-wrap').style.display = 'none';
    try { fbt(p, function () { return cur; }); } catch (e) {}
  }
  function page() {
    var im = /^\/info\/([^\/]+)/.exec(location.pathname), slug = qs.get('p') || (im ? decodeURIComponent(im[1]) : '');
    var pg = PAGES.filter(function (x) { return x.slug === slug; })[0], el = $('#page-body');
    if (!el) return;
    if (!pg) { el.innerHTML = '<h2>Page not found</h2>'; return; }
    var md0 = document.querySelector('meta[name=description]'), tx = String(pg.body || '').replace(/[#*_`>\[\]]+/g, '').replace(/\s+/g, ' ').trim(); if (md0 && tx) md0.content = tx.slice(0, 155);
    if (!$('link[rel=canonical]')) { var cn0 = document.createElement('link'); cn0.rel = 'canonical'; cn0.href = 'https://www.orvish.com/info/' + encodeURIComponent(pg.slug) + '/'; document.head.appendChild(cn0); }
    document.title = pg.title + ' – ORVISH'; el.innerHTML = '<h1 style="font-size:40px">' + esc(pg.title) + '</h1>' + md(pg.body);
  }
  /* order helpers shared by the tracking page and the account page */
  var STEPS = ['New', 'Confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'], STEP_LABEL = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  /* how the payment is shown to the customer: Paid, Partly refunded, Refunded, Cash on delivery ... (the sheet fills it in from Razorpay) */
  function payInfo(t) { t = String(t || '').trim(); var l = t.toLowerCase(), w = /^refund pending/.test(l) ? 'Refund on the way' : /^partly refunded/.test(l) ? 'Partly refunded' : /^refunded/.test(l) ? 'Refunded' : /^paid/.test(l) ? 'Paid' : /^cod|^cash/.test(l) ? 'Cash on delivery' : /^fail/.test(l) ? 'Payment failed' : t || '–'; return { w: w, c: /refund/.test(l) ? 'warn' : /^paid/.test(l) ? 'ok' : /^fail/.test(l) ? 'bad' : '' }; }
  function payPill(t) { var i = payInfo(t); return '<span class="pill ' + i.c + '">' + esc(i.w) + '</span>'; }
  function stInfo(st) { st = String(st || 'New').trim(); var i = STEPS.map(function (s) { return s.toLowerCase(); }).indexOf(st.toLowerCase()); return { st: st, i: i, cls: /cancel/i.test(st) ? ' bad' : /return|refund/i.test(st) ? ' warn' : /delivered/i.test(st) ? ' ok' : '', off: i < 0 }; }
  function stepsHTML(i) { return STEP_LABEL.map(function (s, k) { return '<li class="' + (k <= i ? 'on' : '') + '"><i></i><span>' + s + '</span></li>'; }).join(''); }
  function itemRows(list, text) {
    if (typeof list === 'string') { try { list = JSON.parse(list || '[]'); } catch (e) { list = []; } }
    list = (list || []).filter(function (x) { return x && x.title; });
    if (!list.length) return text ? '<p class="oi-text">' + esc(text) + '</p>' : '';
    return list.map(function (it) { return '<div class="oi"><img ' + oa(it.image || '/images/perfume-1.svg', 400) + ' alt="" loading="lazy"><div><b>' + esc(it.title) + '</b><small>Qty ' + esc(it.qty || 1) + '</small></div><span>' + money(Number(it.price || 0) * Number(it.qty || 1)) + '</span></div>'; }).join('');
  }

  /* ---------- one order, shown the same way in My account and on the Track page ---------- */
  var OC_STEPS = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  var OC_HEAD = {
    'new': ['Order placed', 'We have your order and will confirm it shortly.'], 'confirmed': ['Order confirmed', 'We are getting your perfume ready.'],
    'packed': ['Packed and ready', 'Your order is packed and will be handed to the courier soon.'], 'shipped': ['On the way', 'Your parcel is with the courier.'],
    'out for delivery': ['Out for delivery', 'Your parcel will reach you today.'], 'delivered': ['Delivered', 'Your order has been delivered. Enjoy your new fragrance.'],
    'cancelled': ['Order cancelled', 'This order was cancelled.'], 'return requested': ['Return requested', 'We have your return request and will contact you soon.'],
    'return approved': ['Return approved', 'Your return is approved. We will arrange the pickup.'], 'returned': ['Returned', 'We have received your return.'], 'refunded': ['Refunded', 'Your money has been sent back to you.']
  };
  function ocStep(st) { return { 'new': 0, 'confirmed': 0, 'packed': 1, 'shipped': 2, 'out for delivery': 3, 'delivered': 4 }[String(st || 'new').trim().toLowerCase()]; }
  function ocDate(v) { var d = typeof v === 'number' ? new Date(v) : new Date(String(v || '').replace(/^(\d{4}-\d\d-\d\d)$/, '$1T12:00:00')); return isNaN(d) ? String(v || '') : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function ocItems(list, text) { if (typeof list === 'string') { try { list = JSON.parse(list || '[]'); } catch (e) { list = []; } } list = (list || []).filter(function (x) { return x && x.title; }); return list.length ? list : (text ? String(text).split(/;\s*/).filter(Boolean).map(function (t) { var m = t.match(/^(\d+)\s*x\s*(.*?)(?:\s*\(₹?([\d,.]+)\))?$/); return { title: m ? m[2] : t, qty: m ? Number(m[1]) : 1, price: m && m[3] ? Number(m[3].replace(/,/g, '')) : 0 }; }) : []); }
  /* courier + tracking number from the admin's "Courier tracking" text, e.g. "Delhivery 28277105999396" or just "28277105999396" (then the default courier in commerce.json is used) */
  var COURIERS = { delhivery: ['Delhivery', 'https://www.delhivery.com/track-v2/package/'], shiprocket: ['Shiprocket', 'https://shiprocket.co/tracking/'], bluedart: ['Blue Dart', 'https://www.bluedart.com/web/guest/trackdartresultthirdparty?trackFor=0&trackNo='], dtdc: ['DTDC', 'https://www.dtdc.in/trace.asp?strCnno='], xpressbees: ['Xpressbees', 'https://www.xpressbees.com/shipment/tracking?awbNo='], ekart: ['Ekart', 'https://ekartlogistics.com/shipmenttrack/'] };
  function courierOf(t) {
    t = String(t || '').trim(); if (!t) return null;
    var m = t.match(/[A-Za-z0-9]*\d[A-Za-z0-9]{6,}/), no = m ? m[0] : t, word = t.replace(no, '').replace(/[^a-z]/gi, '').toLowerCase();
    var key = Object.keys(COURIERS).filter(function (k) { return word.indexOf(k) > -1 || (k === 'bluedart' && word.indexOf('blue') > -1); })[0];
    if (!key && !word) key = String(S.courier || 'delhivery').replace(/[^a-z]/gi, '').toLowerCase();
    var c = COURIERS[key];
    return { name: c ? c[0] : t.replace(no, '').replace(/[:\-–|]+/g, ' ').trim(), no: no, url: c && m ? c[1] + encodeURIComponent(no) : '' };
  }
  /* o = { order_id, date|created, time, order_status, payment_status, tracking, total, items_json|items_detail, items, ph, loading } */
  function orderCard(o, opt) {
    opt = opt || {};
    var st = String(o.order_status || 'New').trim(), k = st.toLowerCase(), step = ocStep(k), head = OC_HEAD[k] || [st, ''], ph = last10(o.ph || o.phone), bad = /cancel/.test(k), warn = /return|refund/.test(k), done = k === 'delivered';
    var dt = o.created || o.date, id = esc(o.order_id), items = ocItems(o.items_json || o.items_detail, o.items);
    var eta = '';
    /* the courier's own expected delivery date (Shiprocket "etd", saved in the order sheet as edd/eta) wins over the website's estimate */
    var edd = o.edd || o.eta || o.etd, eddD = edd ? new Date(String(edd).replace(/^(\d{4}-\d\d-\d\d)$/, '$1T12:00:00').replace(/^(\d{4}-\d\d-\d\d) /, '$1T')) : null;
    if (!o.loading && step != null && step < 4 && eddD && !isNaN(eddD)) eta = ' Expected delivery <b>' + eddD.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + '</b>.';
    else if (!o.loading && step != null && step < 4) { var base = typeof dt === 'number' ? dt : Date.parse(String(dt || '').replace(/^(\d{4}-\d\d-\d\d)$/, '$1T12:00:00')); if (!isNaN(base)) { var mx = Math.max(Number(S.delivery_days_min) || 3, Number(S.delivery_days_max) || 6), e = new Date(base + mx * 86400000); if (e > Date.now()) eta = ' Expected by <b>' + e.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + '</b>.'; } }
    var icon = o.loading ? 'refresh' : bad ? 'close' : warn ? 'refresh' : done ? 'check' : step >= 2 ? 'truck' : step === 1 ? 'bag' : 'check';
    var badge = o.loading ? '<span class="oc-badge wait">Updating…</span>' : '<span class="oc-badge ' + (bad ? 'bad' : warn ? 'warn' : done ? 'ok' : 'live') + '">' + esc(head[0]) + '</span>';
    var track = (o.loading || step == null) ? '' : '<div class="oc-track" style="--p:' + (step / 4 * 100) + '%"><div class="oc-bar"><i></i></div><ol>' + OC_STEPS.map(function (s, n) { return '<li class="' + (n < step ? 'done' : n === step ? 'now' : '') + '"><i>' + (n <= step ? ico('check') : '') + '</i><span>' + s + '</span></li>'; }).join('') + '</ol></div>';
    var cr = courierOf(o.tracking);
    var awb = cr ? '<div class="oc-awb">' + ico('truck') + '<div><small>' + esc(cr.name ? cr.name + ' tracking number (AWB)' : 'Courier tracking number') + '</small><b>' + esc(cr.no) + '</b></div><button type="button" class="oc-copy" data-copy="' + esc(cr.no) + '">' + ico('copy') + 'Copy</button>' + (cr.url ? '<a class="oc-go" target="_blank" rel="noopener" href="' + esc(cr.url) + '">Track on ' + esc(cr.name || 'courier') + '</a>' : '') + '</div>' : '';
    var rows = items.map(function (it) {
      var pp = (it.id && findP(it.id)) || P.filter(function (x) { return String(it.title || '').toLowerCase().indexOf(x.title.toLowerCase()) === 0; })[0], img = it.image || (pp && pp.images[0]) || '/images/perfume-1.svg', line = Number(it.price || 0) * Number(it.qty || 1);
      var rev = done && pp ? '<div class="oc-rev"><span>Rate it</span>' + [1, 2, 3, 4, 5].map(function (n) { return '<a href="' + purl(pp.id) + '?oid=' + encodeURIComponent(o.order_id) + '&ph=' + ph + '&rate=' + n + '#reviews" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">★</a>'; }).join('') + '<a class="oc-wr" href="' + purl(pp.id) + '?oid=' + encodeURIComponent(o.order_id) + '&ph=' + ph + '#reviews">Write a review</a></div>' : '';
      return '<div class="oc-it"><span class="oc-im"><img ' + oa(img, 400) + ' alt="" loading="lazy"><em>' + esc(it.qty || 1) + '</em></span><div class="oc-tx">' + (pp ? '<a href="' + purl(pp.id) + '">' + esc(it.title) + '</a>' : '<b>' + esc(it.title) + '</b>') + '<small>Qty ' + esc(it.qty || 1) + (it.price ? ' · ' + money(it.price) + ' each' : '') + '</small>' + rev + '</div>' + (line ? '<span class="oc-pr">' + money(line) + '</span>' : '') + '</div>';
    }).join('');
    var inv = '/invoice?id=' + encodeURIComponent(o.order_id) + '&ph=' + ph, help = waLink('Hi, I need help with my order ' + o.order_id);
    return '<div class="oc-top"><div class="oc-id"><small>Order</small><b>' + id + '</b><span>Placed on ' + esc(ocDate(dt)) + (o.time ? ' · ' + esc(o.time) : '') + '</span></div>' + badge + '</div>' +
      '<div class="oc-status' + (bad ? ' bad' : warn ? ' warn' : done ? ' ok' : '') + '"><span class="oc-ic">' + ico(icon) + '</span><div><h3>' + (o.loading ? 'Checking the latest status' : esc(head[0])) + '</h3><p>' + (o.loading ? 'This takes a moment.' : esc(head[1]) + eta) + '</p></div></div>' +
      track + awb +
      (rows ? '<div class="oc-items">' + rows + '</div>' : '') +
      '<div class="oc-sum"><div><small>Total</small><b>' + money(o.total) + '</b></div><div><small>Payment</small>' + (o.loading ? '<b>–</b>' : payPill(o.payment_status)) + '</div><div class="oc-act">' + (opt.trackLink ? '<a class="btn secondary" href="/track?id=' + encodeURIComponent(o.order_id) + '&ph=' + ph + '">Track order</a>' : '') + '<a class="btn secondary" target="_blank" rel="noopener" href="' + inv + '">Invoice</a>' + (help ? '<a class="btn secondary" target="_blank" rel="noopener" href="' + help + '">Get help</a>' : '') + '</div></div>' +
      '<div class="ret"></div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.oc-copy'); if (!b) return; try { navigator.clipboard.writeText(b.dataset.copy); } catch (x) {} toast('Tracking number copied'); });
  function reviewLinks(list, itemsText, oid, ph) {
    if (typeof list === 'string') { try { list = JSON.parse(list || '[]'); } catch (e) { list = []; } }
    var ids = (list || []).map(function (x) { return x.id; });
    var bought = P.filter(function (pp) { return ids.indexOf(pp.id) > -1 || (!ids.length && String(itemsText || '').toLowerCase().indexOf(pp.title.toLowerCase()) > -1); });
    return bought.length ? '<div class="revlinks"><b>Bought it? Share your review</b>' + bought.map(function (pp) { return '<a class="btn secondary" href="' + purl(pp.id) + '?oid=' + encodeURIComponent(oid) + '&ph=' + encodeURIComponent(ph) + '#reviews">Review ' + esc(pp.title) + '</a>'; }).join('') + '</div>' : '';
  }
  /* return request (the order script checks the order is delivered and still inside the return window) */
  function returnBox(box, id, ph, d, onDone) {
    if (!box) return;
    if (!d || !d.can_return) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="retbar"><span>Not happy with it? You can ask for a return' + (d.return_until ? ' until <b>' + esc(d.return_until) + '</b>' : '') + '. <a class="link" href="/info/refund-policy/">Return policy</a></span><button class="btn secondary" type="button">Request a return</button></div>';
    $('button', box).onclick = function () {
      box.innerHTML = '<form class="retform"><h6>Request a return</h6><div class="field"><label>Reason</label><select name="why" required><option value="">Choose a reason</option><option>Damaged or leaking</option><option>Wrong item received</option><option>Not as described</option><option>Changed my mind</option><option>Other</option></select></div><div class="field"><label>Tell us more (optional)</label><textarea name="more" rows="2" maxlength="200"></textarea></div><div class="msg err"></div><div class="retact"><button class="btn" type="submit">Send request</button><button class="btn secondary" type="button" data-x>Cancel</button></div></form>';
      $('[data-x]', box).onclick = function () { returnBox(box, id, ph, d, onDone); };
      $('form', box).onsubmit = function (e) {
        e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)), m = $('.msg', box), b = $('button[type=submit]', box);
        b.disabled = true; b.textContent = 'Sending…'; m.textContent = '';
        fetch(S.order_webhook_url + '?action=return_request&order_id=' + encodeURIComponent(id) + '&phone=' + encodeURIComponent(ph) + '&reason=' + encodeURIComponent(f.why + (f.more ? ' – ' + f.more : '')) + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (r) {
          if (r && r.ok) { box.innerHTML = '<p class="retok">Return requested. We will review it and contact you about the next steps.</p>'; if (onDone) onDone(); return; }
          b.disabled = false; b.textContent = 'Send request';
          m.textContent = r && r.error === 'window_closed' ? 'Sorry, the return window for this order has closed.' : r && r.error === 'not_delivered' ? 'A return can be requested only after the order is delivered.' : 'Could not send the request. Please try again or contact us.';
        }).catch(function () { b.disabled = false; b.textContent = 'Send request'; m.textContent = 'Could not send the request. Please check your connection and try again.'; });
      };
    };
  }
  /* order tracking (looks the order up in the Google Sheet through the Apps Script web app) */
  function track() {
    warm();
    var el = $('#track-body'), last = store.get('orvish_track', {}), mine = store.get('orvish_orders', []), dp = saved('phone') || (mine[0] && mine[0].phone) || '';
    el.innerHTML = '<h1>Track your order</h1><p class="sub">Enter the email and phone number you used when ordering. We will show all your orders.</p><form id="tf" class="tf"><div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email" placeholder="you@example.com" value="' + esc(last.email || saved('email') || '') + '"></div><div class="field"><label>Phone number</label><input name="phone" type="tel" required autocomplete="tel" placeholder="10-digit mobile number" value="' + esc(last10(last.phone || dp)) + '"></div><button class="btn block" type="submit">Show my orders</button></form><div id="tres"></div>';
    /* one order card (status steps, items, payment, invoice, return, reviews) */
    function card(r, d, ph) {
      if (d.ph) ph = d.ph;
      r.innerHTML = '<article class="oc">' + orderCard(Object.assign({}, d, { ph: ph })) + '</article>';
      returnBox($('.ret', r), d.order_id, ph, d, function () { d.order_status = 'Return requested'; d.can_return = false; card(r, d, ph); });
    }
    function many(email, phone) {
      var r = $('#tres'), ph = last10(phone); if (!S.order_webhook_url) { r.innerHTML = '<p class="msg">Tracking is not available right now.</p>'; return; }
      if (ph.length !== 10) { r.innerHTML = '<p class="msg err">Please enter your 10-digit mobile number.</p>'; return; }
      store.set('orvish_track', { email: email, phone: ph }); r.innerHTML = '<p class="msg">Looking up your orders…</p>';
      fetch(S.order_webhook_url + '?action=track_list&email=' + encodeURIComponent(String(email).trim()) + '&phone=' + ph + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) {
        var l = (d && d.orders) || [];
        if (!l.length) { r.innerHTML = '<p class="msg err">We could not find any orders with this email and phone number. Please check both are the ones you used when ordering, or <a class="link" href="' + (waLink('Hi, I need help finding my order') || '/info/contact/') + '">contact us</a>.</p>'; return; }
        r.innerHTML = '<p class="msg">' + l.length + ' order' + (l.length === 1 ? '' : 's') + ' found.</p>' + l.map(function (o, i) { return '<div class="tone" data-i="' + i + '"></div>'; }).join('');
        l.forEach(function (o, i) { var b = $('.tone[data-i="' + i + '"]', r); card(b, o, ph); });
      }).catch(function () { r.innerHTML = '<p class="msg err">Could not load your orders right now. Please try again in a moment.</p>'; });
    }
    /* a direct link from an email or the account page (?id=…&ph=…) still opens that one order */
    function one(id, phone) {
      var r = $('#tres'); r.innerHTML = '<p class="msg">Looking up your order…</p>';
      fetch(S.order_webhook_url + '?action=track&order_id=' + encodeURIComponent(id.trim()) + '&phone=' + encodeURIComponent(phone) + '&_=' + Date.now()).then(function (x) { return x.json(); }).then(function (d) {
        if (!d || !d.found) { r.innerHTML = '<p class="msg">Enter your email and phone number above to see your orders.</p>'; return; }
        r.innerHTML = '<div class="tone"></div>'; card($('.tone', r), d, String(phone).replace(/\D/g, ''));
      }).catch(function () { r.innerHTML = '<p class="msg err">Could not load the status right now. Please try again in a moment.</p>'; });
    }
    $('#tf').addEventListener('submit', function (e) { e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)); many(f.email, f.phone); });
    var qid = qs.get('id'), qph = qs.get('ph') || '';
    if (qid && qph && S.order_webhook_url) one(qid, qph); else if (last.email && last.phone && S.order_webhook_url) many(last.email, last.phone);
  }

  function account() {
    warm();
    var el = $('#acct-body');
    if (!(S.firebase_config && S.firebase_config.apiKey)) { el.innerHTML = '<h1>My account</h1><p class="sub">Customer accounts are not switched on yet. You can still <a class="link" href="/track">track an order</a> with your order ID and phone number.</p>'; return; }
    /* show something at once: the login form for a visitor who was not logged in last time, otherwise a light skeleton; the real state replaces it when the login system is ready */
    var shown = '', known = store.get('orvish_acct', 0);
    var snap = null; try { snap = JSON.parse(localStorage.getItem('orvish_acct_snap') || 'null'); } catch (e) {}
    if (known && snap && snap.h) { el.classList.add('wide'); el.innerHTML = snap.h; el.classList.add('snap'); shown = 'wait'; }
    else if (known) { var sn = (saved('name') || '').trim().split(' ')[0]; el.classList.add('wide'); el.innerHTML = '<div class="acct-head"><div class="av">' + esc((sn || 'O').charAt(0).toUpperCase()) + '</div><div class="who"><h1>' + (sn ? 'Hello, ' + esc(sn) : 'My account') + '</h1><p>&nbsp;</p></div></div><p class="msg">Loading your orders…</p>'; shown = 'wait'; }
    else { loginForm(); shown = 'login'; }
    fbReady().then(function (f) {
      if (!f) { el.classList.remove('snap'); el.innerHTML = '<p class="msg err">Could not load accounts. Please refresh.</p>'; return; }
      f.auth.onAuthStateChanged(function (u) { store.set('orvish_acct', u ? 1 : 0); if (!u) { try { localStorage.removeItem('orvish_acct_snap'); } catch (e) {} el.classList.remove('snap'); } var nn = store.get('orvish_notify_next', null); if (u && nn && Date.now() - nn.t < 3600000 && nn.back) { location.href = nn.back; return; } var back = store.get('orvish_after_login', 0); if (u && back && Date.now() - back < 3600000 && cart.length) { store.set('orvish_after_login', 0); location.href = '/shop?checkout=1'; return; } if (u && back) store.set('orvish_after_login', 0); if (u) { shown = 'dash'; dash(u); } else if (shown !== 'login') { shown = 'login'; loginForm(); } else { shown = 'login'; } });
    });
    function W(fn) { return fbReady().then(function (f) { if (f) return fn(f); }); }
    function err(e) { var m = (e && e.code) || ''; return /wrong-password|invalid-credential|user-not-found/.test(m) ? 'Wrong email or password.' : /email-already/.test(m) ? 'An account with this email already exists. Please log in.' : /weak-password/.test(m) ? 'Password must be at least 6 characters.' : /popup/.test(m) ? 'Sign-in window was closed.' : /invalid-phone/.test(m) ? 'Please enter a valid mobile number with country code, e.g. +91 98765 43210.' : /invalid-verification-code|code-expired/.test(m) ? 'That code is wrong or expired. Please try again.' : /too-many-requests|quota/.test(m) ? 'Too many SMS codes requested. Please try again later or log in with email or Google.' : /operation-not-allowed|billing/.test(m) ? 'Phone login is not available right now. Please use email or Google.' : /unauthorized-domain/.test(m) ? 'This website address is not allowed yet in Firebase settings.' : (e && e.message) || 'Something went wrong.'; }
    function loginForm() {
      var mode = qs.get('signup') === '1' ? 'up' : 'in';
      function paint() {
        el.classList.remove('wide');
        el.innerHTML = '<div class="authcard"><h1>' + (mode === 'in' ? 'Welcome back' : 'Create your account') + '</h1><p class="sub">' + (mode === 'in' ? 'Log in to see your orders, track deliveries and check out faster.' : 'Save your address, track every order and check out faster.') + '</p>' + (function () { var nn = store.get('orvish_notify_next', null), np = nn && Date.now() - nn.t < 3600000 && findP(nn.pid); return np ? '<p class="msg" style="margin:-6px 0 14px">Log in or create an account and we will email you when <b>' + esc(np.title) + '</b> is back in stock.</p>' : ''; })() + (store.get('orvish_after_login', 0) && !store.get('orvish_notify_next', null) ? '<p class="msg" style="margin:-6px 0 14px">Your cart is saved. Log in or create an account and we will take you back to checkout. ' + (mode === 'in' ? 'New here? Choose <b>Create an account</b> below. ' : '') + 'Or <a class="link" href="/shop?checkout=1&guest=1">continue as a guest</a>.</p>' : '') + '<form id="af">' + (mode === 'up' ? '<div class="field"><label>Full name</label><input name="name" required autocomplete="name" value="' + esc(saved('name')) + '"></div>' : '') +
          '<div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email" value="' + esc(saved('email')) + '"></div><div class="field"><label>Password</label><input name="pw" type="password" required minlength="6" autocomplete="' + (mode === 'in' ? 'current-password' : 'new-password') + '"></div>' +
          '<button class="btn block" type="submit">' + (mode === 'in' ? 'Log in' : 'Create account') + '</button></form><div id="amsg" class="msg err"></div>' +
          (mode === 'in' ? '<p style="text-align:right;margin:6px 0"><button class="link lnk" id="forgot">Forgot password?</button></p>' : '') +
          '<div class="or"><span>or</span></div><button class="btn secondary block soc" id="gbtn"><svg class="sl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Continue with Google</button>' + (S.facebook_login ? '<button class="btn secondary block soc" id="fbtn" style="margin-top:8px"><svg class="sl" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 10-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0024 12z"/></svg>Continue with Facebook</button>' : '') + '<button class="btn secondary block" id="pbtn" style="margin-top:8px">Continue with phone number</button>' +
          '<p style="text-align:center;margin-top:18px">' + (mode === 'in' ? 'New customer? <button class="link lnk" id="sw">Create an account</button>' : 'Already have an account? <button class="link lnk" id="sw">Log in</button>') + '</p>' +
          '<p style="text-align:center"><a class="link" href="/track">Track an order without an account</a></p></div>';
        $('#sw').onclick = function () { mode = mode === 'in' ? 'up' : 'in'; paint(); };
        $('#af').onsubmit = function (e) {
          e.preventDefault(); var d = Object.fromEntries(new FormData(e.target)), m = $('#amsg'); m.textContent = '';
          W(function (f) { return mode === 'in' ? f.auth.signInWithEmailAndPassword(d.email, d.pw) : f.auth.createUserWithEmailAndPassword(d.email, d.pw).then(function (c) { return c.user.updateProfile({ displayName: d.name }); }); }).catch(function (x) { m.textContent = err(x); });
        };
        if ($('#fbtn')) $('#fbtn').onclick = function () { W(function (f) { var pr = new firebase.auth.FacebookAuthProvider(); pr.addScope('email'); return f.auth.signInWithPopup(pr); }).catch(function (x) { $('#amsg').textContent = /account-exists-with-different-credential/.test((x && x.code) || '') ? 'This email already has an account. Please log in with Google or your email and password.' : err(x); }); };
        $('#gbtn').onclick = function () { W(function (f) { return f.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }).catch(function (x) { $('#amsg').textContent = err(x); }); };
        $('#pbtn').onclick = phoneForm;
        var fg = $('#forgot'); if (fg) fg.onclick = function () { var em = $('#af').elements.email.value; if (!em) { $('#amsg').textContent = 'Type your email above first.'; return; } W(function (f) { return f.auth.sendPasswordResetEmail(em); }).then(function () { $('#amsg').className = 'msg'; $('#amsg').textContent = 'Password reset email sent. Check your inbox.'; }).catch(function (x) { $('#amsg').textContent = err(x); }); };
      }
      function phoneForm() {
        el.innerHTML = '<div class="authcard"><h1>Log in with phone</h1><p class="sub">We will send a 6-digit code by SMS.</p><form id="pf"><div class="field"><label>Mobile number</label><input name="phone" type="tel" required autocomplete="tel" placeholder="+91 98765 43210" value="+91 ' + esc(last10(saved('phone'))) + '"></div><div id="recap"></div><button class="btn block" type="submit" id="psend">Send code</button></form><div id="amsg" class="msg err"></div><p style="text-align:center;margin-top:18px"><button class="link lnk" id="back">Back to other login options</button></p></div>';
        $('#back').onclick = paint;
        var rv = null;
        $('#pf').onsubmit = function (e) {
          e.preventDefault(); var m = $('#amsg'); m.textContent = ''; var raw = e.target.elements.phone.value.trim(), dg = raw.replace(/\D/g, '');
          var num = raw.charAt(0) === '+' ? '+' + dg : (dg.length === 10 ? '+91' + dg : '+' + dg);
          var btn = $('#psend'); btn.disabled = true; btn.textContent = 'Sending…';
          try { if (!rv) rv = new (window.firebase.auth.RecaptchaVerifier)('recap', { size: 'invisible' }); } catch (x) { m.textContent = err(x); btn.disabled = false; btn.textContent = 'Send code'; return; }
          W(function (f) { return f.auth.signInWithPhoneNumber(num, rv); }).then(function (conf) {
            el.innerHTML = '<div class="authcard"><h1>Enter the code</h1><p class="sub">Sent to ' + esc(num) + '</p><form id="cf"><div class="field"><label>6-digit code</label><input name="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" style="letter-spacing:.4em;font-size:20px;text-align:center"></div><button class="btn block" type="submit">Verify and log in</button></form><div id="amsg" class="msg err"></div><p style="text-align:center;margin-top:18px"><button class="link lnk" id="back">Use a different number</button></p></div>';
            $('#back').onclick = phoneForm;
            $('#cf').onsubmit = function (ev) { ev.preventDefault(); $('#amsg').textContent = ''; conf.confirm(ev.target.elements.code.value.trim()).catch(function (x) { $('#amsg').textContent = err(x); }); };
          }).catch(function (x) { m.textContent = err(x); btn.disabled = false; btn.textContent = 'Send code'; try { rv.clear(); } catch (z) {} rv = null; $('#recap').innerHTML = ''; });
        };
      }
      paint();
    }
    function dash(u) {
      el.classList.add('wide');
      var nm = u.displayName || saved('name') || '', first = nm.trim().split(' ')[0];
      el.innerHTML = '<div class="acct-head"><div class="av">' + esc((nm || u.email || 'O').trim().charAt(0).toUpperCase()) + '</div><div class="who"><h1>' + (first ? 'Hello, ' + esc(first) : 'My account') + '</h1><p>' + esc([u.email, u.phoneNumber].filter(Boolean).join(' · ')) + '</p></div><button class="btn secondary" id="lo">Log out</button></div>' +
        '<div class="acct-tabs"><button class="on" data-tab="orders">My orders</button><button data-tab="details">Address &amp; details</button>' + (S.referral && S.referral.enabled ? '<button data-tab="refer">Refer &amp; earn</button>' : '') + '</div><div id="tab-orders"><p class="msg">Loading your orders…</p></div><div id="tab-details" hidden></div><div id="tab-refer" hidden>' + (refHTML(saved('phone') || u.phoneNumber || '') || '<div class="refbox"><b>Your referral code</b><p>Save your phone number in Address &amp; details and your personal code appears here.</p></div>') + '</div>';
      $('#lo').onclick = function () { el.classList.remove('wide'); try { localStorage.removeItem('orvish_acct_snap'); } catch (e) {} FB.auth.signOut(); };
      $$('.acct-tabs button', el).forEach(function (b) { b.onclick = function () { $$('.acct-tabs button', el).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#tab-orders').hidden = b.dataset.tab !== 'orders'; $('#tab-details').hidden = b.dataset.tab !== 'details'; if ($('#tab-refer')) $('#tab-refer').hidden = b.dataset.tab !== 'refer'; }; });
      /* saved address and contact details */
      function drawDetails() {
        var g = function (k) { return esc(saved(k)); };
        $('#tab-details').innerHTML = '<form id="df" class="acct-card"><h3>Delivery details</h3><p class="sub">We fill these in for you at checkout, so you never have to type them again.</p>' +
          '<p class="fsec">Contact</p><div class="two ph2"><div class="field"><label>Full name</label><input name="name" autocomplete="name" value="' + (g('name') || esc(u.displayName || '')) + '"></div><div class="field"><label>Phone</label>' + phoneField(saved('phone') || u.phoneNumber || '', false) + '</div></div>' +
          '<div class="field"><label>Email</label><input name="email" type="email" autocomplete="email" value="' + esc(u.email || saved('email')) + '"' + (u.email ? ' readonly' : '') + '></div>' +
          '<p class="fsec">Delivery address</p><div class="locbtns"><button type="button" class="btn secondary" id="df-here">' + ico('locate') + 'Use my current location</button><button type="button" class="btn secondary" id="df-map">' + ico('pin') + 'Choose on map</button></div><input type="hidden" name="loc" value="' + g('loc') + '">' +
          '<div class="field"><label>Flat / house no. and building</label><input name="house" maxlength="80" autocomplete="address-line1" placeholder="e.g. Flat 4B, Sunrise Apartments" value="' + g('house') + '"></div>' +
          '<div class="field"><label>Street, area and landmark</label><textarea name="address" rows="2" autocomplete="address-line2" placeholder="Street, locality, nearby landmark">' + g('address') + '</textarea></div>' +
          '<div class="two"><div class="field"><label>City</label><input name="city" value="' + g('city') + '"></div><div class="field"><label>PIN code</label><input name="pin" pattern="[0-9]{6}" inputmode="numeric" value="' + g('pin') + '"></div></div>' +
          '<div class="msg" id="dmsg"></div><button class="btn" type="submit">Save details</button>' +
          (!saved('address') && GUEST_NEED_PHONE ? '<p class="msg" style="margin-top:14px">Ordered with us before as a guest? Type the phone number you used in the Phone box above and press <button type="button" class="link lnk" id="df-load">Load my address</button>.</p>' : '') + '</form>';
        var dfm = $('#df'), dset = function (pl) { if (pl.address) dfm.address.value = pl.address; if (pl.city) dfm.city.value = pl.city; if (pl.pin) dfm.pin.value = pl.pin; dfm.loc.value = pl.loc || ''; };
        if ($('#df-load')) $('#df-load').onclick = function () { var m = $('#dmsg'), ph = last10(dfm.phone.value); if (ph.length !== 10) { m.className = 'msg err'; m.textContent = 'Type your 10-digit phone number first.'; return; } m.className = 'msg'; m.textContent = 'Looking for your address…'; guestDetails(ph).then(function () { if (saved('address')) { drawDetails(); $('#dmsg').textContent = 'Your address from your earlier order is filled in.'; } else { m.className = 'msg err'; m.textContent = 'No order found with this email and phone number.'; } }); };
        $('#df-here').onclick = function () { pickLocation(dset, true); }; $('#df-map').onclick = function () { pickLocation(dset, false); };
        $('#df').onsubmit = function (e) {
          e.preventDefault(); var m = $('#dmsg'), b = $('#df button[type=submit]'); b.disabled = true; m.className = 'msg'; m.textContent = 'Saving…';
          var fd = Object.fromEntries(new FormData(e.target)); fd.phone = fullPhone(fd.phone);
          saveProfile(fd).then(function (ok) { b.disabled = false; m.className = ok ? 'msg' : 'msg err'; m.textContent = ok ? 'Saved. These details will be filled in at checkout.' : 'Saved on this device only. We could not save to your account right now.'; });
        };
      }
      var profP = loadProfile().then(function () { drawDetails(); var had = saved('address'); return GUEST_P.then(function () { if (!had && (saved('address') || GUEST_NEED_PHONE) && $('#tab-details') && !($('#df') && $('#df').contains(document.activeElement))) drawDetails(); }); });
      /* orders: shown at once from the copy saved on this device, then refreshed in the background with one request */
      var ck = 'orvish_acct_' + u.uid, mem = store.get(ck, null) || { orders: null, status: {} }, box = $('#tab-orders');
      function paint(c, x, d) {
        var v = Object.assign({}, x, d && d.found ? d : { loading: !d }, { ph: x.phone, created: x.created });
        if (x.items_detail && x.items_detail.length) v.items_json = x.items_detail;
        c.innerHTML = orderCard(v); el.classList.remove('snap');
        clearTimeout(paint.t); paint.t = setTimeout(function () { try { localStorage.setItem('orvish_acct_snap', JSON.stringify({ u: u.uid, h: el.innerHTML.length < 200000 ? el.innerHTML : '' })); } catch (e) {} }, 400);
        if (d && d.found) returnBox($('.ret', c), x.order_id, x.phone, d, function () { d.order_status = 'Return requested'; d.can_return = false; mem.status[x.order_id] = d; store.set(ck, mem); paint(c, x, d); });
      }
      function show(o) {
        if (!o.length) { box.innerHTML = '<div class="acct-card acct-empty"><h3>No orders yet</h3><p class="sub">Your orders appear here with their live status, including orders placed as a guest with this email and phone number.</p><a class="btn" href="/shop">Start shopping</a></div>'; return; }
        box.innerHTML = o.map(function (x) { return '<article class="oc" data-id="' + esc(x.order_id) + '"></article>'; }).join('');
        $$('.oc', box).forEach(function (c, n) { paint(c, o[n], mem.status[o[n].order_id] || null); });
      }
      function refresh(o) {
        if (!o.length) return;
        var set = function (n, d) { mem.status[o[n].order_id] = d; var c = $$('.oc', box).filter(function (x) { return x.dataset.id === o[n].order_id; })[0]; if (c) paint(c, o[n], d); };
        var one = function (n) { return fetch(S.order_webhook_url + '?action=track&order_id=' + encodeURIComponent(o[n].order_id) + '&phone=' + encodeURIComponent(o[n].phone) + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) { set(n, d); }).catch(function () { if (!mem.status[o[n].order_id]) set(n, { found: false }); }); };
        if (!S.order_webhook_url) { o.forEach(function (x, n) { set(n, { found: false }); }); return; }
        var list = o.slice(0, 25);
        fetch(S.order_webhook_url + '?action=track_many&orders=' + encodeURIComponent(list.map(function (x) { return x.order_id + ':' + x.phone; }).join(',')) + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
          if (!d || !d.orders) return Promise.all(list.map(function (x, n) { return one(n); }));   /* older order script: ask one by one */
          list.forEach(function (x, n) { set(n, d.orders[x.order_id] || { found: false }); });
        }).catch(function () { list.forEach(function (x, n) { if (!mem.status[x.order_id]) set(n, { found: false }); }); }).then(function () { store.set(ck, mem); });
      }
      if (mem.orders) show(mem.orders); else box.innerHTML = '<div class="ocard sk"><i></i><i></i><i></i></div>';
      FB.db.collection('orders').where('uid', '==', u.uid).get().then(function (q) {
        var o = q.docs.map(function (d) { return d.data(); }), byNew = function (a, b) { return b.created - a.created; };
        o.sort(byNew);
        /* show the account's orders at once and ask for their status (one request) */
        if (!mem.orders || JSON.stringify(mem.orders) !== JSON.stringify(o)) { mem.orders = o; show(o); }
        store.set(ck, mem); refresh(o);
        /* at the same time: orders placed as a guest with this same email and phone come with their status in one request */
        profP.then(function () {
          var ph = last10(saved('phone') || u.phoneNumber || ''), em = String(u.email || '').trim().toLowerCase();
          if (!(em && ph.length === 10 && S.order_webhook_url)) return;
          return fetch(S.order_webhook_url + '?action=track_list&email=' + encodeURIComponent(em) + '&phone=' + ph + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var have = {}, add = []; o.forEach(function (x) { have[x.order_id] = 1; });
            ((d && d.orders) || []).forEach(function (g) { if (!g.order_id || have[g.order_id]) return; var x = { uid: u.uid, order_id: g.order_id, phone: g.ph || ph, items: g.items || '', total: Number(g.total) || 0, created: Date.parse(String(g.date || '').replace(/^(\d{4}-\d\d-\d\d)$/, '$1T12:00:00')) || Date.now() };
              add.push(x); mem.status[g.order_id] = g; try { FB.db.collection('orders').doc(x.order_id).set(x).catch(function () {}); } catch (e) {} });
            if (!add.length) return;
            o = o.concat(add).sort(byNew); mem.orders = o; store.set(ck, mem); show(o);
          });
        }).catch(function () {});
      }).catch(function () { if (!mem.orders) box.innerHTML = '<p class="msg err">Could not load your orders. Please refresh.</p>'; });
    }
  }

  /* Deals: tags on products, a Deals menu and page, optional price drop. Set in Admin > Deals (data/deals.json) */
  var DEALS = { list: [], menu: 'Deals', title: 'Deals' };
  function dealTime(d, end) { if (!d) return null; var t = new Date(String(d).slice(0, 10) + (end ? 'T23:59:59+05:30' : 'T00:00:00+05:30')).getTime(); return isNaN(t) ? null : t; }
  function dealPrep(cfg) {
    DEALS = { list: [], menu: (cfg && cfg.menu_label) || 'Deals', title: (cfg && cfg.page_title) || 'Deals' };
    if (!cfg || cfg.enabled === false) return;
    var now = Date.now();
    (cfg.deals || []).forEach(function (d) {
      if (!d || d.enabled === false || !d.name) return;
      var s = dealTime(d.start, false), e = dealTime(d.end, true), live = !s || now >= s;
      if (e && now > e) return;
      if (!live && d.show_upcoming === false) return;
      var ids = d.all_products ? P.map(function (p) { return p.id; }) : (d.products || []);
      if (!ids.length) return;
      DEALS.list.push({ name: d.name, badge: d.badge || d.name, live: live, start: d.start ? String(d.start).slice(0, 10) : '', end: d.end ? String(d.end).slice(0, 10) : '', percent: Number(d.percent_off) || 0, ids: ids, text: d.description || '' });
    });
  }
  function dealApply() {
    P.forEach(function (p) {
      var best = null;
      DEALS.list.forEach(function (d) {
        if (d.ids.indexOf(p.id) < 0) return;
        if (!best || (d.live && !best.live) || (d.live === best.live && d.percent > best.percent)) best = d;
      });
      if (!best) return;
      p._deal = best;
      if (best.live && best.percent > 0) {
        var orig = Number(p.price) || 0;
        p.compare_at_price = Math.max(Number(p.compare_at_price) || 0, orig); p.price = Math.round(orig * (100 - best.percent) / 100);
        (p.variants || []).forEach(function (v) { if (v.price != null && v.price !== '') { var vo = Number(v.price); v.compare_at_price = Math.max(Number(v.compare_at_price) || 0, vo); v.price = Math.round(vo * (100 - best.percent) / 100); } });
      }
    });
  }
  function dealMenu() {
    if (!DEALS.list.length || (S.menu || []).some(function (m) { return /deals=1/.test(m.url || ''); })) return;
    S.menu = (S.menu || []).slice(); S.menu.splice(Math.min(1, S.menu.length), 0, { label: DEALS.menu, url: '/shop?deals=1', children: [], deal: true });
  }
  function dealBar(p) { var d = p._deal; return d ? '<div class="dealbar"><b>' + esc(d.badge) + '</b></div>' : ''; }
  function dealsInfo() { var l = DEALS.list.filter(function (d) { return d.text; }); return l.length ? '<div class="dealsinfo">' + l.map(function (d) { return '<div class="di"><b>' + esc(d.name) + '</b><p>' + esc(d.text) + '</p></div>'; }).join('') + '</div>' : ''; }

  /* "Customers also bought": the product plus two suggestions, tick what you want and add them all together */
  function fbtLabel(p) { var v = vs(p), f = v && v.filter(function (x) { return x.in_stock !== false; })[0]; return f ? f.label : ''; }
  function fbtPick(p) {
    var chosen = (p.bought_with || []).filter(function (i) { return i !== p.id; }).map(findP).filter(function (x) { return x && inStock(x); });
    if ((p.bought_with || []).length) return chosen.slice(0, 2);
    var rest = P.filter(function (x) { return x.id !== p.id && inStock(x); }), sc = function (x) { return (x.gender && x.gender === p.gender ? 3 : x.gender === 'unisex' || p.gender === 'unisex' ? 1 : 0) + (x.best_seller ? 1 : 0); };
    return rest.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return sc(b.x) - sc(a.x) || a.i - b.i; }).map(function (o) { return o.x; }).slice(0, 2);
  }
  function fbt(p, getCur) {
    if (p.hide_bought_with) return;
    var items = (inStock(p, getCur()) ? [p] : []).concat(fbtPick(p));
    if (items.length < 2) return;
    var host = $('#reviews'); if (!host) return;
    var price = function (x) { return unit({ id: x.id, v: x.id === p.id ? getCur() : fbtLabel(x), q: 1 }).price; };
    host.insertAdjacentHTML('beforebegin', '<section class="fbt" id="fbt"><h3>Customers also bought</h3><div class="fbt-in"><div class="fbt-row">' + items.map(function (x, i) {
      return (i ? '<span class="fbt-plus">+</span>' : '') + '<label class="fbt-it"><input type="checkbox" checked data-id="' + esc(x.id) + '" aria-label="Include ' + esc(x.title) + '"><a class="fbt-img" href="' + purl(x.id) + '"><img loading="lazy" ' + oa(x.images[0], 400, '170px', [400]) + ' alt="' + esc(x.title) + '"></a>' + (x.brand ? '<small>' + esc(x.brand) + '</small>' : '') + '<a class="t" href="' + purl(x.id) + '">' + esc(x.title) + '</a><b>' + money(price(x)) + '</b></label>';
    }).join('') + '</div><div class="fbt-sum"><div>Total Price: <b id="fbt-t"></b></div><button class="btn" id="fbt-add" type="button"></button></div></div></section>');
    function upd() { var on = $$('#fbt input:checked'), t = 0; on.forEach(function (c) { var x = findP(c.dataset.id); if (x) t += price(x); }); $('#fbt-t').textContent = money(t); var b = $('#fbt-add'); b.disabled = !on.length; b.innerHTML = ico('bag') + (on.length ? 'Add ' + on.length + (on.length === 1 ? ' item' : ' items') + ' to cart' : 'Select an item'); }
    $$('#fbt input').forEach(function (c) { c.addEventListener('change', upd); });
    $('#fbt-add').onclick = function () { $$('#fbt input:checked').forEach(function (c) { var x = findP(c.dataset.id); if (x) addToCart(x.id, 1, x.id === p.id ? getCur() : fbtLabel(x)); }); openCart(true); };
    upd();
  }

  /* boot */
  Promise.all([fetchJSON('/data/site.json'), fetchJSON('/data/products.json'), fetchJSON('/data/pages.json'), fetchJSON('/data/home.json'), fetchJSON('/data/nav.json'), fetchJSON('/data/commerce.json'), fetchJSON('/data/deals.json').catch(function () { return {}; }), (document.body.dataset.page === 'home' ? fetchJSON('/data/film.json') : Promise.resolve({})).catch(function () { return {}; })]).then(function (r) {
    S = Object.assign({}, r[0], r[3], r[4], r[5]); P = (r[1].products || []).filter(function (p) { return !p.hidden; }).map(function (p) { p.images = (p.images && p.images.length) ? p.images : ['/images/perfume-1.svg']; if (S.bundles_enabled !== true) p.bundles = []; return p; }); PAGES = r[2].pages || []; FILM = r[7] || {}; try { dealPrep(r[6] || {}); dealApply(); dealMenu(); } catch (e) {}
    cart = store.get('orvish_cart', []).map(function (l) { return { id: l.id, v: l.v || '', q: l.q }; });
    [2500, 8000].forEach(function (ms) { setTimeout(function () { (S.discount_codes || []).filter(usedUp).slice(0, 4).forEach(function (d) { recheckUsed(d, function (free) { if (free) { try { renderCart(); } catch (e) {} try { onCoupon(); } catch (e2) {} } }); }); }, ms); });   /* a coupon the owner has opened again */
    S.discount_codes = (S.discount_codes || []).concat(store.get('orvish_dyn', []));
    P.forEach(function (p) { p._manual_off = p.in_stock === false; });
    (function () { var c = store.get('orvish_stock', null); if (c && Date.now() - c.t < 86400000) { STOCK = c.d; P.forEach(function (p) { var l = stockLeft(p.id); if (l != null && l <= 0 && p.stock != null && p.stock !== '') p.in_stock = false; }); } })();
    applyTheme(); metaInit(); shell(); events();
    var pg = document.body.dataset.page; ({ home: home, shop: shop, product: product, page: page, track: track, account: account }[pg] || function () {})(); railNav();
    $$('a[href^="/page?p="]').forEach(function (a) { a.setAttribute('href', '/info/' + a.getAttribute('href').slice(8).split('&')[0] + '/'); });   /* menu and footer links go to the real info pages */
    if (qs.get('guest') === '1') store.set('orvish_guest', Date.now());
    (function () { var nn = store.get('orvish_notify_next', null); if (!nn) return; if (Date.now() - nn.t > 3600000) { store.set('orvish_notify_next', null); return; } if (document.body.dataset.page === 'account') return;
      fbReady().then(function () { var em = USER && String(USER.email || saved('email') || '').trim(); if (!em) return; store.set('orvish_notify_next', null); notifySave(nn.pid, em); }); })();
    if (qs.get('checkout') === '1' && cart.length) { try { history.replaceState(null, '', location.pathname); } catch (e) {} fbReady().then(function () { setTimeout(openCheckout, 300); }); }
    document.body.classList.add('ready'); stockNote(); setTimeout(loadStock, 600); logVisit('view', document.body.dataset.page === 'product' ? pageId() : '');
    if (document.body.dataset.page !== 'product') loadReviews().then(fillRatings);
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .08 }); $$('main .section, .services, .tile, .faq, .bigmq').forEach(function (e) { e.classList.add('rv'); io.observe(e); }); }
    if (S.firebase_config && S.firebase_config.apiKey && document.body.dataset.page !== 'account') { var startFb = function () { fbReady(); }; if (document.readyState === 'complete') setTimeout(startFb, 1200); else window.addEventListener('load', function () { setTimeout(startFb, 1200); }); }
  }).catch(function (e) { document.body.innerHTML = '<p style="padding:40px;font-family:sans-serif">Could not load store data. Please refresh. (' + esc(e.message) + ')</p>'; });
})();
