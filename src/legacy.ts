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

// Browsers without Pointer Events (Firefox for Android < 79): widgets driven by
// onPointerDown / pointermove / pointerup would ignore touches. Re-emit touches
// as pointer events. A touch keeps targeting the element it started on, which
// matches what setPointerCapture() does.
function installTouchPointerEvents(): void {
  const proto = Element.prototype as Element & {
    setPointerCapture?: (id: number) => void
    releasePointerCapture?: (id: number) => void
  }
  if (!proto.setPointerCapture) proto.setPointerCapture = () => {}
  if (!proto.releasePointerCapture) proto.releasePointerCapture = () => {}

  const emit = (type: string, source: TouchEvent) => {
    for (let i = 0; i < source.changedTouches.length; i++) {
      const touch = source.changedTouches[i]
      const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: touch.clientX,
        clientY: touch.clientY,
        screenX: touch.screenX,
        screenY: touch.screenY,
        button: 0,
        buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
      })
      Object.defineProperties(event, {
        pointerId: { value: touch.identifier + 2 },
        pointerType: { value: 'touch' },
        isPrimary: { value: i === 0 },
        width: { value: 1 },
        height: { value: 1 },
        pressure: { value: type === 'pointerup' || type === 'pointercancel' ? 0 : 0.5 },
      })
      touch.target.dispatchEvent(event)
    }
  }

  const map: Record<string, string> = {
    touchstart: 'pointerdown',
    touchmove: 'pointermove',
    touchend: 'pointerup',
    touchcancel: 'pointercancel',
  }
  Object.keys(map).forEach((touchType) => {
    document.addEventListener(touchType, (e) => emit(map[touchType], e as TouchEvent), {
      capture: true,
      passive: true,
    })
  })
}

if (!('PointerEvent' in window) && 'ontouchstart' in window) installTouchPointerEvents()
