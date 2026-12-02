'use client';

/**
 * Cross-tab auth signalling.
 *
 * The token pair only lives in localStorage, so every tab holds its own copy
 * and nothing tells the others when it changes. Two consequences:
 *
 *  - A sign-out in one tab left the others rendering a session that no longer
 *    existed until their next request came back 401.
 *  - Refresh tokens rotate on every use, so tabs must also know when a sibling
 *    rotated the pair — otherwise a tab keeps presenting a revoked token.
 *
 * This module broadcasts those transitions between tabs. It carries no token
 * data itself: the payload is just the event name, and each tab re-reads
 * localStorage for the values.
 */

export type AuthEventType = 'signin' | 'signout' | 'refreshed';

/** Single source of truth for the storage key; lib/api.ts imports it. */
export const TOKEN_KEY = 'taxform:tokens';

const CHANNEL_NAME = 'formotax:auth';

type Listener = (type: AuthEventType) => void;

const listeners = new Set<Listener>();
let broadcast: BroadcastChannel | null = null;
let wired = false;

function channel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!broadcast) broadcast = new BroadcastChannel(CHANNEL_NAME);
  return broadcast;
}

function dispatch(type: AuthEventType): void {
  for (const listener of listeners) listener(type);
}

function isAuthEvent(value: unknown): value is AuthEventType {
  return value === 'signin' || value === 'signout' || value === 'refreshed';
}

function wire(): void {
  if (wired || typeof window === 'undefined') return;
  wired = true;

  const bc = channel();
  if (bc) {
    bc.addEventListener('message', (event: MessageEvent<{ type?: unknown }>) => {
      if (isAuthEvent(event.data?.type)) dispatch(event.data.type);
    });
    return;
  }

  // Only without BroadcastChannel: a `storage` listener alongside it would
  // deliver every change twice, since both fire for the same write.
  window.addEventListener('storage', (event) => {
    if (event.key !== TOKEN_KEY) return;
    dispatch(event.newValue ? 'refreshed' : 'signout');
  });
}

/**
 * Announces a session change to the other tabs. BroadcastChannel does not
 * deliver to the sender and `storage` never fires in the tab that wrote, so a
 * caller never receives its own event.
 */
export function emitAuthEvent(type: AuthEventType): void {
  wire();
  channel()?.postMessage({ type });
}

/** Subscribes to changes made by other tabs. Returns the unsubscribe function. */
export function onAuthEvent(listener: Listener): () => void {
  wire();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
