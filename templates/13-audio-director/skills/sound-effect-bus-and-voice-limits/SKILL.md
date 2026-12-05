---
name: sound-effect-bus-and-voice-limits
description: "Route recorded or generated sound effects through a mixer bus in your engine or audio middleware, set voice limits and stealing, and verify playback, loudness and lifecycle on target hardware."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-13-audio-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Build a sound effect bus with voice limits

A *bus* is a mixer channel that groups sounds so you can set, duck and limit them together (for example effects, music, voice and UI). A *voice* is one sound playing at one moment. A *voice limit* caps how many play at once, and *voice stealing* decides which sound stops when the cap is reached.

## 1. Pick your audio stack

Use the bus your project already has. Each option below works the same way for this skill:

- **Engine mixer:** Unity Audio Mixer groups, Unreal sound classes and submixes, Godot audio buses.
- **Audio middleware:** FMOD or Wwise buses, with their built-in voice limits and priorities.
- **Browser build:** Web Audio API gain nodes as buses. For small generated cues, a tiny synth library such as ZzFX is one option among many.
- **Custom engine:** your own mixer with a voice pool.

Sounds can be recorded samples or generated from parameters (pitch, envelope, waveform and gain), often called procedural sound. Both go through the same bus.

## 2. Name cues after game events

Name each cue after what happened in the game, not after the sound file. Keep presets and random variation in the game's audio settings. Examples:

| Genre | Cues |
|---|---|
| Mobile puzzle game | Select, swap, match, invalid move, level complete |
| 2D platformer | Jump, land, collect, checkpoint, hurt |
| Racing game | Gear shift, collision, lap complete, boost ready |
| Narrative adventure | Dialogue advance, choice made, clue found |
| Farming or life sim | Plant, water, harvest, shop purchase, day ends |
| Turn-based strategy | Unit selected, move confirmed, turn starts |
| 3D arena game | Footstep, ability ready, hit, low health |

Load or cache cues that play often before they are needed. Set a soft and hard retrigger limit per cue (`maxSameCuePerSecond`, `hardSameCuePerSecond`), a back-to-back identical sample cap (`maxIdenticalConsecutive`), and a soft and hard total voice cap (`voiceCap`, `hardVoiceCap`, plus any per-bus limits you keep in your own audio settings) from profiling, and confirm them with the owner before grading.

## 3. Protect the cues that matter

Mark the cues a player must hear (a turn starting, an invalid move, low health) as high priority so voice stealing never removes them. Give every cue that carries required information a visual or caption alternative, and tell HUD Designer (09) about it.

## 4. Measure on the target device

Trigger a dense burst of cues beyond the cap while essential gameplay cues are playing and record:

- peak active voices, stolen non-essential voices and essential cues stolen (`voices.peakVoices` and the `voiceStress` receipt rows with `essentialStolen == 0`, for `loudness-and-voices:2`),
- loudness and true peak of a fresh, continuous representative gameplay recording lasting at least `profile.minLoudnessWindowS` seconds (recommended 1800 s / 30 minutes per ASWG-R001 game loudness guidance, or a shorter documented window for a vertical slice, covering idle, movement and active play), metered with the shipping EBU R128 meter and saved with the meter settings (`loudness.measuredCases`, `loudness.freshRecording`, `loudness.recordingDurationS`, `loudness.integratedLufs`, `loudness.truePeakDb` and the `mixedPeak` rows, for `loudness-and-voices:1`),
- the most times one cue played in a second and the longest run of back-to-back identical samples (`variety.measuredCases`, `variety.sameCuePerSecondMax`, `variety.maxIdenticalConsecutive`, for `space-and-variety:2`),
- mute, pause, focus loss, resume and teardown, and how many voices or nodes are left after at least `profile.leakSessions` repeated full play sessions (`lifecycle.sessionsTested`, `lifecycle.measuredCases` and the `lifecycle` flags and leak count, for `voice-and-lifecycle:2`).

## 5. Browser adapter example (Web Audio)

Browsers start audio only after a player gesture such as a tap or a key press. Resume the audio context from that gesture, cache each generated buffer at its source sample rate, connect the bus to the project's output chain, and stop the bus on mute, focus loss or teardown. This example protects essential cues: when the cap is reached it steals the oldest non-essential voice first, and never steals an essential voice.

```js
function createVoiceBus(context, mixer, cap) {
  if (!Number.isSafeInteger(cap) || cap < 1) throw new RangeError("positive voice cap required");
  const voices = new Map(); // source -> { gain, essential }
  function release(source, stop) {
    const entry = voices.get(source);
    if (!entry) return;
    voices.delete(source);
    source.onended = null;
    source.disconnect();
    entry.gain.disconnect();
    if (stop) source.stop();
  }
  function oldestNonEssential() {
    for (const [source, entry] of voices) if (!entry.essential) return source;
    return null;
  }
  return {
    unlock: () => context.resume(),
    play(buffer, volume, { essential = false } = {}) {
      if (context.state !== "running") return false;
      if (voices.size === cap) {
        const victim = oldestNonEssential();
        if (!victim) return false; // Never steal an essential voice.
        release(victim, true);
      }
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = volume;
      source.connect(gain);
      gain.connect(mixer);
      voices.set(source, { gain, essential });
      source.onended = () => release(source, false);
      try { source.start(); }
      catch (error) { release(source, false); throw error; }
      return true;
    },
    stop() { for (const source of voices.keys()) release(source, true); },
    get active() { return voices.size; }
  };
}
```

In an engine or middleware, use the built-in equivalents: a bus or group with a voice limit, a stealing rule and a priority per cue.

On the approved device, unlock audio separately from playback, run an over-cap burst, check which voice was stolen, stop the bus and count what is left. Save the decoded mixed peak and meter settings with the loudness capture.

## Stop conditions

- If the target device (`profile.audioDevice`) is unavailable, record NOT_RUN and leave `voices`, `voiceStress` and `gesture` out of the pack; never substitute a faster desktop measurement for a constrained target device.
- If no mixer trace is available, stop and do not estimate peak active voices or stolen counts by ear.
- If no fresh recording was metered with the declared EBU R128 / true-peak meter, leave `loudness` and `mixedPeak` out so `loudness-and-voices:1` reads U rather than passing on stale numbers.

Gather evidence for `node engine/lens.mjs <pack.json>`.
