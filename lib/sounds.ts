// ============================================================
// Galactic Rift — Sound System (Web Audio API)
// Sons synthétiques minimalistes, SF, sans fichiers externes
// ============================================================

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private volume: number = 0.3;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('gr-sound-enabled', JSON.stringify(enabled));
    }
  }

  isEnabled(): boolean {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gr-sound-enabled');
      if (stored !== null) {
        this.enabled = JSON.parse(stored);
      }
    }
    return this.enabled;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  // --- SONS ---

  /** Clic UI léger */
  click() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(this.volume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.08);
  }

  /** Sélection de carte */
  cardSelect() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(this.volume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.12);
  }

  /** Déploiement d'une carte sur le terrain */
  deploy() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    // Ton descendant + bruit
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(this.volume * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);

    // Impact
    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(120, ctx.currentTime);
      gain2.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc2.start(ctx.currentTime);
      osc2.stop(ctx.currentTime + 0.15);
    }, 100);
  }

  /** Placement d'un ordre secret */
  orderPlace() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 0.1);
    osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(this.volume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);
  }

  /** Révélation des ordres — son dramatique */
  orderReveal() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    // Sweep ascendant
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(this.volume * 0.12, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(this.volume * 0.2, ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);

    // Accent
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(600, ctx.currentTime + 0.3);
    osc2.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.45);
    gain2.gain.setValueAtTime(0, ctx.currentTime);
    gain2.gain.linearRampToValueAtTime(this.volume * 0.25, ctx.currentTime + 0.35);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    osc2.start(ctx.currentTime + 0.3);
    osc2.stop(ctx.currentTime + 0.6);
  }

  /** Dégât / impact de combat */
  damage() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    // Noise burst via oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'square';
    osc.frequency.setValueAtTime(100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  }

  /** Destruction d'unité */
  destroy() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(this.volume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  }

  /** Victoire — fanfare courte */
  victory() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    const duration = 0.2;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * duration);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * duration);
      gain.gain.linearRampToValueAtTime(this.volume * 0.3, ctx.currentTime + i * duration + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * duration + duration);

      osc.start(ctx.currentTime + i * duration);
      osc.stop(ctx.currentTime + i * duration + duration + 0.1);
    });
  }

  /** Défaite — ton descendant triste */
  defeat() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const notes = [440, 392, 330, 262]; // A4, G4, E4, C4
    const duration = 0.25;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * duration);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * duration);
      gain.gain.linearRampToValueAtTime(this.volume * 0.2, ctx.currentTime + i * duration + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * duration + duration);

      osc.start(ctx.currentTime + i * duration);
      osc.stop(ctx.currentTime + i * duration + duration + 0.1);
    });
  }

  /** Ouverture de pack — son mystérieux ascendant */
  packOpen() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    // Sweep mystérieux
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(this.volume * 0.15, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(this.volume * 0.25, ctx.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.0);

    // Shimmer
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(800, ctx.currentTime + 0.3);
    osc2.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.8);
    gain2.gain.setValueAtTime(0, ctx.currentTime);
    gain2.gain.linearRampToValueAtTime(this.volume * 0.1, ctx.currentTime + 0.4);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);

    osc2.start(ctx.currentTime + 0.3);
    osc2.stop(ctx.currentTime + 1.0);
  }

  /** Révélation d'une carte dans un pack */
  cardReveal(rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary') {
    if (!this.enabled) return;
    const ctx = this.getContext();

    const baseFreq = {
      common: 500,
      uncommon: 600,
      rare: 700,
      epic: 800,
      legendary: 900,
    }[rarity];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(this.volume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);

    // Extra sparkle for epic/legendary
    if (rarity === 'epic' || rarity === 'legendary') {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 2, ctx.currentTime + 0.1);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 3, ctx.currentTime + 0.3);
      gain2.gain.setValueAtTime(this.volume * 0.15, ctx.currentTime + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc2.start(ctx.currentTime + 0.1);
      osc2.stop(ctx.currentTime + 0.45);

      if (rarity === 'legendary') {
        // Third harmonic for legendary
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.connect(gain3);
        gain3.connect(ctx.destination);

        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(baseFreq * 3, ctx.currentTime + 0.15);
        osc3.frequency.exponentialRampToValueAtTime(baseFreq * 4, ctx.currentTime + 0.4);
        gain3.gain.setValueAtTime(this.volume * 0.1, ctx.currentTime + 0.15);
        gain3.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

        osc3.start(ctx.currentTime + 0.15);
        osc3.stop(ctx.currentTime + 0.55);
      }
    }
  }

  /** Prise de contrôle d'un théâtre */
  controlGained() {
    if (!this.enabled) return;
    const ctx = this.getContext();

    const notes = [440, 554, 659]; // A4, C#5, E5 — accord majeur
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(this.volume * 0.15, ctx.currentTime + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    });
  }

  /** Début de tour */
  turnStart() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(this.volume * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  }
}

// Singleton export
export const sfx = typeof window !== 'undefined' ? new SoundEngine() : ({
  click: () => {},
  cardSelect: () => {},
  deploy: () => {},
  orderPlace: () => {},
  orderReveal: () => {},
  damage: () => {},
  destroy: () => {},
  victory: () => {},
  defeat: () => {},
  packOpen: () => {},
  cardReveal: () => {},
  controlGained: () => {},
  turnStart: () => {},
  setEnabled: () => {},
  isEnabled: () => false,
  setVolume: () => {},
} as unknown as SoundEngine);
