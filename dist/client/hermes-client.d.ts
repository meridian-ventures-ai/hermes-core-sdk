import { SDKConfig } from "../config/sdk-config";
import { LeadService } from "../services/lead/lead.service";
import { MessageService } from "../services/message/message.service";
import { ChatService } from "../services/chat/chat.service";
import { AnalyticsService } from "../services/analytics/analytics.service";
import { PhoenixAnalyticsService } from "../services/phoenix-analytics/phoenix-analytics.service";
import { WhatsAppAnalyticsService } from "../services/whatsapp-analytics/analytics.service";
import { LinkAnalyticsService } from "../services/link-analytics/link-analytics.service";
import { ChatLinkAnalyticsService } from "../services/chat-link-analytics/chat-link-analytics.service";
import { EscalationService } from "../services/escalation/escalation.service";
import { CallService } from "../services/calls/call.service";
import { EventsService } from "../services/events/events.service";
import { ScoringService } from "../services/scoring/scoring.service";
import { ChangeRequestService } from "../services/change-request/change-request.service";
import { AgenticService } from "../services/agentic/agentic.service";
import { MemoryService } from "../services/memory/memory.service";
import { QuestionBankService } from "../services/question-bank/question-bank.service";
import { WebrtcSessionService } from "../services/webrtc-session/webrtc-session.service";
export declare class HermesSDKError extends Error {
    statusCode?: number | undefined;
    code?: string | undefined;
    details?: any | undefined;
    constructor(message: string, statusCode?: number | undefined, code?: string | undefined, details?: any | undefined);
}
export declare class HermesClient {
    private httpClient;
    private config;
    private _accessToken;
    private _operatingTenantId;
    chats: ChatService;
    leads: LeadService;
    messages: MessageService;
    analytics: AnalyticsService;
    phoenixAnalytics: PhoenixAnalyticsService;
    whatsappAnalytics: WhatsAppAnalyticsService;
    linkAnalytics: LinkAnalyticsService;
    chatLinkAnalytics: ChatLinkAnalyticsService;
    escalations: EscalationService;
    calls: CallService;
    events: EventsService;
    changeRequests: ChangeRequestService;
    scoring: ScoringService;
    agentic: AgenticService;
    memory: MemoryService;
    questionBank: QuestionBankService;
    webrtcSessions: WebrtcSessionService;
    constructor(config: SDKConfig);
    /**
     * Set the access token (JWT) for authentication.
     * This token will be used in the Authorization header for all requests.
     */
    setAccessToken(token: string | null): void;
    /**
     * Set the operating tenant ID.
     * This is used for SERVICE role tokens to specify which tenant to operate on.
     */
    setOperatingTenantId(tenantId: string | null): void;
    private setupInterceptors;
    private handleError;
}
