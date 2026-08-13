export const MODE_LABELS = {
  auto: 'Auto',
  rain: 'Rain',
  engine: 'Engine Hum',
  wind: 'Wind',
  birds: 'Birds',
  cafe: 'Café',
  calm: 'Calm Drone',
};

export const AMBIENT_MODES = ['auto', 'rain', 'engine', 'wind', 'birds', 'cafe', 'calm'];

const AUTO_POOL = ['rain', 'engine', 'wind', 'birds', 'cafe', 'calm'];
const STATIC_MODES = ['rain', 'engine', 'wind', 'birds', 'cafe', 'calm'];

export class AmbientEngine {
  constructor() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.noise = this.createNoiseBuffer();
    this.active = { nodes: [], timer: null, id: null };
    this.onChange = null;
  }

  createNoiseBuffer() {
    const len = Math.floor(this.ctx.sampleRate * 2);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  noiseSource() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    return src;
  }

  resume() {
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setVolume(value) {
    this.master.gain.value = value;
  }

  stopAll() {
    if (this.active.timer) {
      clearInterval(this.active.timer);
      this.active.timer = null;
    }
    for (const node of this.active.nodes) {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    this.active.nodes = [];
    this.active.id = null;
  }

  setMode(mode) {
    this.stopAll();
    if (mode === 'off') {
      this.onChange?.('off');
      return;
    }
    if (mode === 'auto') {
      const pick = () => AUTO_POOL[Math.floor(Math.random() * AUTO_POOL.length)];
      const startPick = () => {
        const chosen = pick();
        this.active.id = chosen;
        this.active.nodes = this.build(chosen);
        this.onChange?.(chosen);
      };
      startPick();
      this.active.timer = setInterval(() => {
        this.stopAll();
        startPick();
      }, 25000);
      return;
    }
    if (STATIC_MODES.includes(mode)) {
      this.active.id = mode;
      this.active.nodes = this.build(mode);
      this.onChange?.(mode);
    }
  }

  build(mode) {
    switch (mode) {
      case 'rain':
        return this.buildRain();
      case 'engine':
        return this.buildEngine();
      case 'wind':
        return this.buildWind();
      case 'birds':
        return this.buildBirds();
      case 'cafe':
        return this.buildCafe();
      case 'calm':
        return this.buildCalm();
      default:
        return [];
    }
  }

  buildRain() {
    const src = this.noiseSource();
    const high = this.ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 300;
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 1500;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.5;
    src.connect(high).connect(low).connect(gain).connect(this.master);
    src.start();
    return [src];
  }

  buildEngine() {
    const src = this.noiseSource();
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 320;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.6;
    src.connect(low).connect(gain).connect(this.master);

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 62;
    const oscGain = this.ctx.createGain();
    oscGain.gain.value = 0.4;
    osc.connect(oscGain).connect(this.master);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.6;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 6;
    lfo.connect(lfoGain).connect(osc.frequency);

    src.start();
    osc.start();
    lfo.start();
    return [src, osc, lfo];
  }

  buildWind() {
    const src = this.noiseSource();
    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 500;
    band.Q.value = 0.5;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 320;
    lfo.connect(lfoGain).connect(band.frequency);
    const gain = this.ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(band).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    return [src, lfo];
  }

  buildBirds() {
    const timeouts = [];
    const chirp = () => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const base = 1600 + Math.random() * 900;
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.linearRampToValueAtTime(base * 1.6, now + 0.1);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.15);
      const t = setTimeout(() => {
        try {
          osc.stop();
        } catch {
          /* already stopped */
        }
      }, 300);
      timeouts.push(t);
    };
    const schedule = () => {
      chirp();
      const t = setTimeout(schedule, 400 + Math.random() * 1600);
      timeouts.push(t);
    };
    const first = setTimeout(schedule, 300);
    timeouts.push(first);
    return [
      {
        stop: () => {
          for (const t of timeouts) clearTimeout(t);
        },
      },
    ];
  }

  buildCafe() {
    const src = this.noiseSource();
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 750;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.45;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.25;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(low).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    return [src, lfo];
  }

  buildCalm() {
    const nodes = [];
    const freqs = [110, 164.81, 220, 277.18];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = 0.09;
      osc.connect(g).connect(this.master);
      osc.start();
      nodes.push(osc);
    }
    const src = this.noiseSource();
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 480;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.12;
    src.connect(low).connect(gain).connect(this.master);
    src.start();
    nodes.push(src);
    return nodes;
  }

  dispose() {
    this.stopAll();
    this.ctx.close();
  }
}
