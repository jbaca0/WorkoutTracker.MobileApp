import { FeedbackService } from '../Services/FeedbackService';
import { FeedbackType } from '../Enums/FeedbackType';
import { FeedbackStatus } from '../Enums/FeedbackStatus';
import { getAccessToken } from '../Utils/tokenStorage';

jest.mock('../Utils/tokenStorage', () => ({
    getAccessToken: jest.fn(),
    getRefreshToken: jest.fn(),
    setAccessToken: jest.fn(),
    setRefreshToken: jest.fn(),
    clearTokens: jest.fn(),
}));

jest.mock('../Utils/sessionManager', () => ({
    triggerSessionExpired: jest.fn(),
}));

const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:5231';

function mockJsonResponse(json: unknown): Response {
    return {
        ok: true,
        status: 200,
        headers: {
            get: (name: string) => (name.toLowerCase() === 'content-type' ? 'application/json' : null),
        },
        json: jest.fn().mockResolvedValue(json),
        text: jest.fn().mockResolvedValue(''),
    } as unknown as Response;
}

const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer token',
};

const feedbackData = {
    id: 'feedback-1',
    body: 'The target column disappears',
    type: FeedbackType.Bug,
    screen: '/workout/123',
    appVersion: '1.0.0',
    platform: 'ios',
    osVersion: '18.2',
    createdAt: '2026-10-25T12:00:00.000Z',
    status: FeedbackStatus.New,
};

const request = {
    body: 'The target column disappears',
    type: FeedbackType.Bug,
    screen: '/workout/123',
    appVersion: '1.0.0',
    platform: 'ios',
    osVersion: '18.2',
};

describe('FeedbackService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (getAccessToken as jest.Mock).mockReturnValue('token');
    });

    describe('submitFeedback', () => {
        it('posts the request to the feedback endpoint', async () => {
            global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ feedback: feedbackData }));

            await FeedbackService.submitFeedback(request);

            expect(global.fetch).toHaveBeenCalledWith(`${SERVER_URL}/feedback`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify(request),
            });
        });

        it('returns the saved feedback as a domain model', async () => {
            global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ feedback: feedbackData }));

            const result = await FeedbackService.submitFeedback(request);

            expect(result.Id).toBe('feedback-1');
            expect(result.Body).toBe('The target column disappears');
            expect(result.Status).toBe(FeedbackStatus.New);
            expect(result.CreatedAt).toBeInstanceOf(Date);
        });

        it('throws when the server rejects the submission', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                status: 429,
                headers: { get: () => null },
                json: jest.fn(),
                text: jest.fn().mockResolvedValue(''),
            } as unknown as Response);

            await expect(FeedbackService.submitFeedback(request)).rejects.toThrow();
        });
    });
});
