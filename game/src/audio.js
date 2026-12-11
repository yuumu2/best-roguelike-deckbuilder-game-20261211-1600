let context;

export function sound(kind) {
  try {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    context ??= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const time = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = kind === 'stamp' ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(kind === 'stamp' ? 130 : kind === 'win' ? 660 : 360, time);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'win' ? 880 : 85, time + 0.12);
    gain.gain.setValueAtTime(0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.16);
  } catch {
    // Audio is optional on browsers with restricted playback.
  }
}
