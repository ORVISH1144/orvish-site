/* ORVISH: keeps photos, fonts and the page script on the phone after the first visit, so the next visits open fast.
   Photos are shown from the phone at once and quietly refreshed in the background (a changed photo shows on the next visit).
   Pages, prices (data files), the admin and the order system always come from the internet. */
var C = 'orvish-v1', MAX = 250;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== C; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
function trim() { caches.open(C).then(function (c) { c.keys().then(function (k) { if (k.length > MAX) k.slice(0, k.length - MAX).forEach(function (r) { c.delete(r); }); }); }); }
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url), same = u.origin === location.origin;
  if (same && /^\/admin\//.test(u.pathname)) return;
  var photo = same && /^\/images\//.test(u.pathname) && !/[?&]_=/.test(u.search);
  var fixed = (same && /^\/(js|css)\//.test(u.pathname) && /[?&]v=/.test(u.search)) || u.host === 'fonts.gstatic.com' || (u.host === 'www.gstatic.com' && /\/firebasejs\/\d/.test(u.pathname));
  if (!photo && !fixed) return;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(r).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) { c.put(r, res.clone()); trim(); } return res; });
      if (hit) { if (photo) e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  }));
});
