export enum FeedbackType {
    Bug = 0,
    Idea = 1,
    Other = 2
}

export const FeedbackTypeLabels: Record<FeedbackType, string> = {
    [FeedbackType.Bug]: 'Something is broken',
    [FeedbackType.Idea]: 'I have an idea',
    [FeedbackType.Other]: 'Something else',
};

export const FeedbackTypeShortLabels: Record<FeedbackType, string> = {
    [FeedbackType.Bug]: 'Bug',
    [FeedbackType.Idea]: 'Idea',
    [FeedbackType.Other]: 'Other',
};
