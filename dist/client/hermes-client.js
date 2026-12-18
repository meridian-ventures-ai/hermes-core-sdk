"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HermesClient = exports.HermesSDKError = void 0;
const axios_1 = __importDefault(require("axios"));
const lead_service_1 = require("../services/lead/lead.service");
const message_service_1 = require("../services/message/message.service");
const chat_service_1 = require("../services/chat/chat.service");
const analytics_service_1 = require("../services/analytics/analytics.service");
const phoenix_analytics_service_1 = require("../services/phoenix-analytics/phoenix-analytics.service");
const analytics_service_2 = require("../services/whatsapp-analytics/analytics.service");
const link_analytics_service_1 = require("../services/link-analytics/link-analytics.service");
const chat_link_analytics_service_1 = require("../services/chat-link-analytics/chat-link-analytics.service");
const escalation_service_1 = require("../services/escalation/escalation.service");
const call_service_1 = require("../services/calls/call.service");
const events_service_1 = require("../services/events/events.service");
const scoring_service_1 = require("../services/scoring/scoring.service");
const change_request_service_1 = require("../services/change-request/change-request.service");
const agentic_service_1 = require("../services/agentic/agentic.service");
const memory_service_1 = require("../services/memory/memory.service");
const question_bank_service_1 = require("../services/question-bank/question-bank.service");
const webrtc_session_service_1 = require("../services/webrtc-session/webrtc-session.service");
class HermesSDKError extends Error {
    constructor(message, statusCode, code, details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.name = 'HermesSDKError';
    }
}
exports.HermesSDKError = HermesSDKError;
class HermesClient {
    constructor(config) {
        this._accessToken = null;
        this._operatingTenantId = null;
        this.config = config;
        // Initialize internal state from config
        this._accessToken = config.jwtToken || null;
        this._operatingTenantId = config.operatingTenantId || null;
        this.httpClient = axios_1.default.create({
            baseURL: config.baseUrl,
            timeout: config.timeout || 30000,
            headers: {
                'Content-Type': 'application/json',
                ...(config.tenantId && { 'X-Tenant-ID': config.tenantId }),
                ...(config.apiKey && { 'X-API-Key': config.apiKey }),
            },
        });
        this.setupInterceptors();
        this.chats = new chat_service_1.ChatService(this.httpClient);
        this.leads = new lead_service_1.LeadService(this.httpClient);
        this.messages = new message_service_1.MessageService(this.httpClient);
        this.analytics = new analytics_service_1.AnalyticsService(this.httpClient);
        this.phoenixAnalytics = new phoenix_analytics_service_1.PhoenixAnalyticsService(this.httpClient);
        this.whatsappAnalytics = new analytics_service_2.WhatsAppAnalyticsService(this.httpClient);
        this.linkAnalytics = new link_analytics_service_1.LinkAnalyticsService(this.httpClient);
        this.chatLinkAnalytics = new chat_link_analytics_service_1.ChatLinkAnalyticsService(this.httpClient);
        this.escalations = new escalation_service_1.EscalationService(this.httpClient);
        this.calls = new call_service_1.CallService(this.httpClient);
        this.events = new events_service_1.EventsService(this.httpClient);
        this.changeRequests = new change_request_service_1.ChangeRequestService(this.httpClient);
        this.scoring = new scoring_service_1.ScoringService(this.httpClient);
        this.agentic = new agentic_service_1.AgenticService(config);
        this.memory = new memory_service_1.MemoryService(this.httpClient);
        this.questionBank = new question_bank_service_1.QuestionBankService(this.httpClient);
        this.webrtcSessions = new webrtc_session_service_1.WebrtcSessionService(this.httpClient);
    }
    /**
     * Set the access token (JWT) for authentication.
     * This token will be used in the Authorization header for all requests.
     */
    setAccessToken(token) {
        this._accessToken = token;
    }
    /**
     * Set the operating tenant ID.
     * This is used for SERVICE role tokens to specify which tenant to operate on.
     */
    setOperatingTenantId(tenantId) {
        this._operatingTenantId = tenantId;
    }
    setupInterceptors() {
        this.httpClient.interceptors.request.use(async (config) => {
            // Use internal state for Authorization header
            if (config.headers) {
                if (this._accessToken) {
                    config.headers.Authorization = `Bearer ${this._accessToken}`;
                }
                else {
                    delete config.headers.Authorization;
                }
            }
            // Use internal state for X-Operating-Tenant-Id header
            if (config.headers) {
                if (this._operatingTenantId) {
                    config.headers['X-Operating-Tenant-Id'] = this._operatingTenantId;
                }
                else {
                    delete config.headers['X-Operating-Tenant-Id'];
                }
            }
            if (config.method === "get" && config.url) {
                const sep = config.url.includes("?") ? "&" : "?";
                config.url = `${config.url}${sep}_=${Date.now()}`;
            }
            const method = config.method?.toUpperCase() || 'GET';
            const url = config.baseURL
                ? `${config.baseURL.replace(/\/$/, '')}${config.url ?? ''}`
                : config.url;
            console.log(`[HermesClient] Request: ${method} ${url}`);
            return config;
        }, (error) => Promise.reject(error));
        this.httpClient.interceptors.response.use((response) => {
            const method = response.config.method?.toUpperCase() || 'GET';
            const url = response.config.baseURL
                ? `${response.config.baseURL.replace(/\/$/, '')}${response.config.url ?? ''}`
                : response.config.url;
            console.log(`[HermesClient] Response: ${method} ${url} - Status: ${response.status}`);
            if (response.data && typeof response.data === 'object' && 'data' in response.data) {
                response.data = response.data.data;
            }
            return response;
        }, async (error) => {
            const originalRequest = error.config;
            const { on401Refresh } = this.config;
            if (error.response?.status === 401 &&
                originalRequest &&
                !originalRequest._retry &&
                on401Refresh) {
                originalRequest._retry = true;
                const newToken = await on401Refresh();
                if (newToken) {
                    // Update internal state with new token
                    this._accessToken = newToken;
                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    }
                    return this.httpClient.request(originalRequest);
                }
            }
            if (error.config) {
                const method = error.config.method?.toUpperCase() || 'GET';
                const url = error.config.baseURL
                    ? `${error.config.baseURL.replace(/\/$/, '')}${error.config.url ?? ''}`
                    : error.config.url;
                if (error.response) {
                    console.log(`[HermesClient] Response Error: ${method} ${url} - Status: ${error.response.status}`);
                }
                else {
                    console.log(`[HermesClient] Request Error: ${method} ${url} - No response received.`);
                }
            }
            return Promise.reject(this.handleError(error));
        });
    }
    handleError(error) {
        const response = error.response;
        const data = response?.data;
        if (!response) {
            return new HermesSDKError('Network error: Unable to reach Hermes Core', undefined, 'NETWORK_ERROR');
        }
        const message = data?.message || data?.error || error?.message || 'An error occurred';
        return new HermesSDKError(message, response.status, data?.code, data?.details);
    }
}
exports.HermesClient = HermesClient;
