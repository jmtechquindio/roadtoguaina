/**
 * Procedural Web Audio API sound synthesizer & music engine for Road to Guainía.
 * Includes unique themes for the Intro and all 10 levels.
 * Requires no external audio files, works offline, low latency.
 */

import { MUSIC_TRACKS, MusicTrack } from './musicTracks';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private ambientRunning: boolean = false;
  private noiseNode: AudioBufferSourceNode | null = null;
  private shakerBuffer: AudioBuffer | null = null;

  // Music sequencer state
  private desiredTrackId: number | 'intro' | null = null;
  private activeTrack: MusicTrack | null = null;
  private musicTimer: number | null = null;
  private nextNoteTime: number = 0;
  private currentStep: number = 0;
  private isMusicPaused: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user gesture
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.75, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // Pre-build reusable short noise buffer for shakers
      const shakerLen = Math.floor(this.ctx.sampleRate * 0.08);
      this.shakerBuffer = this.ctx.createBuffer(1, shakerLen, this.ctx.sampleRate);
      const sd = this.shakerBuffer.getChannelData(0);
      for (let i = 0; i < shakerLen; i++) {
        sd[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay rejection until user gesture
      });
    }
  }

  public unlockAudio() {
    this.initContext();
    if (this.ctx && this.ctx.state === 'running' && this.desiredTrackId !== null && !this.musicTimer) {
      this.startMusicScheduler(this.desiredTrackId);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.75, this.ctx.currentTime, 0.04);
    }
    if (!this.isMuted && this.desiredTrackId !== null && !this.musicTimer) {
      this.startMusicScheduler(this.desiredTrackId);
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getCurrentTrackTitle(): string | null {
    return this.activeTrack ? this.activeTrack.title : null;
  }

  public playMusic(trackId: number | 'intro') {
    this.desiredTrackId = trackId;
    this.isMusicPaused = false;

    const targetTrack = MUSIC_TRACKS[String(trackId)] || MUSIC_TRACKS.intro;

    // If same track is already running, just restore full volume
    if (this.activeTrack?.id === targetTrack.id && this.musicTimer !== null && this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(targetTrack.musicVolume, this.ctx.currentTime, 0.15);
      return;
    }

    try {
      this.initContext();
      if (!this.ctx || this.ctx.state !== 'running') {
        // Will start automatically on unlockAudio() after first user gesture
        this.activeTrack = targetTrack;
        return;
      }
      this.startMusicScheduler(trackId);
    } catch {
      this.activeTrack = targetTrack;
    }
  }

  private startMusicScheduler(trackId: number | 'intro') {
    this.stopMusicTimerOnly();
    if (!this.ctx || !this.musicGain) return;

    const track = MUSIC_TRACKS[String(trackId)] || MUSIC_TRACKS.intro;
    this.activeTrack = track;
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.06;

    const vol = this.isMusicPaused ? track.musicVolume * 0.25 : track.musicVolume;
    this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), this.ctx.currentTime);
    this.musicGain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.45);

    const lookaheadMs = 25;
    const scheduleAheadSec = 0.14;

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.activeTrack || !this.musicGain) return;
      if (this.ctx.state !== 'running') return;

      const eighthSec = 60 / this.activeTrack.bpm / 2;
      while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadSec) {
        this.scheduleStep(this.activeTrack, this.currentStep, this.nextNoteTime, eighthSec);
        this.nextNoteTime += eighthSec;
        this.currentStep = (this.currentStep + 1) % 32; // 4 bars × 8 eighth notes
      }
    }, lookaheadMs);
  }

  private stopMusicTimerOnly() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setMusicPaused(paused: boolean) {
    this.isMusicPaused = paused;
    if (this.ctx && this.musicGain && this.activeTrack) {
      const target = paused ? this.activeTrack.musicVolume * 0.25 : this.activeTrack.musicVolume;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    }
  }

  public stopMusic() {
    this.desiredTrackId = null;
    this.stopMusicTimerOnly();
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.0001, now, 0.2);
    }
    this.activeTrack = null;
  }

  private scheduleStep(track: MusicTrack, globalStep: number, time: number, eighthSec: number) {
    if (!this.ctx || !this.musicGain) return;
    const bar = Math.floor(globalStep / 8) % track.chords.length;
    const stepInBar = globalStep % 8;

    // 1. Pad chord & bass at start of every bar
    if (stepInBar === 0) {
      const barDur = eighthSec * 8;
      const chord = track.chords[bar];
      chord.forEach((midi, idx) => {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(midiToFreq(midi), time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(track.padFilterHz, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.045, time + 0.35);
        gain.gain.setValueAtTime(idx === 0 ? 0.075 : 0.04, time + barDur - 0.45);
        gain.gain.linearRampToValueAtTime(0.0001, time + barDur + 0.15);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + barDur + 0.2);
      });

      // Warm bass root note
      const bassNote = track.bass[bar];
      if (bassNote) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(midiToFreq(bassNote), time);
        bGain.gain.setValueAtTime(0.0001, time);
        bGain.gain.linearRampToValueAtTime(0.18, time + 0.04);
        bGain.gain.exponentialRampToValueAtTime(0.001, time + barDur * 0.9);
        bOsc.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(time);
        bOsc.stop(time + barDur * 0.95);
      }
    }

    // 2. Wooden marimba / kalimba arpeggio
    const arpNote = track.arpeggio[bar]?.[stepInBar] || 0;
    if (arpNote > 0) {
      const mOsc = this.ctx.createOscillator();
      const mGain = this.ctx.createGain();
      const mFilter = this.ctx.createBiquadFilter();
      mOsc.type = track.marimbaType;
      mOsc.frequency.setValueAtTime(midiToFreq(arpNote), time);

      mFilter.type = 'lowpass';
      mFilter.frequency.setValueAtTime(1900, time);

      const accent = stepInBar % 4 === 0 ? 0.13 : 0.085;
      mGain.gain.setValueAtTime(0.0001, time);
      mGain.gain.linearRampToValueAtTime(accent, time + 0.01);
      mGain.gain.exponentialRampToValueAtTime(0.0008, time + Math.max(0.28, eighthSec * 1.9));

      mOsc.connect(mFilter);
      mFilter.connect(mGain);
      mGain.connect(this.musicGain);
      mOsc.start(time);
      mOsc.stop(time + Math.max(0.32, eighthSec * 2.0));
    }

    // 3. Expressive flute melody
    const barMelody = track.melody[bar] || [];
    for (const noteEvt of barMelody) {
      if (noteEvt.step === stepInBar) {
        const dur = noteEvt.durSteps * eighthSec;
        const fOsc = this.ctx.createOscillator();
        const fFilter = this.ctx.createBiquadFilter();
        const fGain = this.ctx.createGain();
        fOsc.type = track.fluteType;
        fOsc.frequency.setValueAtTime(midiToFreq(noteEvt.note), time);

        // Subtle vibrato
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(5.2, time);
        lfoGain.gain.setValueAtTime(3.2, time);
        lfo.connect(lfoGain);
        lfoGain.connect(fOsc.frequency);

        fFilter.type = 'lowpass';
        fFilter.frequency.setValueAtTime(1600, time);

        fGain.gain.setValueAtTime(0.0001, time);
        fGain.gain.linearRampToValueAtTime(track.fluteType === 'sawtooth' ? 0.055 : 0.095, time + 0.09);
        fGain.gain.setValueAtTime(track.fluteType === 'sawtooth' ? 0.05 : 0.085, time + Math.max(0.12, dur - 0.14));
        fGain.gain.linearRampToValueAtTime(0.0001, time + dur + 0.05);

        fOsc.connect(fFilter);
        fFilter.connect(fGain);
        fGain.connect(this.musicGain);

        lfo.start(time);
        fOsc.start(time);
        lfo.stop(time + dur + 0.08);
        fOsc.stop(time + dur + 0.08);
      }
    }

    // 4. Shamanic hand drum / percussion
    const drumHit = track.drumPattern[stepInBar] || 0;
    if (drumHit > 0) {
      const dOsc = this.ctx.createOscillator();
      const dGain = this.ctx.createGain();
      dOsc.type = drumHit === 3 ? 'triangle' : 'sine';
      const f0 = drumHit === 1 ? 115 : drumHit === 2 ? 165 : 290;
      const f1 = drumHit === 1 ? 48 : drumHit === 2 ? 78 : 130;
      const vol = drumHit === 1 ? 0.22 : drumHit === 2 ? 0.14 : 0.075;
      const dDur = drumHit === 3 ? 0.09 : 0.22;

      dOsc.frequency.setValueAtTime(f0, time);
      dOsc.frequency.exponentialRampToValueAtTime(f1, time + dDur * 0.8);
      dGain.gain.setValueAtTime(vol, time);
      dGain.gain.exponentialRampToValueAtTime(0.001, time + dDur);

      dOsc.connect(dGain);
      dGain.connect(this.musicGain);
      dOsc.start(time);
      dOsc.stop(time + dDur + 0.02);
    }

    // 5. Shaker groove
    const shakerAmp = track.shakerPattern[stepInBar] || 0;
    if (shakerAmp > 0 && this.shakerBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.shakerBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(5200, time);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(shakerAmp * 0.06, time);
      sGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.06);

      src.connect(hp);
      hp.connect(sGain);
      sGain.connect(this.musicGain);
      src.start(time);
      src.stop(time + 0.07);
    }
  }

  public startRiverAmbiance() {
    if (this.ambientRunning || this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;

      // Create pink noise buffer for river flow
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2 + white * 0.5362) * 0.04;
      }

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = noiseBuffer;
      this.noiseNode.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, this.ctx.currentTime);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.18, this.ctx.currentTime);

      this.noiseNode.connect(filter);
      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);

      this.noiseNode.start();
      this.ambientRunning = true;
    } catch {
      // Ignore audio autoplay restrictions before click
    }
  }

  public stopRiverAmbiance() {
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch {
        // Safe disconnect
      }
      this.noiseNode = null;
      this.ambientRunning = false;
    }
  }

  public playPaddleSplash(side: 'left' | 'right' = 'left') {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    const baseFreq = side === 'left' ? 120 : 135;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.18);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, t);
    filter.Q.setValueAtTime(2.0, t);

    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.23);
  }

  public playRockCollision() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    // Low frequency wood impact thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.25);

    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, t);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.31);
  }

  public playWhirlpoolWarning(intensity: number = 0.5) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(65 + intensity * 60, t);
    osc.frequency.linearRampToValueAtTime(45, t + 0.3);

    gain.gain.setValueAtTime(0.15 * Math.min(1, intensity), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.36);
  }

  public playThunder() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const dur = 1.6;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (this.ctx.sampleRate * 0.55));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, t);
    filter.frequency.exponentialRampToValueAtTime(65, t + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(t);
  }

  public playAnimalEncounter(type: 'caiman' | 'piranha' | 'anaconda' | 'eel') {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;

    if (type === 'caiman') {
      // Deep ominous growl/snap
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.4);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.42);
    } else if (type === 'piranha') {
      // Rapid splashing chitter
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(500 + Math.random() * 300, t + i * 0.06);
        osc.frequency.exponentialRampToValueAtTime(150, t + i * 0.06 + 0.08);

        gain.gain.setValueAtTime(0.12, t + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.09);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.1);
      }
    } else if (type === 'eel') {
      // Electric eel crackling discharge
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.linearRampToValueAtTime(880, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.24);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(680, t);
      filter.Q.setValueAtTime(3.0, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.28);
    } else {
      // Anaconda hiss / deep wave
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.linearRampToValueAtTime(70, t + 0.5);

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.52);
    }
  }

  public playCollectItem(type: 'flower' | 'fruit' | 'shield' | 'boost') {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const notes = type === 'flower' ? [523.25, 659.25, 783.99] : // C5, E5, G5
                  type === 'fruit' ? [440, 554.37] :              // A4, C#5
                  type === 'shield' ? [330, 440, 660, 880] :      // mystical rising
                  [587.33, 880];                                  // energetic

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.07);

      gain.gain.setValueAtTime(0.2, t + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.07 + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.07);
      osc.stop(t + idx * 0.07 + 0.3);
    });
  }

  public playLevelSuccess() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    // Amazonian wooden flute / maraca victory cadence
    const melody = [392, 523.25, 659.25, 783.99, 1046.5]; // G4, C5, E5, G5, C6
    melody.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + idx * 0.12);

      gain.gain.setValueAtTime(0.28, t + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.005, t + idx * 0.12 + 0.35);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.12);
      osc.stop(t + idx * 0.12 + 0.36);
    });
  }

  public playGameOver() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const chord = [220, 185, 146.83]; // Descents
    chord.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + idx * 0.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, t);

      gain.gain.setValueAtTime(0.25, t + idx * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.2 + 0.55);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.2);
      osc.stop(t + idx * 0.2 + 0.6);
    });
  }
}

export const soundManager = new SoundManager();
