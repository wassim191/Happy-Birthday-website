import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from './LangContext.jsx'
import { InputModeContext, useInputMode } from './hooks/useInputMode.js'
import { createMusic } from './audio.js'
import { gesture } from './gesture.js'
import { pageVariants } from './motion.js'
import { DEFAULT_MUSIC, INSTRUMENTAL, SONGS, START_PAGE, THEMES } from './config.js'
import Particles from './components/Particles.jsx'
import Sky from './components/Sky.jsx'
import Gate from './components/Gate.jsx'
import Nav from './components/Nav.jsx'
import HomePage from './components/HomePage.jsx'
import PersonPage from './components/PersonPage.jsx'
import LangSwitch from './components/LangSwitch.jsx'

const LAST = 2
const clamp = (n) => Math.max(0, Math.min(LAST, n))
const MUSIC_KEY = 'birthday-page-music-v2'
const LEGACY_MUSIC_KEY = 'birthday-page-music'

function loadMusicChoices() {
  try {
    const saved = localStorage.getItem(MUSIC_KEY)
    if (saved) return musicChoicesFrom(JSON.parse(saved))

    const legacy = localStorage.getItem(LEGACY_MUSIC_KEY)
    if (!legacy) return Array(LAST + 1).fill(DEFAULT_MUSIC)
    return musicChoicesFrom(JSON.parse(legacy), true)
  } catch {
    return Array(LAST + 1).fill(DEFAULT_MUSIC)
  }
}

function musicChoicesFrom(saved, migrateDefault = false) {
  if (!Array.isArray(saved)) return Array(LAST + 1).fill(DEFAULT_MUSIC)
  return Array.from({ length: LAST + 1 }, (_, i) => {
    if (saved[i] === INSTRUMENTAL) return migrateDefault ? DEFAULT_MUSIC : INSTRUMENTAL
    return SONGS.some((song) => song.id === saved[i]) ? saved[i] : DEFAULT_MUSIC
  })
}

export default function App() {
  const { t } = useLang()
  const mode = useInputMode()
  const touch = mode === 'touch'

  const [opened, setOpened] = useState(false)
  const [origin, setOrigin] = useState(() => ({ x: window.innerWidth / 2, y: window.innerHeight * 0.6 }))
  const [[page, dir], setNav] = useState([START_PAGE, 0])
  const [muted, setMuted] = useState(false)
  const [musicChoices, setMusicChoices] = useState(loadMusicChoices)
  const [uploadedPhotos, setUploadedPhotos] = useState({ mom: [], sis: [] })
  const [photosError, setPhotosError] = useState(false)

  const musicRef = useRef(null)
  if (!musicRef.current) musicRef.current = createMusic()
  const music = musicRef.current
  const songRef = useRef(null)
  const musicPickerRef = useRef(null)
  const fx = useRef(null)
  const touchRef = useRef(touch)
  touchRef.current = touch

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/photos', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Photo list request failed (${response.status})`)
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('Photo API response is not JSON')
        }
        const data = await response.json()
        if (!Array.isArray(data.photos)) throw new Error('Photo list response is invalid')
        return data.photos
      })
      .then((photos) => {
        const grouped = { mom: [], sis: [] }
        for (const photo of photos) {
          if ((photo.person === 'mom' || photo.person === 'sis') && typeof photo.url === 'string') {
            grouped[photo.person].push(photo)
          }
        }
        const mergePhotos = (loaded, current) => {
          const byPath = new Map(loaded.map((photo) => [photo.pathname || photo.url, photo]))
          current.forEach((photo) => byPath.set(photo.pathname || photo.url, photo))
          return [...byPath.values()]
        }
        setUploadedPhotos((current) => ({
          mom: mergePhotos(grouped.mom, current.mom),
          sis: mergePhotos(grouped.sis, current.sis),
        }))
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        console.warn('Unable to load uploaded photos', error)
        setPhotosError(true)
      })
    return () => controller.abort()
  }, [])

  // navigation -------------------------------------------------------------
  const go = useCallback((n) => setNav((prev) => {
    const c = clamp(n)
    return c === prev[0] ? prev : [c, c > prev[0] ? 1 : -1]
  }), [])
  const step = useCallback((d) => setNav((prev) => {
    const c = clamp(prev[0] + d)
    return c === prev[0] ? prev : [c, c > prev[0] ? 1 : -1]
  }), [])

  // theme colours, page music, sparkles, haptics ---------------------------
  useEffect(() => {
    const th = THEMES[page]
    const s = document.body.style
    s.setProperty('--bg', th.bg); s.setProperty('--g1', th.g1); s.setProperty('--acc', th.acc)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th.bg)
  }, [page])

  useEffect(() => {
    if (!opened) return
    const selected = musicChoices[page]
    const song = SONGS.find((item) => item.id === selected)
    const audio = songRef.current

    if (muted) {
      audio.pause()
      music.setMuted(true, page)
    } else if (song) {
      music.setMuted(false, page, false)
      music.stop()
      if (audio.getAttribute('src') !== song.src) audio.src = song.src
      audio.play().catch((error) => console.warn('Unable to play selected song', error))
    } else {
      audio.pause()
      music.setMuted(false, page)
    }

    if (touchRef.current) navigator.vibrate?.(8)
    const id = setTimeout(() => fx.current?.spark(window.innerWidth / 2, window.innerHeight * 0.4, 36), 700)
    return () => clearTimeout(id)
  }, [page, opened, music, musicChoices, muted])

  useEffect(() => {
    try { localStorage.setItem(MUSIC_KEY, JSON.stringify(musicChoices)) } catch {}
  }, [musicChoices])

  useEffect(() => {
    const closeMusicPicker = (event) => {
      const picker = musicPickerRef.current
      if (picker?.open && !picker.contains(event.target)) picker.open = false
    }
    document.addEventListener('pointerdown', closeMusicPicker)
    return () => document.removeEventListener('pointerdown', closeMusicPicker)
  }, [])

  // input: keyboard + trackpad / horizontal wheel ---------------------------
  useEffect(() => {
    if (!opened) return
    const key = (e) => {
      if (e.target instanceof HTMLElement && e.target.matches('input,textarea')) return
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    let last = 0
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return
      const now = performance.now()
      const gap = now - last
      last = now
      if (gap < 160) return // still the same swipe (trackpad momentum)
      step(e.deltaX > 0 ? 1 : -1)
    }
    addEventListener('keydown', key)
    addEventListener('wheel', wheel, { passive: true })
    return () => { removeEventListener('keydown', key); removeEventListener('wheel', wheel) }
  }, [opened, step])

  // pause music when the tab is hidden -------------------------------------
  useEffect(() => {
    const vis = () => {
      if (document.hidden) {
        music.suspend()
        songRef.current.pause()
      } else {
        music.resume()
        const selected = musicChoices[page]
        if (!muted && SONGS.some((song) => song.id === selected)) {
          songRef.current.play().catch((error) => console.warn('Unable to resume selected song', error))
        }
      }
    }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [music, musicChoices, page, muted])

  useEffect(() => { document.documentElement.dataset.input = mode }, [mode])

  // handlers ---------------------------------------------------------------
  const onOpen = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const fromKeyboard = e.detail === 0
    setOrigin({ x: fromKeyboard ? r.left + r.width / 2 : e.clientX, y: fromKeyboard ? r.top + r.height / 2 : e.clientY })
    music.start() // must happen inside the tap
    if (musicChoices[page] !== INSTRUMENTAL) {
      const song = SONGS.find((item) => item.id === musicChoices[page])
      if (song && songRef.current) {
        songRef.current.src = song.src
        songRef.current.play().catch((error) => console.warn('Unable to play selected song', error))
      }
    }
    setOpened(true)
  }

  const toggleSound = () => {
    const m = !muted
    setMuted(m)
  }

  const selectMusic = (value) => {
    const next = musicChoices.slice()
    next[page] = value
    setMusicChoices(next)
    musicPickerRef.current.open = false
    musicPickerRef.current.querySelector('summary')?.focus()
  }

  const uploadPhoto = async (person, file, password) => {
    const filename = file.name
      .normalize('NFKD')
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 100) || 'photo'
    try {
      const { upload } = await import('@vercel/blob/client')
      const blob = await upload(`birthday-photos/${person}/${filename}`, file, {
        access: 'public',
        handleUploadUrl: '/api/photos',
        clientPayload: JSON.stringify({ password }),
      })
      const photo = {
        person,
        url: blob.url,
        pathname: blob.pathname,
        uploadedAt: new Date().toISOString(),
      }
      setUploadedPhotos((current) => ({ ...current, [person]: [...current[person], photo] }))
    } catch (error) {
      const detail = error instanceof Error ? error.message : ''
      if (/401|unauthorized|incorrect.*password/i.test(detail)) throw new Error(t.photoWrongPassword)
      throw new Error(t.photoUploadFailed)
    }
  }

  const closeMusicPicker = (event) => {
    if (event.key !== 'Escape' || !musicPickerRef.current.open) return
    musicPickerRef.current.open = false
    musicPickerRef.current.querySelector('summary')?.focus()
  }

  const onWish = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const W = window.innerWidth, H = window.innerHeight
    fx.current?.spark(r.left + r.width / 2, r.top, 60)
    fx.current?.spark(W * 0.25, H * 0.45, 30)
    fx.current?.spark(W * 0.75, H * 0.45, 30)
    music.chime()
  }

  const onDragStart = () => { gesture.swiping = true }
  const onDragEnd = (_, { offset, velocity }) => {
    setTimeout(() => { gesture.swiping = false }, 80)
    const w = window.innerWidth
    if (offset.x < -w * 0.18 || velocity.x < -500) step(1)
    else if (offset.x > w * 0.18 || velocity.x > 500) step(-1)
  }

  // On touch: lighter transition (no blur) and finger-follow dragging.
  const custom = { d: dir, b: touch ? 0 : 5 }

  return (
    <InputModeContext.Provider value={mode}>
      <Particles ref={fx} color={THEMES[page].acc} />

      <header className="top">
        <span>{t.title}</span>
        <div className="tools">
          <LangSwitch />
          {opened && (
            <>
              <button className="snd" type="button" aria-pressed={!muted} onClick={toggleSound}>
                {muted ? t.soundOff : t.soundOn}
              </button>
              <details className="music-picker" ref={musicPickerRef} onKeyDown={closeMusicPicker}>
                <summary aria-label={`${t.musicLabel}: ${musicChoices[page] === INSTRUMENTAL ? t.musicInstrumental : SONGS.find((song) => song.id === musicChoices[page])?.title}`}>
                  <span className="music-icon" aria-hidden="true">♫</span>
                  <span className="music-title">
                    {musicChoices[page] === INSTRUMENTAL
                      ? t.musicInstrumental
                      : SONGS.find((song) => song.id === musicChoices[page])?.title}
                  </span>
                  <span className="music-chevron" aria-hidden="true" />
                </summary>
                <div className="music-options" role="group" aria-label={t.musicLabel}>
                  <button type="button" aria-pressed={musicChoices[page] === INSTRUMENTAL} onClick={() => selectMusic(INSTRUMENTAL)}>
                    <span>{t.musicInstrumental}</span>
                    {musicChoices[page] === INSTRUMENTAL && <span className="music-check" aria-hidden="true">✓</span>}
                  </button>
                  {SONGS.map((song) => (
                    <button key={song.id} type="button" aria-pressed={musicChoices[page] === song.id} onClick={() => selectMusic(song.id)}>
                      <span>{song.title}</span>
                      {musicChoices[page] === song.id && <span className="music-check" aria-hidden="true">✓</span>}
                    </button>
                  ))}
                </div>
              </details>
            </>
          )}
        </div>
      </header>
      <audio ref={songRef} loop preload="none" />

      <Sky visible={opened && page === 1} />

      {opened && (
        <>
          <div className="stage">
            <AnimatePresence custom={custom} mode="popLayout">
              <motion.section
                key={page}
                className="page"
                custom={custom}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                drag={touch ? 'x' : false}
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={{ left: page < LAST ? 0.5 : 0.12, right: page > 0 ? 0.5 : 0.12 }}
                dragMomentum={false}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              >
                {page === 0 && <PersonPage who="mom" uploadedPhotos={uploadedPhotos.mom} photosError={photosError} onUpload={uploadPhoto} />}
                {page === 1 && <HomePage go={go} onWish={onWish} />}
                {page === 2 && <PersonPage who="sis" uploadedPhotos={uploadedPhotos.sis} photosError={photosError} onUpload={uploadPhoto} />}
              </motion.section>
            </AnimatePresence>
          </div>
          <Nav page={page} go={go} />
        </>
      )}

      <AnimatePresence custom={origin}>
        {!opened && <Gate key="gate" origin={origin} onOpen={onOpen} />}
      </AnimatePresence>
    </InputModeContext.Provider>
  )
}
