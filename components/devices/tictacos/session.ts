/*
 * tictacOS's session (R2.3): whether the login screen is due. The laptop's first-visit boot
 * (DeviceShell) and the cherry menu's Restart ask for it; the Desktop shows it, then clears it.
 * A tiny external store, so the Desktop hears a request made after it mounted.
 */
export type LoginRequest = { delayMs: number } | null;

let request: LoginRequest = null;
const listeners = new Set<() => void>();

/** Show the login screen; it logs in by itself `delayMs` after it appears (Return skips). */
export function requestLogin(delayMs: number): void {
  request = { delayMs };
  for (const l of listeners) l();
}

export function clearLogin(): void {
  if (!request) return;
  request = null;
  for (const l of listeners) l();
}

export function subscribeLogin(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getLogin = (): LoginRequest => request;
export const getServerLogin = (): LoginRequest => null;
