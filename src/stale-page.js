// Inlined into the <head> of every page by vite.config.ts, before anything else loads.
//
// Every deploy gives the built files new names and removes the old ones. A browser that still holds the
// previous HTML (GitHub Pages lets it be cached for 10 minutes, and a tab can stay open for days) then asks
// for files that are gone and shows a blank page. When a built file fails to load, ask the server for this
// page again: if it now points at different files there was an update, so reload once. If it doesn't, reloading
// can't help, so say so instead of leaving the page blank.
;(function () {
  var KEY = 'stale-page-reload'
  var checking = false

  function explain() {
    var root = document.getElementById('root')
    if (!root || root.childElementCount) return
    var p = document.createElement('p')
    p.style.cssText = 'max-width:34em;margin:20vh auto;padding:0 24px;font:18px/1.6 system-ui,sans-serif;color:#e8ecf8'
    p.textContent = "This page didn't load properly. Please refresh, or find me at github.com/Keen2640."
    root.appendChild(p)
    document.documentElement.style.background = '#0a0e1a'
  }

  function check(path) {
    if (checking || !path) return
    checking = true
    fetch(location.pathname, { cache: 'reload' })
      .then(function (r) {
        return r.ok ? r.text() : null
      })
      .then(function (html) {
        var last = Number(sessionStorage.getItem(KEY)) || 0
        if (html && html.indexOf(path) < 0 && Date.now() - last > 30000) {
          sessionStorage.setItem(KEY, String(Date.now()))
          location.reload()
          return
        }
        checking = false
        explain()
      })
      .catch(function () {
        checking = false
        explain()
      })
  }

  addEventListener(
    'error',
    function (e) {
      var el = e.target
      if (!el || (el.tagName !== 'SCRIPT' && el.tagName !== 'LINK')) return
      var url = new URL(el.src || el.href, location.href)
      if (url.origin === location.origin && url.pathname.indexOf('/assets/') >= 0) check(url.pathname)
    },
    true,
  )

  // A tab left open across an update: a part that loads on demand (hand tracking) is gone
  addEventListener('vite:preloadError', function () {
    var main = document.querySelector('script[type=module][src*="/assets/"]')
    if (main) check(new URL(main.src).pathname)
  })
})()
