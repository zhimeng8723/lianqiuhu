// Exercise the real mount/abort boundary without requiring React or a browser.
module.exports = function assistantHost(container) {
  const mounted = [];
  class Node extends EventTarget {
    dataset = {};
    style = {};
    contains() { return false; }
    attachShadow() { return new Node(); }
    append(...nodes) { for (const node of nodes) node.onload?.(); }
    remove() { this.removed = true; }
  }
  container.ownerDocument = {
    createElement: () => new Node(),
    defaultView: { ParkGameAssistant: {
      mount(node, options) {
        mounted.push(options);
        return { render() {}, unmount() { mounted.splice(mounted.indexOf(options), 1); } };
      }
    } }
  };
  return mounted;
};
