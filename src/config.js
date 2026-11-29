// ---- Things you will edit most often -------------------------------------
// Texts (names, messages, captions) live in i18n.js so each language has its own.

export const EVENT_YEAR = 2026 // the year being celebrated; ages are computed from it
export const DAY = 29
export const MONTH_INDEX = 10 // November (0 = January)

export const ORDER = ['mom', 'home', 'sis'] // page order, left to right
export const START_PAGE = 1

export const INSTRUMENTAL = 'instrumental'
export const DEFAULT_MUSIC = 'arabic-dub'
export const SONGS = [
  {
    id: 'arabic-dub',
    title: 'Schnuffel - I love you so (Arabic Dub)',
    src: '/songs/Schnuffel-I love you so (Arabic Dub).mp3',
  },
]

export const PEOPLE = {
  mom: {
    year: 1980,
    flip: false,
    // Put initial photos in /public/photos and use paths like "/photos/mom-1.jpg".
    // Leave "" to show a Vercel Blob upload slot.
    photos: ['', '', ''],
  },
  sis: {
    year: 2012,
    flip: true,
    photos: ['', '', ''],
  },
}

// One colour theme per page, same order as ORDER.
export const THEMES = [
  { bg: '#3b0f1f', g1: '#8a2c47', acc: '#f2c9c2' }, // mom
  { bg: '#0f1836', g1: '#2e3f8f', acc: '#e6c98f' }, // home
  { bg: '#0a3236', g1: '#2a8a8f', acc: '#cdb8ff' }, // sis
]
