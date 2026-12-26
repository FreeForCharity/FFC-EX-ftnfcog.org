/* Faith Temple NFCOG: small behaviour fixes on top of the restored WordPress pages. */
(function () {
  'use strict'
  var d = document

  // Old short links (ftnfcog.org/?p=123) open the page they meant.
  var old = /[?&](?:p|page_id)=(\d+)/.exec(location.search)
  if (old && d.body.classList.contains('home')) {
    fetch('ffc-old-links.json')
      .then(function (r) { return r.json() })
      .then(function (m) { if (m[old[1]]) location.replace('./' + m[old[1]]) })
      .catch(function () {})
  }

  // Menu headings such as "About Us" have no page of their own. Make them work
  // with the keyboard, and let a tap anywhere on the row open them on a phone.
  function heading(a, open) {
    a.setAttribute('role', 'button')
    a.setAttribute('tabindex', '0')
    a.setAttribute('aria-expanded', 'false')
    a.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(a, e) }
    })
  }
  function state() {
    d.querySelectorAll('.menu-item-has-children > a[aria-expanded]').forEach(function (a) {
      var u = a.parentNode.querySelector('ul')
      a.setAttribute('aria-expanded', String(!!u && u.offsetHeight > 0 && getComputedStyle(u).display !== 'none'))
    })
  }
  d.querySelectorAll('.side-nav .menu-item-has-children > a:not([href])').forEach(function (a) {
    function press() {
      var s = a.querySelector('.svg-icon')
      if (s) s.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      setTimeout(state, 450)
    }
    heading(a, press)
    a.addEventListener('click', function (e) {
      if (!e.target.closest('.svg-icon')) press()
      setTimeout(state, 450)
    })
  })
  d.querySelectorAll('.navbar-nav.sf-menu .menu-item-has-children > a:not([href])').forEach(function (a) {
    heading(a, function () {
      var q = window.jQuery
      if (q && q.fn.superfish) q(a.parentNode).superfish(a.getAttribute('aria-expanded') === 'true' ? 'hide' : 'show')
      setTimeout(state, 300)
    })
    // On a touch screen the menu script closes everything when a nested heading
    // is tapped, so open that one sub-menu here instead.
    if (a.closest('.sub-menu')) {
      var touched = false, wasOpen = false
      a.addEventListener('pointerdown', function (e) {
        touched = e.pointerType === 'touch'
        // Read this before the tap's own hover event opens the sub-menu.
        wasOpen = getComputedStyle(a.parentNode.querySelector('ul')).display !== 'none'
      })
      ;['touchstart', 'touchend', 'MSPointerDown', 'click'].forEach(function (type) {
        a.addEventListener(type, function (e) {
          if (type === 'click' && !touched) return
          e.stopImmediatePropagation()
          if (type !== 'click') return
          e.preventDefault()
          var u = a.parentNode.querySelector('ul')
          if (window.jQuery) jQuery(u).stop(true, true)
          u.style.display = wasOpen ? 'none' : 'block'
          a.parentNode.classList.toggle('sfHover', !wasOpen)
          state()
        }, true)
      })
    }
    a.parentNode.addEventListener('focusin', function () { setTimeout(state, 300) })
    a.parentNode.addEventListener('focusout', function () { setTimeout(state, 1200) })
  })

  // Opening the phone menu moves the keyboard into it, and closing it moves back.
  var toggle = d.querySelector('header .navbar-toggle')
  var close = d.querySelector('.side-nav__close-button, .side-nav .navbar-toggle')
  if (toggle && close) {
    toggle.addEventListener('click', function () { setTimeout(function () { close.focus() }, 350) })
    close.addEventListener('click', function () { setTimeout(function () { toggle.focus() }, 50) })
  }

  // Lists of events: leave out days that have passed.
  var today = new Date()
  var key = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
  function n(s) { return +s.replace(/-/g, '') }
  d.querySelectorAll('.mec-event-list-standard article.mec-event-article').forEach(function (a) {
    var end = a.getAttribute('data-ffc-end') || (/occurrence=(\d{4}-\d\d-\d\d)/.exec(a.innerHTML) || [])[1]
    if (end && n(end) < key) a.style.display = 'none'
  })
  d.querySelectorAll('.mec-event-list-standard .mec-month-divider').forEach(function (m) {
    var e = m.nextElementSibling, any = false
    while (e && !e.classList.contains('mec-month-divider')) {
      if (e.matches('article') && e.style.display !== 'none') any = true
      e = e.nextElementSibling
    }
    if (!any) m.style.display = 'none'
  })
})()
