"use client"
import { useEffect, useRef, useState } from "react"

/**
 * Cursor-chasing project screenshot plate + contextual OPEN badge.
 * Also owns small page enhancements: per-row background tint on hover and
 * one-project-accordion-open-at-a-time.
 *
 * The plate/badge only appear while hovering a *closed* project's summary
 * row. Once a project is open, hovering anywhere inside it (summary or the
 * expanded content, incl. supplementary screenshots) shows nothing, so the
 * plate never obstructs the opened project.
 */
export default function HoverPlate() {
  const plateRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const [img, setImg] = useState<string>("")
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const plate = plateRef.current
    const cursor = cursorRef.current
    const finePointer = window.matchMedia("(pointer: fine)").matches

    // Row whose plate is currently shown (null when hidden).
    let activeRow: HTMLElement | null = null

    // Cursor-follow loop runs only while the plate is visible (battery).
    let tx = 0, ty = 0, px = 0, py = 0, lastX = 0, raf = 0
    const follow = () => {
      if (!plate) return
      px += (tx - px) * 0.11
      py += (ty - py) * 0.11
      const rot = Math.max(-9, Math.min(9, (tx - lastX) * 0.35))
      lastX = tx
      plate.style.left = `${px}px`
      plate.style.top = `${py}px`
      plate.style.transform = `translate(-50%,-58%) rotate(${rot}deg) scale(1)`
      raf = requestAnimationFrame(follow)
    }
    const startFollow = () => { if (!raf) raf = requestAnimationFrame(follow) }
    const stopFollow = () => { if (raf) { cancelAnimationFrame(raf); raf = 0 } }

    const hide = () => {
      activeRow = null
      if (!plate || !cursor) return
      setVisible(false)
      plate.dataset.visible = "0"
      stopFollow()
      cursor.classList.remove("big")
      cursor.textContent = ""
      document.documentElement.style.setProperty("--page-tint", "#222831")
    }

    const show = (row: HTMLElement) => {
      if (!plate || !cursor) return
      // Never show for an open project.
      if (row.querySelector("details")?.open) return
      activeRow = row
      const src = row.dataset.hoverImage
      if (src) setImg(src)
      setVisible(true)
      plate.dataset.visible = "1"
      startFollow()
      cursor.classList.add("big")
      cursor.textContent = "OPEN"
      const tint = row.dataset.tint
      if (tint) document.documentElement.style.setProperty("--page-tint", tint)
    }

    // One project accordion open at a time (details/summary semantics kept),
    // and keep the plate in sync with open/closed state.
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement
      const entry = d.closest<HTMLElement>(".entry.project")
      if (!entry) return
      if (d.open) {
        document.querySelectorAll<HTMLDetailsElement>(".entry.project details[open]").forEach((o) => {
          if (o !== d) o.open = false
        })
        // Clicking (or keyboard/System3D) to open hides the plate at once.
        if (activeRow === entry) hide()
      } else if (finePointer && entry.querySelector("summary")?.matches(":hover")) {
        // Closed while the pointer is still on its summary: hover works again
        // immediately, without needing to leave and re-enter.
        show(entry)
      }
    }
    document.addEventListener("toggle", onToggle, true)

    if (!finePointer || !plate || !cursor) {
      return () => document.removeEventListener("toggle", onToggle, true)
    }

    tx = px = lastX = window.innerWidth / 2
    ty = py = window.innerHeight / 2
    const onMove = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      cursor.style.left = `${tx}px`
      cursor.style.top = `${ty}px`
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    // Pointer leaving the window / window losing focus: don't leave the
    // plate + badge stuck on screen.
    const onGone = () => { if (activeRow) hide() }
    document.documentElement.addEventListener("pointerleave", onGone)
    window.addEventListener("blur", onGone)

    // If the page scrolls out from under a stationary pointer, pointerleave
    // may not fire — hide once the active summary is no longer hovered.
    const onScroll = () => {
      if (activeRow && !activeRow.querySelector("summary")?.matches(":hover")) hide()
    }
    window.addEventListener("scroll", onScroll, { passive: true })

    const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-hover-image]"))
    const cleanups: Array<() => void> = []
    for (const row of rows) {
      // Bind to the summary only, not the whole article: hovering the
      // expanded content of an open project must not trigger the plate.
      const summary = row.querySelector("summary")
      if (!summary) continue
      const enter = () => show(row)
      const leave = () => { if (activeRow === row) hide() }
      summary.addEventListener("pointerenter", enter)
      summary.addEventListener("pointerleave", leave)
      cleanups.push(() => { summary.removeEventListener("pointerenter", enter); summary.removeEventListener("pointerleave", leave) })
    }
    return () => {
      document.removeEventListener("toggle", onToggle, true)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
      document.documentElement.removeEventListener("pointerleave", onGone)
      window.removeEventListener("blur", onGone)
      stopFollow()
      cleanups.forEach((fn) => fn())
    }
  }, [])

  return (
    <>
      <div ref={plateRef} className="hover-plate" data-visible="0" style={{ opacity: visible ? 1 : 0 }} aria-hidden="true">
        {img ? // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" /> : null}
      </div>
      <div ref={cursorRef} className="cursor-badge" aria-hidden="true" />
    </>
  )
}
