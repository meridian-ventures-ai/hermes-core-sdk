"use strict";
// Mirrors hermes-core's toSessionStatus (src/modules/interview-session/
// interview-session.service.ts) and WEBRTC_SESSION_STATUSES
// (src/schema/webrtc/webrtc-sessions.ts) -- keep them in sync.
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEBRTC_SESSION_STATUSES = void 0;
exports.WEBRTC_SESSION_STATUSES = [
    'INITIALISING',
    'INITIALISED',
    'PLATFORM_CONNECTED',
    'LEAD_CONNECTED',
    'ENDED',
    'FAILED',
];
