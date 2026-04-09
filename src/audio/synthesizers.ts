import * as Tone from "tone";

type SynthMap = Record<string, { trigger: (volume: number) => void }>;

let synths: SynthMap | null = null;

export function initSynths(): SynthMap {
  if (synths) return synths;

  const master = Tone.getDestination();

  // Kick - deep membrane synth
  const kickSynth = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 6,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.1 },
  }).connect(master);

  // Snare - noise + membrane
  const snareNoise = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.05 },
  }).connect(master);
  const snareMembrane = new Tone.MembraneSynth({
    pitchDecay: 0.01,
    octaves: 4,
    envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.05 },
  }).connect(master);

  // Hi-hat closed
  const hihatSynth = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.05, release: 0.01 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5,
  }).connect(master);

  // Clap - filtered noise with longer attack
  const clapSynth = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.005, decay: 0.15, sustain: 0, release: 0.1 },
  }).connect(master);

  // Open hi-hat
  const openhatSynth = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.3, release: 0.1 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5,
  }).connect(master);

  // Tom
  const tomSynth = new Tone.MembraneSynth({
    pitchDecay: 0.03,
    octaves: 4,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.1 },
  }).connect(master);

  // Rim
  const rimSynth = new Tone.MembraneSynth({
    pitchDecay: 0.005,
    octaves: 2,
    oscillator: { type: "triangle" },
    envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.02 },
  }).connect(master);

  // Perc - metallic percussion
  const percSynth = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.1, release: 0.05 },
    harmonicity: 3.1,
    modulationIndex: 16,
    resonance: 5000,
    octaves: 1,
  }).connect(master);

  synths = {
    kick: {
      trigger: (vol) => {
        kickSynth.volume.value = Tone.gainToDb(vol);
        kickSynth.triggerAttackRelease("C1", "8n");
      },
    },
    snare: {
      trigger: (vol) => {
        snareNoise.volume.value = Tone.gainToDb(vol) - 6;
        snareMembrane.volume.value = Tone.gainToDb(vol) - 10;
        snareNoise.triggerAttackRelease("8n");
        snareMembrane.triggerAttackRelease("E2", "8n");
      },
    },
    hihat: {
      trigger: (vol) => {
        hihatSynth.volume.value = Tone.gainToDb(vol) - 10;
        hihatSynth.triggerAttackRelease(400, "16n");
      },
    },
    clap: {
      trigger: (vol) => {
        clapSynth.volume.value = Tone.gainToDb(vol) - 4;
        clapSynth.triggerAttackRelease("16n");
      },
    },
    openhat: {
      trigger: (vol) => {
        openhatSynth.volume.value = Tone.gainToDb(vol) - 10;
        openhatSynth.triggerAttackRelease(400, "4n");
      },
    },
    tom: {
      trigger: (vol) => {
        tomSynth.volume.value = Tone.gainToDb(vol);
        tomSynth.triggerAttackRelease("G2", "8n");
      },
    },
    rim: {
      trigger: (vol) => {
        rimSynth.volume.value = Tone.gainToDb(vol) - 4;
        rimSynth.triggerAttackRelease("C4", "32n");
      },
    },
    perc: {
      trigger: (vol) => {
        percSynth.volume.value = Tone.gainToDb(vol) - 8;
        percSynth.triggerAttackRelease(800, "16n");
      },
    },
  };

  return synths;
}

export function disposeSynths() {
  synths = null;
}
