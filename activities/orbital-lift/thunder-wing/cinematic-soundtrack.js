/** Finished stereo masters, streamed by the browser instead of decoded to PCM. */
export const CINEMATIC_TRACKS = Object.freeze({
  hangar: Object.freeze({ scene: 'hangar', title: 'Celestial', src: './assets/music/celestial.mp3', volume: .12 }),
  battle: Object.freeze({ scene: 'battle', title: 'Starfire', src: './assets/music/starfire.mp3', volume: .17 }),
  boss: Object.freeze({ scene: 'boss', title: 'Simulacra', src: './assets/music/simulacra.mp3', volume: .18 }),
});

const OPENING_SECONDS = .4;
const LOOP_TAIL_SECONDS = .8;
const ENVELOPE_SECONDS = .08;

/**
 * One element keeps its browser playback permission across scene changes.
 * The caller invokes play from its audio-unlock gesture and owns pause/mute policy.
 */
export function createCinematicSoundtrack({ context, destination, scope = globalThis.window ?? globalThis }) {
  if (!context?.createMediaElementSource || !destination) throw new TypeError('Cinematic music requires a media source and destination.');
  const element = typeof scope.Audio === 'function' ? new scope.Audio() : scope.document?.createElement?.('audio');
  if (!element?.play || !element?.pause) throw new TypeError('Cinematic music requires an HTML audio element.');
  // Uploaded music URLs can redirect to object storage. Request CORS before
  // assigning src so a redirected stream can feed Web Audio instead of being
  // forced to silence by MediaElementAudioSourceNode's origin checks.
  element.crossOrigin = 'anonymous';
  element.preload = 'auto';
  element.loop = true;
  element.volume = 1;
  element.muted = false;
  element.playsInline = true;

  const bus = context.createGain();
  bus.gain.setValueAtTime(0, context.currentTime);
  let source;
  try {
    source = context.createMediaElementSource(element);
    source.connect(bus);
    bus.connect(destination);
  } catch (error) {
    element.pause();
    source?.disconnect();
    bus.disconnect();
    throw error;
  }

  let scene = null;
  let active = false;
  let disposed = false;
  let pending = false;
  let attempt = 0;
  let openingAt = 0;
  let resourceVersion = 0;
  let pendingSeek = null;
  const positions = new Map();

  function silence() {
    const now = context.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(0, now);
  }

  function setEnvelope(target, seconds) {
    const now = context.currentTime;
    if (typeof bus.gain.cancelAndHoldAtTime === 'function') bus.gain.cancelAndHoldAtTime(now);
    else {
      const current = bus.gain.value;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(current, now);
    }
    bus.gain.linearRampToValueAtTime(target, now + seconds);
  }

  function restorePosition(request) {
    if (disposed || pendingSeek !== request || request.version !== resourceVersion || scene !== request.scene
      || element.src !== request.src || (element.currentSrc && element.currentSrc !== request.src)
      || element.readyState === 0) return;
    try {
      // Resource loading can reset an earlier currentTime assignment. Restore
      // only after this resource's metadata exists, while play stays in gesture.
      element.currentTime = request.position;
    } catch { return; }
    pendingSeek = null;
    if (active && !element.paused) {
      openingAt = context.currentTime;
      silence();
      setEnvelope(CINEMATIC_TRACKS[scene].volume, OPENING_SECONDS);
    }
  }

  const soundtrack = {
    get scene() { return scene; },
    get element() { return element; },
    play(nextScene) {
      if (disposed || !Object.hasOwn(CINEMATIC_TRACKS, nextScene)) return false;
      const track = CINEMATIC_TRACKS[nextScene];
      if (scene !== nextScene) {
        if (scene) {
          const position = pendingSeek?.scene === scene ? pendingSeek.position : element.currentTime;
          positions.set(scene, Number.isFinite(position) ? Math.max(0, position) : 0);
        }
        // Stop the previous compressed stream before assigning the next one.
        // Preserve each score's progress so stage and boss changes let the
        // complete arrangements develop instead of repeating their intros.
        element.pause();
        pending = false;
        attempt++;
        silence();
        scene = nextScene;
        const request = {
          scene, version: ++resourceVersion,
          src: new URL(track.src, import.meta.url).href,
          position: positions.get(nextScene) ?? 0,
        };
        pendingSeek = request;
        element.onloadedmetadata = () => restorePosition(request);
        element.src = request.src;
        element.load?.();
      }
      active = true;
      if (pending || !element.paused) return true;
      openingAt = context.currentTime;
      silence();
      if (!pendingSeek) setEnvelope(track.volume, OPENING_SECONDS);
      const thisAttempt = ++attempt;
      pending = true;
      try {
        // Keep this synchronous: awaiting AudioContext.resume first can lose
        // the user activation required by HTMLMediaElement.play on phones.
        const result = element.play();
        if (result?.then) {
          Promise.resolve(result).then(
            () => { if (attempt === thisAttempt) pending = false; },
            () => { if (attempt === thisAttempt) pending = false; },
          );
        } else pending = false;
      } catch {
        pending = false;
      }
      // A denied autoplay attempt is retried only by another explicit play call.
      return true;
    },
    update() {
      if (disposed || !active || !scene || element.paused) return;
      if (pendingSeek) {
        if (element.readyState >= 1) restorePosition(pendingSeek);
        if (pendingSeek) return;
      }
      const track = CINEMATIC_TRACKS[scene];
      const opening = Math.min(1, Math.max(0, (context.currentTime - openingAt) / OPENING_SECONDS));
      const position = Number.isFinite(element.currentTime) ? Math.max(0, element.currentTime) : 0;
      const duration = element.duration;
      // The files are complete pieces. Only their loop boundary needs a short
      // fade; never replace the browser's streaming with full PCM allocation.
      const head = Math.min(1, position / OPENING_SECONDS);
      const tail = Number.isFinite(duration) && duration > OPENING_SECONDS + LOOP_TAIL_SECONDS
        ? Math.min(1, Math.max(0, duration - position) / LOOP_TAIL_SECONDS) : 1;
      setEnvelope(track.volume * Math.min(opening, head, tail), ENVELOPE_SECONDS);
    },
    stop() {
      if (disposed) return;
      active = false;
      pending = false;
      attempt++;
      element.pause();
      silence();
    },
    dispose() {
      if (disposed) return;
      this.stop();
      disposed = true;
      resourceVersion++;
      pendingSeek = null;
      element.onloadedmetadata = null;
      source.disconnect();
      bus.disconnect();
      // Release a pending download without touching the shared master or SFX.
      element.removeAttribute?.('src');
      element.load?.();
    },
  };
  return soundtrack;
}
