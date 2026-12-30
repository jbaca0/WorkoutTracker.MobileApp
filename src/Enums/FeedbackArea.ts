/**
 * The part of the app a piece of feedback is about. Sent as the feedback's
 * `screen`, which triage groups by, so renaming a value splits it from the
 * feedback already stored under the old one.
 */
export enum FeedbackArea {
    Workout = 'workout',
    Exercises = 'exercises',
    Plans = 'plans',
    Templates = 'templates',
    History = 'history',
    Home = 'home',
    General = 'general'
}

export const FeedbackAreaLabels: Record<FeedbackArea, string> = {
    [FeedbackArea.Workout]: 'Workout',
    [FeedbackArea.Exercises]: 'Exercises',
    [FeedbackArea.Plans]: 'Plans',
    [FeedbackArea.Templates]: 'Templates',
    [FeedbackArea.History]: 'History',
    [FeedbackArea.Home]: 'Home',
    [FeedbackArea.General]: 'General / not sure',
};
