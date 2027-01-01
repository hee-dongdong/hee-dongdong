import { useEffect, useRef, useState } from "react"
import { mountNetwork } from "@/lib/network"

export function Sculpture({ dark }: { dark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [available, setAvailable] = useState(true)
  const art = useRef<ReturnType<typeof mountNetwork>>(null)

  useEffect(() => {
    if (!canvas.current) return
    const display = mountNetwork(canvas.current)
    art.current = display
    if (!display) setAvailable(false)
    return () => {
      display?.dispose()
      art.current = null
    }
  }, [])
  useEffect(() => { art.current?.setDark(dark) }, [dark])

  if (!available) return null
  return (
    <div className="sculpture">
      <canvas
        ref={canvas}
        tabIndex={0}
        role="button"
        aria-label="Send a signal through the branching neuron"
        aria-description="Drag or use arrow keys to rotate. Press Home to reset."
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home Enter Space"
      />
    </div>
  )
}
