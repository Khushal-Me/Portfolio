"use client"
import dynamic from "next/dynamic"

export const System3D = dynamic(() => import("./System3D"), {
  ssr: false,
  loading: () => <div className="system3d-loading" aria-hidden="true">Loading The System…</div>,
})
export const OrbitStack = dynamic(() => import("./OrbitStack"), {
  ssr: false,
  loading: () => <div className="orbit-loading" aria-hidden="true">Loading orbit…</div>,
})
