(() => {
  'use strict';

  // =========================================================================
  // DOM References
  // =========================================================================
  const stageEl = document.getElementById('stage');
  const nightBackdropEl = document.getElementById('night-backdrop');
  const ambientPoemEl = document.getElementById('ambient-poem');
  const canvas = document.getElementById('scene-canvas');
  const ctx = canvas.getContext('2d');
  const poemStageEl = document.getElementById('poem-stage');
  const giftTreeEl = document.getElementById('gift-tree');
  const poemStarEl = document.getElementById('poem-star');
  const treeRowsEl = document.getElementById('tree-rows');
  const hintPillEl = document.getElementById('hint-pill');
  const replayBtn = document.getElementById('replay-btn');
  const soundBtn = document.getElementById('sound-btn');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');

  // =========================================================================
  // Web Audio Christmas Song & Festive Chimes Synthesizer (Zero External Files)
  // Plays polyphonic Celesta / Music-Box + Warm Harp + Soft Pad + Sleigh Bells
  // Medley: "Jingle Bells (铃儿响叮当)" & "We Wish You a Merry Christmas (祝你圣诞快乐)"
  // =========================================================================
  const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  // Jingle Bells (G Major, 4/4, sparkling music-box arrangement)
  // Each step: { b: durationInBeats, m: melodyMidi (or null), c: chordMidiArray (optional), bell: bool }
  const SONG_JINGLE_BELLS = {
    bpm: 124,
    notes: [
      // Bar 1-4: Jingle bells, jingle bells, jingle all the way
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 2, m: 83, c: [62, 67, 71], bell: true },
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 2, m: 83, c: [62, 67, 71], bell: true },
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 86 },
      { b: 1.5, m: 79, c: [59, 62, 67], bell: true },
      { b: 0.5, m: 81 },
      { b: 2, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 2, m: null, c: [62, 67, 74] },

      // Bar 5-8: Oh what fun it is to ride in a one-horse open sleigh
      { b: 1, m: 84, c: [60, 64, 67, 72], bell: true },
      { b: 1, m: 84 },
      { b: 1.5, m: 84, c: [64, 67, 72], bell: true },
      { b: 0.5, m: 84 },
      { b: 1, m: 84, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 1, m: 83, c: [62, 67, 71], bell: true },
      { b: 0.5, m: 83 },
      { b: 0.5, m: 83 },
      { b: 1, m: 83, c: [57, 64, 69, 73], bell: true },
      { b: 1, m: 81 },
      { b: 1, m: 81, c: [64, 69], bell: true },
      { b: 1, m: 83 },
      { b: 2, m: 81, c: [50, 62, 66, 69], bell: true },
      { b: 2, m: 86, c: [62, 66, 72], bell: true },

      // Bar 9-12: Jingle bells, jingle bells, jingle all the way
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 2, m: 83, c: [62, 67, 71], bell: true },
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 2, m: 83, c: [62, 67, 71], bell: true },
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 86 },
      { b: 1.5, m: 79, c: [59, 62, 67], bell: true },
      { b: 0.5, m: 81 },
      { b: 2, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 2, m: null, c: [62, 67, 74] },

      // Bar 13-16: Oh what fun it is to ride in a one-horse open sleigh!
      { b: 1, m: 84, c: [60, 64, 67, 72], bell: true },
      { b: 1, m: 84 },
      { b: 1.5, m: 84, c: [64, 67, 72], bell: true },
      { b: 0.5, m: 84 },
      { b: 1, m: 84, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 83 },
      { b: 1, m: 83, c: [62, 67, 71], bell: true },
      { b: 0.5, m: 83 },
      { b: 0.5, m: 83 },
      { b: 1, m: 86, c: [50, 62, 66, 72], bell: true },
      { b: 1, m: 86 },
      { b: 1, m: 84, c: [62, 66, 69], bell: true },
      { b: 1, m: 81 },
      { b: 3, m: 79, c: [55, 59, 62, 67, 71], bell: true },
      { b: 1, m: null }
    ]
  };

  // We Wish You a Merry Christmas (G Major, 3/4 cozy winter waltz)
  const SONG_MERRY_CHRISTMAS = {
    bpm: 122,
    notes: [
      // Pickup: We
      { b: 1, m: 74 },
      // Bar 1-2: wish you a Merry Christmas, We
      { b: 1, m: 79, c: [55, 62, 67, 71], bell: true },
      { b: 0.5, m: 79 },
      { b: 0.5, m: 81 },
      { b: 0.5, m: 79 },
      { b: 0.5, m: 78 },
      { b: 1, m: 76, c: [60, 64, 67, 72], bell: true },
      { b: 1, m: 76 },
      { b: 1, m: 76 },
      // Bar 3-4: wish you a Merry Christmas, We
      { b: 1, m: 81, c: [57, 64, 69, 72], bell: true },
      { b: 0.5, m: 81 },
      { b: 0.5, m: 83 },
      { b: 0.5, m: 81 },
      { b: 0.5, m: 79 },
      { b: 1, m: 78, c: [50, 62, 66, 69], bell: true },
      { b: 1, m: 74 },
      { b: 1, m: 74 },
      // Bar 5-6: wish you a Merry Christmas and a
      { b: 1, m: 83, c: [59, 63, 66, 71], bell: true },
      { b: 0.5, m: 83 },
      { b: 0.5, m: 84 },
      { b: 0.5, m: 83 },
      { b: 0.5, m: 81 },
      { b: 1, m: 79, c: [52, 59, 64, 67], bell: true },
      { b: 1, m: 76 },
      { b: 0.5, m: 74 },
      { b: 0.5, m: 74 },
      // Bar 7-8: Happy New Year! Good
      { b: 1, m: 76, c: [60, 64, 67] },
      { b: 1, m: 81, c: [57, 64, 69] },
      { b: 1, m: 78, c: [50, 62, 66, 72] },
      { b: 2, m: 79, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 74 },
      // Bar 9-12: tidings we bring to you and your kin, Good
      { b: 1, m: 79, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 79 },
      { b: 1, m: 79 },
      { b: 2, m: 78, c: [50, 62, 66, 69], bell: true },
      { b: 1, m: 78 },
      { b: 1, m: 79, c: [52, 59, 64, 67], bell: true },
      { b: 1, m: 78 },
      { b: 1, m: 76, c: [57, 64, 69] },
      { b: 2, m: 74, c: [50, 62, 66, 69], bell: true },
      { b: 1, m: 81 },
      // Bar 13-16: tidings for Christmas and a Happy New Year!
      { b: 1, m: 83, c: [55, 62, 67, 71], bell: true },
      { b: 1, m: 81 },
      { b: 1, m: 79, c: [52, 59, 64, 67] },
      { b: 1, m: 86, c: [50, 62, 66, 69], bell: true },
      { b: 1, m: 74 },
      { b: 0.5, m: 74 },
      { b: 0.5, m: 74 },
      { b: 1, m: 76, c: [60, 64, 67] },
      { b: 1, m: 81, c: [57, 64, 69] },
      { b: 1, m: 78, c: [50, 62, 66, 72] },
      { b: 3, m: 79, c: [55, 59, 62, 67, 71], bell: true },
      { b: 1, m: null }
    ]
  };

  class FestiveAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicBus = null;
      this.fxBus = null;
      this.enabled = true;

      // Sequencer state
      this.isPlaying = false;
      this.playlist = [SONG_JINGLE_BELLS, SONG_MERRY_CHRISTMAS];
      this.songIdx = 0;
      this.noteIdx = 0;
      this.nextNoteTime = 0;
      this.schedulerId = null;
      this.warmPadMode = false;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        const ac = new AudioCtx();
        this.ctx = ac;

        // Master output with gentle warm low-pass filter
        const master = ac.createGain();
        master.gain.value = 0.88;
        const warmFilter = ac.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.value = 5400;
        master.connect(warmFilter);
        warmFilter.connect(ac.destination);
        this.master = master;

        // Subtle snowy-night delay/reverb shimmer bus
        const delay = ac.createDelay(0.6);
        delay.delayTime.value = 0.24;
        const delayFilter = ac.createBiquadFilter();
        delayFilter.type = 'lowpass';
        delayFilter.frequency.value = 2200;
        const feedback = ac.createGain();
        feedback.gain.value = 0.25;
        const wet = ac.createGain();
        wet.gain.value = 0.24;

        delay.connect(delayFilter);
        delayFilter.connect(feedback);
        feedback.connect(delay);
        delayFilter.connect(wet);
        wet.connect(master);

        this.musicBus = ac.createGain();
        this.musicBus.gain.value = 0.82;
        this.musicBus.connect(master);
        this.musicBus.connect(delay);

        this.fxBus = ac.createGain();
        this.fxBus.gain.value = 0.9;
        this.fxBus.connect(master);
        this.fxBus.connect(delay);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      // iOS Safari / WeChat WebView silent-buffer unlock inside first user gesture
      if (this.ctx && !this._unlocked) {
        try {
          const b = this.ctx.createBuffer(1, 1, 22050);
          const s = this.ctx.createBufferSource();
          s.buffer = b;
          s.connect(this.ctx.destination);
          s.start(0);
          this._unlocked = true;
        } catch (_) {}
      }
      return this.ctx;
    }

    updateButtonVisual() {
      soundIconOn.classList.toggle('hidden', !this.enabled);
      soundIconOff.classList.toggle('hidden', this.enabled);
      soundBtn.setAttribute('aria-pressed', String(this.enabled));
      soundBtn.classList.toggle('playing', this.enabled && this.isPlaying);
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) {
        if (this.musicBus && this.ctx) {
          this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
          this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
        }
        this.stopSongScheduler(false);
      } else {
        const ac = this.ensure();
        if (ac && this.musicBus) {
          this.musicBus.gain.cancelScheduledValues(ac.currentTime);
          this.musicBus.gain.setTargetAtTime(0.82, ac.currentTime, 0.08);
        }
        if (state.phase === 'tree' || state.phase === 'morph' || state.phase === 'poem') {
          this.startChristmasSong(state.phase === 'poem' ? 1 : 0, state.phase === 'poem');
        } else {
          this.playBell(880, 0.25, 0.06);
        }
      }
      this.updateButtonVisual();
    }

    // ---- Instruments ----
    playCelesta(freq, startTime, duration, volume = 0.085) {
      const ac = this.ctx;
      if (!ac || !this.musicBus) return;
      const dur = Math.max(0.28, duration);

      // Pure music-box fundamental
      const osc1 = ac.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      // Warm celesta 2nd harmonic
      const osc2 = ac.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      // Delicate crystalline tine ping (4th harmonic, brief)
      const osc3 = ac.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 4.006, startTime);

      const g1 = ac.createGain();
      g1.gain.setValueAtTime(0.0001, startTime);
      g1.gain.linearRampToValueAtTime(volume, startTime + 0.009);
      g1.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + dur * 0.45);
      g1.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + 0.35);

      const g2 = ac.createGain();
      g2.gain.setValueAtTime(0.0001, startTime);
      g2.gain.linearRampToValueAtTime(volume * 0.19, startTime + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * 0.65);

      const g3 = ac.createGain();
      g3.gain.setValueAtTime(0.0001, startTime);
      g3.gain.linearRampToValueAtTime(volume * 0.065, startTime + 0.004);
      g3.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

      osc1.connect(g1); g1.connect(this.musicBus);
      osc2.connect(g2); g2.connect(this.musicBus);
      osc3.connect(g3); g3.connect(this.musicBus);

      const end = startTime + dur + 0.4;
      osc1.start(startTime); osc1.stop(end);
      osc2.start(startTime); osc2.stop(end);
      osc3.start(startTime); osc3.stop(startTime + 0.14);
    }

    playChordArp(midiNotes, startTime, duration, warmPad = false) {
      const ac = this.ctx;
      if (!ac || !this.musicBus || !midiNotes || !midiNotes.length) return;

      midiNotes.forEach((m, i) => {
        const t = startTime + i * 0.036;
        const freq = midiToFreq(m);
        const osc = ac.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        const filt = ac.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = warmPad ? 1350 : 1650;

        const g = ac.createGain();
        const peak = (i === 0 ? 0.044 : 0.028) * (warmPad ? 1.15 : 0.92);
        const tail = Math.max(0.7, duration + 0.45);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.022);
        g.gain.exponentialRampToValueAtTime(0.0001, t + tail);

        osc.connect(filt);
        filt.connect(g);
        g.connect(this.musicBus);
        osc.start(t);
        osc.stop(t + tail + 0.05);
      });

      // Extra cozy velvet string-pad undertone during the Stage 3 night tree
      if (warmPad && midiNotes.length >= 2) {
        const padNotes = [midiNotes[0], midiNotes[midiNotes.length - 1]];
        padNotes.forEach((m) => {
          const osc = ac.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(midiToFreq(m), startTime);
          const g = ac.createGain();
          const padDur = Math.max(1.1, duration + 0.55);
          g.gain.setValueAtTime(0.0001, startTime);
          g.gain.linearRampToValueAtTime(0.017, startTime + 0.25);
          g.gain.exponentialRampToValueAtTime(0.0001, startTime + padDur);
          osc.connect(g);
          g.connect(this.musicBus);
          osc.start(startTime);
          osc.stop(startTime + padDur + 0.06);
        });
      }
    }

    playSleighBellTick(startTime) {
      const ac = this.ctx;
      if (!ac || !this.musicBus) return;
      // Soft metallic jingle shimmer (dual high inharmonic sine pings + whisper)
      [5870, 7420, 9140].forEach((f, idx) => {
        const osc = ac.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, startTime);
        const g = ac.createGain();
        const amp = idx === 0 ? 0.0085 : 0.0055;
        g.gain.setValueAtTime(0.0001, startTime);
        g.gain.linearRampToValueAtTime(amp, startTime + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14 + idx * 0.03);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(startTime);
        osc.stop(startTime + 0.22);
      });
    }

    // ---- Christmas Song Scheduler (Lookahead) ----
    startChristmasSong(startSongIdx = 0, warmPad = false, delaySec = 0.25) {
      this.warmPadMode = warmPad;
      if (!this.enabled) {
        this.isPlaying = false;
        this.updateButtonVisual();
        return;
      }
      const ac = this.ensure();
      if (!ac) return;

      this.stopSongScheduler(false);
      this.songIdx = startSongIdx % this.playlist.length;
      this.noteIdx = 0;
      this.isPlaying = true;
      this.nextNoteTime = ac.currentTime + delaySec;

      if (this.musicBus) {
        this.musicBus.gain.cancelScheduledValues(ac.currentTime);
        this.musicBus.gain.setValueAtTime(0.001, ac.currentTime);
        this.musicBus.gain.linearRampToValueAtTime(0.84, ac.currentTime + 0.45);
      }

      this.schedulerId = setInterval(() => this.scheduleAhead(), 75);
      this.scheduleAhead();
      this.updateButtonVisual();
    }

    scheduleAhead() {
      if (!this.isPlaying || !this.enabled || !this.ctx) return;
      const ac = this.ctx;
      const lookahead = 0.24;

      while (this.nextNoteTime < ac.currentTime + lookahead) {
        const song = this.playlist[this.songIdx];
        const step = song.notes[this.noteIdx];
        const secPerBeat = 60 / song.bpm;
        const dur = step.b * secPerBeat;

        if (step.m !== null && step.m !== undefined) {
          this.playCelesta(midiToFreq(step.m), this.nextNoteTime, dur * 1.15, 0.088);
        }
        if (step.c) {
          this.playChordArp(step.c, this.nextNoteTime, dur * 1.6, this.warmPadMode);
        }
        if (step.bell) {
          this.playSleighBellTick(this.nextNoteTime);
        }

        this.nextNoteTime += dur;
        this.noteIdx += 1;

        if (this.noteIdx >= song.notes.length) {
          this.noteIdx = 0;
          this.songIdx = (this.songIdx + 1) % this.playlist.length;
          this.nextNoteTime += 0.55; // Gentle breath between songs
        }
      }
    }

    stopSongScheduler(fadeOut = true) {
      if (this.schedulerId) {
        clearInterval(this.schedulerId);
        this.schedulerId = null;
      }
      this.isPlaying = false;
      if (fadeOut && this.musicBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setTargetAtTime(0.0001, now, 0.09);
      }
      this.updateButtonVisual();
    }

    // ---- Interactive UI Sound Effects ----
    playBell(freq, duration = 0.5, volume = 0.075, delay = 0) {
      const ac = this.ensure();
      if (!ac || !this.fxBus) return;
      const t0 = ac.currentTime + delay;

      const osc = ac.createOscillator();
      const overtone = ac.createOscillator();
      const gain = ac.createGain();
      const overGain = ac.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.003, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      overGain.gain.setValueAtTime(0.0001, t0);
      overGain.gain.exponentialRampToValueAtTime(volume * 0.25, t0 + 0.01);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.55);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.fxBus);

      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + duration + 0.05);
      overtone.stop(t0 + duration + 0.05);
    }

    playPeelSound() {
      const ac = this.ensure();
      if (!ac || !this.fxBus) return;
      const t0 = ac.currentTime;
      const len = Math.floor(ac.sampleRate * 0.72);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.26;
      }
      const noise = ac.createBufferSource();
      noise.buffer = buf;

      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, t0);
      filter.frequency.exponentialRampToValueAtTime(2600, t0 + 0.7);
      filter.Q.value = 1.6;

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.055, t0 + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.fxBus);
      noise.start(t0);
    }

    playOrnamentPop(index) {
      // Gentle sparkle accents harmonized in G major while Jingle Bells plays
      const gMajor = [783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98];
      const f = gMajor[index % gMajor.length];
      this.playBell(f, 0.22, 0.022, 0);
    }

    playMorphChord() {
      // Magical G-major harp glissando transitioning into "We Wish You a Merry Christmas"
      const chord = [392.0, 493.88, 587.33, 739.99, 783.99, 987.77, 1174.66, 1567.98];
      chord.forEach((f, i) => this.playBell(f, 1.25, 0.045, i * 0.055));
    }

    playRowUnfold(idx) {
      // Soft delicate shimmer synced with the music without clashing
      const gMajorPent = [783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98];
      this.playBell(gMajorPent[idx % gMajorPent.length], 0.28, 0.018, 0);
    }
  }

  const audio = new FestiveAudio();

  // Pause music cleanly if mobile browser / WeChat tab goes to background
  document.addEventListener('visibilitychange', () => {
    if (!audio.ctx) return;
    if (document.hidden) {
      audio.ctx.suspend().catch(() => {});
    } else if (audio.enabled && audio.isPlaying) {
      audio.ctx.resume().catch(() => {});
    }
  });

  // =========================================================================
  // Stage 3 Data: Ambient Background Poem & 9 Morphing Tree Rows (Video 2)
  // =========================================================================
  const AMBIENT_POEM_LINES = [
    'the world feels a little softer tonight, one by one the warm lights gather in the snow...',
    'there is a light left on just for you, all the way home through the quiet winter evening...',
    'by the window, a little light left in the sky, soft silver frost across the silent glass...',
    'a quiet night, make a wish before the snow settles gently along the pine branches...',
    'a warm glow in the hall, cedar and spice drifting slowly from the hearth...',
    'the evening train slows down, the windows fill with amber gold and familiar laughter...',
    'by the window, and the smell of cinnamon and fresh pine lingers in the evening air...',
    'you hear the bells ringing in the distance, crisp footsteps fading down the snowy lane...',
    'in the kitchen, crumbs on the floor, cocoa warming slowly while the candles flicker...',
    'a familiar voice calling out from the doorway, scarves tossed lightly across the chair...',
    'the street goes still, inside, we gather close beneath a canopy of evergreen and light...',
    'a warm light, right here at home, where the winter night feels unhurried and kind...',
    'room for one more chair, one more plate, one more quiet wish before the clock strikes...',
    'from all of us to you, Merry Christmas, and every gentle wonder the new year brings...'
  ];

  // Exact 9-row gift-stack -> poetic ASCII Christmas tree from Video 2
  const TREE_ROWS_DATA = [
    {
      giftType: 'square',
      html: `<span class="paren paren-l">(</span><span class="t-white">oh</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-coral">look</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-white">a </span><span class="t-amber">gift</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-muted">&lt; </span><span class="t-bright">open</span><span class="t-muted"> &gt;</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-white">(つ˘ω˘)つ</span><span class="t-heart" aria-label="heart"><svg viewBox="0 0 18 16" width="15" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14.2 C9 14.2 2 9.8 2 5.2 C2 2.8 3.9 1.3 5.9 1.3 C7.3 1.3 8.4 2.1 9 3.2 C9.6 2.1 10.7 1.3 12.1 1.3 C14.1 1.3 16 2.8 16 5.2 C16 9.8 9 14.2 9 14.2 Z"/></svg></span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-white">warm </span><span class="t-amber">socks,</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-white">a cup of </span><span class="t-amber">cocoa</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'ribbon',
      html: `<span class="paren paren-l">(</span><span class="t-coral">(&gt;~_~&lt;)</span><span class="t-white"> for you!</span><span class="paren paren-r">)</span>`
    },
    {
      giftType: 'base',
      html: `<span class="paren paren-l">(</span><span class="t-coral">and a hug</span><span class="t-white"> from me</span><span class="paren paren-r">)</span>`
    }
  ];

  function createGiftSvg(type) {
    if (type === 'square') {
      return `
        <svg class="gift-svg" viewBox="0 0 28 28" width="24" height="24" aria-hidden="true">
          <rect x="4" y="4" width="20" height="20" rx="6" fill="rgba(22, 74, 54, 0.25)" stroke="#62b48d" stroke-width="1.5" />
        </svg>`;
    }
    if (type === 'base') {
      return `
        <svg class="gift-svg" viewBox="0 0 38 26" width="32" height="22" aria-hidden="true">
          <path d="M9 5 H29 L34 11 V18 L29 22 H9 L4 18 V11 Z"
                fill="rgba(16, 52, 39, 0.28)" stroke="#92b0a2" stroke-width="1.45" stroke-linejoin="round" />
        </svg>`;
    }
    // Signature outlined gift box with delicate red ribbon & top bow (Video 2)
    return `
      <svg class="gift-svg has-ribbon" viewBox="0 0 30 32" width="26" height="27" aria-hidden="true">
        <!-- Ribbon Bow -->
        <path d="M15 8 C12.5 3.2, 7.8 4.4, 9.6 7.5 C10.8 9.2, 13.4 8.8, 15 8 Z"
              fill="none" stroke="#ea4e46" stroke-width="1.45" stroke-linejoin="round" />
        <path d="M15 8 C17.5 3.2, 22.2 4.4, 20.4 7.5 C19.2 9.2, 16.6 8.8, 15 8 Z"
              fill="none" stroke="#ea4e46" stroke-width="1.45" stroke-linejoin="round" />
        <!-- Outlined Gift Body -->
        <path d="M8.5 8.5 H21.5 L25 12.2 V24.5 L21.2 28 H8.8 L5 24.5 V12.2 Z"
              fill="rgba(16, 52, 39, 0.25)" stroke="#94b1a3" stroke-width="1.35" stroke-linejoin="round" />
        <!-- Red Vertical & Cross Ribbon -->
        <line x1="15" y1="8.5" x2="15" y2="28" stroke="#ea4e46" stroke-width="1.45" />
        <line x1="5.4" y1="15.2" x2="24.6" y2="15.2" stroke="#ea4e46" stroke-width="1.35" />
      </svg>`;
  }

  function buildStage3DOM() {
    // Populate faint ambient drifting poem lines
    ambientPoemEl.innerHTML = '';
    AMBIENT_POEM_LINES.forEach((line, idx) => {
      const row = document.createElement('div');
      row.className = 'ambient-line' + (idx % 2 === 1 ? ' reverse' : '');
      const dur = 58 + (idx % 5) * 11;
      row.innerHTML = `
        <div class="ambient-line-track" style="--dur: ${dur}s; animation-delay: -${(idx * 9) % dur}s">
          <span>${line}</span>
          <span>${line}</span>
          <span>${line}</span>
          <span>${line}</span>
        </div>`;
      ambientPoemEl.appendChild(row);
    });

    // Populate the 9 morphing gift <-> text rows
    treeRowsEl.innerHTML = '';
    TREE_ROWS_DATA.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'tree-row';
      row.dataset.index = String(idx);
      row.innerHTML = `
        <div class="row-gift">${createGiftSvg(item.giftType)}</div>
        <div class="row-text">${item.html}</div>`;
      treeRowsEl.appendChild(row);
    });
  }

  buildStage3DOM();

  // =========================================================================
  // Geometry & Color Constants for Stage 1 (Cursor) & Stage 2 (Dark-Green Tree)
  // =========================================================================
  // Normalized OS Pointer Cursor polygon (origin = sharp top-left tip (0,0), height = 1.0)
  const CURSOR_NORM = [
    [0.00, 0.00],  // Top-left apex
    [0.00, 0.80],  // Bottom-left corner
    [0.24, 0.63],  // Inner left notch
    [0.42, 0.99],  // Stem bottom-left
    [0.59, 0.92],  // Stem bottom-right
    [0.41, 0.56],  // Inner right notch
    [0.73, 0.57]   // Right wing tip
  ];

  // Rich Deep Forest / Pine Dark-Green Palette ("鼠标后面改成深绿色")
  const DARK_GREEN_PALETTE = [
    '#0a3b2a',
    '#0d4632',
    '#10513a',
    '#0c422f',
    '#145a41',
    '#0b3f2d',
    '#166348',
    '#0f4c37'
  ];

  // Festive Ornament Baubles (vivid jewel colors with crisp white rims nestled cleanly on dark-green tiles)
  const ORNAMENT_SPECS = [
    { nx: 0.06, ny: 0.14, r: 0.029, color: '#ef4444' }, // crimson top
    { nx: 0.15, ny: 0.20, r: 0.030, color: '#7c3aed' }, // royal purple
    { nx: 0.25, ny: 0.26, r: 0.030, color: '#dc2626' }, // crimson
    { nx: 0.11, ny: 0.30, r: 0.030, color: '#f59e0b' }, // warm gold
    { nx: 0.31, ny: 0.35, r: 0.030, color: '#fb923c' }, // orange
    { nx: 0.08, ny: 0.42, r: 0.030, color: '#6d28d9' }, // deep purple
    { nx: 0.22, ny: 0.45, r: 0.031, color: '#22d3ee' }, // sky cyan
    { nx: 0.41, ny: 0.45, r: 0.030, color: '#7c3aed' }, // purple
    { nx: 0.06, ny: 0.54, r: 0.030, color: '#f59e0b' }, // amber
    { nx: 0.56, ny: 0.53, r: 0.030, color: '#0ea5e9' }, // cyan on wing
    { nx: 0.33, ny: 0.57, r: 0.028, color: '#a3e635' }, // bright lime accent
    { nx: 0.16, ny: 0.62, r: 0.030, color: '#ef4444' }, // red lower-left
    { nx: 0.06, ny: 0.72, r: 0.029, color: '#ef4444' }, // red bottom-left
    { nx: 0.36, ny: 0.69, r: 0.029, color: '#38bdf8' }, // cyan upper stem
    { nx: 0.44, ny: 0.79, r: 0.029, color: '#7c3aed' }, // purple mid stem
    { nx: 0.50, ny: 0.90, r: 0.028, color: '#fb923c' }  // orange stem tip
  ];

  // Peel normal vector: sweeps diagonally from top-left apex down-right (matching Video 1)
  const PEEL_ANGLE = (50 * Math.PI) / 180;
  const PEEL_NX = Math.cos(PEEL_ANGLE);
  const PEEL_NY = Math.sin(PEEL_ANGLE);

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    phase: 'cursor', // 'cursor' | 'peeling' | 'tree' | 'morph' | 'poem'
    vw: window.innerWidth,
    vh: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),

    // Cursor bounding & raster geometry
    cursorH: 400,
    originX: 0,
    originY: 0,
    poly: [],
    tiles: [],
    cellSize: 20,
    ornaments: [],
    dMin: 0,
    dMax: 400,

    // Pointer & interaction
    pointerX: -999,
    pointerY: -999,
    hoveringCursor: false,
    dragging: false,
    dragStartProj: 0,

    // Peel animation
    peelProgress: 0,      // 0 -> 1.18 (0..1 sweeps across cursor, 1..1.18 flap exits smoothly)
    peelAuto: false,
    hoverPeek: 0,         // subtle corner curl preview on hover

    // Stage 2 (dark-green pixel tree) animation timers
    treeElapsed: 0,
    ornamentSoundPlayed: new Set(),
    hoveringTree: false,
    treeHoverGlow: 0,

    // Snowflakes (shared & adapted across Stage 2 -> Stage 3)
    snowflakes: [],

    // Morph transition particles & star glide (Stage 2 -> Stage 3)
    morphElapsed: 0,
    morphDuration: 1.05,
    morphParticles: [],
    morphStar: null,
    morphRipples: [],

    // Stage 3 (Video 2) beams & breathing loop
    poemElapsed: 0,
    poemOpen: false,
    poemLoopTimers: [],
    beamsAlpha: 0,

    lastTime: performance.now()
  };

  // =========================================================================
  // Geometry Helpers
  // =========================================================================
  function pointInPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y;
      const xj = poly[j].x, yj = poly[j].y;
      const intersect = ((yi > y) !== (yj > y)) &&
        (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Sutherland-Hodgman half-plane clip: keep points where sideSign * (p·n - d) >= 0
  function clipPolygonHalfPlane(poly, nx, ny, d, sideSign) {
    if (!poly.length) return [];
    const out = [];
    const evalPt = (p) => sideSign * (p.x * nx + p.y * ny - d);

    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const currVal = evalPt(curr);
      const prevVal = evalPt(prev);
      const currIn = currVal >= 0;
      const prevIn = prevVal >= 0;

      if (currIn !== prevIn) {
        const denom = prevVal - currVal;
        const t = Math.abs(denom) > 1e-9 ? prevVal / denom : 0;
        out.push({
          x: prev.x + (curr.x - prev.x) * t,
          y: prev.y + (curr.y - prev.y) * t
        });
      }
      if (currIn) out.push(curr);
    }
    return out;
  }

  function reflectPolygonAcrossLine(poly, nx, ny, d) {
    return poly.map((p) => {
      const dist = p.x * nx + p.y * ny - d;
      return {
        x: p.x - 2 * dist * nx,
        y: p.y - 2 * dist * ny
      };
    });
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // Deterministic pseudo-random helper for consistent tile colors across resizes
  function hash2D(c, r) {
    const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  // =========================================================================
  // Layout & Cursor Grid Builder
  // =========================================================================
  function rebuildGeometry() {
    state.vw = window.innerWidth;
    state.vh = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(state.vw * state.dpr);
    canvas.height = Math.round(state.vh * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    // Proportional cursor size centered nicely on any screen
    const maxH = Math.min(state.vh * 0.68, state.vw * 0.84, 510);
    state.cursorH = Math.max(250, maxH);
    const cursorW = state.cursorH * 0.73;

    state.originX = (state.vw - cursorW) * 0.5 + state.cursorH * 0.02;
    state.originY = (state.vh - state.cursorH) * 0.5;

    state.poly = CURSOR_NORM.map(([nx, ny]) => ({
      x: state.originX + nx * state.cursorH,
      y: state.originY + ny * state.cursorH
    }));

    // Compute min/max projection along peel normal
    let dMin = Infinity;
    let dMax = -Infinity;
    for (const p of state.poly) {
      const proj = p.x * PEEL_NX + p.y * PEEL_NY;
      if (proj < dMin) dMin = proj;
      if (proj > dMax) dMax = proj;
    }
    state.dMin = dMin;
    state.dMax = dMax;

    // Build pixelated dark-green tile grid matching exact cursor silhouette
    const rows = 19;
    const cols = 15;
    state.cellSize = state.cursorH / rows;
    const tiles = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = state.originX + c * state.cellSize;
        const y = state.originY + r * state.cellSize;
        const cx = x + state.cellSize * 0.5;
        const cy = y + state.cellSize * 0.5;

        // Include tile if center is inside cursor polygon, or explicitly top tip (0,0)
        const isTip = (r === 0 && c === 0);
        if (isTip || pointInPolygon(cx, cy, state.poly)) {
          const rnd = hash2D(c, r);
          const colorIdx = Math.floor(rnd * DARK_GREEN_PALETTE.length);
          tiles.push({
            c,
            r,
            x,
            y,
            cx,
            cy,
            size: state.cellSize,
            color: DARK_GREEN_PALETTE[colorIdx],
            shimmerPhase: rnd * Math.PI * 2,
            brightness: 0.92 + rnd * 0.16
          });
        }
      }
    }
    state.tiles = tiles;

    // Position festive ornaments inside the dark-green tree
    state.ornaments = ORNAMENT_SPECS.map((spec, idx) => ({
      x: state.originX + spec.nx * state.cursorH,
      y: state.originY + spec.ny * state.cursorH,
      r: spec.r * state.cursorH,
      color: spec.color,
      delay: 0.24 + idx * 0.068,
      idx
    }));

    // Ensure ambient snowflakes exist
    if (state.snowflakes.length === 0) {
      initSnowflakes();
    }
  }

  function initSnowflakes() {
    state.snowflakes = [];
    const count = 88;
    for (let i = 0; i < count; i++) {
      state.snowflakes.push({
        x: Math.random() * state.vw,
        y: Math.random() * state.vh,
        r: 1.0 + Math.random() * 2.8,
        speedY: 16 + Math.random() * 34,
        driftX: (Math.random() - 0.5) * 14,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleFreq: 0.6 + Math.random() * 1.4,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleFreq: 1.2 + Math.random() * 2.6,
        alpha: 0.25 + Math.random() * 0.65,
        isStarDot: Math.random() < 0.35
      });
    }
  }

  // =========================================================================
  // Drawing Helpers (Stars, Cursor, Dark-Green Pixel Tree, Snow, Red Beams)
  // =========================================================================
  function drawFivePointStar(cx, cy, outerR, innerR, rotation = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rotation + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawRoundedRect(x, y, w, h, rad) {
    const r = Math.min(rad, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawDarkGreenPixelTree(timeSec, hoverGlow = 0) {
    const gap = Math.max(0.8, state.cellSize * 0.045);

    // Subtle emerald glow halo behind tree when ready & hovered
    if (hoverGlow > 0.01) {
      ctx.save();
      ctx.shadowColor = `rgba(16, 120, 82, ${0.34 * hoverGlow})`;
      ctx.shadowBlur = 34 * hoverGlow;
      ctx.beginPath();
      state.poly.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = `rgba(13, 74, 52, ${0.22 * hoverGlow})`;
      ctx.fill();
      ctx.restore();
    }

    for (const tile of state.tiles) {
      const tx = tile.x + gap * 0.5;
      const ty = tile.y + gap * 0.5;
      const ts = tile.size - gap;

      // Deep pine-green square tile
      drawRoundedRect(tx, ty, ts, ts, Math.max(1.5, ts * 0.1));
      ctx.fillStyle = tile.color;
      ctx.fill();

      // Subtle hover shimmer or crisp inner pine bevel
      const shimmer = 0.06 + 0.05 * Math.sin(timeSec * 2.4 + tile.shimmerPhase) + hoverGlow * 0.08;
      ctx.fillStyle = `rgba(128, 232, 188, ${shimmer})`;
      ctx.fillRect(tx + 1, ty + 1, ts - 2, Math.max(1.5, ts * 0.16));

      ctx.strokeStyle = 'rgba(4, 24, 17, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }

  function drawBlackCursor(poly) {
    if (poly.length < 3) return;
    ctx.beginPath();
    poly.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      state.originX,
      state.originY,
      state.originX + state.cursorH * 0.72,
      state.originY + state.cursorH
    );
    grad.addColorStop(0, '#18202c');
    grad.addColorStop(0.55, '#111824');
    grad.addColorStop(1, '#0c111b');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawTipRipple(timeSec) {
    // Signature light-blue concentric click ripple at the mouse apex (Video 1 00:00)
    const tipX = state.originX + 2;
    const tipY = state.originY + 2;
    const cycle = (timeSec * 0.85) % 1;
    const r1 = state.cursorH * (0.045 + cycle * 0.085);
    const a1 = (1 - cycle) * 0.65;

    ctx.save();
    ctx.beginPath();
    ctx.arc(tipX, tipY, r1, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(125, 204, 242, ${a1})`;
    ctx.lineWidth = Math.max(2, state.cursorH * 0.0085);
    ctx.stroke();

    // Inner gentle ring
    const cycle2 = (timeSec * 0.85 + 0.45) % 1;
    const r2 = state.cursorH * (0.03 + cycle2 * 0.075);
    const a2 = (1 - cycle2) * 0.42;
    ctx.beginPath();
    ctx.arc(tipX, tipY, r2, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(155, 220, 248, ${a2})`;
    ctx.lineWidth = Math.max(1.5, state.cursorH * 0.006);
    ctx.stroke();
    ctx.restore();
  }

  function drawStickerPeelScene(timeSec, effectiveProgress) {
    // Map effectiveProgress (0..1.18) to crease position d
    const span = state.dMax - state.dMin;
    const d = state.dMin + effectiveProgress * span * 1.04 - 4;
    const flapAlpha = effectiveProgress <= 0.96
      ? 1
      : Math.max(0, 1 - (effectiveProgress - 0.96) / 0.22);

    // 1. Revealed side (p · n <= d): Dark-Green Pixelated Christmas Tree
    if (effectiveProgress > 0.002) {
      ctx.save();
      // Clip to half-plane X · n <= d
      const big = Math.max(state.vw, state.vh) * 2.5;
      const tx = -PEEL_NY; // tangent along crease
      const ty = PEEL_NX;
      const cx = PEEL_NX * d;
      const cy = PEEL_NY * d;
      ctx.beginPath();
      ctx.moveTo(cx - tx * big, cy - ty * big);
      ctx.lineTo(cx + tx * big, cy + ty * big);
      ctx.lineTo(cx + tx * big - PEEL_NX * big, cy + ty * big - PEEL_NY * big);
      ctx.lineTo(cx - tx * big - PEEL_NX * big, cy - ty * big - PEEL_NY * big);
      ctx.closePath();
      ctx.clip();

      drawDarkGreenPixelTree(timeSec, 0);

      // Soft ambient occlusion shadow cast by the lifted sticker edge onto the green tiles
      if (flapAlpha > 0.01) {
        const shadowW = state.cursorH * 0.085;
        const shGrad = ctx.createLinearGradient(
          cx - PEEL_NX * shadowW,
          cy - PEEL_NY * shadowW,
          cx,
          cy
        );
        shGrad.addColorStop(0, 'rgba(4, 18, 13, 0)');
        shGrad.addColorStop(0.7, `rgba(4, 18, 13, ${0.22 * flapAlpha})`);
        shGrad.addColorStop(1, `rgba(4, 18, 13, ${0.42 * flapAlpha})`);

        ctx.beginPath();
        state.poly.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = shGrad;
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Unpeeled side (p · n >= d): Glossy Black Vector Cursor
    const unpeeledPoly = clipPolygonHalfPlane(state.poly, PEEL_NX, PEEL_NY, d, +1);
    if (unpeeledPoly.length >= 3) {
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      drawBlackCursor(unpeeledPoly);
      ctx.restore();
    }

    // 3. Curled Sticker Underside Flap (Reflected peeled portion across the crease!)
    if (effectiveProgress > 0.004 && flapAlpha > 0.01) {
      const peeledPoly = clipPolygonHalfPlane(state.poly, PEEL_NX, PEEL_NY, d, -1);
      if (peeledPoly.length >= 3) {
        const reflected = reflectPolygonAcrossLine(peeledPoly, PEEL_NX, PEEL_NY, d);

        // Compute max thickness of reflected flap away from crease for realistic sheen gradient
        let maxDist = 1;
        for (const p of reflected) {
          const dist = p.x * PEEL_NX + p.y * PEEL_NY - d;
          if (dist > maxDist) maxDist = dist;
        }

        const cx = PEEL_NX * d;
        const cy = PEEL_NY * d;
        const grad = ctx.createLinearGradient(
          cx,
          cy,
          cx + PEEL_NX * maxDist,
          cy + PEEL_NY * maxDist
        );
        grad.addColorStop(0, '#c8d3df');
        grad.addColorStop(0.14, '#eef3f8');
        grad.addColorStop(0.38, '#ffffff');
        grad.addColorStop(0.76, '#e2e9f1');
        grad.addColorStop(1, '#cfd9e4');

        ctx.save();
        ctx.globalAlpha = flapAlpha;
        ctx.shadowColor = 'rgba(15, 25, 38, 0.28)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetX = PEEL_NX * 8;
        ctx.shadowOffsetY = PEEL_NY * 8;

        ctx.beginPath();
        reflected.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp subtle curled edge outline
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawTreeDecorations(timeSec) {
    const t = state.treeElapsed;

    // 1. Golden 5-point star popping onto the top-left tip
    const starT = Math.min(1, Math.max(0, t / 0.42));
    if (starT > 0) {
      const s = easeOutBack(starT);
      const starX = state.originX + state.cellSize * 0.46;
      const starY = state.originY - state.cellSize * 0.08;
      const outerR = state.cellSize * 0.96 * s * (1 + 0.04 * Math.sin(timeSec * 3.2));
      const innerR = outerR * 0.46;

      ctx.save();
      // Warm glow behind star
      const halo = ctx.createRadialGradient(starX, starY, 1, starX, starY, outerR * 2.2);
      halo.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
      halo.addColorStop(0.5, 'rgba(251, 191, 36, 0.16)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(starX, starY, outerR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      drawFivePointStar(starX, starY, outerR, innerR);
      const starGrad = ctx.createLinearGradient(starX, starY - outerR, starX, starY + outerR);
      starGrad.addColorStop(0, '#fef08a');
      starGrad.addColorStop(0.5, '#fbbf24');
      starGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = starGrad;
      ctx.fill();
      ctx.restore();
    }

    // 2. Colorful round ornaments popping onto the dark-green tree sequentially
    for (const orn of state.ornaments) {
      const localT = (t - orn.delay) / 0.34;
      if (localT <= 0) continue;

      if (!state.ornamentSoundPlayed.has(orn.idx)) {
        state.ornamentSoundPlayed.add(orn.idx);
        audio.playOrnamentPop(orn.idx);
      }

      const scale = easeOutBack(Math.min(1, localT));
      const r = orn.r * scale;

      ctx.save();
      ctx.shadowColor = 'rgba(4, 24, 17, 0.36)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;

      ctx.beginPath();
      ctx.arc(orn.x, orn.y, r, 0, Math.PI * 2);
      ctx.fillStyle = orn.color;
      ctx.fill();

      // Crisp white rim matching Video 1
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = Math.max(1.6, state.cursorH * 0.005);
      ctx.stroke();

      // Glossy specular shine dot
      ctx.beginPath();
      ctx.arc(orn.x - r * 0.3, orn.y - r * 0.32, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();
      ctx.restore();
    }
  }

  function updateAndDrawSnow(dt, timeSec, nightMix) {
    for (const f of state.snowflakes) {
      f.y += f.speedY * dt;
      f.x += (f.driftX + Math.sin(timeSec * f.wobbleFreq + f.wobblePhase) * 10) * dt;

      if (f.y > state.vh + 10) {
        f.y = -10;
        f.x = Math.random() * state.vw;
      }
      if (f.x < -10) f.x = state.vw + 10;
      if (f.x > state.vw + 10) f.x = -10;

      const twinkle = 0.55 + 0.45 * Math.sin(timeSec * f.twinkleFreq + f.twinklePhase);
      const a = f.alpha * twinkle;

      ctx.save();
      if (nightMix < 0.5) {
        // Light frosty blue snow (Video 1)
        const stageAlpha = state.phase === 'tree'
          ? Math.min(1, state.treeElapsed * 1.4)
          : state.phase === 'peeling'
            ? Math.max(0, (state.peelProgress - 0.5) * 2)
            : 0;
        if (stageAlpha > 0.01) {
          ctx.fillStyle = `rgba(116, 185, 240, ${a * 0.52 * stageAlpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Crisp starry snow dust on deep dark-green night (Video 2)
        const r = f.isStarDot ? f.r * 0.62 : f.r * 0.88;
        ctx.fillStyle = f.isStarDot
          ? `rgba(232, 248, 238, ${a * 0.85 * nightMix})`
          : `rgba(194, 232, 214, ${a * 0.52 * nightMix})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Signature Video 2 horizontal crimson laser beams & 8-pointed red starburst sparkles
  function drawCrimsonBeams(timeSec, alpha) {
    if (alpha <= 0.01) return;

    const vw = state.vw;
    const vh = state.vh;

    const beams = [
      {
        side: 'left',
        y: vh * 0.39,
        len: Math.min(vw * 0.25, 260),
        starX: Math.min(vw * 0.065, 66),
        sparkSpeed: 0.22,
        phase: 0.1
      },
      {
        side: 'right',
        y: vh * 0.57,
        len: Math.min(vw * 0.28, 300),
        starX: vw - Math.min(vw * 0.068, 70),
        sparkSpeed: 0.19,
        phase: 0.55
      },
      {
        side: 'left',
        y: vh * 0.69,
        len: Math.min(vw * 0.39, 410),
        starX: Math.min(vw * 0.065, 66),
        sparkSpeed: 0.26,
        phase: 0.82
      }
    ];

    ctx.save();
    ctx.globalAlpha = alpha;

    for (const b of beams) {
      const xStart = b.side === 'left' ? 0 : vw;
      const xEnd = b.side === 'left' ? b.len : vw - b.len;

      // Glowing thin crimson line fading gently inward
      const grad = ctx.createLinearGradient(xStart, b.y, xEnd, b.y);
      grad.addColorStop(0, 'rgba(225, 62, 62, 0.78)');
      grad.addColorStop(0.55, 'rgba(225, 62, 62, 0.42)');
      grad.addColorStop(1, 'rgba(225, 62, 62, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(xStart, b.y);
      ctx.lineTo(xEnd, b.y);
      ctx.stroke();

      // 8-pointed glowing red starburst sparkle
      const pulse = 0.82 + 0.18 * Math.sin(timeSec * 2.6 + b.phase * 6);
      const sx = b.starX;
      const sy = b.y;
      const arm = 16 * pulse;
      const diag = 9.5 * pulse;

      // Soft red glow halo
      const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, arm * 1.5);
      halo.addColorStop(0, 'rgba(255, 110, 96, 0.55)');
      halo.addColorStop(0.45, 'rgba(225, 58, 58, 0.18)');
      halo.addColorStop(1, 'rgba(225, 58, 58, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, arm * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(246, 92, 82, 0.92)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      // Horizontal & vertical rays
      ctx.moveTo(sx - arm, sy);
      ctx.lineTo(sx + arm, sy);
      ctx.moveTo(sx, sy - arm);
      ctx.lineTo(sx, sy + arm);
      // Diagonal rays
      ctx.moveTo(sx - diag, sy - diag);
      ctx.lineTo(sx + diag, sy + diag);
      ctx.moveTo(sx + diag, sy - diag);
      ctx.lineTo(sx - diag, sy + diag);
      ctx.stroke();

      // Crisp warm center pinpoint
      ctx.fillStyle = '#ffe4de';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Delicate white comet-spark gliding along the beam (Video 2 detail!)
      const u = (timeSec * b.sparkSpeed + b.phase) % 1;
      const sparkX = xStart + (xEnd - xStart) * u;
      const sparkAlpha = Math.sin(u * Math.PI);
      const spR = 4.2 * sparkAlpha;
      const spHalo = ctx.createRadialGradient(sparkX, sy, 0, sparkX, sy, spR * 2.4);
      spHalo.addColorStop(0, `rgba(255, 255, 255, ${0.95 * sparkAlpha})`);
      spHalo.addColorStop(0.45, `rgba(255, 196, 190, ${0.45 * sparkAlpha})`);
      spHalo.addColorStop(1, 'rgba(255, 196, 190, 0)');
      ctx.fillStyle = spHalo;
      ctx.beginPath();
      ctx.arc(sparkX, sy, spR * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // =========================================================================
  // Phase Transitions
  // =========================================================================
  function setPhaseClass(name) {
    stageEl.classList.remove('phase-cursor', 'phase-peeling', 'phase-tree', 'phase-morph', 'phase-poem');
    stageEl.classList.add('phase-' + name);
  }

  function startPeel() {
    if (state.phase !== 'cursor') return;
    state.phase = 'peeling';
    state.peelAuto = true;
    setPhaseClass('peeling');
    hintPillEl.classList.add('hidden');
    audio.playPeelSound();
  }

  function finishPeel() {
    state.phase = 'tree';
    state.peelProgress = 1.18;
    state.peelAuto = false;
    state.treeElapsed = 0;
    state.ornamentSoundPlayed.clear();
    setPhaseClass('tree');

    // Begin cheerful "Jingle Bells" Christmas music box as the dark-green tree blooms!
    audio.startChristmasSong(0, false, 0.12);

    // After ornaments finish blooming, show gentle click prompt for the dark-green tree
    setTimeout(() => {
      if (state.phase === 'tree') {
        hintPillEl.textContent = '点击深绿色圣诞树，开启圣诞惊喜 ✨';
        hintPillEl.classList.add('tree-ready');
        hintPillEl.classList.remove('hidden');
      }
    }, 1050);
  }

  function startMorphToPoem(clickX, clickY) {
    if (state.phase !== 'tree') return;
    state.phase = 'morph';
    state.morphElapsed = 0;
    setPhaseClass('morph');
    hintPillEl.classList.add('hidden');
    hintPillEl.classList.remove('tree-ready');
    canvas.style.cursor = 'default';

    // Swell from Jingle Bells into a harp glissando + cozy "We Wish You a Merry Christmas" medley!
    audio.stopSongScheduler(true);
    audio.playMorphChord();

    // Trigger deep dark-green night radial bloom from the clicked tree point
    const bx = ((clickX / state.vw) * 100).toFixed(1) + '%';
    const by = ((clickY / state.vh) * 100).toFixed(1) + '%';
    nightBackdropEl.style.setProperty('--bloom-x', bx);
    nightBackdropEl.style.setProperty('--bloom-y', by);
    // Force reflow so clip-path transition animates cleanly
    void nightBackdropEl.offsetWidth;
    nightBackdropEl.classList.add('expanding');

    // Measure exact screen positions of Stage 3 star and 9 gift boxes
    const starRect = poemStarEl.getBoundingClientRect();
    const starTargetX = starRect.left + starRect.width * 0.5;
    const starTargetY = starRect.top + starRect.height * 0.5;

    const rowEls = Array.from(treeRowsEl.querySelectorAll('.tree-row'));
    const rowTargets = rowEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    });

    // Build morphing golden star trajectory from cursor apex to Video 2 star apex
    state.morphStar = {
      sx: state.originX + state.cellSize * 0.46,
      sy: state.originY - state.cellSize * 0.08,
      tx: starTargetX,
      ty: starTargetY,
      startR: state.cellSize * 0.96,
      endR: 15
    };

    // Build morph particles from every dark-green pixel tile + colorful ornament
    const particles = [];
    state.tiles.forEach((tile, idx) => {
      const target = rowTargets[idx % rowTargets.length];
      const angle = Math.atan2(tile.cy - clickY, tile.cx - clickX) + (Math.random() - 0.5) * 1.1;
      const spread = 55 + Math.random() * 145;
      particles.push({
        kind: 'tile',
        sx: tile.cx,
        sy: tile.cy,
        cx: (tile.cx + target.x) * 0.5 + Math.cos(angle) * spread,
        cy: (tile.cy + target.y) * 0.5 + Math.sin(angle) * spread - 30,
        tx: target.x + (Math.random() - 0.5) * 10,
        ty: target.y + (Math.random() - 0.5) * 6,
        size: tile.size * 0.72,
        color: tile.color,
        glowColor: idx % 3 === 0 ? '#6ee7b7' : '#ef4444',
        delay: Math.random() * 0.16,
        rotSpeed: (Math.random() - 0.5) * 5
      });
    });

    state.ornaments.forEach((orn, idx) => {
      const target = rowTargets[(idx + 1) % rowTargets.length];
      particles.push({
        kind: 'ornament',
        sx: orn.x,
        sy: orn.y,
        cx: (orn.x + target.x) * 0.5 + (Math.random() - 0.5) * 180,
        cy: (orn.y + target.y) * 0.5 - 65 - Math.random() * 60,
        tx: target.x,
        ty: target.y,
        size: orn.r,
        color: orn.color,
        glowColor: '#fde68a',
        delay: Math.random() * 0.12,
        rotSpeed: 0
      });
    });

    state.morphParticles = particles;
    state.morphRipples = [
      { x: clickX, y: clickY, maxR: Math.hypot(state.vw, state.vh) * 0.45, color: 'rgba(110, 231, 183, 0.45)' },
      { x: clickX, y: clickY, maxR: Math.hypot(state.vw, state.vh) * 0.28, color: 'rgba(253, 224, 71, 0.35)' }
    ];
  }

  function enterPoemStage() {
    state.phase = 'poem';
    state.poemElapsed = 0;
    state.poemOpen = false;
    setPhaseClass('poem');

    nightBackdropEl.classList.add('visible');
    poemStageEl.classList.add('active');

    // Launch warm lush "We Wish You a Merry Christmas" -> "Jingle Bells" looping Christmas medley
    audio.startChristmasSong(1, true, 0.2);

    // Settle the 9 closed gift boxes softly from top to bottom
    const rows = Array.from(treeRowsEl.querySelectorAll('.tree-row'));
    rows.forEach((row, i) => {
      row.classList.remove('open', 'settled');
      const timer = setTimeout(() => {
        row.classList.add('settled');
      }, i * 38);
      state.poemLoopTimers.push(timer);
    });

    // Begin Video 2's iconic cascading unfold & gentle loop
    const startTimer = setTimeout(() => {
      if (state.phase === 'poem') {
        runPoemCycle(true);
      }
    }, 620);
    state.poemLoopTimers.push(startTimer);
  }

  function clearPoemTimers() {
    for (const id of state.poemLoopTimers) clearTimeout(id);
    state.poemLoopTimers = [];
  }

  function setTreeRowsOpen(open, withAutoNext = true) {
    clearPoemTimers();
    state.poemOpen = open;
    const rows = Array.from(treeRowsEl.querySelectorAll('.tree-row'));
    const staggerMs = open ? 135 : 105;

    rows.forEach((row, idx) => {
      const tid = setTimeout(() => {
        if (state.phase !== 'poem') return;
        row.classList.add('settled');
        row.classList.toggle('open', open);
        if (open) audio.playRowUnfold(idx);
      }, idx * staggerMs);
      state.poemLoopTimers.push(tid);
    });

    if (withAutoNext) {
      const totalCascade = rows.length * staggerMs;
      const holdDuration = open ? 3200 : 1250;
      const nextTimer = setTimeout(() => {
        if (state.phase === 'poem') {
          setTreeRowsOpen(!open, true);
        }
      }, totalCascade + holdDuration);
      state.poemLoopTimers.push(nextTimer);
    }
  }

  function runPoemCycle(openFirst) {
    setTreeRowsOpen(openFirst, true);
  }

  function resetToCursor() {
    clearPoemTimers();
    audio.stopSongScheduler(true);
    state.phase = 'cursor';
    state.peelProgress = 0;
    state.peelAuto = false;
    state.hoverPeek = 0;
    state.hoveringCursor = false;
    state.hoveringTree = false;
    state.dragging = false;
    state.treeElapsed = 0;
    state.treeHoverGlow = 0;
    state.morphElapsed = 0;
    state.morphParticles = [];
    state.morphStar = null;
    state.morphRipples = [];
    state.beamsAlpha = 0;
    state.ornamentSoundPlayed.clear();
    canvas.style.cursor = 'default';

    setPhaseClass('cursor');
    nightBackdropEl.classList.remove('expanding', 'visible');
    poemStageEl.classList.remove('active');

    const rows = treeRowsEl.querySelectorAll('.tree-row');
    rows.forEach((r) => r.classList.remove('open', 'settled'));

    hintPillEl.textContent = '点击鼠标箭头撕开惊喜';
    hintPillEl.classList.remove('tree-ready', 'hidden');
  }

  // =========================================================================
  // Morph Stage Drawing (Stage 2 -> Stage 3)
  // =========================================================================
  function updateAndDrawMorph(dt) {
    state.morphElapsed += dt;
    const p = Math.min(1, state.morphElapsed / state.morphDuration);

    // Expanding magical click ripples
    for (const rip of state.morphRipples) {
      const rp = easeOutCubic(Math.min(1, p * 1.4));
      const r = rip.maxR * rp;
      const a = Math.max(0, 1 - rp);
      ctx.save();
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = rip.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 2.5 * (1 - rp * 0.5);
      ctx.stroke();
      ctx.restore();
    }

    // Swirl tiles & ornaments along curved quadratic Bezier arcs into the 9 gift-box slots
    for (const pt of state.morphParticles) {
      const localP = Math.min(1, Math.max(0, (p - pt.delay) / (1 - pt.delay)));
      const e = easeInOutCubic(localP);
      const inv = 1 - e;

      const x = inv * inv * pt.sx + 2 * inv * e * pt.cx + e * e * pt.tx;
      const y = inv * inv * pt.sy + 2 * inv * e * pt.cy + e * e * pt.ty;
      const fadeOut = localP > 0.78 ? 1 - (localP - 0.78) / 0.22 : 1;

      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = Math.max(0, fadeOut);

      if (pt.kind === 'tile') {
        const s = pt.size * (1 - e * 0.72);
        ctx.rotate(pt.rotSpeed * e);
        // Transition from dark-green pixel square into glowing emerald/festive spark
        if (e < 0.55) {
          drawRoundedRect(-s * 0.5, -s * 0.5, s, s, 2);
          ctx.fillStyle = pt.color;
          ctx.fill();
        } else {
          const glowR = Math.max(2.5, s * 0.85);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR * 1.6);
          g.addColorStop(0, '#ecfdf5');
          g.addColorStop(0.5, pt.glowColor);
          g.addColorStop(1, 'rgba(110, 231, 183, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, glowR * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const r = pt.size * (1 - e * 0.62);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.1);
        g.addColorStop(0, '#fffef0');
        g.addColorStop(0.45, pt.color);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Gliding Golden Star from cursor tip to Video 2 apex
    if (state.morphStar) {
      const ms = state.morphStar;
      const e = easeInOutCubic(p);
      const midX = (ms.sx + ms.tx) * 0.5;
      const midY = Math.min(ms.sy, ms.ty) - 55;
      const inv = 1 - e;
      const x = inv * inv * ms.sx + 2 * inv * e * midX + e * e * ms.tx;
      const y = inv * inv * ms.sy + 2 * inv * e * midY + e * e * ms.ty;
      const outerR = ms.startR + (ms.endR - ms.startR) * e;
      const starFade = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, starFade);
      const halo = ctx.createRadialGradient(x, y, 0, x, y, outerR * 3);
      halo.addColorStop(0, 'rgba(255, 238, 160, 0.85)');
      halo.addColorStop(0.45, 'rgba(251, 191, 36, 0.25)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, outerR * 3, 0, Math.PI * 2);
      ctx.fill();

      drawFivePointStar(x, y, outerR, outerR * 0.45);
      ctx.fillStyle = '#ffe585';
      ctx.fill();
      ctx.restore();
    }

    // Smoothly bring in red starburst beams toward the end of the morph
    state.beamsAlpha = Math.max(0, (p - 0.5) * 2);
    drawCrimsonBeams(performance.now() * 0.001, state.beamsAlpha);

    if (p >= 1) {
      enterPoemStage();
    }
  }

  // =========================================================================
  // Main Render Loop
  // =========================================================================
  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;
    const timeSec = now * 0.001;

    ctx.clearRect(0, 0, state.vw, state.vh);

    if (state.phase === 'cursor') {
      // Smooth subtle corner-curl preview when hovering the cursor
      const targetPeek = state.hoveringCursor && !state.dragging ? 0.085 : 0;
      state.hoverPeek += (targetPeek - state.hoverPeek) * Math.min(1, dt * 10);

      const effectiveP = state.dragging ? state.peelProgress : state.hoverPeek;
      drawStickerPeelScene(timeSec, effectiveP);

      // Pulsing light-blue ripple at the top-left tip
      if (!state.dragging) {
        drawTipRipple(timeSec);
      }
    } else if (state.phase === 'peeling') {
      if (state.peelAuto) {
        // Silky ~1.18s peel velocity curve (slower lift, fluid diagonal sweep, clean exit)
        const speed = 0.72 + 0.62 * Math.sin(Math.min(1, state.peelProgress) * Math.PI);
        state.peelProgress += dt * speed;
      }

      updateAndDrawSnow(dt, timeSec, 0);
      drawStickerPeelScene(timeSec, state.peelProgress);

      if (state.peelProgress >= 1.18) {
        finishPeel();
      }
    } else if (state.phase === 'tree') {
      state.treeElapsed += dt;
      const targetGlow = state.hoveringTree ? 1 : 0.25 + 0.15 * Math.sin(timeSec * 2.4);
      state.treeHoverGlow += (targetGlow - state.treeHoverGlow) * Math.min(1, dt * 8);

      updateAndDrawSnow(dt, timeSec, 0);
      drawDarkGreenPixelTree(timeSec, state.treeHoverGlow);
      drawTreeDecorations(timeSec);
    } else if (state.phase === 'morph') {
      const nightMix = Math.min(1, state.morphElapsed / 0.55);
      updateAndDrawSnow(dt, timeSec, nightMix);
      updateAndDrawMorph(dt);
    } else if (state.phase === 'poem') {
      state.poemElapsed += dt;
      state.beamsAlpha = Math.min(1, state.beamsAlpha + dt * 1.8);
      updateAndDrawSnow(dt, timeSec, 1);
      drawCrimsonBeams(timeSec, state.beamsAlpha);
    }

    requestAnimationFrame(tick);
  }

  // =========================================================================
  // Pointer & Keyboard Interactions
  // =========================================================================
  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function isPointOnCursorTree(x, y) {
    if (pointInPolygon(x, y, state.poly)) return true;
    // Also include the star tip region slightly above apex and a generous touch margin
    const dx = x - (state.originX + state.cellSize * 0.46);
    const dy = y - state.originY;
    if (Math.hypot(dx, dy) < state.cellSize * 1.8) return true;
    // Slightly expanded check for comfortable mobile tapping
    const pad = state.cellSize * 0.65;
    for (const tile of state.tiles) {
      if (x >= tile.x - pad && x <= tile.x + tile.size + pad &&
          y >= tile.y - pad && y <= tile.y + tile.size + pad) {
        return true;
      }
    }
    return false;
  }

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = getPointerPos(e);
    state.pointerX = x;
    state.pointerY = y;

    if (state.phase === 'cursor') {
      state.hoveringCursor = isPointOnCursorTree(x, y);
      canvas.style.cursor = state.hoveringCursor ? 'pointer' : 'default';

      if (state.dragging) {
        const proj = x * PEEL_NX + y * PEEL_NY;
        const delta = proj - state.dragStartProj;
        const span = state.dMax - state.dMin;
        state.peelProgress = Math.max(0, Math.min(1.18, delta / (span * 0.85)));
        if (state.peelProgress > 0.28) {
          // Hand off to smooth automatic finish once dragged enough
          state.dragging = false;
          state.phase = 'peeling';
          state.peelAuto = true;
          setPhaseClass('peeling');
          hintPillEl.classList.add('hidden');
          audio.playPeelSound();
        }
      }
    } else if (state.phase === 'tree') {
      state.hoveringTree = isPointOnCursorTree(x, y);
      canvas.style.cursor = state.hoveringTree ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveringCursor = false;
    state.hoveringTree = false;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const { x, y } = getPointerPos(e);
    state.pointerX = x;
    state.pointerY = y;

    if (state.phase === 'cursor') {
      if (isPointOnCursorTree(x, y)) {
        audio.ensure(); // Unlock Web Audio synchronously on first touch/click (iOS/WeChat)
        state.dragging = true;
        state.dragStartProj = x * PEEL_NX + y * PEEL_NY;
        state.dragMoved = false;
        state.downX = x;
        state.downY = y;
      }
    } else if (state.phase === 'tree') {
      if (isPointOnCursorTree(x, y)) {
        audio.ensure();
        startMorphToPoem(x, y);
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (state.phase === 'cursor' && state.dragging) {
      const { x, y } = getPointerPos(e);
      const dist = Math.hypot(x - (state.downX || x), y - (state.downY || y));
      state.dragging = false;

      if (dist < 28 || state.peelProgress > 0.12) {
        startPeel();
      } else {
        state.peelProgress = 0;
      }
    }
  });

  // Clicking the Video 2 tree toggles open / closed manually at any time
  giftTreeEl.addEventListener('click', () => {
    if (state.phase === 'poem') {
      setTreeRowsOpen(!state.poemOpen, true);
    }
  });

  giftTreeEl.addEventListener('keydown', (e) => {
    if (state.phase === 'poem' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setTreeRowsOpen(!state.poemOpen, true);
    }
  });

  replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetToCursor();
  });

  soundBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.toggle();
  });

  window.addEventListener('resize', rebuildGeometry);

  // =========================================================================
  // Boot
  // =========================================================================
  rebuildGeometry();
  requestAnimationFrame(tick);
})();
