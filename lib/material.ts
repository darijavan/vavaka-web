/**
 * Material's touch feedback, as Flutter draws it: an ink ripple on every
 * `.ink` element and a tooltip on every `[data-tip]` one.
 */
export function startMaterial() {
  const controller = new AbortController()
  const options = { signal: controller.signal }

  function ripple(event: PointerEvent) {
    const target = event.target instanceof Element && event.target.closest<HTMLElement>('.ink')
    if (!target || event.button !== 0 || target.closest(':disabled, [aria-disabled=true]')) return
    const box = target.getBoundingClientRect()
    const radius = Math.hypot(box.width, box.height) / 2
    const clip = document.createElement('span')
    clip.className = 'splash'
    clip.ariaHidden = 'true'
    const circle = document.createElement('i')
    const size = 2 * (radius + 5)
    circle.style.cssText = `width:${size}px;height:${size}px;left:${-size / 2}px;top:${-size / 2}px`
    clip.append(circle)
    target.append(clip)

    // Grows from 30% under the finger to cover the element from its centre.
    const at = (x: number, y: number, scale: number) => ({
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
    })
    const grow = circle.animate(
      [
        at(event.clientX - box.left, event.clientY - box.top, (0.3 * radius) / (radius + 5)),
        at(box.width / 2, box.height / 2, 1),
      ],
      { duration: 1000, easing: 'ease', fill: 'forwards' },
    )
    circle.animate({ opacity: [0, 1] }, 75)
    const highlight = clip.animate({ backgroundColor: ['transparent', 'var(--ink-highlight)'] }, { duration: 200, fill: 'forwards' })

    const release = new AbortController()
    const end = (cancelled: boolean) => {
      release.abort()
      if (!cancelled) grow.playbackRate = 1000 / 225
      highlight.reverse()
      const fade = circle.animate(
        { opacity: [1, 0] },
        { delay: cancelled ? 0 : 225, duration: cancelled ? 75 : 150, fill: 'forwards' },
      )
      const remove = () => clip.remove()
      Promise.all([fade.finished, highlight.finished]).then(remove, remove)
    }
    const once = { signal: release.signal }
    window.addEventListener('pointerup', (e) => end(!target.contains(e.target as Node)), once)
    window.addEventListener('pointercancel', () => end(true), once)
  }

  let tip: HTMLElement | null = null
  function hideTip() {
    const old = tip
    tip = null
    old?.animate({ opacity: [1, 0] }, 75).finished.finally(() => old.remove())
  }
  function showTip(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tip]') : null
    if (target && tip?.dataset.for === target.dataset.tip) return
    hideTip()
    if (!target?.dataset.tip) return
    tip = document.createElement('div')
    tip.className = 'tooltip'
    tip.ariaHidden = 'true'
    tip.dataset.for = tip.textContent = target.dataset.tip
    // Inside an open dialog, which covers the rest of the page.
    ;(target.closest('dialog') ?? document.body).append(tip)
    const box = target.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = tip
    const below = box.top + box.height / 2 + 24
    const above = box.top + box.height / 2 - 24 - height
    tip.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, box.left + (box.width - width) / 2))}px`
    tip.style.top = `${below + height > innerHeight - 8 || target.dataset.tipAbove !== undefined ? above : below}px`
    tip.animate({ opacity: [0, 1] }, 150)
  }

  document.addEventListener('pointerdown', ripple, options)
  document.addEventListener('pointerover', showTip, options)
  document.addEventListener('pointerdown', hideTip, options)
  document.documentElement.addEventListener('pointerleave', hideTip, options)
  return () => {
    controller.abort()
    hideTip()
  }
}
