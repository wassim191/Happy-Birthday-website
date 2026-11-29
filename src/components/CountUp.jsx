import { useEffect, useState } from 'react'
import { animate, useReducedMotion } from 'framer-motion'

export default function CountUp({ to }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) { setV(to); return }
    const c = animate(0, to, { duration: 1.5, delay: 0.5, ease: [0.33, 1, 0.68, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [to, reduce])
  return (
    <>
      <span aria-hidden="true">{v}</span>
      <span className="sr">{to}</span>
    </>
  )
}
