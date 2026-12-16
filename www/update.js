// Live updates for the Android app.
// The APK carries a copy of the game so it works offline. When the phone is
// online, the app asks the GitHub Pages site which version is live; if it is
// newer than the bundled copy, the app switches to the live game. Nothing
// happens in a normal browser or when offline.
(function () {
  var LIVE = 'https://vipindevaraj94-web.github.io/Driving-App/';
  if (!window.Capacitor || location.hostname !== 'localhost') return;
  function get(url, ms) {
    var c = new AbortController();
    var t = setTimeout(function () { c.abort(); }, ms);
    return fetch(url, { cache: 'no-store', signal: c.signal })
      .then(function (r) { clearTimeout(t); return r.ok ? r.json() : null; })
      .catch(function () { clearTimeout(t); return null; });
  }
  Promise.all([get('version.json', 1500), get(LIVE + 'version.json', 4000)]).then(function (v) {
    var mine = v[0] && v[0].sha, live = v[1] && v[1].sha;
    if (live && live !== mine) location.replace(LIVE + '?app');
  });
})();
