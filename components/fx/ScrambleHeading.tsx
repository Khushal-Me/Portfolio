"use client"
import { useEffect, useRef } from "react"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ✦/<>_"

export default function ScrambleHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return
      io.disconnect()
      const orig = children
      let frame = 0
      timer = setInterval(() => {
        el.textContent = orig.split("").map((c, i) =>
          i < frame || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        ).join("")
        frame += 1
        if (frame > orig.length) { el.textContent = orig; if (timer) clearInterval(timer) }
      }, 34)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); if (timer) clearInterval(timer); el.textContent = children }
  }, [children])
  return <h2 ref={ref} aria-label={children}>{children}</h2>
}
