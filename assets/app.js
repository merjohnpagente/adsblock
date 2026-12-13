(function () {
  'use strict'
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  var root = document.documentElement
  root.classList.add('js')

  // ---- The same rules the app ships with (built-in list and always-allowed hosts).
  var BLOCK = ['doubleclick.net', 'googleadservices.com', 'googlesyndication.com', 'adservice.google.com',
    'adsrvr.org', 'adnxs.com', 'amazon-adsystem.com', 'applovin.com', 'unityads.unity3d.com', 'vungle.com',
    'chartboost.com', 'inmobi.com', 'ironsrc.com', 'mopub.com', 'moatads.com', 'ads-twitter.com',
    'appsflyer.com', 'adjust.com', 'branch.io', 'scorecardresearch.com', 'quantserve.com', 'google-analytics.com']
  var ALLOW = ['youtube.com', 'youtu.be', 'youtube-nocookie.com', 'ytimg.com', 'yt3.ggpht.com',
    'yt3.googleusercontent.com', 'googlevideo.com', 'youtubei.googleapis.com', 'accounts.google.com',
    'www.google.com', 'play.google.com', 'gstatic.com', 'googleusercontent.com', 'googleapis.com',
    'ggpht.com', 'gvt1.com', 'gvt2.com']

  function match(list, d) {
    for (var i = 0; i < list.length; i++) if (d === list[i] || d.endsWith('.' + list[i])) return list[i]
    return null
  }
  function check(raw) {
    var d = String(raw).trim().toLowerCase().replace(/^[a-z]+:\/\//, '').split(/[\/?#:]/)[0].replace(/\.$/, '')
    if (!d || d.indexOf('.') < 1) return null
    var a = match(ALLOW, d)
    if (a) return { d: d, v: 'allowed', rule: a, why: 'matches an always-allowed host, so YouTube and Google sign-in keep working.' }
    var b = match(BLOCK, d)
    if (b) return { d: d, v: 'blocked', rule: b, why: 'is on the built-in blocklist. The app answers with nothing, so the ad never loads.' }
    return { d: d, v: 'allowed', rule: null, why: 'is not on the built-in list, so it is forwarded to 1.1.1.1. Import a hosts list in the app to block more.' }
  }

  // ---- Hero ledger
  var SAMPLE = ['googleads.g.doubleclick.net', 'graph.facebook.com', 'yt3.ggpht.com', 'unityads.unity3d.com',
    'i.ytimg.com', 'pagead2.googlesyndication.com', 'api.github.com', 't.appsflyer.com', 'play.google.com',
    'config.ads.vungle.com', 'app-measurement.com', 'rr3---sn-8pxuuxa.googlevideo.com', 'api2.branch.io',
    'www.google.com', 'sdk.ironsrc.com', 'fonts.gstatic.com']
  var rows = document.getElementById('ledger')
  var nBlocked = document.getElementById('cntBlocked')
  var nAllowed = document.getElementById('cntAllowed')
  var counts = { blocked: 0, allowed: 0 }, cursor = 0

  function addRow(fresh) {
    var r = check(SAMPLE[cursor++ % SAMPLE.length])
    var li = document.createElement('li')
    li.className = 'row is-' + r.v + (fresh ? ' fresh' : '')
    var name = document.createElement('span'); name.className = 'row-domain'; name.textContent = r.d
    var tag = document.createElement('span'); tag.className = 'row-tag'; tag.textContent = r.v === 'blocked' ? 'Blocked' : 'Allowed'
    li.appendChild(name); li.appendChild(tag)
    rows.insertBefore(li, rows.firstChild)
    while (rows.children.length > 10) rows.removeChild(rows.lastChild)
    counts[r.v]++
    nBlocked.textContent = counts.blocked
    nAllowed.textContent = counts.allowed
  }
  for (var i = 0; i < 7; i++) addRow(false)
  if (!reduce && 'IntersectionObserver' in window) {
    var timer = 0
    new IntersectionObserver(function (e) {
      clearInterval(timer)
      if (e[0].isIntersecting) timer = setInterval(function () { if (!document.hidden) addRow(true) }, 1200)
    }, { threshold: 0.2 }).observe(rows)
  }

  // ---- Try a lookup
  var form = document.getElementById('tryForm')
  var input = document.getElementById('tryInput')
  var out = document.getElementById('verdict')
  function show(raw) {
    var r = check(raw)
    out.textContent = ''
    var stamp = document.createElement('span')
    var p = document.createElement('p')
    if (!r) {
      stamp.className = 'stamp stamp-idle'; stamp.textContent = 'Not a domain'
      p.textContent = 'Enter a domain such as example.org, without spaces.'
    } else {
      stamp.className = 'stamp stamp-' + r.v + (reduce ? '' : ' pop')
      stamp.textContent = r.v === 'blocked' ? 'Blocked' : 'Allowed'
      var s = document.createElement('strong'); s.textContent = r.d
      p.appendChild(s)
      p.appendChild(document.createTextNode(' ' + r.why))
    }
    out.appendChild(stamp); out.appendChild(p)
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); show(input.value) })
  document.querySelector('.try-chips').addEventListener('click', function (e) {
    var d = e.target.getAttribute && e.target.getAttribute('data-d')
    if (!d) return
    input.value = d
    show(d)
  })

  // ---- Scroll reveal, progress line and mobile download bar
  var reveals = document.querySelectorAll('.reveal')
  if ('IntersectionObserver' in window && !reduce) {
    reveals.forEach(function (sec) {
      Array.prototype.forEach.call(sec.children, function (c, i) { c.style.setProperty('--i', i) })
    })
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      })
    }, { threshold: 0.12 })
    reveals.forEach(function (s) { io.observe(s) })
  } else {
    reveals.forEach(function (s) { s.classList.add('in') })
  }

  var line = document.querySelector('.scroll-line')
  var cta = document.querySelector('.mobile-cta')
  var hero = document.querySelector('.hero-actions')
  var frame = 0
  function update() {
    frame = 0
    var max = root.scrollHeight - innerHeight
    line.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'
    var past = hero.getBoundingClientRect().bottom < 0
    cta.classList.toggle('show', past)
  }
  addEventListener('scroll', function () { if (!frame) frame = requestAnimationFrame(update) }, { passive: true })
  addEventListener('resize', update)
  update()
})()
