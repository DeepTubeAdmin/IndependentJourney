import { useSyncExternalStore } from 'react';

// Expo exports one HTML document per path. Query parameters are only known
// after hydration, so the first render must match the exported document.
const subscribe = () => () => {};
const client = () => true;
const server = () => false;
export function useClientReady() {
  return useSyncExternalStore(subscribe, client, server);
}
