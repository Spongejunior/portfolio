const CHANNEL = 'portfolio-content';

/** Tells public pages open in this browser that an admin change was saved. */
export function announceContentChange() {
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage('changed');
  channel.close();
}

/** Calls the listener after each admin change. Returns a function that stops listening. */
export function onContentChange(listener: () => void) {
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = listener;
  return () => channel.close();
}
