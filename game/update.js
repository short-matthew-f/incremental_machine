export function watchUpdates(save) {
  if (!('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  let controlled = !!sw.controller
  let reloading = false
  sw.addEventListener('controllerchange', () => {
    if (!controlled) { controlled = true; return }
    if (reloading) return
    reloading = true
    save()
    location.reload()
  })
  sw.register('./sw.js', {updateViaCache:'none'}).then(reg => {
    const check = () => reg.update().catch(() => {}) // Offline launches use the last complete build.
    if (reg.active) check()
    window.addEventListener('online', check)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
  }).catch(() => {})
}
