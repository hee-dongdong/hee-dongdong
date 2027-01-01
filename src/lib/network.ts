import {
  DoubleSide, Group, Mesh, OrthographicCamera, Points,
  Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from "three"
import { growNeurites } from "./neurites"
import vertexShader from "./network.vert.glsl?raw"
import fragmentShader from "./network.frag.glsl?raw"

const signalDuration = 1650
const firstSignalDelay = 3000
const fullTurn = 2 * Math.PI
const turnDuration = 100_000

function easeAngle(current: number, target: number, ease: number) {
  return Math.abs(target - current) < .0005 ? target : current + (target - current) * ease
}

function createNetwork() {
  const sculpture = new Group()
  const { lines, points, envelope, longestPath } = growNeurites()
  const uniforms = {
    pulse: { value: -1 },
    strength: { value: 1 },
    dusk: { value: 0 },
    resolution: { value: new Vector2() },
    scale: { value: 1 },
  }
  const common = { uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false }
  const branches = new Mesh(lines, new ShaderMaterial({ ...common, side: DoubleSide, forceSinglePass: true }))
  const tips = new Points(points, new ShaderMaterial({ ...common, defines: { TIPS: 1 } }))
  tips.renderOrder = 1
  sculpture.add(branches, tips)
  return { sculpture, envelope, longestPath, ...uniforms }
}

export function mountNetwork(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 20)
  const { sculpture, pulse, strength, dusk, envelope, longestPath, resolution, scale } = createNetwork()
  scene.add(sculpture)
  camera.position.z = 8

  const target = { x: 0, y: 0 }
  const pose = { ...target }
  const hover = { x: 0, y: 0 }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  let inView = false
  let needsFit = true
  let frame = 0
  let previous: number | null = null
  let time = 0
  let resumeAt = 0
  let nextSignal = firstSignalDelay
  let signalStart = -Infinity
  let flashTimer: number | undefined
  let drag: { id: number; x: number; y: number; moved: boolean } | null = null

  function fitCamera() {
    // Fit a full turn about the local Y axis. Keep the root still as the
    // widest branches change sides, even after a user tilts the sculpture.
    const cos = Math.abs(Math.cos(pose.x)), sin = Math.abs(Math.sin(pose.x))
    let halfWidth = 0, halfHeight = 0
    for (const { radius, height } of envelope) {
      halfWidth = Math.max(halfWidth, radius)
      halfHeight = Math.max(halfHeight, height * cos + radius * sin)
    }
    camera.zoom = Math.min(1, camera.right * .98 / halfWidth, camera.top * .98 / halfHeight)
    camera.updateProjectionMatrix()
    needsFit = false
  }

  function draw(now: number) {
    frame = 0
    // Count only time on screen. A hidden tab or scrolled-away hero can
    // resume at the same angle and point in the wave.
    const delta = previous === null ? 0 : now - previous
    previous = now
    time += delta
    const automatic = !reduced.matches && !drag
    if (automatic && time >= resumeAt) {
      const ramp = Math.min(1, (time - resumeAt) / 750)
      const turn = fullTurn * Math.min(delta, time - resumeAt) / turnDuration * ramp
      target.y += turn
      pose.y += turn
      if (time >= nextSignal) startSignal(.75)
    }
    const ease = reduced.matches || !delta ? 1 : 1 - Math.exp(-delta / 80)
    const x = target.x + (reduced.matches ? 0 : hover.x)
    const y = target.y + (reduced.matches ? 0 : hover.y)
    if (pose.x !== x) needsFit = true
    pose.x = easeAngle(pose.x, x, ease)
    pose.y = easeAngle(pose.y, y, ease)
    sculpture.rotation.set(pose.x, pose.y, 0, "XYZ")
    if (needsFit) fitCamera()
    const elapsed = time - signalStart
    const active = !reduced.matches && elapsed < signalDuration
    // Fade the wave in before the root and out past the longest branch.
    pulse.value = active ? (elapsed / signalDuration) * (longestPath + .32) - .16 : flashTimer ? .65 : -1
    renderer.render(scene, camera)
    if (automatic || active || pose.x !== x || pose.y !== y) requestDraw()
    else previous = null
  }

  function requestDraw() {
    if (!inView || document.hidden || events.signal.aborted || renderer.getContext().isContextLost()) {
      cancelAnimationFrame(frame)
      frame = 0
      previous = null
    } else if (!frame) {
      frame = requestAnimationFrame(draw)
    }
  }
  function startSignal(intensity: number) {
    strength.value = intensity
    signalStart = time
    nextSignal = time + 8000 + Math.random() * 4000
  }
  function sendSignal() {
    if (reduced.matches) {
      strength.value = 1
      window.clearTimeout(flashTimer)
      flashTimer = window.setTimeout(() => {
        flashTimer = undefined
        requestDraw()
      }, 350)
    } else {
      startSignal(1)
    }
    requestDraw()
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const unit = 1.05 / Math.min(w, h)
    camera.left = -w * unit
    camera.right = w * unit
    camera.top = h * unit
    camera.bottom = -h * unit
    renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio)))
    renderer.setSize(w, h, false)
    renderer.getDrawingBufferSize(resolution.value)
    scale.value = renderer.getPixelRatio() * Math.max(.70, Math.min(w, h) / 528)
    needsFit = true
    requestDraw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting
    requestDraw()
  })
  visibility.observe(canvas)
  const events = new AbortController()
  const options = { signal: events.signal }
  function clearHover() {
    hover.x = hover.y = 0
    requestDraw()
  }
  function clearSignal() {
    signalStart = -Infinity
    nextSignal = time + firstSignalDelay
    window.clearTimeout(flashTimer)
    flashTimer = undefined
    clearHover()
  }
  function restAfterInput() {
    resumeAt = time + 1200
  }
  function reset() {
    // Take the shortest route home after any number of automatic turns.
    target.x = Math.round(pose.x / fullTurn) * fullTurn
    target.y = Math.round(pose.y / fullTurn) * fullTurn
    restAfterInput()
    clearSignal()
  }
  document.addEventListener("visibilitychange", requestDraw, options)
  reduced.addEventListener("change", clearSignal, options)
  canvas.addEventListener("pointerleave", clearHover, options)
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }, options)
  canvas.addEventListener("pointermove", e => {
    if (!drag) {
      if (e.pointerType === "mouse" && !reduced.matches) {
        hover.x = (e.offsetY / canvas.clientHeight - 0.5) * 0.25
        hover.y = (e.offsetX / canvas.clientWidth - 0.5) * 0.32
        requestDraw()
      }
      return
    }
    if (drag.id !== e.pointerId) return
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return
      drag.moved = true
      target.x += hover.x
      target.y += hover.y
      clearHover()
    }
    const speed = 4.8 / canvas.clientWidth
    target.y += (e.clientX - drag.x) * speed
    target.x += (e.clientY - drag.y) * speed
    drag.x = e.clientX
    drag.y = e.clientY
    requestDraw()
  }, options)
  let wasDragged = false
  canvas.addEventListener("pointerup", e => {
    wasDragged = drag?.id === e.pointerId && drag.moved
  }, options)
  canvas.addEventListener("click", e => {
    if (!wasDragged || e.detail === 0) sendSignal()
    wasDragged = false
  }, options)
  canvas.addEventListener("lostpointercapture", e => {
    if (drag?.id !== e.pointerId) return
    if (drag.moved) restAfterInput()
    drag = null
    requestDraw()
  }, options)
  canvas.addEventListener("keydown", e => {
    switch (e.key) {
      case "ArrowLeft": target.y -= 0.2; break
      case "ArrowRight": target.y += 0.2; break
      case "ArrowUp": target.x -= 0.2; break
      case "ArrowDown": target.x += 0.2; break
      case "Enter": case " ": e.preventDefault(); sendSignal(); return
      case "Home": e.preventDefault(); reset(); return
      default: return
    }
    e.preventDefault()
    restAfterInput()
    clearHover()
  }, options)
  canvas.addEventListener("dblclick", reset, options)
  canvas.addEventListener("webglcontextrestored", requestDraw, options)
  resize()
  return {
    setDark(dark: boolean) {
      dusk.value = Number(dark)
      requestDraw()
    },
    dispose() {
      observer.disconnect()
      visibility.disconnect()
      events.abort()
      cancelAnimationFrame(frame)
      window.clearTimeout(flashTimer)
      for (const child of sculpture.children) {
        if (child instanceof Mesh || child instanceof Points) {
          child.geometry.dispose()
          child.material.dispose()
        }
      }
      renderer.dispose()
    },
  }
}
