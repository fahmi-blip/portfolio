import { useLayoutEffect, useRef } from 'react'

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// SVG units equal 1% of the card width. The clip sits 10 units above the card.
const pivotY = -60
const length = 50

export function useLanyard() {
  const card = useRef(null)
  const strap = useRef(null)

  useLayoutEffect(() => {
    const button = card.current
    const area = button.parentElement
    const bands = strap.current.querySelectorAll('g > path')
    const clasp = strap.current.querySelector('.lanyard-clasp')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let angle = 0, pull = 0, spin = 0, speed = 0
    let grip = null, hover = null, frame = 0, lastTime = 0

    function draw() {
      const x = 50 - Math.sin(angle) * (length + pull)
      const y = pivotY + Math.cos(angle) * (length + pull)
      button.style.setProperty('--card-x', `${x - 50}cqw`)
      button.style.setProperty('--card-y', `${y + 10}cqw`)
      button.style.setProperty('--swing', `${angle}rad`)
      clasp.setAttribute('transform', `translate(${x} ${y}) rotate(${angle * 180 / Math.PI})`)

      // The ends stay fixed. The webbing bows out when the card is lifted.
      const slack = Math.max(0, -pull)
      bands.forEach((band, index) => {
        const side = index ? 1 : -1
        const endX = x + 10 * Math.sin(angle)
        const endY = y - 10 * Math.cos(angle)
        const bend = (50 + endX) / 2 + side * (15 + slack * .8)
        band.setAttribute('d', `M${50 + side * 36} -115 Q${bend} -54 ${endX} ${endY}`)
      })
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      hover = grip = null
      angle = pull = spin = speed = 0
      draw()
    }

    function swing(now) {
      const targetAngle = hover?.angle ?? 0
      const targetPull = hover?.pull ?? 0
      // Small time steps keep gravity and elastic recoil stable on slower screens.
      let remaining = clamp((now - lastTime) / 1000, 0, .06)
      lastTime = now
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 120)
        spin -= hover
          ? (112 * (angle - targetAngle) + 15 * spin) * dt
          : (42 * Math.sin(angle) + 3.4 * spin) * dt
        speed -= (145 * (pull - targetPull) + 14 * speed) * dt
        angle += spin * dt
        pull += speed * dt
        remaining -= dt
      }
      if (Math.abs(angle - targetAngle) < .001 && Math.abs(spin) < .008 &&
          Math.abs(pull - targetPull) < .04 && Math.abs(speed) < .3) {
        angle = targetAngle
        pull = targetPull
        spin = speed = frame = 0
        draw()
        return
      }
      draw()
      frame = requestAnimationFrame(swing)
    }

    function startSwing() {
      if (reduced.matches) return reset()
      if (frame) return
      lastTime = performance.now()
      frame = requestAnimationFrame(swing)
    }

    // Use the stationary wrapper so moving the card never shifts the hover target.
    function follow(event) {
      if (event.pointerType !== 'mouse' || event.buttons || reduced.matches || grip) return
      // Do not catch a large release swing just because it crosses the cursor.
      if (!hover && (Math.abs(angle) > .1 || Math.abs(spin) > .65 || Math.abs(pull) > 6)) return
      const rect = area.getBoundingClientRect()
      const x = clamp((event.clientX - rect.left) / rect.width, 0, 1)
      const y = clamp((event.clientY - rect.top) / rect.height, 0, 1)
      hover = { angle: (.5 - x) * .12, pull: -5 + y * 3 }
      startSwing()
    }

    function leave() {
      if (!hover) return
      hover = null
      startSwing()
    }

    function grab(event) {
      if (grip || !event.isPrimary || event.button !== 0) return
      button.setPointerCapture(event.pointerId)
      cancelAnimationFrame(frame)
      frame = 0
      hover = null
      const rect = area.getBoundingClientRect()
      const scale = 100 / rect.width
      const x = (event.clientX - rect.left) * scale - 50
      const y = (event.clientY - rect.top) * scale - pivotY
      // Store the exact grab point in the moving card's coordinate system.
      grip = {
        id: event.pointerId, time: event.timeStamp, scale, x, y,
        startX: event.clientX, startY: event.clientY,
        localX: x * Math.cos(angle) + y * Math.sin(angle),
        localY: y * Math.cos(angle) - x * Math.sin(angle) - pull,
        moved: false,
      }
      spin = speed = 0
    }

    function drag(event) {
      if (grip?.id !== event.pointerId) return
      const dx = event.clientX - grip.startX
      const dy = event.clientY - grip.startY
      if (!grip.moved && Math.hypot(dx, dy) < 3) return
      grip.moved = true
      const x = grip.x + dx * grip.scale
      const y = Math.max(15, grip.y + dy * grip.scale)
      const arm = Math.sqrt(Math.max(15 ** 2, x * x + y * y - grip.localX ** 2))
      const nextAngle = clamp(Math.atan2(grip.localX, arm) - Math.atan2(x, y), -.56, .56)
      const nextPull = clamp(arm - grip.localY, -19, 32)
      const dt = Math.max(8, event.timeStamp - grip.time) / 1000
      spin = clamp((nextAngle - angle) / dt, -2.6, 2.6)
      speed = clamp((nextPull - pull) / dt, -130, 130)
      grip.time = event.timeStamp
      angle = nextAngle
      pull = nextPull
      draw()
    }

    function drop(event) {
      if (grip?.id !== event.pointerId) return
      const flick = Math.exp(-(event.timeStamp - grip.time) / 65)
      spin *= flick
      speed *= flick
      if (!grip.moved) spin = 1.15
      else if (Math.abs(angle) < .035) spin += pull * .025
      grip = null
      startSwing()
    }

    function activate(event) {
      // Keyboard and assistive technology emit clicks without pointer events.
      if (event.detail !== 0 || grip) return
      hover = null
      spin = 1.15
      startSwing()
    }

    draw()
    area.addEventListener('pointerenter', follow)
    area.addEventListener('pointermove', follow)
    area.addEventListener('pointerleave', leave)
    button.addEventListener('pointerdown', grab)
    button.addEventListener('pointermove', drag)
    button.addEventListener('pointerup', drop)
    button.addEventListener('pointercancel', drop)
    button.addEventListener('lostpointercapture', drop)
    button.addEventListener('click', activate)
    window.addEventListener('blur', reset)
    window.addEventListener('resize', reset)
    reduced.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      area.removeEventListener('pointerenter', follow)
      area.removeEventListener('pointermove', follow)
      area.removeEventListener('pointerleave', leave)
      button.removeEventListener('pointerdown', grab)
      button.removeEventListener('pointermove', drag)
      button.removeEventListener('pointerup', drop)
      button.removeEventListener('pointercancel', drop)
      button.removeEventListener('lostpointercapture', drop)
      button.removeEventListener('click', activate)
      window.removeEventListener('blur', reset)
      window.removeEventListener('resize', reset)
      reduced.removeEventListener('change', reset)
    }
  }, [])

  return { card, strap }
}
