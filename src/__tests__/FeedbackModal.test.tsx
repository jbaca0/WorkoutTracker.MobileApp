import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FeedbackArea, FeedbackAreaLabels } from '../Enums/FeedbackArea';
import { FeedbackType } from '../Enums/FeedbackType';

jest.mock('../Services/FeedbackService', () => ({
    FeedbackService: { submitFeedback: jest.fn() },
}));

const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
jest.mock('../Hooks/useNotification', () => ({
    useNotification: () => ({ showError: mockShowError, showSuccess: mockShowSuccess }),
}));

jest.mock('expo-constants', () => ({
    __esModule: true,
    default: { expoConfig: { version: '1.0.0' } },
}));

/**
 * FullScreenModal mounts its own SafeAreaProvider, which renders nothing until it
 * has measured real insets — inside a test that measurement never happens, so the
 * modal body stays empty. Standing in a plain View keeps the tree renderable.
 */
jest.mock('react-native-safe-area-context', () => {
    const { View } = require('react-native');
    const insets = { top: 0, right: 0, bottom: 0, left: 0 };
    return {
        SafeAreaProvider: ({ children }: any) => <View>{children}</View>,
        SafeAreaView: ({ children, style }: any) => <View style={style}>{children}</View>,
        useSafeAreaInsets: () => insets,
        useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
    };
});

import { FeedbackService } from '../Services/FeedbackService';
import FeedbackModal from '../Components/FeedbackModal';

const submitFeedback = FeedbackService.submitFeedback as jest.Mock;

const bodyInput = () =>
    screen.getByPlaceholderText(
        'The more detail the better — what you expected, and what you saw instead.'
    );
const sendButton = () => screen.getByText('Send');
const cancelButton = () => screen.getByText('Cancel');

const areaOption = (area: FeedbackArea) =>
    screen.getByRole('radio', { name: FeedbackAreaLabels[area] });
const pickArea = (area = FeedbackArea.Workout) => fireEvent.press(areaOption(area));

async function pressSend() {
    await act(async () => {
        fireEvent.press(sendButton());
    });
}

describe('FeedbackModal', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        submitFeedback.mockResolvedValue(undefined);
    });

    describe('visibility', () => {
        it('renders nothing while hidden', () => {
            render(<FeedbackModal visible={false} onClose={jest.fn()} />);

            expect(screen.toJSON()).toBeNull();
        });

        it('renders the form while visible', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);

            expect(screen.getByText('Send Feedback')).toBeOnTheScreen();
            expect(bodyInput()).toBeOnTheScreen();
            expect(screen.getByText('Bug')).toBeOnTheScreen();
            expect(screen.getByText('Idea')).toBeOnTheScreen();
            expect(screen.getByText('Other')).toBeOnTheScreen();
        });

        it('offers every area with none selected', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);

            for (const area of Object.values(FeedbackArea)) {
                expect(areaOption(area)).not.toBeChecked();
            }
        });

        it('says that context is attached automatically', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);

            expect(
                screen.getByText('Your app and device versions are attached automatically.')
            ).toBeOnTheScreen();
        });
    });

    describe('validation', () => {
        it('refuses to submit an empty body', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);

            await pressSend();

            expect(screen.getByText('Please describe what happened first.')).toBeOnTheScreen();
            expect(submitFeedback).not.toHaveBeenCalled();
        });

        it('refuses to submit a body of only whitespace', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            fireEvent.changeText(bodyInput(), '    ');

            await pressSend();

            expect(screen.getByText('Please describe what happened first.')).toBeOnTheScreen();
            expect(submitFeedback).not.toHaveBeenCalled();
        });

        it('refuses to submit until an area is chosen, keeping the text', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            fireEvent.changeText(bodyInput(), 'something is broken');

            await pressSend();

            expect(screen.getByText('Please choose a part of the app.')).toBeOnTheScreen();
            expect(submitFeedback).not.toHaveBeenCalled();
            expect(bodyInput().props.value).toBe('something is broken');
        });

        it('clears the area error once an area is chosen', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            await pressSend();

            pickArea();

            expect(screen.queryByText('Please choose a part of the app.')).toBeNull();
            expect(areaOption(FeedbackArea.Workout)).toBeChecked();
        });

        it('clears the error once the user starts typing', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            await pressSend();

            fireEvent.changeText(bodyInput(), 'a');

            expect(screen.queryByText('Please describe what happened first.')).toBeNull();
        });
    });

    describe('submitting', () => {
        it('sends the trimmed body with the selected type and context', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            pickArea();
            fireEvent.changeText(bodyInput(), '  the target column disappears  ');

            await pressSend();

            expect(submitFeedback).toHaveBeenCalledWith({
                body: 'the target column disappears',
                type: FeedbackType.Bug,
                screen: 'workout',
                appVersion: '1.0.0',
                platform: expect.any(String),
                osVersion: undefined,
            });
        });

        it('sends the last area the user picked', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            pickArea(FeedbackArea.Plans);
            pickArea(FeedbackArea.History);
            fireEvent.changeText(bodyInput(), 'something is broken');

            await pressSend();

            expect(areaOption(FeedbackArea.Plans)).not.toBeChecked();
            expect(submitFeedback).toHaveBeenCalledWith(
                expect.objectContaining({ screen: 'history' })
            );
        });

        it('sends the type the user picked', async () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            fireEvent.press(screen.getByText('Idea'));
            pickArea();
            fireEvent.changeText(bodyInput(), 'add a rest timer preset');

            await pressSend();

            expect(submitFeedback).toHaveBeenCalledWith(
                expect.objectContaining({ type: FeedbackType.Idea })
            );
        });

        it('confirms and closes once the feedback is sent', async () => {
            const onClose = jest.fn();
            render(<FeedbackModal visible onClose={onClose} />);
            pickArea();
            fireEvent.changeText(bodyInput(), 'something is broken');

            await pressSend();

            expect(mockShowSuccess).toHaveBeenCalledWith('Thanks — your feedback was sent.');
            expect(onClose).toHaveBeenCalled();
        });

        it('reports the failure and stays open when the server rejects it', async () => {
            submitFeedback.mockRejectedValue(new Error('429'));
            const onClose = jest.fn();
            render(<FeedbackModal visible onClose={onClose} />);
            pickArea();
            fireEvent.changeText(bodyInput(), 'something is broken');

            await pressSend();

            expect(mockShowError).toHaveBeenCalledWith("Couldn't send your feedback. Please try again.");
            expect(onClose).not.toHaveBeenCalled();
            expect(bodyInput().props.value).toBe('something is broken');
        });
    });

    describe('cancelling', () => {
        it('closes without submitting', () => {
            const onClose = jest.fn();
            render(<FeedbackModal visible onClose={onClose} />);
            fireEvent.changeText(bodyInput(), 'never mind');

            fireEvent.press(cancelButton());

            expect(onClose).toHaveBeenCalled();
            expect(submitFeedback).not.toHaveBeenCalled();
        });

        it('clears the chosen area', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            pickArea();

            fireEvent.press(cancelButton());

            expect(areaOption(FeedbackArea.Workout)).not.toBeChecked();
        });
    });

    describe('the character counter', () => {
        it('starts at zero and tracks what has been typed', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);
            expect(screen.getByText('0/2000')).toBeOnTheScreen();

            fireEvent.changeText(bodyInput(), 'four');

            expect(screen.getByText('4/2000')).toBeOnTheScreen();
        });

        it('caps the input at the server limit', () => {
            render(<FeedbackModal visible onClose={jest.fn()} />);

            expect(bodyInput().props.maxLength).toBe(2000);
        });
    });
});
