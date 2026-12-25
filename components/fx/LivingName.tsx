"use client"
import { useEffect, useRef } from "react"

export default function LivingName({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia("(pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".living-ch"))
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        for (const ch of chars) {
          const r = ch.getBoundingClientRect()
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
          const f = Math.max(0, 1 - d / 230)
          ch.style.transform = `translateY(${-f * 13}px) scale(${1 + f * 0.2}) rotate(${f * 4}deg)`
          ch.style.color = f > 0.55 ? "#e8c476" : ""
        }
      })
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf) }
  }, [])
  return (
    <h1 ref={ref} aria-label={text}>
      {text.split(" ").map((word, w, words) => (
        <span key={w} aria-hidden="true">
          <span className="living-word">
            {word.split("").map((c, i) => (
              <span key={i} className="living-ch">{c}</span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  )
}
