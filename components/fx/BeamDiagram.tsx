"use client"
import { useEffect, useRef, useState } from "react"

function formatSeconds(s: number) {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`
  if (s >= 60) return `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`
  return `${s.toFixed(1)}s`
}

const BEADS = [
  { r: 5, fill: "#e8c476", phase: 0 },
  { r: 3.5, fill: "#dfd0b8", phase: 1 / 3 },
  { r: 3.5, fill: "#dfd0b8", phase: 2 / 3 },
]

export default function BeamDiagram() {
  const ref = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const beadRefs = useRef<(SVGCircleElement | null)[]>([])
  const [label, setLabel] = useState("3h 00m")
  const started = useRef(false)

  // Beads travel the path via rAF + getPointAtLength. (SMIL motion animation
  // doesn't run in iOS Safari, leaving the circles stuck at 0,0.)
  useEffect(() => {
    const el = ref.current
    const path = pathRef.current
    if (!el || !path) return
    const length = path.getTotalLength()
    const place = (t: number) => {
      BEADS.forEach((bead, i) => {
        const circle = beadRefs.current[i]
        if (!circle) return
        const p = path.getPointAtLength(((t + bead.phase) % 1) * length)
        circle.setAttribute("cx", String(p.x))
        circle.setAttribute("cy", String(p.y))
      })
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Static, spread along the path.
      const spread = [0.15, 0.5, 0.85]
      BEADS.forEach((_, i) => {
        const circle = beadRefs.current[i]
        if (!circle) return
        const p = path.getPointAtLength(spread[i] * length)
        circle.setAttribute("cx", String(p.x))
        circle.setAttribute("cy", String(p.y))
      })
      return
    }
    place(0)
    let raf = 0
    let start: number | undefined
    const step = (now: number) => {
      if (start === undefined) start = now
      place(((now - start) % 1800) / 1800)
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (!raf) { start = undefined; raf = requestAnimationFrame(step) }
      } else if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }, { threshold: 0 })
    io.observe(el)
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let timer: ReturnType<typeof setInterval> | undefined
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started.current) return
      started.current = true
      io.disconnect()
      if (reduced) { setLabel("1.8s"); return }
      let s = 10800
      timer = setInterval(() => {
        s = Math.max(1.8, s * 0.82)
        setLabel(formatSeconds(s))
        if (s <= 1.8 && timer) clearInterval(timer)
      }, 70)
    }, { threshold: 0.35 })
    io.observe(el)
    return () => { io.disconnect(); if (timer) clearInterval(timer) }
  }, [])

  return (
    <div ref={ref} className="beam">
      <svg viewBox="0 0 640 96" width="100%" role="img" aria-label="Diagram: company ERP data flows through AI to an answer">
        <defs>
          <linearGradient id="beam-g" x1="0" x2="1">
            <stop offset="0" stopColor="#948979" />
            <stop offset="1" stopColor="#e8c476" />
          </linearGradient>
        </defs>
        <path ref={pathRef} d="M90 48 C 240 6, 400 90, 550 48" fill="none" stroke="url(#beam-g)" strokeWidth="2" strokeDasharray="5 6" />
        {BEADS.map((bead, i) => (
          <circle
            key={i}
            ref={(node) => { beadRefs.current[i] = node }}
            cx={90}
            cy={48}
            r={bead.r}
            fill={bead.fill}
          />
        ))}
        <g fill="#dfd0b8" fontSize="16" textAnchor="middle">
          <text x="90" y="88">company data</text>
          <text x="320" y="24">AI</text>
          <text x="550" y="88">answer</text>
        </g>
      </svg>
      <div className="beam-big">Logistics question: <span>{label}</span></div>
      <p className="beam-note">
        …that&apos;s how long a complex logistics query used to take. Now it&apos;s under 2 seconds, across 1M+ daily
        data points and 10+ enterprise deployments. Client onboarding: 6 weeks → 10 days.
      </p>
    </div>
  )
}
