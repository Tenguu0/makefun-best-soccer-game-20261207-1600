let audioContext = null;
let muted = false;

function context() {
  if (!audioContext && typeof window !== 'undefined') {
    const AudioConstructor = window.AudioContext || window.webkitAudioContext;
    if (AudioConstructor) audioContext = new AudioConstructor();
  }
  if (audioContext?.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(frequency, duration, type = 'sine', volume = 0.12, endFrequency = frequency) {
  const audio = context();
  if (!audio || muted) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), audio.currentTime + duration);
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

export function setMuted(value) {
  muted = Boolean(value);
}
export function whistle() {
  tone(1100, 0.28, 'sine', 0.1, 780);
  tone(1450, 0.2, 'sine', 0.07, 1100);
}
export function kickSound() { tone(110, 0.09, 'triangle', 0.18, 55); }
export function clickSound() { tone(520, 0.055, 'square', 0.035, 390); }
export function hornSound() {
  tone(220, 0.8, 'sawtooth', 0.09, 180);
  tone(330, 0.8, 'sawtooth', 0.07, 275);
}
export function cheerSound() {
  const audio = context();
  if (!audio || muted) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.9, audio.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let sample = 0; sample < channel.length; sample += 1) channel[sample] = (Math.random() * 2 - 1) * (1 - sample / channel.length);
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  gain.gain.value = 0.16;
  source.connect(gain);
  gain.connect(audio.destination);
  source.start();
  tone(500, 0.6, 'sawtooth', 0.055, 900);
}
