// Support for old devices (e.g. Galaxy Tab E on Android 4.4 / Firefox 68).
import ResizeObserverPolyfill from 'resize-observer-polyfill'

if (typeof window.ResizeObserver === 'undefined') {
  window.ResizeObserver = ResizeObserverPolyfill as unknown as typeof ResizeObserver
}

// "Lite" mode: drops costly visual effects (particles, blur, shadows, transitions).
// Auto-enabled on Android <= 4; force with ?lite=1, disable with ?lite=0.
const isOldAndroid = /Android [1-4]\./.test(navigator.userAgent)

function readLite(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get('lite')
    if (q === '1') localStorage.setItem('lite', '1')
    if (q === '0') localStorage.setItem('lite', '0')
    const stored = localStorage.getItem('lite')
    if (stored === '1') return true
    if (stored === '0') return false
  } catch {
    // storage unavailable: fall back to detection
  }
  return isOldAndroid
}

export const LITE = readLite()

if (LITE) document.documentElement.classList.add('lite')

// Browsers without :focus-visible (Firefox < 85) draw a focus ring on every
// tap/click instead of keyboard focus only. Flag them so CSS can drop it.
function supportsFocusVisible(): boolean {
  try {
    return CSS.supports('selector(:focus-visible)')
  } catch {
    return false
  }
}

if (!supportsFocusVisible()) document.documentElement.classList.add('no-focus-visible')
