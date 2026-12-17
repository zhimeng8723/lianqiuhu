// Offline editions may fetch assets inside their own package.
(() => {
  const policy = document.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  const assets = new URL("./", location.href);
  policy.content = "connect-src " + assets.href + " data: blob:";
  document.head.append(policy);
})();
