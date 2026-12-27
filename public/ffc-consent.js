/*
 * Cookie choices and visitor statistics for every page of this site.
 *
 * To turn a service on, put its id below. While an id is empty, that service
 * is off and nothing is requested from it. Keep `gtm` the same as GTM_ID in
 * src/lib/analytics.config.ts, which the privacy policy reads.
 *
 * What the Cookie Policy promises, and this file does:
 * - Google tags follow Google Consent Mode. In the EEA, the UK and Switzerland
 *   they set no cookies until the visitor accepts. Elsewhere they start on the
 *   first page and stop when the visitor declines.
 * - Google's advertising storage stays off everywhere until the visitor accepts marketing.
 * - Microsoft Clarity runs only after the visitor accepts analytics.
 * - Meta Pixel runs only after the visitor accepts marketing.
 * - Declining deletes the cookies those services set on this site.
 */
;(function () {
  var IDS = {
    gtm: 'GTM-W8RHT46D', // Google Tag Manager container, GTM-XXXXXXX (it carries Google Analytics)
    clarity: '', // Microsoft Clarity project id
    metaPixel: '', // Meta Pixel id
  }
  var OPT_IN =
    'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'

  var w = window
  var d = document
  var layer = (w.dataLayer = w.dataLayer || [])
  function gtag() {
    layer.push(arguments)
  }
  w.gtag = w.gtag || gtag

  function flag(on) {
    return on ? 'granted' : 'denied'
  }
  function consent(kind, analytics, marketing, extra) {
    var state = {
      analytics_storage: flag(analytics),
      ad_storage: flag(marketing),
      ad_user_data: flag(marketing),
      ad_personalization: flag(marketing),
      personalization_storage: flag(marketing),
      functionality_storage: 'granted',
      security_storage: 'granted',
    }
    for (var k in extra) state[k] = extra[k]
    w.gtag('consent', kind, state)
  }

  function load(src) {
    var s = d.createElement('script')
    s.async = true
    s.src = src
    d.head.appendChild(s)
  }

  function saved() {
    var m = /(?:^|;\s*)cookie-consent=([^;]*)/.exec(d.cookie)
    if (!m) return null
    try {
      return JSON.parse(decodeURIComponent(m[1]))
    } catch (e) {
      return null
    }
  }

  function forget(names) {
    var host = location.hostname.replace(/^www\./, '')
    names.forEach(function (n) {
      ;['', '; domain=' + location.hostname, '; domain=.' + host].forEach(function (dom) {
        d.cookie = n + '=; path=/; max-age=0' + dom
      })
    })
  }

  function startClarity() {
    if (!IDS.clarity || w.clarity) return
    w.clarity = function () {
      ;(w.clarity.q = w.clarity.q || []).push(arguments)
    }
    load('https://www.clarity.ms/tag/' + encodeURIComponent(IDS.clarity))
  }

  function startPixel() {
    if (!IDS.metaPixel || w.fbq) return
    var n = (w.fbq = function () {
      if (n.callMethod) n.callMethod.apply(n, arguments)
      else n.queue.push(arguments)
    })
    w._fbq = n
    n.push = n
    n.loaded = true
    n.version = '2.0'
    n.queue = []
    load('https://connect.facebook.net/en_US/fbevents.js')
    w.fbq('init', IDS.metaPixel)
    w.fbq('track', 'PageView')
  }

  function apply(p) {
    if (!p.analytics) {
      var ga = (d.cookie.match(/(?:^|;\s*)_ga_[^=;\s]*/g) || []).map(function (c) {
        return c.replace(/^;?\s*/, '')
      })
      forget(['_ga', '_gid', '_clck', '_clsk'].concat(ga))
    }
    if (!p.marketing) forget(['_fbp', 'fr'])
    consent('update', p.analytics, p.marketing)
    layer.push({
      event: 'consent_update',
      functional_consent: 'granted',
      analytics_consent: flag(p.analytics),
      marketing_consent: flag(p.marketing),
    })
    if (p.analytics) startClarity()
    if (p.marketing) startPixel()
  }

  // The regional defaults come first, then the visitor's saved choice, then Google's tag.
  consent('default', false, false, { wait_for_update: 500, region: OPT_IN.split(' ') })
  consent('default', true, false, { wait_for_update: 500 })
  w.gtag('set', 'url_passthrough', true)
  w.gtag('set', 'ads_data_redaction', true)
  var choice = saved()
  if (choice) apply(choice)
  if (IDS.gtm) {
    layer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
    load('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(IDS.gtm))
  }

  function setUpNotice() {
    var notice = d.getElementById('ffc-cookie-notice')
    if (!notice) return
    var panel = d.createElement('form')
    panel.id = 'ffc-cookie-choices'
    panel.hidden = true
    panel.innerHTML =
      '<label><input type="checkbox" checked disabled> <b>Necessary and functional:</b> always on</label>' +
      '<label><input type="checkbox" name="analytics"> <b>Analytics:</b> Google Analytics, Microsoft Clarity</label>' +
      '<label><input type="checkbox" name="marketing"> <b>Marketing:</b> Meta Pixel</label>' +
      '<button type="submit">Save Preferences</button>'
    notice.insertBefore(panel, notice.querySelector('button'))
    var customize = notice.querySelector('[data-ffc-consent="customize"]')

    function open(withChoices) {
      var p = saved() || { analytics: false, marketing: false }
      panel.elements.analytics.checked = !!p.analytics
      panel.elements.marketing.checked = !!p.marketing
      panel.hidden = !withChoices
      if (customize) customize.setAttribute('aria-expanded', String(!!withChoices))
      notice.hidden = false
    }
    function save(analytics, marketing) {
      var p = { necessary: true, functional: true, analytics: analytics, marketing: marketing }
      d.cookie =
        'cookie-consent=' +
        encodeURIComponent(JSON.stringify(p)) +
        '; path=/; max-age=31536000; SameSite=Lax' +
        (location.protocol === 'https:' ? '; Secure' : '')
      notice.hidden = true
      apply(p)
    }

    notice.addEventListener('click', function (e) {
      var what = e.target.getAttribute && e.target.getAttribute('data-ffc-consent')
      if (what === 'accept') save(true, true)
      if (what === 'decline') save(false, false)
      if (what === 'customize') open(panel.hidden)
    })
    panel.addEventListener('submit', function (e) {
      e.preventDefault()
      save(panel.elements.analytics.checked, panel.elements.marketing.checked)
    })
    var link = d.getElementById('ffc-cookie-settings')
    if (link)
      link.addEventListener('click', function (e) {
        e.preventDefault()
        open(true)
        panel.elements.analytics.focus()
      })
    if (!saved()) open(false)
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', setUpNotice)
  else setUpNotice()
})()
