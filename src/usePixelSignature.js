import { useLayoutEffect } from 'react'

// Read the rendered font once per size. Keep the actual text in the document.
function sampleName(canvas, letters, ctx) {
  const box = canvas.getBoundingClientRect()
  const text = letters.getBoundingClientRect()
  const baseline = letters.querySelector('i').getBoundingClientRect().top - box.top
  const style = getComputedStyle(letters)
  const size = parseFloat(style.fontSize)
  const step = Math.max(2, Math.round(size / 43))
  const width = Math.ceil(box.width)
  const height = Math.ceil(box.height)
  canvas.width = width
  canvas.height = height
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing
  ctx.translate(text.left - box.left, baseline)
  ctx.scale(text.width / ctx.measureText(letters.textContent).width, 1)
  ctx.fillText(letters.textContent, 0, 0)

  const { data } = ctx.getImageData(0, 0, width, height)
  const filled = (x, y) => x >= 0 && x < width && data[4 * (y * width + x) + 3] > 95
  const dots = []
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (!filled(x, y)) continue
      const edge = !filled(x - step, y) || !filled(x + step, y) ||
        !filled(x, y - step) || !filled(x, y + step)
      dots.push({ x, y, edge, dx: 0, dy: 0 })
    }
  }

  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  ctx.scale(ratio, ratio)
  return {
    dots, width, height, step, radius: Math.max(22, size * .4),
    ink: style.color, accent: style.getPropertyValue('--sky').trim(),
  }
}

export function usePixelSignature(signature) {
  useLayoutEffect(() => {
    const area = signature.current
    const canvas = area.querySelector('canvas')
    const letters = area.querySelector('.signature-letters')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let grid, pointer, frame, lastTime
    let x = 0, y = 0, strength = 0

    function draw(now) {
      frame = null
      const dt = Math.min(64, now - (lastTime ?? now - 16))
      lastTime = now
      const follow = 1 - Math.exp(-dt / 42)
      const { dots, width, height, step, radius, ink, accent } = grid
      if (pointer) {
        x += (pointer.x - x) * follow
        y += (pointer.y - y) * follow
      }
      strength += ((pointer ? 1 : 0) - strength) * follow
      if (!pointer && strength < .01) strength = 0
      ctx.clearRect(0, 0, width, height)
      let moving = false
      for (const dot of dots) {
        const dx = dot.x - x
        const dy = dot.y - y
        const distance = strength ? Math.sqrt(dx * dx + dy * dy) : radius
        const weight = Math.max(0, 1 - distance / radius) * strength
        const force = weight * weight * radius * .65 / Math.max(.5, distance)
        dot.dx = strength ? dot.dx + (dx * force - dot.dx) * follow : 0
        dot.dy = strength ? dot.dy + (dy * force - dot.dy) * follow : 0
        if (Math.abs(dx * force - dot.dx) + Math.abs(dy * force - dot.dy) > .05) moving = true
        const side = step * (.76 + weight * .52)
        ctx.fillStyle = dot.edge || weight > .35 ? accent : ink
        ctx.fillRect(dot.x + dot.dx - side / 2, dot.y + dot.dy - side / 2, side, side)
      }

      if (!strength) return
      ctx.strokeStyle = accent
      ctx.globalAlpha = strength * .65
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
      if (!pointer || moving || strength < .99 || Math.hypot(pointer.x - x, pointer.y - y) > .1) {
        frame = requestAnimationFrame(draw)
      }
    }

    function schedule() {
      if (frame != null) return
      lastTime = undefined
      frame = requestAnimationFrame(draw)
    }

    function move(event) {
      if (!grid || reduced.matches || !event.isPrimary) return
      const box = canvas.getBoundingClientRect()
      if (!box.width || !box.height) return
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
      if (!strength) {
        x = pointer.x
        y = pointer.y
      }
      schedule()
    }

    function leave() {
      if (!pointer) return
      pointer = null
      schedule()
    }

    // ResizeObserver also runs on the first layout, before the first paint.
    function prepare() {
      cancelAnimationFrame(frame)
      pointer = frame = null
      strength = 0
      if (!area.clientWidth || !area.clientHeight) return
      grid = sampleName(canvas, letters, ctx)
      draw(performance.now())
      area.setAttribute('data-pixels', '')
    }

    const resize = new ResizeObserver(prepare)
    resize.observe(area)
    area.addEventListener('pointerenter', move)
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', leave)
    area.addEventListener('pointercancel', leave)
    window.addEventListener('blur', leave)
    reduced.addEventListener('change', prepare)
    document.fonts.addEventListener('loadingdone', prepare)
    return () => {
      cancelAnimationFrame(frame)
      area.removeAttribute('data-pixels')
      resize.disconnect()
      area.removeEventListener('pointerenter', move)
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', leave)
      area.removeEventListener('pointercancel', leave)
      window.removeEventListener('blur', leave)
      reduced.removeEventListener('change', prepare)
      document.fonts.removeEventListener('loadingdone', prepare)
    }
  }, [signature])
}
