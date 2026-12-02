# Telly

**A Windows teleprompter that listens.** Telly floats over your slides and follows your script as you speak: it keeps your
place when you ad-lib, skip a line, or say it in your own words, and it never takes focus away from PowerPoint.

> Telly is in a private, invite-only preview. The source code is private; this page shows what it does and how it works.

**Website:** [harswith.github.io/telly-showcase](https://harswith.github.io/telly-showcase/) (the site's source is in [`docs/`](docs/)).

![The teleprompter following a talk, with the word being read highlighted](screenshots/teleprompter.png)

## What it does

- **Follows your voice.** Speech recognition runs offline on your PC, and the highlight moves with you word by word. When
  you go off script, Telly holds your place instead of guessing, then picks you up again when you come back.
- **Stays out of the way.** The teleprompter is a translucent overlay that never steals focus, so your clicker and keyboard
  keep driving PowerPoint. It can be click-through, mirrored for a beam-splitter, placed on any monitor, and hidden from
  screen sharing.
- **Works with PowerPoint.** Import speaker notes from a deck (or a Word document), follow along as you change slides, or let
  Telly advance the slides when you read into the next section.
- **Helps you rehearse.** After a run you get your pace, pauses, filler words, the sentences you skipped, and how you did
  against your last run. "Practice what I missed" jumps straight to them, and a ghost marker shows where you were at this
  moment last time.
- **Helps you write.** Templates, a check for sentences that are hard to read aloud, and dictation: press the microphone and
  say your script, punctuation included.
- **Three ways to scroll:** your voice, a set speed (with a countdown), or by hand with global hotkeys.
- **Private by design.** Audio is never saved or sent anywhere, and Telly never logs your script or what it hears.

## Screenshots

| Home | Write |
|---|---|
| ![Home page with templates and the last script](screenshots/home.png) | ![Write page with the script editor and dictation](screenshots/write.png) |

![Present page: the live script, playback controls, and section timings](screenshots/present.png)

## How it works

```mermaid
flowchart LR
    Mic[Microphone] --> Rec["Speech recognizer<br/>(Vosk, offline)"]
    Rec -- "words, partial and final" --> Sync["Sync engine<br/>(alignment + confidence)"]
    Script[Script] --> Norm["Text normalizer<br/>(numbers spelled out)"]
    Norm --> Sync
    Sync -- "position, certainty" --> Playback["Playback controller<br/>(one reading position)"]
    Timer[Set speed] --> Playback
    Keys[Hotkeys] --> Playback
    PPT[PowerPoint slides] --> Playback
    Playback --> Overlay[Floating teleprompter]
    Playback --> Report[Rehearsal report]
```

- **The sync engine is the core of the product.** It aligns what the recognizer hears with the script using local,
  fuzzy sequence alignment weighted toward rare words, so "the" and "and" never move you. It holds position when it's unsure,
  needs several content words before moving far, searches the whole script to recover after a long ad-lib, and completes
  paraphrased sentences. Every change to it is measured against an evaluation corpus of test talks, including real
  recognizer output.
- **One reading position.** Voice, timed scrolling, hotkeys, and slide changes all feed a single playback controller, so
  they never fight over where you are.
- **Script and speech are normalized the same way**, so "2024" in the script matches "twenty twenty four" when spoken.
- **A UI-free core.** All the logic (parsing, normalization, sync, playback, reports) lives in a plain .NET library with no UI,
  audio, or Windows dependencies, and it is covered by hundreds of unit tests. The Windows app is a thin layer on top.

## Built with

C# and .NET 10 · WPF (Fluent styles) · Vosk speech recognition · Win32 interop for the overlay (no-activate, click-through,
capture exclusion, per-monitor DPI) · late-bound COM for PowerPoint · xUnit · GitHub Actions

## Team

Built by Harswith Buchireddy ([@harswith](https://github.com/harswith)) and kkat ([@kkatcrypto](https://github.com/kkatcrypto)).
