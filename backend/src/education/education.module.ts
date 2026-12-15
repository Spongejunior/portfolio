import { Module } from '@nestjs/common';
import { AdminEducationController, EducationController } from './education.controller.js';
import { EducationService } from './education.service.js';

@Module({ controllers: [EducationController, AdminEducationController], providers: [EducationService] })
export class EducationModule {}
