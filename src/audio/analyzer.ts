import * as Tone from "tone";

let analyser: AnalyserNode | null = null;
let dataArray: Float32Array<ArrayBuffer> | null = null;

export function initAnalyzer(): AnalyserNode {
  if (analyser) return analyser;

  const context = Tone.getContext().rawContext;
  analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.8;

  Tone.getDestination().connect(analyser as unknown as AudioNode);

  dataArray = new Float32Array(analyser.frequencyBinCount) as Float32Array<ArrayBuffer>;
  return analyser;
}

export function getWaveformData(): Float32Array {
  if (!analyser || !dataArray) {
    return new Float32Array(1024);
  }
  analyser.getFloatTimeDomainData(dataArray);
  return dataArray;
}

export function getFrequencyData(): Uint8Array {
  if (!analyser) {
    return new Uint8Array(1024);
  }
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  return data;
}
