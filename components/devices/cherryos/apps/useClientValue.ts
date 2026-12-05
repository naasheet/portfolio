import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * A value only the browser knows (a time zone offset, today's date where I am): "" on the server
 * and at hydration, then the browser's (cherryOS's Indore and Calendar, R2.4 part 2).
 */
export function useClientValue(read: () => string): string {
  return useSyncExternalStore(noSubscribe, read, () => "");
}
