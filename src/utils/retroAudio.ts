/**
 * Lightweight 16-bit Web Audio API synthesizer for retro UI feedback.
 * Zero external audio assets required; respects user mute and volume settings.
 */

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;

  public configure(enabled: boolean, volumePercent: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volumePercent / 100));
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || this.volume <= 0 || typeof window === 'undefined') {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) {
      return null;
    }

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Browser may block audio until direct user gesture
      });
    }

    return this.ctx;
  }

  private playTone(
    frequency: number,
    durationSec: number,
    type: OscillatorType,
    startOffsetSec = 0,
    gainPeak = 0.14
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    // Warm low-pass filter so 16-bit waveforms sound nostalgic rather than harsh
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    const targetGain = gainPeak * this.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  /** Subtle menu cursor move tick */
  public playHover(): void {
    this.playTone(587.33, 0.065, 'triangle', 0, 0.12); // D5
  }

  /** Warm two-note 16-bit confirmation chime */
  public playConfirm(): void {
    this.playTone(523.25, 0.09, 'square', 0, 0.08); // C5
    this.playTone(783.99, 0.16, 'triangle', 0.065, 0.14); // G5
  }

  /** Soft descending close / back tone */
  public playCancel(): void {
    this.playTone(440, 0.07, 'triangle', 0, 0.11); // A4
    this.playTone(329.63, 0.11, 'triangle', 0.055, 0.09); // E4
  }

  /** Crisp setting toggle click */
  public playToggle(isOn: boolean): void {
    if (isOn) {
      this.playTone(493.88, 0.06, 'square', 0, 0.07); // B4
      this.playTone(659.25, 0.09, 'triangle', 0.05, 0.11); // E5
    } else {
      this.playTone(493.88, 0.06, 'square', 0, 0.06);
      this.playTone(392.0, 0.09, 'triangle', 0.05, 0.09); // G4
    }
  }

  /** Soft narrative dialogue advance tick */
  public playAdvance(): void {
    this.playTone(440.0, 0.055, 'triangle', 0, 0.1); // A4
    this.playTone(587.33, 0.09, 'triangle', 0.045, 0.11); // D5
  }

  /** Gentle 1996 Japanese local station arrival chime */
  public playStationChime(): void {
    this.playTone(523.25, 0.18, 'triangle', 0, 0.11); // C5
    this.playTone(659.25, 0.18, 'triangle', 0.13, 0.11); // E5
    this.playTone(783.99, 0.28, 'triangle', 0.26, 0.12); // G5
  }
}

export const retroAudio = new RetroAudioEngine();
