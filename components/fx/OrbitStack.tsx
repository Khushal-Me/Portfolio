"use client"
import { useEffect, useRef, useState } from "react"

type Planet = { name: string; ring: 0 | 1 | 2; phase: number; size: number; blurb: string }
const PLANETS: Planet[] = [
  { name: "Python", ring: 0, phase: 0.2, size: 1.25, blurb: "Production AI services and data pipelines — the language behind the logistics platform and CodeArena's execution workers." },
  { name: "LLM", ring: 0, phase: 2.3, size: 1.2, blurb: "Natural-language interface over enterprise ERP data — complex logistics queries answered in under 2 seconds." },
  { name: "RAG", ring: 0, phase: 4.4, size: 1.1, blurb: "Retrieval pipelines at 95%+ accuracy, cutting custom client integration overhead by 40%." },
  { name: "Docker", ring: 1, phase: 0.9, size: 1.05, blurb: "Isolated, network-disabled sandboxes running untrusted code in CodeArena — zero verified escapes." },
  { name: "Redis", ring: 1, phase: 2.6, size: 0.95, blurb: "BullMQ job queues and real-time status for 100+ concurrent code executions." },
  { name: "PostgreSQL", ring: 1, phase: 4.1, size: 1.0, blurb: "Persistence layer for CodeArena's problems, submissions, and results." },
  { name: "AWS", ring: 1, phase: 5.6, size: 1.1, blurb: "SageMaker, Lambda, and DynamoDB ML services at Zintlr AI — 30% lower infrastructure cost, 99.9% uptime." },
  { name: "React", ring: 2, phase: 0.4, size: 1.05, blurb: "Frontends for CodeArena, EquityHer, and Simulated Souls." },
  { name: "TypeScript", ring: 2, phase: 2.0, size: 1.0, blurb: "Typed end-to-end across his full-stack projects, this site included." },
  { name: "ERP", ring: 2, phase: 3.7, size: 0.95, blurb: "Unified schemas connecting enterprise ERP systems to AI across 10+ client deployments." },
  { name: "Data Pipelines", ring: 2, phase: 5.2, size: 1.0, blurb: "2TB+ of daily telemetry processed at 99.9% uptime." },
]
const RING_SPEED = [0.32, 0.2, 0.13] // rad/s
const RING_LABEL = ["Core orbit", "Platform orbit", "Product orbit"]

export default function OrbitStack() {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const planetRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [inspect, setInspect] = useState<Planet | null>(null)
  const inspectRef = useRef<Planet | null>(null)
  inspectRef.current = inspect

  useEffect(() => {
    const box = boxRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let visible = true
    let angle = 0
    let spin = 0 // extra angular velocity from dragging
    let speedFactor = 1
    let last = performance.now()
    let tiltX = 0, tiltY = 0

    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.3, tw: Math.random() * Math.PI * 2,
    }))

    const layout = () => {
      const w = box.clientWidth, h = box.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr }
      const base = Math.min(w * 0.47, h * 1.28)
      const radii = [base * 0.42, base * 0.72, base]
      return { w, h, dpr, radii, cx: w / 2, cy: h / 2 }
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = inspectRef.current ? 0.06 : 1
      speedFactor += (target - speedFactor) * 0.06
      angle += dt * speedFactor + spin * dt
      spin *= Math.pow(0.12, dt) // inertia decay
      if (Math.abs(spin) < 0.001) spin = 0

      const { w, h, dpr, radii, cx, cy } = layout()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      // starfield
      for (const s of stars) {
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(now / 900 + s.tw))
        ctx.fillStyle = `rgba(223,208,184,${a})`
        ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill()
      }
      // orbit rings (tilted ellipses)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-0.14 + tiltX * 0.03)
      for (const r of radii) {
        ctx.strokeStyle = "rgba(194,180,157,0.28)"
        ctx.setLineDash([4, 7])
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke()
      }
      ctx.restore()
      ctx.setLineDash([])

      PLANETS.forEach((p, i) => {
        const el = planetRefs.current[i]
        if (!el) return
        const a = p.phase + angle * RING_SPEED[p.ring] * 3.2
        const r = radii[p.ring]
        const lx = Math.cos(a) * r
        const ly = Math.sin(a) * r * 0.42
        const rot = -0.14 + tiltX * 0.03
        const x = cx + lx * Math.cos(rot) - ly * Math.sin(rot)
        const y = cy + lx * Math.sin(rot) + ly * Math.cos(rot) + tiltY * 4
        const depth = (Math.sin(a) + 1) / 2 // 0 behind, 1 front
        const isInspect = inspectRef.current?.name === p.name
        const scale = (0.72 + depth * 0.42) * (isInspect ? 1.35 : 1)
        el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${scale})`
        el.style.opacity = String(0.5 + depth * 0.5)
        el.style.zIndex = String(10 + Math.round(depth * 20) + (isInspect ? 40 : 0))
      })
      if (!reduced && visible) raf = requestAnimationFrame(draw)
    }

    const io = new IntersectionObserver((entries) => {
      const was = visible
      visible = entries[0].isIntersecting
      if (visible && !was && !reduced) { last = performance.now(); raf = requestAnimationFrame(draw) }
    }, { threshold: 0.05 })
    io.observe(box)
    raf = requestAnimationFrame(draw)

    // drag to spin (horizontal only; vertical scroll untouched)
    let dragging = false, lastX = 0
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX }
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      tiltX = ((e.clientX - r.left) / r.width - 0.5) * 2
      tiltY = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      spin += dx * 0.012
      angle += dx * 0.004
    }
    const up = () => { dragging = false }
    box.addEventListener("pointerdown", down)
    box.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    const ro = new ResizeObserver(() => { if (reduced) draw(performance.now()) })
    ro.observe(box)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      box.removeEventListener("pointerdown", down)
      box.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
  }, [])

  return (
    <div className="orbit-wrap">
      <div ref={boxRef} className="orbit-box" role="group" aria-label="Orbiting stack solar system. Hover, tap, or tab to a skill to inspect it. Drag sideways to spin.">
        <canvas ref={canvasRef} className="orbit-canvas" aria-hidden="true" />
        <div className="orbit-core" aria-hidden="true"><span>AI</span><small>KHUSHAL</small></div>
        {PLANETS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            ref={(el) => { planetRefs.current[i] = el }}
            className={`planet${inspect?.name === p.name ? " inspecting" : ""}`}
            style={{ fontSize: `${0.72 * p.size + 0.18}rem` }}
            aria-label={`${p.name}: ${p.blurb}`}
            onPointerEnter={() => setInspect(p)}
            onFocus={() => setInspect(p)}
            onClick={() => setInspect(p)}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="orbit-inspect" aria-live="polite">
        {inspect ? (
          <p><strong>{inspect.name}</strong> <span className="orbit-ring-label">· {RING_LABEL[inspect.ring]}</span><br />{inspect.blurb}</p>
        ) : (
          <p className="orbit-hint">My stack, in orbit — hover, tap, or tab to a planet to inspect it. Drag sideways to spin the system.</p>
        )}
      </div>
      <p className="sr-only">Technologies: {PLANETS.map((p) => p.name).join(", ")}</p>
    </div>
  )
}
