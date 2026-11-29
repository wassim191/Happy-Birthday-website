export const EASE = [0.2, 0.8, 0.2, 1]
export const SLIDE_EASE = [0.77, 0, 0.18, 1]

// Page-to-page transition. `custom` = { d: direction (-1|0|1), b: blur px }
export const pageVariants = {
  enter: ({ d, b }) => ({ x: `${d * 100}%`, opacity: 0.3, scale: 0.93, filter: `blur(${b}px)` }),
  center: ({ b }) => ({
    x: 0, opacity: 1, scale: 1, filter: 'blur(0px)',
    transition: { duration: 0.95, ease: SLIDE_EASE },
  }),
  exit: ({ d, b }) => ({
    x: `${-d * 100}%`, opacity: 0.3, scale: 0.93, filter: `blur(${b}px)`,
    transition: { duration: 0.95, ease: SLIDE_EASE },
  }),
}

// Children inherit the page's enter/center labels, so they stagger in by themselves.
export const rise = {
  enter: { opacity: 0, y: 22 },
  center: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: i * 0.13 + 0.35, ease: EASE } }),
}

export const wipe = {
  enter: { clipPath: 'inset(0% 100% 0% 0%)' },
  center: (i = 0) => ({
    clipPath: 'inset(-30% -30% -30% -30%)',
    transition: { duration: 1.1, delay: i * 0.2 + 0.55, ease: [0.7, 0, 0.2, 1] },
  }),
}
