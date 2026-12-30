import FeedbackData from '../DataTransferObjects/Common/Feedback';
import { FeedbackType } from '../Enums/FeedbackType';
import { FeedbackStatus } from '../Enums/FeedbackStatus';
import KeyGenerator from '../Utilities/KeyGenerator';

class Feedback {
    public Id: string;
    public Key: number;
    public Body: string;
    public Type: FeedbackType;
    public Screen?: string;
    public AppVersion?: string;
    public Platform?: string;
    public OsVersion?: string;
    public CreatedAt: Date;
    public Status: FeedbackStatus;

    constructor(data?: Partial<Feedback>) {
        this.Id = data?.Id || '';
        this.Key = data?.Key || KeyGenerator.GenerateKey();
        this.Body = data?.Body || '';
        this.Type = data?.Type ?? FeedbackType.Bug;
        this.Screen = data?.Screen;
        this.AppVersion = data?.AppVersion;
        this.Platform = data?.Platform;
        this.OsVersion = data?.OsVersion;
        this.CreatedAt = data?.CreatedAt || new Date();
        this.Status = data?.Status ?? FeedbackStatus.New;
    }

    public static FromData(data: FeedbackData): Feedback {
        return new Feedback({
            Id: data.id,
            Body: data.body,
            Type: data.type,
            Screen: data.screen,
            AppVersion: data.appVersion,
            Platform: data.platform,
            OsVersion: data.osVersion,
            CreatedAt: new Date(data.createdAt),
            Status: data.status,
        });
    }

    public ToData(): FeedbackData {
        return {
            id: this.Id,
            body: this.Body,
            type: this.Type,
            screen: this.Screen,
            appVersion: this.AppVersion,
            platform: this.Platform,
            osVersion: this.OsVersion,
            createdAt: this.CreatedAt.toISOString(),
            status: this.Status,
        };
    }
}

export default Feedback;
