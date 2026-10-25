import Feedback from '../Domain/Feedback';
import SubmitFeedbackRequest from '../DataTransferObjects/Requests/Feedback/SubmitFeedbackRequest';
import SubmitFeedbackResponse from '../DataTransferObjects/Responses/Feedback/SubmitFeedbackResponse';
import { BaseService } from './BaseService';

export class FeedbackService extends BaseService {
    public static async submitFeedback(request: SubmitFeedbackRequest): Promise<Feedback> {
        const response = await this.fetchFromServer<SubmitFeedbackResponse>('/feedback', request);
        return Feedback.FromData(response.feedback);
    }
}
