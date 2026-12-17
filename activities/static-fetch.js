// The manifest uses paths relative to activities/ and uncompressed byte sizes.
// Only the affected game modules import this helper. Window.fetch is unchanged.
export function createAssetFetch(files, base = import.meta.url) {
  const lengths = new Map(Object.entries(files).map(([file, size]) => [new URL(file, base).href, size]));
  return async function fetchAsset(input, options) {
    const request = input instanceof Request;
    const url = new URL(request ? input.url : input, globalThis.location?.href);
    const length = lengths.get(url.href.split(/[?#]/, 1)[0]);
    if (!length) return fetch(input, options);
    // Keep gzip bytes in .bin so hosts need no Content-Encoding configuration.
    url.pathname += '.bin';
    const response = await fetch(request ? new Request(url, input) : url, options);
    if (!response.ok || !response.body) return response;
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream, { headers: { 'Content-Length': String(length) } });
  };
}
