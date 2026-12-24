/* =====================================================================
   Cartel Navidad 2027 · Analítica ligera (sin cuentas ni cookies de terceros)
   - Almacén: página JSON en Telegraph (gratis, sin registro)
   - Geolocalización: ipwho.is por IP (no se guarda la IP)
   - Datos: visitas, visitantes únicos (localStorage), ciudades, países,
     horas locales, dispositivos y últimas visitas.
   ===================================================================== */
(function () {
  'use strict';

  var CFG = {
    path: 'Estadisticas-Cartel-Navidad-2027-12-24',
    token: 'd62ce965cba36b69a0c17d7af2a3e24c6ba0c521ab83a15ef314104796da',
    title: 'Estadisticas Cartel Navidad 2027',
    author: 'Cartel Navidad 2027',
    site: 'https://malabo1990.github.io/cartel-navidad-2027/'
  };

  function emptyStats() {
    return { v: 1, total: 0, unique: 0, days: {}, hours: {}, cities: {}, countries: {}, devices: {}, flags: {}, recent: [], updated: null };
  }

  function fetchStats() {
    return fetch('https://api.telegra.ph/getPage/' + encodeURIComponent(CFG.path) + '?return_content=true', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error('Telegraph: ' + ((j && j.error) || 'error'));
        var node = j.result && j.result.content && j.result.content[0];
        var txt = node && node.children && node.children[0];
        var data = {};
        try {
          data = txt ? JSON.parse(typeof txt === 'string' ? txt : (txt.text || '{}')) : {};
        } catch (e) { data = {}; }
        var s = emptyStats();
        for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) s[k] = data[k];
        if (!Array.isArray(s.recent)) s.recent = [];
        return s;
      });
  }

  function saveStats(stats) {
    stats.updated = new Date().toISOString();
    var content = JSON.stringify([{ tag: 'p', children: [JSON.stringify(stats)] }]);
    var body = new URLSearchParams();
    body.set('access_token', CFG.token);
    body.set('path', CFG.path);
    body.set('title', CFG.title);
    body.set('author_name', CFG.author);
    body.set('content', content);
    return fetch('https://api.telegra.ph/editPage', { method: 'POST', body: body })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error('Telegraph: ' + ((j && j.error) || 'error'));
        return stats;
      });
  }

  function getGeo() {
    return fetch('https://ipwho.is/', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (g) {
        if (!g || !g.success) return null;
        var cName = g.country || '';
        try {
          if (g.country_code && Intl.DisplayNames) {
            var dn = new Intl.DisplayNames(['es'], { type: 'region' });
            var loc = dn.of(g.country_code);
            if (loc && loc !== g.country_code) cName = loc;
          }
        } catch (e) {}
        return {
          ip: g.ip,
          city: g.city || '',
          region: g.region || '',
          country: cName,
          cc: g.country_code || '',
          flag: (g.flag && g.flag.emoji) || '',
          tz: (g.timezone && g.timezone.id) || '',
          utc: (g.timezone && g.timezone.utc) || ''
        };
      })
      .catch(function () { return null; });
  }

  function deviceType() {
    var ua = navigator.userAgent || '';
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet';
    if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'tablet';
    if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return 'tablet';
    if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 'mobile';
    return 'desktop';
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function localParts(d) {
    return {
      date: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
      time: pad(d.getHours()) + ':' + pad(d.getMinutes()),
      hour: String(d.getHours())
    };
  }

  function isUnique() {
    try {
      if (localStorage.getItem('cn2027_v1')) return false;
      localStorage.setItem('cn2027_v1', '1');
      return true;
    } catch (e) { return false; }
  }

  function bump(s, geo, uniq) {
    var now = new Date();
    var lp = localParts(now);
    var city = geo && geo.city ? geo.city : 'Desconocida';
    var country = geo && geo.country ? geo.country : 'Desconocido';
    var flag = (geo && geo.flag) || '';
    var dev = deviceType();
    var cityKey = city + ', ' + country;

    s.total = (Number(s.total) || 0) + 1;
    if (uniq) s.unique = (Number(s.unique) || 0) + 1;
    s.days[lp.date] = (Number(s.days[lp.date]) || 0) + 1;
    s.hours[lp.hour] = (Number(s.hours[lp.hour]) || 0) + 1;
    s.cities[cityKey] = (Number(s.cities[cityKey]) || 0) + 1;
    s.countries[country] = (Number(s.countries[country]) || 0) + 1;
    s.devices[dev] = (Number(s.devices[dev]) || 0) + 1;
    if (flag && country) s.flags[country] = flag;

    s.recent.unshift({
      city: city, country: country, flag: flag,
      hour: lp.hour, time: lp.time, date: lp.date,
      tz: (geo && geo.tz) || '', device: dev
    });
    if (s.recent.length > 30) s.recent.length = 30;
    return s;
  }

  function track() {
    var uniq = isUnique();
    return getGeo().then(function (geo) {
      return fetchStats().then(function (s) {
        bump(s, geo, uniq);
        return saveStats(s);
      }).catch(function () {
        // reintento único releyendo por si hubo edición concurrente
        return fetchStats().then(function (s2) {
          bump(s2, geo, false);
          return saveStats(s2);
        });
      });
    });
  }

  /* ---------- Badge flotante con enlace a estadísticas ---------- */
  function ensureBadge() {
    if (document.getElementById('cn-stats-badge')) return document.getElementById('cn-stats-badge');
    if (!document.getElementById('cn-stats-style')) {
      var st = document.createElement('style');
      st.id = 'cn-stats-style';
      st.textContent =
        '#cn-stats-badge{position:fixed;right:12px;bottom:10px;z-index:99999;display:inline-flex;align-items:center;gap:6px;' +
        'font:700 11.5px/1 Montserrat,system-ui,-apple-system,Segoe UI,sans-serif;letter-spacing:.04em;color:#ffe6b0;text-decoration:none;' +
        'background:rgba(34,4,11,.78);border:1px solid rgba(255,224,166,.5);padding:7px 12px;border-radius:999px;' +
        'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:.9;' +
        'transition:opacity .2s,transform .2s;cursor:pointer}' +
        '#cn-stats-badge:hover{opacity:1;transform:translateY(-1px)}' +
        '#cn-stats-badge b{color:#fff3d6;font-weight:800}' +
        '@media(max-width:520px){#cn-stats-badge{right:8px;bottom:8px;font-size:10px;padding:6px 9px}}';
      document.head.appendChild(st);
    }
    var a = document.createElement('a');
    a.id = 'cn-stats-badge';
    a.href = 'estadisticas.html';
    a.title = 'Ver estadísticas de visitas del cartel';
    a.setAttribute('aria-label', 'Ver estadísticas de visitas del cartel');
    a.innerHTML = '📊 <span>Estadísticas</span>';
    document.body.appendChild(a);
    return a;
  }

  function updateBadge(stats) {
    var a = document.getElementById('cn-stats-badge');
    if (!a || !stats) return;
    var nn = Number(stats.total) || 0;
    a.innerHTML = '👁 <b>' + nn + '</b> <span>' + (nn === 1 ? 'visita' : 'visitas') + '</span> · 📊';
  }

  window.CNStats = {
    CFG: CFG,
    fetchStats: fetchStats,
    saveStats: saveStats,
    getGeo: getGeo,
    track: track,
    deviceType: deviceType,
    localParts: localParts,
    emptyStats: emptyStats,
    updateBadge: updateBadge
  };

  /* ---------- Auto-arranque en el cartel ---------- */
  if (!window.CN_NO_TRACK) {
    var start = function () {
      ensureBadge();
      track().then(updateBadge).catch(function () { /* silencioso */ });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})();
