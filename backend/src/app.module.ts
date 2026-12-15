import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { CertificationsModule } from './certifications/certifications.module.js';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';
import { AppConfigModule } from './config/config.module.js';
import { ContactModule } from './contact/contact.module.js';
import { DashboardController } from './dashboard/dashboard.controller.js';
import { EducationModule } from './education/education.module.js';
import { ExperienceModule } from './experience/experience.module.js';
import { HealthController } from './health/health.controller.js';
import { MediaModule } from './media/media.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProfileModule } from './profile/profile.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { ResearchModule } from './research/research.module.js';
import { RevalidationInterceptor } from './revalidation/revalidation.interceptor.js';
import { SettingsModule } from './settings/settings.module.js';
import { SkillsModule } from './skills/skills.module.js';
import { TechnologiesModule } from './technologies/technologies.module.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    ThrottlerModule.forRoot([{ limit: 300, ttl: 60_000 }]),
    AuthModule,
    MediaModule,
    ProfileModule,
    SettingsModule,
    TechnologiesModule,
    ProjectsModule,
    SkillsModule,
    ExperienceModule,
    ResearchModule,
    EducationModule,
    CertificationsModule,
    ContactModule,
  ],
  controllers: [HealthController, DashboardController],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: RevalidationInterceptor },
  ],
})
export class AppModule {}
