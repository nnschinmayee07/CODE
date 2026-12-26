// Lightweight procedural Web Audio synthesizer — zero external audio assets needed.
// Provides retro-computing feedback inspired by virtual.bbcmic.ro & henryheffernan.com.

const STEP_AUDIO_URL = '/audio/step.mp3';
const AMBIENT_AUDIO_URL = '/audio/ambient.mp3';
const DOOR_AUDIO_URL = '/audio/door.mp3';
const STEP_VOLUME = 0.55;
const AMBIENT_VOLUME = 0.35;
const DOOR_VOLUME = 0.75;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastStepTime = 0;
  private stepAudio: HTMLAudioElement | null = null;
  private ambientAudio: HTMLAudioElement | null = null;
  private doorAudio: HTMLAudioElement | null = null;
  private ambientWanted = false;
  private ambientFadeTimer: number | null = null;

  private getStepAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.stepAudio) {
      this.stepAudio = new Audio(STEP_AUDIO_URL);
      this.stepAudio.preload = 'auto';
      this.stepAudio.volume = STEP_VOLUME;
    }
    return this.stepAudio;
  }

  private getAmbientAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.ambientAudio) {
      this.ambientAudio = new Audio(AMBIENT_AUDIO_URL);
      this.ambientAudio.preload = 'auto';
      this.ambientAudio.loop = true;
      this.ambientAudio.volume = 0;
    }
    return this.ambientAudio;
  }

  private getDoorAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.doorAudio) {
      this.doorAudio = new Audio(DOOR_AUDIO_URL);
      this.doorAudio.preload = 'auto';
      this.doorAudio.volume = DOOR_VOLUME;
    }
    return this.doorAudio;
  }

  private clearAmbientFade(): void {
    if (this.ambientFadeTimer !== null) {
      window.clearInterval(this.ambientFadeTimer);
      this.ambientFadeTimer = null;
    }
  }

  private fadeAmbient(target: number, done?: () => void): void {
    const audio = this.getAmbientAudio();
    if (!audio) {
      done?.();
      return;
    }
    this.clearAmbientFade();
    const start = audio.volume;
    const steps = 10;
    let step = 0;
    this.ambientFadeTimer = window.setInterval(() => {
      step += 1;
      const k = step / steps;
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (step >= steps) {
        this.clearAmbientFade();
        done?.();
      }
    }, 30);
  }

  private playAmbient(): void {
    const audio = this.getAmbientAudio();
    if (!audio || !this.ambientWanted || !this.enabled) return;
    if (!audio.paused) {
      this.fadeAmbient(AMBIENT_VOLUME);
      return;
    }
    audio.volume = 0;
    const promise = audio.play();
    if (promise) {
      promise
        .then(() => {
          if (this.ambientWanted && this.enabled) this.fadeAmbient(AMBIENT_VOLUME);
        })
        .catch(() => {
          // Autoplay is blocked until the next user gesture; unlock() retries.
        });
    }
  }

  // Looping background track for the 3D lab.
  public startAmbient(): void {
    this.ambientWanted = true;
    if (!this.enabled) return;
    this.playAmbient();
  }

  public stopAmbient(): void {
    this.ambientWanted = false;
    const audio = this.ambientAudio;
    if (!audio || audio.paused) return;
    this.fadeAmbient(0, () => {
      if (!this.ambientWanted && audio.paused === false) {
        audio.pause();
      }
    });
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (val) {
      this.playClick();
      if (this.ambientWanted) this.playAmbient();
    } else {
      this.clearAmbientFade();
      if (this.ambientAudio && !this.ambientAudio.paused) {
        this.ambientAudio.pause();
      }
      if (this.stepAudio && !this.stepAudio.paused) {
        this.stepAudio.pause();
      }
      if (this.doorAudio && !this.doorAudio.paused) {
        this.doorAudio.pause();
      }
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  public unlock(): void {
    this.ensureContext();
    if (this.enabled && this.ambientWanted) {
      this.playAmbient();
    }
  }

  public playTypeTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(640 + Math.random() * 220, now);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // One UI click sample for each walking step.
  public playFootstep(): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastStepTime < 300) return;
    this.lastStepTime = nowMs;

    const audio = this.getStepAudio();
    if (!audio) return;
    try {
      audio.currentTime = 0;
    } catch {
      // Metadata is not ready yet; play() starts from the beginning.
    }
    audio.volume = STEP_VOLUME;
    const promise = audio.play();
    if (promise) promise.catch(() => {});
  }

  // One-shot sample when the intro door swings open.
  public playDoorOpen(): void {
    if (!this.enabled) return;
    const audio = this.getDoorAudio();
    if (!audio) return;
    try {
      audio.currentTime = 0;
    } catch {
      // Metadata is not ready yet; play() starts from the beginning.
    }
    audio.volume = DOOR_VOLUME;
    const promise = audio.play();
    if (promise) {
      promise.catch(() => {
        // Autoplay can be blocked before the first user gesture.
      });
    }
  }

  // Short data chirp when the node rack is pinged.
  public playPing(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 780, 1040].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.03, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  // Fast sweeping tone when the wireframe core is spun.
  public playSpin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.24);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // Relay click for the desk lamp switch.
  public playSwitch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.035);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playPowerOn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Classic CRT flyback whine + bass thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    subGain.gain.setValueAtTime(0.11, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.44);

    const beep = ctx.createOscillator();
    const beepGain = ctx.createGain();
    beep.type = 'square';
    beep.frequency.setValueAtTime(880, now + 0.14);
    beepGain.gain.setValueAtTime(0.04, now + 0.14);
    beepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    beep.connect(beepGain);
    beepGain.connect(ctx.destination);
    beep.start(now + 0.14);
    beep.stop(now + 0.3);
  }

  public playLogoChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}

export const sound = new SoundEngine();
