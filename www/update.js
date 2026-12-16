// Live updates for the Android app.
// The APK carries a copy of the game so it works offline. When the phone is
// online, the app asks the GitHub Pages site which version is live; if it is
// newer than the bundled copy, the app switches to the live game. Nothing
// happens in a normal browser or when offline.
// While this check runs, a cover set up in index.html's <head> hides the
// bundled page; vfBootDone() lifts it when the bundled copy is the one to show.
(function () {
  var LIVE = 'https://vipindevaraj94-web.github.io/Driving-App/';
  function done() { if (window.vfBootDone) window.vfBootDone(); }
  if (!window.Capacitor || location.hostname !== 'localhost') { done(); return; }
  function get(url, ms) {
    var c = new AbortController();
    var t = setTimeout(function () { c.abort(); }, ms);
    return fetch(url, { cache: 'no-store', signal: c.signal })
      .then(function (r) { clearTimeout(t); return r.ok ? r.json() : null; })
      .catch(function () { clearTimeout(t); return null; });
  }
  if (navigator.onLine === false) { done(); return; }
  Promise.all([get('version.json', 1500), get(LIVE + 'version.json', 4000)]).then(function (v) {
    var mine = v[0] && v[0].sha, live = v[1] && v[1].sha;
    if (live && live !== mine) { window.vfLeaving = true; location.replace(LIVE + '?app'); }
    else done();
  }, done);
})();
