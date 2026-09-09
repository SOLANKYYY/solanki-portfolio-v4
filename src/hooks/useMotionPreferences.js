import { useEffect, useState, useSyncExternalStore } from 'react'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const subscribeMotion = callback => {
  const media = window.matchMedia(REDUCED_MOTION)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
const readMotion = () => window.matchMedia(REDUCED_MOTION).matches

export function useReducedMotionPreference() {
  return useSyncExternalStore(subscribeMotion, readMotion, () => true)
}

export function useAnimationVisibility(ref, enabled = true) {
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  useEffect(() => {
    const node = ref.current
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    if (node) observer.observe(node)
    const onVisibility = () => setPageVisible(!document.hidden)
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [ref])
  return enabled && inView && pageVisible
}

let scrollLocks = 0
let originalOverflow = ''

export function useBodyScrollLock(active) {
  useEffect(() => {
    if (!active) return
    if (scrollLocks === 0) {
      originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    scrollLocks += 1
    return () => {
      scrollLocks -= 1
      if (scrollLocks === 0) document.body.style.overflow = originalOverflow
    }
  }, [active])
}
