import * as Tone from "tone";
import { useSequencerStore } from "@/store/sequencerStore";
import { initSynths } from "./synthesizers";
import { TOTAL_STEPS } from "@/lib/constants";

let scheduledEventId: number | null = null;
let isInitialized = false;

export async function initAudio() {
  if (isInitialized) return;
  await Tone.start();
  initSynths();
  isInitialized = true;
}

export function startTransport() {
  const transport = Tone.getTransport();
  const store = useSequencerStore;
  const synths = initSynths();

  transport.bpm.value = store.getState().bpm;
  let stepIndex = 0;

  scheduledEventId = transport.scheduleRepeat((time) => {
    const state = store.getState();
    const { tracks } = state;
    const anySolo = tracks.some((t) => t.solo);

    tracks.forEach((track) => {
      const isAudible = anySolo ? track.solo : !track.mute;

      if (track.steps[stepIndex] && isAudible) {
        const synth = synths[track.id];
        if (synth) {
          Tone.getDraw().schedule(() => {
            synth.trigger(track.volume);
          }, time);
        }
      }
    });

    Tone.getDraw().schedule(() => {
      store.getState().setCurrentStep(stepIndex);
    }, time);

    stepIndex = (stepIndex + 1) % TOTAL_STEPS;
  }, "16n");

  transport.start();
}

export function stopTransport() {
  const transport = Tone.getTransport();

  if (scheduledEventId !== null) {
    transport.clear(scheduledEventId);
    scheduledEventId = null;
  }

  transport.stop();
  transport.position = 0;
  useSequencerStore.getState().setCurrentStep(-1);
}

export function updateBpm(bpm: number) {
  Tone.getTransport().bpm.value = bpm;
}
