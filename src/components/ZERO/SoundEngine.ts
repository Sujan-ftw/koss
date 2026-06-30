/**
 * ZERO tactile sound system (Web Audio Synth)
 * Plays elegant, custom-synthesized wood, glass, air, and state feedback tones.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Lazy initialize when user interacts
  }

  private init() {
    if (!this.ctx) {
      const AudioCtxClass = typeof window !== 'undefined' ? (window.AudioContext || (window as any).webkitAudioContext) : null;
      if (!AudioCtxClass) {
        throw new Error('AudioContext is not supported in this environment.');
      }
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => console.warn('AudioContext resume failed:', err));
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
  }

  public getMute(): boolean {
    return this.isMuted;
  }

  // Helper to create a custom gain node with exponential decay
  private createGain(startVal: number, duration: number, delay = 0): GainNode {
    this.init();
    const ctx = this.ctx;
    if (!ctx) {
      throw new Error('AudioContext not initialized');
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(startVal, ctx.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    return gain;
  }

  /**
   * Warm wooden tone
   * Synthesized using a low-frequency triangle wave combined with a rapid decay,
   * filtered with a low-pass filter to sound organic and damp.
   */
  public playWood() {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const osc = ctx.createOscillator();
      const gainNode = this.createGain(0.6, 0.15);
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.1);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }

  /**
   * Crystal clear glass tone
   * Synthesized using multiple high-frequency sine oscillators at harmonic and inharmonic intervals
   * (e.g. 1.0x, 2.76x, 5.4x) with a rapid, bright, shimmering decay.
   */
  public playGlass() {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const frequencies = [880, 2428.8, 4752]; // base, inharmonic, harmonic shimmer
      const gains = [0.4, 0.15, 0.08];
      const duration = 0.45;

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.005);
      mainGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);

      frequencies.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        oscGain.gain.setValueAtTime(gains[index], ctx.currentTime);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration * (1 - index * 0.2));

        osc.connect(oscGain);
        oscGain.connect(filter);
        
        osc.start();
        osc.stop(ctx.currentTime + duration);
      });

      filter.connect(mainGain);
      mainGain.connect(ctx.destination);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }

  /**
   * Air tone (ambient breath-like sound)
   * Created using filtered white noise and sweeping bandpass filter.
   */
  public playAir() {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const bufferSize = ctx.sampleRate * 0.8; // 0.8 seconds
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      // Generate white noise
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.8);
      filter.Q.setValueAtTime(5, ctx.currentTime);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);

      noiseNode.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      noiseNode.start();
      noiseNode.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }

  /**
   * Action Completion Emerald Sound
   * Beautiful rising major arpeggio, clean and sparkling.
   */
  public playSuccess() {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const startTimes = [0, 0.08, 0.16, 0.24];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = this.createGain(0.25, 0.4, startTimes[idx]);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startTimes[idx]);
        
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + startTimes[idx]);
        osc.stop(ctx.currentTime + startTimes[idx] + 0.5);
      });
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }

  /**
   * Emergency Red Warning Sound
   * Dual oscillating minor-second warning tone, low-passed, pulse-modulated, sounding clinical and tense.
   */
  public playWarning() {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(140, ctx.currentTime);
      // LFO pitch modulation
      osc1.frequency.linearRampToValueAtTime(160, ctx.currentTime + 0.25);
      osc1.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.5);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(142, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350, ctx.currentTime);

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);
      gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.2);
      gainNode.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.35);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();
      
      osc1.stop(ctx.currentTime + 0.6);
      osc2.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }

  /**
   * Sound on switching cognitive states
   */
  public playStateChange(state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') {
    if (this.isMuted) return;
    try {
      this.init();
      const ctx = this.ctx!;
      
      switch (state) {
        case 'white': // Idle / Listening - clean low sine hum
          const hum = ctx.createOscillator();
          const humGain = this.createGain(0.3, 0.4);
          hum.type = 'sine';
          hum.frequency.setValueAtTime(220, ctx.currentTime);
          hum.connect(humGain);
          humGain.connect(ctx.destination);
          hum.start();
          hum.stop(ctx.currentTime + 0.4);
          break;
        case 'cyan': // Ready - beautiful dual-tone fifth
          this.playGlass();
          break;
        case 'blue': // Thinking - rapid subtle high-pitch blips simulating code crunching
          const blip = ctx.createOscillator();
          const blipGain = this.createGain(0.15, 0.2);
          blip.type = 'sine';
          blip.frequency.setValueAtTime(1200, ctx.currentTime);
          blip.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.15);
          blip.connect(blipGain);
          blipGain.connect(ctx.destination);
          blip.start();
          blip.stop(ctx.currentTime + 0.2);
          break;
        case 'violet': // Planning - filtered sweeps
          this.playAir();
          break;
        case 'emerald': // Completed - rising success major chord
          this.playSuccess();
          break;
        case 'red': // Rescue mode - tense warning klaxon
          this.playWarning();
          break;
      }
    } catch (e) {
      console.warn('Audio state play failed', e);
    }
  }
}

export const sound = new SoundEngine();
