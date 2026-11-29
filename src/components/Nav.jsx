import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../LangContext.jsx'

export default function Nav({ page, go }) {
  const { t } = useLang()
  const labels = [t.people.mom.name, t.home, t.people.sis.name]
  return (
    <>
      <nav className="nav" aria-label={t.pages}>
        {labels.map((label, i) => (
          <button key={i} type="button" className={page === i ? 'on' : ''} aria-current={page === i ? 'page' : undefined} onClick={() => go(i)}>
            {label}
            {page === i && <motion.span className="line" layoutId="navline" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
          </button>
        ))}
      </nav>
      <AnimatePresence>
        {page > 0 && (
          <motion.button key="l" className="arr l" type="button" aria-label={t.prev} onClick={() => go(page - 1)}
            initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }} whileHover={{ opacity: 1, scale: 1.08 }} whileTap={{ scale: 0.94 }}>‹</motion.button>
        )}
        {page < 2 && (
          <motion.button key="r" className="arr r" type="button" aria-label={t.next} onClick={() => go(page + 1)}
            initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }} whileHover={{ opacity: 1, scale: 1.08 }} whileTap={{ scale: 0.94 }}>›</motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
