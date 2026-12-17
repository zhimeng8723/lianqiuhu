const loading = new AbortController();
window.addEventListener('pagehide', () => loading.abort(), {once:true});
try {
  const {loadDistrict} = await import('./district-scene.js');
  await loadDistrict(loading.signal);
  loading.signal.throwIfAborted();
  await import('./main.js');
} catch (error) {
  if (!loading.signal.aborted) {
    console.error(error);
    parent.postMessage({type:'garden-error'}, location.origin);
  }
}
