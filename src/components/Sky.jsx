import { useEffect } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useMode } from '../hooks/useInputMode.js'

function Layer({ k, sx, sy, children }) {
  const x = useTransform(sx, (v) => v * k)
  const y = useTransform(sy, (v) => v * k)
  return <motion.div className="layer" style={{ x, y }}>{children}</motion.div>
}

// Night sky behind the home page. Mouse parallax only on mouse devices;
// on touch screens it stays calm (nothing to hover with, and it saves battery).
export default function Sky({ visible }) {
  const mode = useMode()
  const reduce = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 60, damping: 20 })
  const sy = useSpring(py, { stiffness: 60, damping: 20 })

  useEffect(() => {
    if (mode !== 'mouse' || reduce || !visible) return
    const move = (e) => {
      px.set((e.clientX / window.innerWidth - 0.5) * 2)
      py.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mode, reduce, visible, px, py])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="sky"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4 }}
        >
          <Layer k={-26} sx={sx} sy={sy}><i className="au a1" /></Layer>
          <Layer k={20} sx={sx} sy={sy}><i className="au a2" /></Layer>
          <Layer k={-14} sx={sx} sy={sy}><i className="au a3" /></Layer>
          <Layer k={-6} sx={sx} sy={sy}><i className="st s1" /></Layer>
          <Layer k={-12} sx={sx} sy={sy}><i className="st s2" /></Layer>
          <i className="sh" />
          <i className="hz" />
          <i className="vg" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
