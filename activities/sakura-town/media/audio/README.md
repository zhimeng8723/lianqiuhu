# 樱花灯会 · 春夜散步

The arcade and Sakura Town share `sakura-lanterns.mp3`, an 80 kbps encode of the original WAV.

`sakura-lanterns.wav` is an original instrumental score composed and synthesized
for this game. It contains no third-party music, recordings, samples or voices.
The score and generated recording may be used, modified and redistributed with
the game without attribution or a separate music license.

Rebuild the identical WAV using Node.js and its built-in modules:

```sh
node scripts/generate-music.mjs
```

The 72-second piece has 24 bars in 4/4 at 80 BPM, arranged as A / B / A′ in
eight-bar sections. Rounded string plucks carry the pulse, a lower flute answers
in short pentatonic phrases, and quiet sustained chords and sparse upper notes
add warmth. The flute stays below the interactive C5/E5/G5 wind chimes.

The stereo 16-bit PCM WAV runs at 32 kHz. All note releases and room reflections
wrap around the 72-second period, including the previous pass's tails at the
opening. There is no end fade or silent loop gap. The generation command reports
duration, peak/RMS level, edge energy and sample-to-sample boundary measurements.
