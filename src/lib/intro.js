export const INTRO_STORAGE_KEY = 'solanki:cinematic-intro:v1'

export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.location.hash && window.location.hash !== '#hero') return false
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) !== 'seen'
  } catch {
    return true
  }
}

export function rememberIntro() {
  try { window.localStorage.setItem(INTRO_STORAGE_KEY, 'seen') } catch {
    // Private/blocked storage still permits a complete intro and usable page.
  }
}

export function wordFlight(source, destination) {
  if (!destination.width || !destination.height) return null
  return {
    x: source.left - destination.left,
    y: source.top - destination.top,
    scaleX: source.width / destination.width,
    scaleY: source.height / destination.height,
  }
}
