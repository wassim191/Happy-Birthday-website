import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../LangContext.jsx'
import { useMode } from '../hooks/useInputMode.js'
import { gesture } from '../gesture.js'
import { wipe } from '../motion.js'

const ROT = [-2.2, 1.6, -1]
const AR = ['4/5', '1/1', '16/9']

export default function PhotoFrame({ src, cap, index, onUpload }) {
  const { t } = useLang()
  const mode = useMode()
  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (dialogOpen && !dialog.open) dialog.showModal()
    else if (!dialogOpen && dialog.open) dialog.close()
  }, [dialogOpen])

  const submitUpload = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('photo')
    const password = form.get('password')

    if (!(file instanceof File) || !file.size) {
      setError(t.photoChooseFirst)
      return
    }
    if (!file.type.startsWith('image/')) {
      setError(t.photoInvalidType)
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(t.photoTooLarge)
      return
    }

    setUploading(true)
    setError('')
    try {
      await onUpload(file, password)
      formRef.current.reset()
      setDialogOpen(false)
    } catch (uploadError) {
      setError(uploadError.message || t.photoUploadFailed)
    } finally {
      setUploading(false)
    }
  }

  const openDialog = (event) => {
    if (gesture.swiping) {
      event.preventDefault()
      return
    }
    setError('')
    setDialogOpen(true)
  }

  return (
    <motion.figure
      className="fr"
      variants={wipe}
      custom={index}
      style={{ rotate: ROT[index % 3], '--ar': AR[index % 3] }}
    >
      {src ? (
        <div className="ph"><img src={src} alt={cap} draggable={false} /></div>
      ) : (
        <button className="ph empty photo-add-trigger" type="button" onClick={openDialog}>
          <span aria-hidden="true">＋</span><span>{mode === 'touch' ? t.addPhotoTouch : t.addPhotoMouse}</span>
        </button>
      )}
      <figcaption>{cap}</figcaption>
      {!src && (
        <dialog
          className="photo-dialog"
          ref={dialogRef}
          onCancel={() => setDialogOpen(false)}
          onClick={(event) => { if (event.target === event.currentTarget) setDialogOpen(false) }}
        >
          <form ref={formRef} onSubmit={submitUpload}>
            <h2>{t.photoUploadTitle}</h2>
            <label>
              {t.photoFileLabel}
              <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required />
            </label>
            <label>
              {t.photoPassword}
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            {error && <p className="photo-error" role="alert">{error}</p>}
            <div className="photo-dialog-actions">
              <button type="button" onClick={() => setDialogOpen(false)} disabled={uploading}>{t.photoCancel}</button>
              <button type="submit" disabled={uploading}>{uploading ? t.photoUploading : t.photoUploadButton}</button>
            </div>
          </form>
        </dialog>
      )}
    </motion.figure>
  )
}
