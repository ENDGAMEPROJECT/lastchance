/* The boot screen in index.html, taken down once the game has something to
   show. Kept as a function rather than a component because the markup has to
   exist before React does: the content bundle is read, and on Escapp the
   participant validated, before the first render — and a black page for those
   seconds reads as a frozen tab.

   Safe to call more than once, and harmless if the element is already gone. */
export function dismissBootScreen() {
  const el = typeof document !== 'undefined' && document.getElementById('boot-screen')
  if (!el) return
  /* Faded out rather than removed outright, so a fast load does not flash. */
  el.style.transition = 'opacity 180ms ease'
  el.style.opacity = '0'
  setTimeout(() => el.remove(), 200)
}
