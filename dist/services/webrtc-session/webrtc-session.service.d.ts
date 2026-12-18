import { AxiosInstance } from 'axios';
import { WebrtcSession } from './webrtc-session.types';
export declare class WebrtcSessionService {
    private httpClient;
    constructor(httpClient: AxiosInstance);
    getById(sessionId: string): Promise<WebrtcSession>;
}
