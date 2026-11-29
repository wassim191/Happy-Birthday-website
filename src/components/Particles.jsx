import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

// Floating dust + sparks. The amount of dust scales with screen area,
// so phones stay smooth and big screens still feel full.
const Particles = forwardRef(function Particles({ color }, ref) {
  const cv = useRef(null)
  const colorRef = useRef(color)
  colorRef.current = color
  const sparks = useRef([])
  const reduce = useReducedMotion()

  useImperativeHandle(ref, () => ({
    spark(px, py, n) {
      if (reduce) return
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = Math.random() * 4 + 1
        sparks.current.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: Math.random() * 2.2 + 0.8, l: 1 })
      }
    },
  }), [reduce])

  useEffect(() => {
    const c = cv.current
    const x = c.getContext('2d')
    const Dp = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0, H = 0, raf = 0
    let dust = []
    const mkDust = () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.25 + 0.05, a: Math.random() * 6 })

    function size() {
      W = window.innerWidth; H = window.innerHeight
      c.width = W * Dp; c.height = H * Dp
      x.setTransform(Dp, 0, 0, Dp, 0, 0)
      const want = reduce ? 0 : Math.round(Math.min(64, Math.max(24, (W * H) / 32000)))
      while (dust.length < want) dust.push(mkDust())
      dust.length = Math.min(dust.length, want)
    }
    size()
    window.addEventListener('resize', size)

    function loop() {
      x.clearRect(0, 0, W, H)
      x.fillStyle = colorRef.current
      for (const d of dust) {
        d.y -= d.v; d.a += 0.01; d.x += Math.sin(d.a) * 0.2
        if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W }
        x.globalAlpha = 0.15 + 0.25 * Math.abs(Math.sin(d.a))
        x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.283); x.fill()
      }
      const P = sparks.current
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.98; p.l -= 0.012
        if (p.l <= 0) { P.splice(i, 1); continue }
        x.globalAlpha = p.l
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill()
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size) }
  }, [reduce])

  return <canvas id="c" ref={cv} aria-hidden="true" />
})

export default Particles
