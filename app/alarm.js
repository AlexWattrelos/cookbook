// The kitchen alarm: rings until stopped.
const PULSE = { seconds: 0.12, every: 0.2, count: 4, tones: [2100, 2600] };   // the range small speakers play loudest and ears hear best
const LOOP_SECONDS = 1.2;   // four pulses, then a short silence

let audio, ringing = null;

// One loop of the alarm as samples: full-scale square waves, the loudest signal a speaker can be sent.
export function alarmSamples(sampleRate) {
  const samples = new Float32Array(Math.round(sampleRate * LOOP_SECONDS));
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate, pulse = Math.floor(time / PULSE.every);
    if (pulse >= PULSE.count || time - pulse * PULSE.every >= PULSE.seconds) continue;
    samples[i] = Math.sin(2 * Math.PI * PULSE.tones[pulse % PULSE.tones.length] * time) >= 0 ? 1 : -1;
  }
  return samples;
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
