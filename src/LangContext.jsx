import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STRINGS } from './i18n.js'

const Ctx = createContext(null)
const KEY = 'birthday-lang'

function detect() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved && STRINGS[saved]) return saved
  } catch {}
  const list = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const l of list) {
    const code = String(l).slice(0, 2).toLowerCase()
    if (STRINGS[code]) return code
  }
  return 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(detect)
  const setLang = useCallback((l) => {
    setLangState(l)
    try { localStorage.setItem(KEY, l) } catch {}
  }, [])
  const t = STRINGS[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.title
  }, [lang, t])

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)
