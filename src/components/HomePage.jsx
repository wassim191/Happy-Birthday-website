import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../LangContext.jsx'
import { useMode } from '../hooks/useInputMode.js'
import { DAY, PEOPLE } from '../config.js'
import { gesture } from '../gesture.js'
import { rise } from '../motion.js'

const Pill = ({ children, ...p }) => (
  <motion.button className="pill" type="button" whileTap={{ scale: 0.95 }} {...p}>{children}</motion.button>
)

export default function HomePage({ go, onWish }) {
  const { t } = useLang()
  const mode = useMode()
  const [wished, setWished] = useState(false)
  const sub = (mode === 'touch' ? t.homeSubTouch : t.homeSubMouse)(PEOPLE.mom.year, PEOPLE.sis.year)
  const guard = (fn) => (e) => { if (!gesture.swiping) fn(e) }

  return (
    <div className="home">
      <div className="hero">
        <i className="ring" /><i className="ring b" />
        <motion.div className="big" variants={rise} custom={0}>{DAY}</motion.div>
      </div>
      <div className="homeText">
        <motion.h1 variants={rise} custom={1}>{t.homeTitle}</motion.h1>
        <motion.p className="sub" variants={rise} custom={2}>{sub}</motion.p>
        <motion.div className="row" variants={rise} custom={3}>
          <Pill onClick={guard(() => go(0))}>{t.people.mom.name} · {PEOPLE.mom.year}</Pill>
          <Pill onClick={guard((e) => { setWished(true); onWish(e) })}>{t.wishBtn}</Pill>
          <Pill onClick={guard(() => go(2))}>{t.people.sis.name} · {PEOPLE.sis.year}</Pill>
        </motion.div>
        <AnimatePresence>
          {wished && (
            <motion.p
              className="wish"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {t.wish}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
