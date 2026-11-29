import { motion } from 'framer-motion'
import { useLang } from '../LangContext.jsx'
import LangSwitch from './LangSwitch.jsx'

const radius = () => Math.hypot(window.innerWidth, window.innerHeight)
const variants = {
  show: (o) => ({ clipPath: `circle(${radius()}px at ${o.x}px ${o.y}px)` }),
  hide: (o) => ({
    clipPath: `circle(0px at ${o.x}px ${o.y}px)`,
    transition: { duration: 1.1, ease: [0.7, 0, 0.2, 1] },
  }),
}

// Opening screen. Language is chosen here first, so nobody has to read English to get in.
export default function Gate({ origin, onOpen }) {
  const { t } = useLang()
  return (
    <motion.div
      className="gate"
      custom={origin}
      variants={variants}
      initial="show"
      animate="show"
      exit="hide"
    >
      <LangSwitch full />
      <h1>{t.gateTitle[0]}<br />{t.gateTitle[1]}</h1>
      <motion.button className="pill" type="button" onClick={onOpen} whileTap={{ scale: 0.96 }} autoFocus>
        {t.open}
      </motion.button>
    </motion.div>
  )
}
