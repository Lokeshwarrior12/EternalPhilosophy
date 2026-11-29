import type { ThinkerArchetypeProfile } from '../../shared/types';

class CourtAmbientAudioController {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private active = false;

  isActive(): boolean {
    return this.active;
  }

  toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return this.active;
  }

  start() {
    if (this.active || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 1.2);
      master.connect(ctx.destination);

      // Gentle harmonic fifth tanpura/chamber resonance (110Hz + 165Hz)
      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = 110;

      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = 164.81;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      o1.connect(filter);
      o2.connect(filter);
      filter.connect(master);

      o1.start();
      o2.start();

      this.ctx = ctx;
      this.gainNode = master;
      this.osc1 = o1;
      this.osc2 = o2;
      this.active = true;
    } catch {
      this.active = false;
    }
  }

  playSeatChime(pitchFactor = 1.0) {
    if (!this.active || !this.ctx || !this.gainNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 440 * pitchFactor;
      g.gain.setValueAtTime(0.035, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.7);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.72);
    } catch {
      // ignore audio context errors
    }
  }

  stop() {
    this.active = false;
    try {
      if (this.ctx && this.gainNode) {
        this.gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);
      }
      this.osc1?.stop();
      this.osc2?.stop();
      this.ctx?.close();
    } catch {
      // ignore cleanup errors
    }
    this.ctx = null;
    this.gainNode = null;
    this.osc1 = null;
    this.osc2 = null;
  }
}

export const courtAmbientAudio = new CourtAmbientAudioController();

export function speakArchetypeLine(text: string, archetype: ThinkerArchetypeProfile) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.slice(0, 650));
    utter.pitch = archetype.voicePitch;
    utter.rate = archetype.voiceRate;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech synthesis restrictions
  }
}

export function stopArchetypeSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
