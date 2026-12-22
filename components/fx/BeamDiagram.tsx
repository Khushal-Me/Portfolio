"use client"
import { useEffect, useRef, useState } from "react"

function formatSeconds(s: number) {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`
  if (s >= 60) return `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`
  return `${s.toFixed(1)}s`
}

export default function BeamDiagram() {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState("3h 00m")
  const started = useRef(false)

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
        <path id="beam-path" d="M90 48 C 240 6, 400 90, 550 48" fill="none" stroke="url(#beam-g)" strokeWidth="2" strokeDasharray="5 6" />
        <circle r="5" fill="#e8c476">
          <animateMotion dur="1.8s" repeatCount="indefinite"><mpath href="#beam-path" /></animateMotion>
        </circle>
        <circle r="3.5" fill="#dfd0b8">
          <animateMotion dur="1.8s" begin="0.6s" repeatCount="indefinite"><mpath href="#beam-path" /></animateMotion>
        </circle>
        <circle r="3.5" fill="#dfd0b8">
          <animateMotion dur="1.8s" begin="1.2s" repeatCount="indefinite"><mpath href="#beam-path" /></animateMotion>
        </circle>
        <g fill="#dfd0b8" fontSize="14" textAnchor="middle">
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
