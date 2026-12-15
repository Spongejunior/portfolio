import { Module } from '@nestjs/common';
import { AdminResearchController, ResearchController } from './research.controller.js';
import { ResearchService } from './research.service.js';

@Module({ controllers: [ResearchController, AdminResearchController], providers: [ResearchService] })
export class ResearchModule {}
