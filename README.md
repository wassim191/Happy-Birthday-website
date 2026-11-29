# 29 November — Vite + React + Framer Motion

Two birthdays, one date. Bilingual (Français / English), responsive from phones to
big laptop screens.

## Run it

```bash
npm install
npm run dev      # opens on your computer AND on your Wi-Fi (see the "Network" URL) so you can test on a phone
npm run build    # production files go to /dist (works on any static host)
```

For local photo uploads, link the project with the Vercel CLI, pull its development
environment variables, and run `npx vercel dev` instead of `npm run dev`. The Vite
development server does not run the Vercel photo API.

## Edit the content

| What | Where |
|------|-------|
| Names, messages, captions, button labels (both languages) | `src/i18n.js` |
| Birth years, initial photos, page colours, event year | `src/config.js` |
| Song choices and page music | `src/config.js` and `src/audio.js` |
| Persistent photo upload API | `api/photos.js` |

**Photos:** copy them into `public/photos/` and set the paths in `src/config.js`,
e.g. `photos: ['/photos/mom-1.jpg', '/photos/mom-2.jpg', '/photos/mom-3.jpg']`.
The empty frames on each person’s page let the owner add more photos after deployment.
Uploads are stored in Vercel Blob and remain in the gallery across visits and deployments.

### Configure photo uploads on Vercel

1. In the Vercel project, create a **public** Blob store and connect it to the project.
   Enable the `BLOB_READ_WRITE_TOKEN` environment variable when creating the connection;
   the upload API uses it to authorize browser uploads.
2. Add `PHOTO_UPLOAD_PASSWORD` as a Vercel environment variable. Use a unique password
   of at least 16 characters and keep it out of client-prefixed variables such as `VITE_*`.
3. Redeploy after connecting storage and adding the password. The photo frames will
   display saved uploads; selecting an empty frame asks for the owner password before upload.

Only the upload operation requires the password. The gallery and Blob URLs are public:
anyone who has the site or photo link can view them. Uploads accept JPEG, PNG, WebP,
and AVIF images up to 10 MB. Remove uploaded files from the Blob store in the Vercel
dashboard.

**Songs:** the music selector appears after opening the site and remembers a separate
choice for each page. The Schnuffel MP3 is the default; the page instrumental is also
available. To add a song, copy
its audio file into `public/songs/` and add an entry to `SONGS` in `src/config.js`
with a unique `id`, a display `title`, and its `/songs/filename.mp3` path.

**Ages:** the big number is computed from `EVENT_YEAR`, but the messages in `i18n.js`
contain the age in words ("Quarante-six ans") — update those each year.

## Languages

The site opens in the browser's language (French or English) and remembers the choice.
The language switch is on the opening screen and in the top bar. To add a language,
copy a block in `src/i18n.js` and add its code to `LANGS`.

## How it adapts to the device

The site watches what you actually use, not just the screen size, so a tablet with a
keyboard or a touchscreen laptop switch behaviour live.

- **Touch (phones, tablets):** pages follow your finger and snap on release (swipe or flick),
  no arrow buttons, bigger tap targets, a light haptic tick on Android, lighter page transition (no blur).
- **Mouse / trackpad (laptops, desktops):** arrow buttons, ← → keys, two-finger horizontal
  trackpad swipe, hover effects, subtle mouse parallax on the home sky.
- **Layout:** one column on narrow portrait screens, two columns on tablets, laptops and
  phones turned sideways. Safe areas (notches) and the mobile browser toolbar are handled.
- **Reduced motion:** if the device asks for it, animations are cut back and particles are off.
