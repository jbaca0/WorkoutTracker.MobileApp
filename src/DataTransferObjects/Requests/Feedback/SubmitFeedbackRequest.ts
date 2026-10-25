import { FeedbackType } from '../../../Enums/FeedbackType';

export default interface SubmitFeedbackRequest {
    body: string;
    type: FeedbackType;
    screen?: string;
    appVersion?: string;
    platform?: string;
    osVersion?: string;
    contextJson?: string;
}
