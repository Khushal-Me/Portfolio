"use client"
import { useEffect, useRef } from "react"

export default function AmbientCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext("2d")
    if (!ctx) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, mx = -9999, my = -9999
    type Pt = { x: number; y: number; vx: number; vy: number }
    let pts: Pt[] = []
    const size = () => {
      const w = window.innerWidth, h = window.innerHeight
      // iOS Safari fires resize when the URL bar shows/hides (height-only,
      // small delta): ignore those so the constellation doesn't regenerate
      // and jump mid-scroll. Real resizes/orientation change the width.
      if (W && w === W && Math.abs(h - H) < 140) return
      W = cv.width = w
      H = cv.height = h
      const n = Math.min(window.matchMedia("(pointer: coarse)").matches ? 48 : 90, Math.floor(W / 14))
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      }))
    }
    size()
    const draw = () => {
      if (document.hidden) { if (!reduced) raf = requestAnimationFrame(draw); return }
      ctx.clearRect(0, 0, W, H)
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy
        const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy)
        if (d < 180 && d > 1) { p.x += (dx / d) * 0.35; p.y += (dy / d) * 0.35 }
        if (p.x < 0 || p.x > W) p.vx *= -1
        if (p.y < 0 || p.y > H) p.vy *= -1
        ctx.fillStyle = "rgba(232,196,118,0.65)"
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill()
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 120) {
            ctx.strokeStyle = `rgba(194,180,157,${(1 - d / 120) * 0.15})`
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          }
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    draw()
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY }
    window.addEventListener("resize", size)
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", size)
      window.removeEventListener("pointermove", onMove)
    }
  }, [])
  return (
    <>
      <canvas ref={ref} className="ambient-canvas" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />
    </>
  )
}
