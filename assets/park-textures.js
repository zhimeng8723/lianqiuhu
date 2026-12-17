// The static build embeds these six images so CDN redirects can't taint the
// WebGL/WebGPU inputs, including the two layers of the waterfront canvas.
export const textureSources = {
  inkLandscape: "./ink-mountains.webp?v=2",
  city: "./cyber-waterfront.webp",
  portrait: "./c1-partner.svg",
  hillClouds: "./hill-clouds.webp",
  hillCanopy: "./hill-canopy.webp",
  hillBrush: "./hill-brushwork.webp?v=2"
};

export async function loadParkTextures() {
  const entries = await Promise.all(Object.entries(textureSources).map(async ([name, path]) => {
    const image = new Image();
    // Request CORS even for relative paths. A redirect may change the origin.
    image.crossOrigin = "anonymous";
    image.src = new URL(path, import.meta.url).href;
    try {
      await image.decode();
      return [name, image];
    } catch {
      console.warn("园区贴图不可用，已使用备用颜色", name);
      return [name, null];
    }
  }));
  return Object.fromEntries(entries);
}
