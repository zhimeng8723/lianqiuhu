// Background music playlist:
// - "秋湖微光" (autumn-lake-calm.mp3): original healing lakeside piano & acoustic guitar (generated via tools/generate-healing-bgm.cjs)
// - "湖畔微风" (lakeside-breeze.mp3): "Ukulele Song" by Rafael Krux (FreePD, CC0 1.0 Universal)
// - "柳荫小憩" (willow-rest.mp3): original nylon guitar & electric piano (generated via tools/generate-healing-bgm.cjs)
const ParkMusic = (() => {
  const playlist = [
    { id: "autumn-lake-calm", title: "秋湖微光", src: "./assets/autumn-lake-calm.mp3" },
    { id: "lakeside-breeze", title: "湖畔微风", src: "./assets/lakeside-breeze.mp3" },
    { id: "willow-rest", title: "柳荫小憩", src: "./assets/willow-rest.mp3" }
  ];
  const track = document.getElementById("park-music");
  const button = document.getElementById("music-toggle");
  const label = button.querySelector("span");
  const prevButton = document.getElementById("music-prev");
  const nextButton = document.getElementById("music-next");
  const trackNameLabel = document.getElementById("music-track-name");
  const override = new URLSearchParams(location.search).get("playloopSound");
  let enabled = true;
  let started = false;
  let suspended = false;
  let currentIndex = 0;
  let consecutiveErrors = 0;
  let effects, effectsVolume;
  const stationCues = {
    visor: [[392,0,.18],[659,.07,.24],[988,.14,.28]],
    ticket: [[659,0,.13],[880,.07,.19],[1319,.15,.28]]
  };

  if (override === "0" || override === "1") {
    enabled = override === "1";
  } else {
    try {
      enabled = !document.cookie.split(";").some(cookie => cookie.trim() === "playloop_sound=0");
    } catch {
      // Storage can be unavailable in an embedded tour.
    }
  }
  track.volume = 0.42;
  track.loop = playlist.length <= 1;

  function syncEffects() {
    if (!effectsVolume) return;
    const audible = enabled && !suspended && !document.hidden;
    effectsVolume.gain.value = audible ? 1 : 0;
    if (audible && effects.state !== "running") effects.resume().catch(() => {});
  }

  function syncPlayback() {
    document.removeEventListener("click", syncPlayback, true);
    syncEffects();
    if (!started || suspended || !enabled || document.hidden) {
      track.pause();
      return;
    }
    track.play().catch(error => {
      if (error.name === "NotAllowedError" && enabled) {
        document.addEventListener("click", syncPlayback, { once: true, capture: true });
      }
    });
  }

  function updateButton() {
    button.setAttribute("aria-pressed", String(enabled));
    label.textContent = enabled ? "音乐开" : "音乐关";
  }

  function updateTrackInfo() {
    const current = playlist[currentIndex];
    if (trackNameLabel && current) {
      trackNameLabel.textContent = `${current.title} · ${currentIndex + 1}/${playlist.length}`;
    }
  }

  function selectTrack(index, { autoplay = true } = {}) {
    const nextIndex = ((index % playlist.length) + playlist.length) % playlist.length;
    currentIndex = nextIndex;
    const current = playlist[currentIndex];
    track.src = current.src;
    try {
      track.currentTime = 0;
    } catch {
      // currentTime may not be writable before metadata loads.
    }
    track.load?.();
    updateTrackInfo();
    window.dispatchEvent(new Event("park-track-change"));
    if (autoplay) syncPlayback();
    return current;
  }

  function nextTrack() {
    consecutiveErrors = 0;
    return selectTrack(currentIndex + 1, { autoplay: true });
  }

  function prevTrack() {
    consecutiveErrors = 0;
    return selectTrack(currentIndex - 1, { autoplay: true });
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    updateButton();
    syncPlayback();
    window.dispatchEvent(new Event("park-sound-change"));
    try {
      document.cookie = "playloop_sound=" + Number(enabled) + "; Path=/; SameSite=Lax";
    } catch {
      // The setting still applies for this visit.
    }
  }

  // Called from the boarding gesture, even when starting with the sound muted.
  function openEffects() {
    const AudioDevice = window.AudioContext || window.webkitAudioContext;
    if (!AudioDevice) return;
    try {
      if (!effectsVolume) {
        effects ??= new AudioDevice();
        effectsVolume = effects.createGain();
        effectsVolume.connect(effects.destination);
      }
      syncEffects();
      return effectsVolume;
    } catch {
      // Web Audio is optional in embedded browsers.
    }
  }

  function playStationCue(name) {
    if (!enabled || suspended || document.hidden || !openEffects()) return;
    try {
      const now = effects.currentTime;
      for (const [frequency,delaySeconds,durationSeconds] of stationCues[name]) {
        const tone = effects.createOscillator(), envelope = effects.createGain();
        const start = now + delaySeconds;
        tone.type = "sine";
        tone.frequency.value = frequency;
        envelope.gain.setValueAtTime(.001,start);
        envelope.gain.exponentialRampToValueAtTime(.075,start+.022);
        envelope.gain.exponentialRampToValueAtTime(.001,start+durationSeconds);
        tone.connect(envelope).connect(effectsVolume);
        tone.start(start);
        tone.stop(start+durationSeconds);
      }
    } catch {
      // The visual cues still work when the browser cannot start Web Audio.
    }
  }

  track.addEventListener?.("playing", () => {
    consecutiveErrors = 0;
  });
  track.addEventListener?.("ended", () => {
    if (playlist.length <= 1 || !started || suspended || !enabled || document.hidden) return;
    consecutiveErrors = 0;
    selectTrack(currentIndex + 1, { autoplay: true });
  });
  track.addEventListener?.("error", () => {
    if (playlist.length <= 1 || !started || suspended || !enabled || document.hidden) return;
    consecutiveErrors += 1;
    if (consecutiveErrors < playlist.length) {
      selectTrack(currentIndex + 1, { autoplay: true });
    }
  });

  window.PlayloopAudio = { getEnabled: () => enabled, setEnabled };
  button.addEventListener("click", () => setEnabled(!enabled));
  prevButton?.addEventListener("click", prevTrack);
  nextButton?.addEventListener("click", nextTrack);
  document.addEventListener("visibilitychange", syncPlayback);
  updateButton();
  updateTrackInfo();

  return {
    openEffects,
    playStationCue,
    nextTrack,
    prevTrack,
    selectTrack,
    getCurrentTrack: () => ({ ...playlist[currentIndex], index: currentIndex, total: playlist.length }),
    getPlaylist: () => playlist.map(item => ({ ...item })),
    suspend(value) { suspended = value; syncPlayback(); },
    start() {
      started = true;
      syncPlayback();
    }
  };
})();
