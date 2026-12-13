// Scroll motion for browsers without CSS scroll-driven animations (Safari, Firefox).
// Chromium keeps the pure-CSS version. Reduced-motion visitors get neither.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  var root = document.documentElement

  if (!CSS.supports('animation-timeline: view()') && 'IntersectionObserver' in window) {
    root.classList.add('io-reveal')
    var sel = '.section-title, .close h2, .section-lede, .limits-row, .install-steps li, .close-note, .close .button-primary, .arch-node, .arch-arrow'
    var io = new IntersectionObserver(function (entries) {
      var n = 0
      entries.forEach(function (e) {
        if (!e.isIntersecting) return
        e.target.style.transitionDelay = Math.min(n++, 5) * 80 + 'ms'
        e.target.classList.add('mo-in')
        io.unobserve(e.target)
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    var queued = false
    var scan = function () {
      queued = false
      document.querySelectorAll(sel).forEach(function (el) {
        if (!el.classList.contains('mo')) { el.classList.add('mo'); io.observe(el) }
      })
    }
    scan()
    new MutationObserver(function () {
      if (!queued) { queued = true; requestAnimationFrame(scan) }
    }).observe(document.body, { childList: true, subtree: true })
  }

  if (!CSS.supports('animation-timeline: scroll()')) {
    var line = document.querySelector('.scroll-line')
    var frame = 0
    var update = function () {
      frame = 0
      var max = root.scrollHeight - innerHeight
      if (line) line.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'
    }
    addEventListener('scroll', function () { if (!frame) frame = requestAnimationFrame(update) }, { passive: true })
    update()
  }
})()
