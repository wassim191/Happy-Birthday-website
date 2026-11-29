import { createContext, useContext, useEffect, useState } from 'react'

// "touch" = finger or pen, "mouse" = mouse/trackpad.
// Starts from the device's main pointer, then follows whatever the person
// actually uses, so an iPad with a keyboard or a touchscreen laptop adapts live.
export const InputModeContext = createContext('mouse')
export const useMode = () => useContext(InputModeContext)

const initial = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'

export function useInputMode() {
  const [mode, setMode] = useState(initial)
  useEffect(() => {
    const on = (e) => {
      if (e.pointerType === 'mouse') setMode('mouse')
      else if (e.pointerType === 'touch' || e.pointerType === 'pen') setMode('touch')
    }
    addEventListener('pointerdown', on, { passive: true })
    addEventListener('pointermove', on, { passive: true })
    return () => {
      removeEventListener('pointerdown', on)
      removeEventListener('pointermove', on)
    }
  }, [])
  return mode
}
