// Synthesized music, ported from the prototype. Swap for real audio files if you like.
// Themes are indexed like the pages: 0 = mom, 1 = home, 2 = sis.

export function createMusic() {
  let AC, master, verb, bus, timer, NB
  let muted = false
  let nextT = 0
  const F = (m) => 440 * Math.pow(2, (m - 69) / 12)

  function init() {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return false
    AC = new Ctor()
    const comp = AC.createDynamicsCompressor()
    master = AC.createGain()
    master.gain.value = 0.8
    master.connect(comp)
    comp.connect(AC.destination)
    verb = AC.createConvolver()
    const n = AC.sampleRate * 2.4
    const b = AC.createBuffer(2, n, AC.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c)
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6)
    }
    verb.buffer = b
    const w = AC.createGain()
    w.gain.value = 0.4
    verb.connect(w)
    w.connect(comp)
    return true
  }

  function mk() {
    const g = AC.createGain()
    g.gain.value = 0
    g.connect(master)
    const s = AC.createGain()
    s.gain.value = 0.55
    g.connect(s)
    s.connect(verb)
    return g
  }

  function nt(o, t, m, d, type, v, lp) {
    const os = AC.createOscillator(), e = AC.createGain(), l = AC.createBiquadFilter()
    os.type = type
    os.frequency.value = F(m)
    l.type = 'lowpass'
    l.frequency.value = lp || 4000
    e.gain.setValueAtTime(0, t)
    e.gain.linearRampToValueAtTime(v, t + 0.012)
    e.gain.exponentialRampToValueAtTime(0.0001, t + d)
    os.connect(l); l.connect(e); e.connect(o)
    os.start(t); os.stop(t + d + 0.05)
  }

  function noise(o, t, d, v, hp) {
    if (!NB) {
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate)
      const a = NB.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    }
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), e = AC.createGain()
    s.buffer = NB
    f.type = 'highpass'
    f.frequency.value = hp
    e.gain.setValueAtTime(v, t)
    e.gain.exponentialRampToValueAtTime(0.0001, t + d)
    s.connect(f); f.connect(e); e.connect(o)
    s.start(t); s.stop(t + d)
  }

  function kick(o, t) {
    const os = AC.createOscillator(), e = AC.createGain()
    os.frequency.setValueAtTime(150, t)
    os.frequency.exponentialRampToValueAtTime(42, t + 0.12)
    e.gain.setValueAtTime(0.7, t)
    e.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
    os.connect(e); e.connect(o)
    os.start(t); os.stop(t + 0.32)
  }

  // Happy Birthday (public domain), music-box over a soft pad
  const HB = [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],[67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,1],[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,3]]
  const HC = [[48,55,64],[43,50,59],[41,48,57],[48,55,64],[48,55,64],[43,50,59],[48,55,64],[48,55,64]]

  const T = [
    // mom: slow ballad in F, warm piano and pad
    { bpm: 66, beats: 16, play(o, t, s) {
      const CH = [[62,65,69],[58,62,65],[53,57,60],[60,64,67]]
      const ML = [[0,69,1.5],[1.5,72,.5],[2,74,2],[4,72,1.5],[5.5,70,.5],[6,69,2],[8,65,1.5],[9.5,67,.5],[10,69,2],[12,67,1],[13,65,1],[14,64,2]]
      for (let b = 0; b < 4; b++) {
        CH[b].forEach((m) => nt(o, t + b * 4 * s, m - 12, 4 * s, 'sawtooth', 0.035, 500))
        for (let i = 0; i < 8; i++)
          nt(o, t + (b * 4 + i * 0.5) * s, CH[b][[0,1,2,1,2,1,2,1][i]] + (i % 2 ? 12 : 0), 1.6, 'triangle', 0.13, 2400)
      }
      ML.forEach((m) => nt(o, t + m[0] * s, m[1] + 12, m[2] * s + 0.8, 'sine', 0.17, 3500))
    } },
    // home: happy birthday
    { bpm: 76, beats: 28, play(o, t, s) {
      let tt = 0
      HB.forEach((m) => {
        nt(o, t + tt * s, m[0] + 12, 1.8, 'sine', 0.2, 5000)
        nt(o, t + tt * s, m[0] + 24, 0.6, 'sine', 0.05, 6000)
        tt += m[1]
      })
      HC.forEach((c, b) => {
        const bt = t + (1 + b * 3) * s
        nt(o, bt, c[0] - 12, 3 * s, 'sine', 0.2, 600)
        c.forEach((m, j) => nt(o, bt + j * s, m, 1.6, 'triangle', 0.07, 1800))
      })
    } },
    // sis: brighter 108 bpm groove in A minor
    { bpm: 108, beats: 16, play(o, t, s) {
      const CS = [[57,60,64],[53,57,60],[60,64,67],[55,59,62]], R = [45,41,48,43]
      for (let b = 0; b < 4; b++)
        for (let q = 0; q < 16; q++) {
          const tm = t + (b * 4 + q * 0.25) * s
          if (q === 0 || q === 8 || q === 11) kick(o, tm)
          if (q === 4 || q === 12) noise(o, tm, 0.14, 0.3, 1500)
          if (q % 2 === 0) noise(o, tm, 0.04, 0.1, 7000)
          if (q === 0 || q === 6 || q === 10) nt(o, tm, R[b], 0.28, 'sawtooth', 0.16, 420)
          nt(o, tm, CS[b][[0,1,2,1][q % 4]] + 12, 0.2, 'sawtooth', 0.045, 2600)
          if (q === 0 && b % 2 === 0) nt(o, tm, CS[b][2] + 24, 1.4, 'sine', 0.11, 4000)
        }
    } },
  ]

  let cur = -1
  function theme(i) {
    cur = i
    if (!AC || muted) return
    const old = bus
    if (old) {
      old.gain.cancelScheduledValues(AC.currentTime)
      old.gain.setValueAtTime(old.gain.value, AC.currentTime)
      old.gain.linearRampToValueAtTime(0, AC.currentTime + 0.9)
      setTimeout(() => old.disconnect(), 1600)
    }
    clearInterval(timer)
    bus = mk()
    bus.gain.linearRampToValueAtTime(1, AC.currentTime + 1.4)
    const th = T[i], b = bus, sp = 60 / th.bpm
    nextT = AC.currentTime + 0.7
    timer = setInterval(() => {
      while (nextT < AC.currentTime + 1.5) {
        th.play(b, nextT, sp)
        nextT += th.beats * sp
      }
    }, 250)
  }

  function stop() {
    clearInterval(timer)
    if (!AC || !bus) return
    const old = bus
    old.gain.cancelScheduledValues(AC.currentTime)
    old.gain.setValueAtTime(old.gain.value, AC.currentTime)
    old.gain.linearRampToValueAtTime(0, AC.currentTime + 0.4)
    setTimeout(() => old.disconnect(), 700)
    bus = null
  }

  return {
    // Must be called from a tap/click handler (browsers block audio otherwise).
    start() {
      try {
        if (AC) AC.resume()
        else init()
      } catch (e) { console.warn('Audio unavailable', e) }
    },
    theme(i) { try { theme(i) } catch (e) { console.warn(e) } },
    stop() { try { stop() } catch (e) { console.warn(e) } },
    setMuted(m, page, startTheme = true) {
      muted = m
      if (!AC) return
      if (m) {
        clearInterval(timer)
        if (bus) bus.gain.linearRampToValueAtTime(0, AC.currentTime + 0.4)
      } else if (startTheme) theme(page ?? cur)
    },
    chime() {
      if (!AC || muted) return
      const o = mk()
      o.gain.value = 1
      ;[72, 76, 79, 84, 88].forEach((m, i) => nt(o, AC.currentTime + i * 0.13, m, 1.6, 'sine', 0.16, 6000))
    },
    suspend() { if (AC) AC.suspend() },
    resume() { if (AC && !muted) AC.resume() },
  }
}
