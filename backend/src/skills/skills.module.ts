import { Module } from '@nestjs/common';
import { AdminSkillCategoriesController, AdminSkillsController, SkillsController } from './skills.controller.js';
import { SkillsService } from './skills.service.js';

@Module({
  controllers: [SkillsController, AdminSkillsController, AdminSkillCategoriesController],
  providers: [SkillsService],
})
export class SkillsModule {}
