export interface AuthErrorEvent {
  error: string;
  timestamp: string;
  requiresReauth: boolean;
}

export const WS_AUTH_EVENTS = {
  AUTH_ERROR: 'auth:error',
  TOKEN_EXPIRED: 'auth:token_expired',
  UNAUTHORIZED: 'auth:unauthorized'
} as const;

export type WSAuthEventType = typeof WS_AUTH_EVENTS[keyof typeof WS_AUTH_EVENTS];
