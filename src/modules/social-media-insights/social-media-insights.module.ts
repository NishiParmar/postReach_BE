import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkModule } from '../unit-of-work.module';
import { SocialMediaInsightsService } from 'src/services/social-media-insights/social-media-insights.service';
import { SocialMediaInsightsRepository } from 'src/repositories/social-media-insights-repository';
import { SocialMediaInsight } from 'src/entities/social-media-insights.entity';
import { DashboardInsightsModule } from '../dashboard-insights/dashboard-insights.module';
import { Logger } from 'src/services/logger/logger.service';
import { SocialMediaAccount } from 'src/entities/social-media-account.entity';
import { SocialMediaAccountRepository } from 'src/repositories/social-media-account-repository';

@Module({
    imports: [TypeOrmModule.forFeature([SocialMediaInsight, SocialMediaAccount]),
        UnitOfWorkModule, DashboardInsightsModule],
    providers: [SocialMediaInsightsService, SocialMediaInsightsRepository, Logger, SocialMediaAccountRepository],
    controllers: [],
    exports: [SocialMediaInsightsService, SocialMediaInsightsRepository, SocialMediaAccountRepository],
})
export class SocialMediaInsightsModule { }


