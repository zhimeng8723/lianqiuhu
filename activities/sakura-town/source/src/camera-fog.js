export function updateCameraFog(fog, finaleFocusDepth = 0) {
  // Keep the fog on the background as the finale pulls away from the streets.
  const offset = Math.max(0, finaleFocusDepth - 18);
  fog.near = 44 + offset;
  fog.far = 125 + offset;
}
