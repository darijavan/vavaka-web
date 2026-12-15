/**
 * Runs in <head>, before anything is painted, so saved settings don't flash:
 * the static pages are built with the defaults. `SettingsSync` applies later
 * changes.
 */
export const bootScript = `(function () {
  var root = document.documentElement, nav = navigator
  // The Flutter web app kept its pages after a "#".
  if (location.hash.startsWith('#/')) {
    // Not "#//elsewhere.com", which would leave the site, nor a broken one.
    try {
      var page = new URL(location.hash.slice(1), location.origin)
      if (page.origin === location.origin) return location.replace(page.href)
    } catch (_) {}
  }
  var saved = function (key) {
    try { return JSON.parse(localStorage.getItem('flutter.' + key)) } catch (_) {}
  }
  var dark = matchMedia('(prefers-color-scheme: dark)')
  var mode
  window.applyTheme = function (next) {
    mode = next
    if (mode === 'light' || mode === 'dark') root.dataset.theme = mode
    else delete root.dataset.theme
    var isDark = mode === 'dark' || (mode !== 'light' && dark.matches)
    document.querySelector('meta[name=theme-color]').content = isDark ? '#140E12' : '#F4ECDA'
  }
  applyTheme(saved('theme_mode'))
  dark.addEventListener('change', function () { applyTheme(mode) })

  var size = saved('prayer_reader_font_size')
  if (size >= 14 && size <= 32) root.style.setProperty('--reader-size', size)
  if (saved('prayer_reader_font') === 'sans') root.dataset.readerFont = 'sans'
  var width = saved('master_pane_width')
  if (typeof width === 'number') root.style.setProperty('--dragged-width', width + 'px')
  if (new URLSearchParams(location.search).get('prayer')) root.dataset.reading = ''

  // Flutter's platforms, which differ in their page transitions.
  var apple = /Mac|iPhone|iPad|iPod/.test(nav.platform), android = /Android/.test(nav.userAgent)
  root.dataset.platform = apple ? 'apple' : android ? 'android' : 'other'
  if (!android && !(apple && nav.maxTouchPoints > 1)) root.dataset.desktop = ''
})()`

declare global {
  interface Window {
    applyTheme: (mode: string) => void
  }
}
