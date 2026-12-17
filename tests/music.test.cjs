const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const htmlSource = fs.readFileSync(path.join(root, "index.html"), "utf8");
const musicSource = fs.readFileSync(require.resolve("../assets/music.js"), "utf8");

function musicHarness({ search = "", cookie = "", hidden = false } = {}) {
  const docListeners = new Map();
  const trackListeners = new Map();
  const winEvents = [];
  const track = {
    src: "./assets/autumn-lake-calm.mp3",
    loop: false,
    volume: 1,
    currentTime: 0,
    plays: 0,
    pauses: 0,
    loads: 0,
    play() { this.plays++; return Promise.resolve(); },
    pause() { this.pauses++; },
    load() { this.loads++; },
    addEventListener(type, fn) { trackListeners.set(type, fn); },
    emit(type) { trackListeners.get(type)?.(); }
  };
  const label = { textContent: "" };
  const trackNameLabel = { textContent: "" };
  const attrs = new Map();
  let toggleClickHandler = null;
  let prevClickHandler = null;
  let nextClickHandler = null;
  const button = {
    querySelector: () => label,
    setAttribute(name, value) { attrs.set(name, value); },
    getAttribute(name) { return attrs.get(name); },
    addEventListener(type, fn) { if (type === "click") toggleClickHandler = fn; },
    click() { toggleClickHandler?.(); }
  };
  const prevButton = {
    addEventListener(type, fn) { if (type === "click") prevClickHandler = fn; },
    click() { prevClickHandler?.(); }
  };
  const nextButton = {
    addEventListener(type, fn) { if (type === "click") nextClickHandler = fn; },
    click() { nextClickHandler?.(); }
  };
  const cookiesWritten = [];
  let cookieValue = cookie;
  const document = {
    hidden,
    get cookie() { return cookieValue; },
    set cookie(value) { cookiesWritten.push(value); cookieValue = value.split(";")[0]; },
    getElementById(id) {
      if (id === "park-music") return track;
      if (id === "music-toggle") return button;
      if (id === "music-prev") return prevButton;
      if (id === "music-next") return nextButton;
      if (id === "music-track-name") return trackNameLabel;
      return null;
    },
    addEventListener(type, fn) { docListeners.set(type, fn); },
    removeEventListener(type, fn) { if (docListeners.get(type) === fn) docListeners.delete(type); }
  };
  const window = {
    dispatchEvent(event) { winEvents.push(event.type); }
  };
  const context = vm.createContext({
    document, window, URLSearchParams, Event,
    location: { search }
  });
  vm.runInContext(musicSource + "\nwindow.__ParkMusic = ParkMusic;", context);
  return {
    track, button, prevButton, nextButton, label, trackNameLabel,
    document, window, cookiesWritten, winEvents, docListeners,
    parkMusic: context.window.__ParkMusic,
    audio: context.window.PlayloopAudio
  };
}

function assertValidAudioFile(relSrc) {
  const audioPath = path.resolve(root, relSrc);
  const ext = path.extname(audioPath).toLowerCase();
  assert.ok(ext === ".mp3" || ext === ".wav", `expected .mp3 or .wav for ${relSrc}`);
  const bytes = fs.readFileSync(audioPath);
  assert.ok(bytes.length > 100_000, `background track ${relSrc} should be a full audio file`);
  if (ext === ".mp3") {
    const isId3 = bytes.subarray(0, 3).toString("ascii") === "ID3";
    const isFrameSync = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
    assert.ok(isId3 || isFrameSync, `${relSrc} should have a valid MP3 header`);
  } else {
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF", `${relSrc} should have RIFF header`);
    assert.equal(bytes.subarray(8, 12).toString("ascii"), "WAVE", `${relSrc} should have WAVE header`);
  }
}

test("index.html and playlist reference valid rotating background music tracks", () => {
  const tagMatch = htmlSource.match(/<audio\b[^>]*id="park-music"[^>]*>/);
  assert.ok(tagMatch, "expected #park-music audio element in index.html");
  const tag = tagMatch[0];
  assert.doesNotMatch(tag, /\bloop\b/, "#park-music should not set loop when rotating a playlist");
  assert.match(tag, /\bpreload="none"/);
  const srcMatch = tag.match(/\bsrc="([^"]+)"/);
  assert.ok(srcMatch, "expected src attribute on #park-music");
  assertValidAudioFile(srcMatch[1]);

  assert.match(htmlSource, /id="music-prev"/);
  assert.match(htmlSource, /id="music-next"/);
  assert.match(htmlSource, /id="music-track-name"/);

  const { parkMusic } = musicHarness();
  const playlist = parkMusic.getPlaylist();
  assert.ok(playlist.length >= 2, "playlist should contain at least 2 tracks for rotation");
  assert.equal(playlist[0].src, srcMatch[1], "initial audio src should match first playlist track");
  for (const item of playlist) {
    assert.ok(item.title && item.src, "playlist entry should include title and src");
    assertValidAudioFile(item.src);
  }
});

test("ParkMusic respects PlayloopAudio state, cookies, suspend, and visibility", () => {
  const { track, button, label, document, cookiesWritten, winEvents, docListeners, parkMusic, audio } =
    musicHarness({ cookie: "playloop_sound=1" });

  assert.equal(audio.getEnabled(), true);
  assert.ok(track.volume > 0 && track.volume <= 0.5);
  assert.equal(track.loop, false);
  assert.equal(button.getAttribute("aria-pressed"), "true");
  assert.equal(label.textContent, "音乐开");
  assert.equal(track.plays, 0);

  parkMusic.start();
  assert.equal(track.plays, 1);

  parkMusic.suspend(true);
  assert.equal(track.pauses, 1);
  parkMusic.suspend(false);
  assert.equal(track.plays, 2);

  document.hidden = true;
  docListeners.get("visibilitychange")();
  assert.equal(track.pauses, 2);
  document.hidden = false;
  docListeners.get("visibilitychange")();
  assert.equal(track.plays, 3);

  button.click();
  assert.equal(audio.getEnabled(), false);
  assert.equal(button.getAttribute("aria-pressed"), "false");
  assert.equal(label.textContent, "音乐关");
  assert.equal(track.pauses, 3);
  assert.equal(cookiesWritten.at(-1), "playloop_sound=0; Path=/; SameSite=Lax");
  assert.equal(winEvents.at(-1), "park-sound-change");

  audio.setEnabled(true);
  assert.equal(audio.getEnabled(), true);
  assert.equal(track.plays, 4);
  assert.equal(cookiesWritten.at(-1), "playloop_sound=1; Path=/; SameSite=Lax");
});

test("vehicle effects follow mute, activity suspension and visibility on the same output", () => {
  const {window, parkMusic, audio, document, docListeners} = musicHarness({search:"?playloopSound=0"});
  assert.equal(parkMusic.openEffects(), undefined);
  let devices = 0;
  window.AudioContext = class {
    constructor() { devices++; this.state = "suspended"; }
    createGain() { return {context:this, gain:{value:1}, connect() {}}; }
    async resume() { this.state = "running"; }
  };
  parkMusic.start();
  assert.equal(devices, 0);
  const output = parkMusic.openEffects();
  assert.equal(output.gain.value, 0);
  audio.setEnabled(true);
  assert.equal(output.context.state, "running");
  assert.equal(output.gain.value, 1);
  document.hidden = true;
  docListeners.get("visibilitychange")();
  assert.equal(output.gain.value, 0);
  parkMusic.suspend(true);
  document.hidden = false;
  docListeners.get("visibilitychange")();
  assert.equal(output.gain.value, 0);
  parkMusic.suspend(false);
  assert.equal(output.gain.value, 1);
  audio.setEnabled(false);
  assert.equal(output.gain.value, 0);
  assert.equal(parkMusic.openEffects(), output);
  assert.equal(devices, 1);
});

test("ParkMusic rotates automatically on track end and supports manual prev/next switching", () => {
  const { track, prevButton, nextButton, trackNameLabel, winEvents, parkMusic, audio } =
    musicHarness({ cookie: "playloop_sound=1" });
  const playlist = parkMusic.getPlaylist();

  assert.equal(parkMusic.getCurrentTrack().index, 0);
  assert.equal(trackNameLabel.textContent, `${playlist[0].title} · 1/${playlist.length}`);

  parkMusic.start();
  assert.equal(track.plays, 1);

  // Automatic rotation on ended wraps through full playlist
  for (let step = 1; step <= playlist.length; step++) {
    const expectedIdx = step % playlist.length;
    track.currentTime = 42;
    track.emit("ended");
    assert.equal(parkMusic.getCurrentTrack().index, expectedIdx);
    assert.equal(track.src, playlist[expectedIdx].src);
    assert.equal(track.currentTime, 0);
    assert.equal(trackNameLabel.textContent, `${playlist[expectedIdx].title} · ${expectedIdx + 1}/${playlist.length}`);
    assert.equal(winEvents.at(-1), "park-track-change");
  }
  assert.equal(track.plays, 1 + playlist.length);

  // Manual prev wraps to last track
  prevButton.click();
  assert.equal(parkMusic.getCurrentTrack().index, playlist.length - 1);
  assert.equal(track.src, playlist[playlist.length - 1].src);

  // Manual next wraps back to track 0
  nextButton.click();
  assert.equal(parkMusic.getCurrentTrack().index, 0);
  assert.equal(track.src, playlist[0].src);

  // Switching while muted updates queued track without unmuting or playing
  const playsBeforeMute = track.plays;
  audio.setEnabled(false);
  nextButton.click();
  assert.equal(audio.getEnabled(), false);
  assert.equal(parkMusic.getCurrentTrack().index, 1);
  assert.equal(track.plays, playsBeforeMute);
});

test("ParkMusic skips failed tracks without infinite loop on repeated errors", () => {
  const { track, parkMusic } = musicHarness({ cookie: "playloop_sound=1" });
  const playlist = parkMusic.getPlaylist();
  parkMusic.start();
  const initialPlays = track.plays;

  // Emit more errors than playlist length; should stop advancing after trying each track once
  for (let i = 0; i < playlist.length + 2; i++) {
    track.emit("error");
  }
  assert.equal(track.plays, initialPlays + (playlist.length - 1));
});

test("playloopSound query parameter takes precedence over playloop_sound cookie", () => {
  const mutedByQuery = musicHarness({ search: "?playloopSound=0", cookie: "playloop_sound=1" });
  assert.equal(mutedByQuery.audio.getEnabled(), false);
  mutedByQuery.parkMusic.start();
  assert.equal(mutedByQuery.track.plays, 0);

  const enabledByQuery = musicHarness({ search: "?playloopSound=1", cookie: "playloop_sound=0" });
  assert.equal(enabledByQuery.audio.getEnabled(), true);
  enabledByQuery.parkMusic.start();
  assert.equal(enabledByQuery.track.plays, 1);
});
