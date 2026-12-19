"use client";

import { Howl, Howler } from "howler";

export type SoundEffectName =
  | "pour"
  | "boil"
  | "noodle"
  | "serve"
  | "angry"
  | "finish"
  | "bgm";

const MUTE_STORAGE_KEY = "inu_ramen_muted";

const SOUND_FILES: Record<SoundEffectName, string> = {
  pour: "/sounds/pour.wav",
  boil: "/sounds/boil.wav",
  noodle: "/sounds/noodle.wav",
  serve: "/sounds/serve.wav",
  angry: "/sounds/angry.wav",
  finish: "/sounds/finish.wav",
  bgm: "/sounds/bgm.mp3",
};

const howlCache: Partial<Record<SoundEffectName, Howl | null>> = {};
let bgmRate = 1.0;
let isMutedState = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const ctx = Howler.ctx as AudioContext | undefined;
  if (ctx) {
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }
  return null;
}

function playSynthEffect(name: SoundEffectName): void {
  if (isMutedState || name === "bgm") return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (name === "pour") {
    // 물 붓는 소리 (짧은 필터링 노이즈)
    const bufferSize = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    return;
  }

  if (name === "boil") {
    // 보글보글 소리
    [0, 0.09, 0.18].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320 + idx * 90, now + offset);
      osc.frequency.exponentialRampToValueAtTime(620 + idx * 80, now + offset + 0.07);
      gain.gain.setValueAtTime(0.15, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
    return;
  }

  if (name === "noodle") {
    // 면 넣기 (퐁당)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.14);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    return;
  }

  if (name === "serve") {
    // 서빙 성공 (딩동!)
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.22, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.18);
    });
    return;
  }

  if (name === "angry") {
    // 손님 화남 (낮은 경고음)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(130, now + 0.25);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
    return;
  }

  if (name === "finish") {
    // 게임 종료 팡파레
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      gain.gain.setValueAtTime(0.24, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.28);
    });
  }
}

function getHowl(name: SoundEffectName): Howl | null {
  if (typeof window === "undefined") return null;
  if (name in howlCache) return howlCache[name] ?? null;

  try {
    const howl = new Howl({
      src: [SOUND_FILES[name]],
      loop: name === "bgm",
      volume: name === "bgm" ? 0.35 : 0.7,
      onloaderror: () => {
        howlCache[name] = null;
      },
      onplayerror: () => {
        howlCache[name] = null;
      },
    });
    howlCache[name] = howl;
    return howl;
  } catch {
    howlCache[name] = null;
    return null;
  }
}

export function getSavedMuteState(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
}

export function applyMuteState(muted: boolean): void {
  isMutedState = muted;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  }
  Howler.mute(muted);
}

export function playSound(name: SoundEffectName): void {
  if (Howler.ctx && Howler.ctx.state === "suspended") {
    Howler.ctx.resume().catch(() => {});
  }
  const howl = getHowl(name);
  if (!howl) {
    playSynthEffect(name);
    return;
  }
  try {
    if (name === "bgm") {
      if (!howl.playing()) {
        howl.rate(bgmRate);
        howl.play();
      }
    } else {
      howl.play();
    }
  } catch {
    playSynthEffect(name);
  }
}

export function stopBgm(): void {
  const howl = howlCache.bgm;
  if (howl) {
    try {
      howl.stop();
    } catch {
      // ignore
    }
  }
}

export function setBgmRate(rate: number): void {
  if (bgmRate === rate) return;
  bgmRate = rate;
  const howl = howlCache.bgm;
  if (howl) {
    try {
      howl.rate(rate);
    } catch {
      // ignore
    }
  }
}
