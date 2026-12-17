import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Background track in /public. It downloads only when a visitor first turns Sound on. */
const TRACK = "/sound.mp3";
/** How loud the track plays, from 0 to 1. */
const VOLUME = 1;
/** Fade speed in seconds: roughly how long it takes to get most of the way in or out. */
const FADE = 0.6;

type Player = { audio: HTMLAudioElement; context: AudioContext; gain: GainNode };

/**
 * Plays the background track on a loop, fading in and out.
 * The volume goes through Web Audio because iPhones ignore an audio element's own volume.
 */
export function useAmbientSound() {
  const player = useRef<Player | null>(null);
  const pauseTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(
    () => () => {
      clearTimeout(pauseTimer.current);
      player.current?.audio.pause();
      void player.current?.context.close();
      player.current = null;
    },
    [],
  );

  const toggle = useCallback(async () => {
    try {
      if (!player.current) {
        const audio = new Audio(TRACK);
        audio.loop = true;
        const context = new AudioContext();
        const gain = context.createGain();
        gain.gain.value = 0;
        context.createMediaElementSource(audio).connect(gain).connect(context.destination);
        player.current = { audio, context, gain };
      }
      const { audio, context, gain } = player.current;
      clearTimeout(pauseTimer.current);

      if (on) {
        gain.gain.setTargetAtTime(0, context.currentTime, FADE);
        // Stop for real once it has faded out, so nothing keeps playing silently.
        pauseTimer.current = setTimeout(() => audio.pause(), FADE * 5 * 1000);
        setOn(false);
      } else {
        await context.resume();
        await audio.play();
        gain.gain.setTargetAtTime(VOLUME, context.currentTime, FADE);
        setOn(true);
      }
    } catch {
      setFailed(true);
    }
  }, [on]);

  return useMemo(() => ({ on, failed, toggle }), [on, failed, toggle]);
}
