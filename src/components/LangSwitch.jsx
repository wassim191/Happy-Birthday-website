import { useLang } from '../LangContext.jsx'
import { LANGS, STRINGS } from '../i18n.js'

export default function LangSwitch({ full = false }) {
  const { lang, setLang, t } = useLang()
  return (
    <div className={'lang' + (full ? ' full' : '')} role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={lang === l ? 'on' : ''}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
        >
          {full ? STRINGS[l].langName : l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
