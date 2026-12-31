// The kitchen alarm: rings until stopped.
// A counter bell, struck once per loop. Partials: [frequency ratio, level, seconds to fade].
const BELL = { frequency: 1319, partials: [[1, 1, 1.6], [2.76, 0.5, 0.8], [5.4, 0.25, 0.4]], seconds: 1.6, pause: 3 };
const ATTACK = 0.003, RELEASE = 0.05;   // seconds; a sound that starts or ends abruptly clicks
const DRIVE = 1.6;                      // thickens the sound so it carries across a kitchen

let audio, ringing = null;

// One loop of the alarm as samples: the strike at full volume, then the pause.
export function alarmSamples(sampleRate) {
  const samples = new Float32Array(Math.round(sampleRate * (BELL.seconds + BELL.pause)));
  for (let i = 0; i < sampleRate * BELL.seconds; i++) {
    const time = i / sampleRate;
    const envelope = Math.min(1, time / ATTACK, (BELL.seconds - time) / RELEASE);
    for (const [ratio, level, fade] of BELL.partials) {
      samples[i] += envelope * level * Math.sin(2 * Math.PI * BELL.frequency * ratio * time) * Math.exp(-4 * time / fade);
    }
  }
  const peak = samples.reduce((highest, sample) => Math.max(highest, Math.abs(sample)), 0);
  return samples.map(sample => Math.tanh(DRIVE * sample / peak) / Math.tanh(DRIVE));
}

// "playback" sounds in silent mode but pauses music, so it is held only while ringing. Safari only.
function setSession(type) {
  if ("audioSession" in navigator) navigator.audioSession.type = type;
}

// Browsers allow sound only after a tap: called when a timer starts, so the alarm may ring later.
export function armAlarm() {
  audio = audio || new AudioContext();
  audio.resume();
}

export function startAlarm() {
  if (ringing) return;
  setSession("playback");
  audio.resume();   // iOS pauses the audio when the app has been left and reopened
  const samples = alarmSamples(audio.sampleRate);
  const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
  buffer.copyToChannel(samples, 0);
  ringing = new AudioBufferSourceNode(audio, { buffer, loop: true });
  ringing.connect(audio.destination);
  ringing.start();
}

export function stopAlarm() {
  ringing.stop();
  ringing = null;
  setSession("auto");
}
