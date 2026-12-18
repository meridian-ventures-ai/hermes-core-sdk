// Mirrors hermes-core's toSessionStatus (src/modules/interview-session/
// interview-session.service.ts) and WEBRTC_SESSION_STATUSES
// (src/schema/webrtc/webrtc-sessions.ts) -- keep them in sync.

export const WEBRTC_SESSION_STATUSES = [
  'INITIALISING',
  'INITIALISED',
  'PLATFORM_CONNECTED',
  'LEAD_CONNECTED',
  'ENDED',
  'FAILED',
] as const;
export type WebrtcSessionStatus = (typeof WEBRTC_SESSION_STATUSES)[number];

export type WebrtcFailureSource = 'hermes' | 'phoenix' | 'lead' | 'signaling';

// ISO timestamps; null until the session reaches that stage.
export interface WebrtcSessionTimestamps {
  initialising_at: string | null;
  initialised_at: string | null;
  platform_connected_at: string | null;
  lead_joined_at: string | null;
  lead_connected_at: string | null;
  ended_at: string | null;
  failed_at: string | null;
}

// Set only when status is FAILED.
export interface WebrtcSessionFailure {
  /** The status the session was in when it failed. */
  stage: WebrtcSessionStatus | null;
  source: WebrtcFailureSource | string | null;
  /** Machine code, e.g. phoenix_warmup_timeout. */
  reason: string | null;
  message: string | null;
  details: unknown;
}

// Set only when status is ENDED.
export interface WebrtcSessionEnd {
  ended_by: 'lead' | 'platform' | string | null;
  reason: 'completed' | 'incomplete' | string | null;
  /** From when the lead connected to the end; null if the lead never connected. */
  duration_seconds: number | null;
}

export interface WebrtcSession {
  session_id: string;
  lead_id: string;
  /** Partner-side id passed to initiate-session (e.g. the ClickNurse application id). */
  application_id: string;
  status: WebrtcSessionStatus;
  /** Live state from Redis while the session is running (waiting, in_progress, interrupted, ...); null once it expires. */
  live_state: string | null;
  timestamps: WebrtcSessionTimestamps;
  lead_join_timeout_seconds: number | null;
  lead_reconnect_timeout_seconds: number | null;
  audio_recording_s3_path: string | null;
  failure: WebrtcSessionFailure | null;
  end: WebrtcSessionEnd | null;
}
