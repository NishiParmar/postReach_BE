import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { SocialMediaInsightsService } from '../../services/social-media-insights/social-media-insights.service';
import { SocialMediaInsightParamDTO } from 'src/dtos/params/social-media-insights-param.dto';
import { DashboardInsightsService } from '../../services/dashboard-insights/dashboard-insights.service';
import { SocialMediaPlatform, SocialMediaPlatformNames } from 'src/shared/constants/social-media.constants';
import { TwitterService } from 'src/services/twitter/twitter.service';
import { LinkedinService } from 'src/services/linkedin/linkedin.service';
import { Logger } from 'src/services/logger/logger.service';

@Processor('page-insight')
export class PageInsightProcessor extends WorkerHost {
    constructor(
        private readonly socialMediaService: SocialMediaInsightsService,
        private readonly dashboardInsightsService: DashboardInsightsService,
        private readonly twitterService: TwitterService,
        private readonly linkedinService: LinkedinService,
        private readonly logger: Logger

    ) {
        super();
    }

    async process(job: Job<any>): Promise<void> {

        const sociaMediaAccounts = await this.socialMediaService.getActiveSocialMediaAccountAsync();
        for (const account of sociaMediaAccounts) {
            try {

                let insightData: SocialMediaInsightParamDTO;
                if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['FACEBOOK']]) {
                    insightData = await this.dashboardInsightsService.getFacebookInsights(account);
                } else if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['INSTAGRAM']]) {
                    insightData = await this.dashboardInsightsService.getinstagramInsights(account);
                } else if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['LINKEDIN']]) {
                    insightData = await this.dashboardInsightsService.gelinkedInInsights(account);
                } else if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['TWITTER']]) {
                    insightData = await this.dashboardInsightsService.getTwitterInsights(account);
                }

                if (insightData) {
                    const userPage = await this.socialMediaService.userAccountInsight(account.id);
                    if (userPage) {
                        await this.socialMediaService.update(userPage.id, insightData);
                    } else {
                        await this.socialMediaService.create(insightData);
                    }
                }
            } catch (error) {
            }
        }

        // refresh Twitter token
        const twitterAccounts = await this.socialMediaService.getActiveSocialMediaAccountAsync(SocialMediaPlatformNames[SocialMediaPlatform['TWITTER']]);

        const shouldRefreshToken = (account: any): boolean => {
            const now = Date.now();
            const oneHourLater = 60 * 60 * 1000;
            const updatedAtMillis = account.updated_at ? Date.parse(account.updated_at) : null;
            const createdAtMillis = account.created_at ? Date.parse(account.created_at) : null;

            // If updated_at is available, check that first; otherwise, check created_at
            return updatedAtMillis && now >= updatedAtMillis + oneHourLater ||
                (updatedAtMillis === null && createdAtMillis && now >= createdAtMillis + oneHourLater);
        };

        twitterAccounts.forEach(twitterAccount => {
            if (shouldRefreshToken(twitterAccount)) {
                this.twitterService.refreshToken(twitterAccount);
            }
        });

        //     const sociaMediaAccounts = await this.socialMediaService.getActiveSocialMediaAccountAsync();
        //     console.log('sociaMediaAccounts:::', sociaMediaAccounts)
        //     for (const account of sociaMediaAccounts) {
        //         try {

        //             let insightData: SocialMediaInsightParamDTO;
        //             // if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['FACEBOOK']]) {
        //             //     insightData = await this.dashboardInsightsService.getFacebookInsights(account);
        //             // } else if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['INSTAGRAM']]) {
        //             //     insightData = await this.dashboardInsightsService.getinstagramInsights(account);
        //             // } else if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['LINKEDIN']]) {
        //             //     insightData = await this.dashboardInsightsService.gelinkedInInsights(account);
        //             // } else 
        //             if (account.platform === SocialMediaPlatformNames[SocialMediaPlatform['TWITTER']]) {
        //                 insightData = await this.dashboardInsightsService.getTwitterInsights(account);
        //             }

        //             if (insightData) {
        //                 console.log(insightData, 'insightData')
        //                 const userPage = await this.socialMediaService.userAccountInsight(account.id);
        //                 if (userPage) {
        //                     console.log(userPage, insightData, 'insightData')
        //                     await this.socialMediaService.update(userPage.id, insightData);
        //                 } else {
        //                     console.log(insightData, 'insightData')
        //                     await this.socialMediaService.create(insightData);
        //                 }
        //             }
        //         } catch (error) {
        //             console.log(error)
        //         }
        //     }


        //     const linkedInAccounts = await this.socialMediaService.getActiveSocialMediaAccountAsync(SocialMediaPlatformNames[SocialMediaPlatform['LINKEDIN']]);

        //     const shouldRefreshLinkedInToken = (account: any): boolean => {
        //         const oneMonthLater = 30 * 24 * 60 * 60 * 1000; // 1 month in milliseconds (45 days)
        //         const now = Date.now();
        //         console.log(oneMonthLater, 'oneAndHalfMonthLater', now, 'now');

        //         return (
        //             (account.updated_at != null && account.updated_at + oneMonthLater < now) ||
        //             (account.created_at + oneMonthLater > now)
        //         );
        //     };

        //     linkedInAccounts.forEach(linkedInAccount => {
        //         if (shouldRefreshLinkedInToken(linkedInAccount)) {
        //             this.linkedinService.refreshToken(linkedInAccount);
        //         }
        //     });
    }
}