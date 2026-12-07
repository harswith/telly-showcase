# Telly

**A Windows teleprompter that listens.** Telly floats over your slides and follows your script as you speak: it keeps your
place when you ad-lib, skip a line, or say it in your own words, and it never takes focus away from PowerPoint. And when there's
no script, in a meeting or an interview, it listens and suggests what to say.

> Telly is in a private, invite-only preview. The source code is private; this page shows what it does and how it works.

**Website:** [harswith.github.io/telly-showcase](https://harswith.github.io/telly-showcase/) (the site's source is in [`docs/`](docs/)).

**Watch it:** [the trailer](docs/assets/telly-trailer.mp4) (80 seconds; every app shot is recorded straight from Telly).

**Want to try it?** Email [kkat.kutekat@gmail.com](mailto:kkat.kutekat@gmail.com).

![The teleprompter following a talk, with the word being read lit up](screenshots/teleprompter.png)

## What it does

- **Follows your voice.** Speech recognition runs offline on your PC, and the highlight moves with you word by word. When
  you go off script, Telly holds your place instead of guessing, then picks you up again when you come back.
- **Stays out of the way.** The teleprompter is a translucent overlay that never steals focus, so your clicker and keyboard
  keep driving PowerPoint. It can be click-through, mirrored for a beam-splitter, placed on any monitor, and hidden from
  screen sharing, along with the rest of Telly.
- **Works with your slides.** Import speaker notes from a deck (or a Word document), follow along as you change slides in
  PowerPoint or Google Slides, or let Telly advance the slides when you read into the next section.
- **Answers when there's no script.** In a meeting, interview or sales call, Telly hears the question and suggests a short
  answer drawn from your own notes. Ask for it shorter, longer, or another way (with an example, simpler, as a story),
  catch up when you lose the thread, get questions to ask back, or have it read a question or code on your screen. It works
  with your own key from Anthropic, OpenAI, Google and other AI services, and it's off until you turn it on.
- **Hears English and Spanish.** Both at once, even when people switch languages mid-conversation, plus fifteen English accents.
  A translator shows what they say in your language and helps you answer in theirs.
- **Helps you rehearse.** After a run you get a delivery score, your pace by section, pauses, filler words, the sentences you
  skipped, and how you did against your last run. Record a run to hear yourself, drill one section, or let Memorize mode hide
  more of the script as you learn it.
- **Helps you write.** Templates, dictation, and a check for sentences that are hard to read aloud. AI help, when you want
  it, can make the script sound more natural, more formal or more relaxed, give it a stronger opening and ending, add how to
  say hard names, or translate the whole thing. Notes in [brackets] like `[pause]` show on the teleprompter but aren't read.
- **On your phone.** Scan a code and your phone becomes a second screen and remote for Telly. A first Android app that
  follows your script on its own is in the works.
- **Private by design.** Telly never logs your script or what it hears, and keeps a recording only when you ask it to. The AI
  features say what they send before they send anything.

## Screenshots

| Home | Script |
|---|---|
| ![Home: use a script or get live answers](screenshots/home.png) | ![The script editor with AI help open](screenshots/write.png) |

| Live answers | Translator |
|---|---|
| ![A question from the call and a suggested answer from the presenter's notes](screenshots/answers.png) | ![What they say, translated, and a box to answer in their language](screenshots/translate.png) |

| Practice | Present |
|---|---|
| ![After a practice run: a delivery score, pace by section, and a recording to play back](screenshots/practice.png) | ![The live script following the speaker](screenshots/present.png) |

## How it works

```mermaid
flowchart LR
    Mic[Microphone] --> Rec["Speech recognizer<br/>(offline: Vosk, Moonshine, Whisper)"]
    Rec -- "words, partial and final" --> Sync["Sync engine<br/>(alignment + confidence)"]
    Script[Script] --> Norm["Text normalizer<br/>(numbers spelled out)"]
    Norm --> Sync
    Sync -- "position, certainty" --> Playback["Playback controller<br/>(one reading position)"]
    Timer[Set speed] --> Playback
    Keys[Hotkeys] --> Playback
    PPT[PowerPoint / Google Slides] --> Playback
    Playback --> Overlay[Floating teleprompter]
    Playback --> Report[Rehearsal report]
    Call[Call audio] --> Rec2["Speech recognizer"] --> Q["Question detector"] --> AI["Your AI service<br/>(your own key)"] --> Answers[Live answers]
```

- **The sync engine is the core of the product.** It aligns what the recognizer hears with the script using local,
  fuzzy sequence alignment weighted toward rare words, so "the" and "and" never move you. It holds position when it's unsure,
  needs several content words before moving far, searches the whole script to recover after a long ad-lib, and completes
  paraphrased sentences. Every change to it is measured against an evaluation corpus of test talks, including real
  recognizer output.
- **The right recognizer for the job.** Vosk follows scripts and can be steered toward the script's own words; Moonshine hears
  accents better; for English and Spanish at once, Whisper tells each phrase's language and hands it to the engine that's best
  at it. Every engine runs on your PC and was picked by measuring it, not by guessing.
- **One reading position.** Voice, timed scrolling, hotkeys, and slide changes all feed a single playback controller, so
  they never fight over where you are.
- **Script and speech are normalized the same way**, so "2024" in the script matches "twenty twenty four" when spoken.
- **A UI-free core.** All the logic (parsing, normalization, sync, playback, reports, the prompts for the AI features) lives
  in a plain .NET library with no UI, audio, or Windows dependencies, covered by over a thousand unit tests. The Windows app
  and the Android app are thin layers on top.

## Built with

C# and .NET 10 · WPF (Fluent styles) · Vosk and sherpa-onnx (Moonshine, Whisper) for offline speech · .NET for Android ·
Win32 interop for the overlay (no-activate, click-through, capture exclusion, per-monitor DPI) · late-bound COM for
PowerPoint · a Chrome extension for Google Slides · xUnit · GitHub Actions

## Team

Built by Harswith Buchireddy ([@harswith](https://github.com/harswith)) and Krish Aravind ([@kkatcrypto](https://github.com/kkatcrypto)).
