import { Module } from '@nestjs/common';
import { AdminExperienceController, ExperienceController } from './experience.controller.js';
import { ExperienceService } from './experience.service.js';

@Module({ controllers: [ExperienceController, AdminExperienceController], providers: [ExperienceService] })
export class ExperienceModule {}
