import { motion } from 'framer-motion'
import { useLang } from '../LangContext.jsx'
import { EVENT_YEAR, DAY, MONTH_INDEX, PEOPLE } from '../config.js'
import { rise } from '../motion.js'
import CountUp from './CountUp.jsx'
import PhotoFrame from './PhotoFrame.jsx'

export default function PersonPage({ who, uploadedPhotos, photosError, onUpload }) {
  const { t } = useLang()
  const cfg = PEOPLE[who]
  const txt = t.people[who]
  const date = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(cfg.year, MONTH_INDEX, DAY))
  const photos = [
    ...cfg.photos.filter(Boolean).map((src) => ({ src, key: src })),
    ...uploadedPhotos.map((photo) => ({ src: photo.url, key: photo.pathname || photo.url })),
  ]
  const addSlots = Math.max(1, 3 - photos.length)

  return (
    <div className={'pg' + (cfg.flip ? ' flip' : '')}>
      <div className="txt">
        <motion.div className="num" variants={rise} custom={0}><CountUp to={EVENT_YEAR - cfg.year} /></motion.div>
        <motion.h2 variants={rise} custom={1}>{txt.name}</motion.h2>
        <motion.p className="kick" variants={rise} custom={2}>{t.born(date)}</motion.p>
        {txt.msg.map((m, i) => (
          <motion.p className="msg" key={i} variants={rise} custom={3 + i}>{m}</motion.p>
        ))}
      </div>
      <div className="gal">
        {photos.map((photo, i) => (
          <PhotoFrame key={photo.key} index={i} src={photo.src} cap={txt.captions[i % txt.captions.length]} />
        ))}
        {Array.from({ length: addSlots }, (_, i) => (
          <PhotoFrame
            key={`add-photo-${i}`}
            index={photos.length + i}
            cap={t.photoAddCaption}
            onUpload={(file, password) => onUpload(who, file, password)}
          />
        ))}
        {photosError && <p className="photo-load-error" role="alert">{t.photoLoadError}</p>}
      </div>
    </div>
  )
}
