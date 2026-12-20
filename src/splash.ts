/** The launch screen stays at least this long (counted from the page start), then fades out. */
export const MIN_SHOWN_MS = 1600
export const FADE_MS = 450

/** How long to keep the splash once the app is ready, given the time since the page started. */
export function splashDelay(sincePageStartMs: number): number {
  return Math.max(0, MIN_SHOWN_MS - sincePageStartMs)
}

/** Fades the launch screen of `index.html` out after the minimum time, then removes it. */
export function hideSplash(doc: Document, sincePageStartMs: number): void {
  const splash = doc.getElementById('splash')
  if (!splash) return
  setTimeout(() => {
    splash.classList.add('hide')
    setTimeout(() => splash.remove(), FADE_MS)
  }, splashDelay(sincePageStartMs))
}
