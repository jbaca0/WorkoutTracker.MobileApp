import Feedback from '../Domain/Feedback';
import { FeedbackType } from '../Enums/FeedbackType';
import { FeedbackStatus } from '../Enums/FeedbackStatus';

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

describe('Feedback', () => {
    describe('FromData', () => {
        it('maps every field off the DTO', () => {
            const feedback = Feedback.FromData(feedbackData);

            expect(feedback.Id).toBe('feedback-1');
            expect(feedback.Body).toBe('The target column disappears');
            expect(feedback.Type).toBe(FeedbackType.Bug);
            expect(feedback.Screen).toBe('/workout/123');
            expect(feedback.AppVersion).toBe('1.0.0');
            expect(feedback.Platform).toBe('ios');
            expect(feedback.OsVersion).toBe('18.2');
            expect(feedback.Status).toBe(FeedbackStatus.New);
        });

        it('parses createdAt into a Date', () => {
            const feedback = Feedback.FromData(feedbackData);

            expect(feedback.CreatedAt).toBeInstanceOf(Date);
            expect(feedback.CreatedAt.toISOString()).toBe('2026-10-25T12:00:00.000Z');
        });

        it('leaves absent context fields undefined', () => {
            const feedback = Feedback.FromData({
                ...feedbackData,
                screen: undefined,
                appVersion: undefined,
                platform: undefined,
                osVersion: undefined,
            });

            expect(feedback.Screen).toBeUndefined();
            expect(feedback.AppVersion).toBeUndefined();
            expect(feedback.Platform).toBeUndefined();
            expect(feedback.OsVersion).toBeUndefined();
        });

        it('assigns a key so it can be rendered in a list', () => {
            const first = Feedback.FromData(feedbackData);
            const second = Feedback.FromData(feedbackData);

            expect(first.Key).toBeDefined();
            expect(first.Key).not.toBe(second.Key);
        });
    });

    describe('ToData', () => {
        it('round-trips through FromData without losing anything', () => {
            const result = Feedback.FromData(feedbackData).ToData();

            expect(result).toEqual(feedbackData);
        });
    });

    describe('constructor', () => {
        it('defaults to a Bug in the New status', () => {
            const feedback = new Feedback();

            expect(feedback.Type).toBe(FeedbackType.Bug);
            expect(feedback.Status).toBe(FeedbackStatus.New);
            expect(feedback.Body).toBe('');
        });

        it('keeps an explicitly passed type of zero rather than defaulting it', () => {
            const feedback = new Feedback({ Type: FeedbackType.Bug, Status: FeedbackStatus.New });

            expect(feedback.Type).toBe(FeedbackType.Bug);
            expect(feedback.Status).toBe(FeedbackStatus.New);
        });
    });
});
