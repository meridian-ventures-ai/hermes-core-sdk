import { AxiosInstance } from 'axios';
import { WebrtcSession } from './webrtc-session.types';

// Mirrors hermes-core's GET /api/v1/session/:sessionId
// (src/modules/interview-session/interview-session.routes.ts). Works with a
// service API key or a dashboard JWT; scoped to the caller's tenant.
export class WebrtcSessionService {
  constructor(private httpClient: AxiosInstance) {}

  // Finds a WebRTC interview session by its id. Throws a HermesSDKError with
  // statusCode 404 if the session does not exist in the tenant.
  async getById(sessionId: string): Promise<WebrtcSession> {
    const response = await this.httpClient.get(
      `/api/v1/session/${encodeURIComponent(sessionId)}`,
    );
    return response.data;
  }
}
