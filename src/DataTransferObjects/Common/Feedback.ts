import { FeedbackType } from '../../Enums/FeedbackType';
import { FeedbackStatus } from '../../Enums/FeedbackStatus';

export default interface Feedback {
    id: string;
    body: string;
    type: FeedbackType;
    screen?: string;
    appVersion?: string;
    platform?: string;
    osVersion?: string;
    createdAt: string;
    status: FeedbackStatus;
}
